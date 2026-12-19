package console

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	"go.laravel.com/web"
)

const dockerSock = "/var/run/docker.sock"

type dockerContainer struct {
	ID     string            `json:"Id"`
	Names  []string          `json:"Names"`
	Image  string            `json:"Image"`
	State  string            `json:"State"`
	Status string            `json:"Status"`
	Labels map[string]string `json:"Labels"`
	Ports  []dockerPort      `json:"Ports"`
}

type dockerPort struct {
	IP          string `json:"IP"`
	PrivatePort int    `json:"PrivatePort"`
	PublicPort  int    `json:"PublicPort"`
	Type        string `json:"Type"`
}

type containerRow struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Service string `json:"service"`
	Image   string `json:"image"`
	State   string `json:"state"`
	Status  string `json:"status"`
	Ports   string `json:"ports"`
}

type definedService struct {
	Name       string
	Image      string
	Dockerfile string
	Target     string
}

func Containers(r *web.Request) *web.Response {
	rows, err := listProjectContainers(r)
	if err != nil {
		return web.JSON(map[string]any{
			"containers": []containerRow{},
			"error":      "docker unavailable",
		})
	}
	return web.JSON(map[string]any{"containers": rows})
}

func listProjectContainers(ctx context.Context) ([]containerRow, error) {
	live, err := dockerContainers(ctx)
	if err != nil {
		return nil, err
	}

	defined := composeDefinedServices()
	if len(defined) == 0 {
		out := make([]containerRow, 0, len(live))
		for _, key := range liveOrder(live) {
			out = append(out, live[key])
		}
		return out, nil
	}

	out := make([]containerRow, 0, len(defined))
	for _, svc := range defined {
		row, ok := live[svc.Name]
		if !ok {
			row = containerRow{
				Name:    svc.Name,
				Service: svc.Name,
				Image:   svc.Image,
			}
		} else if row.Image == "" {
			row.Image = svc.Image
		}
		if row.Service == "" {
			row.Service = svc.Name
		}
		out = append(out, row)
	}
	return out, nil
}

func liveOrder(live map[string]containerRow) []string {
	order := make([]string, 0, len(live))
	for k := range live {
		order = append(order, k)
	}
	return order
}

func dockerContainers(ctx context.Context) (map[string]containerRow, error) {
	q := url.Values{}
	q.Set("all", "true")
	if project := os.Getenv("COMPOSE_PROJECT_NAME"); project != "" {
		filters, err := json.Marshal(map[string][]string{
			"label": {"com.docker.compose.project=" + project},
		})
		if err != nil {
			return nil, err
		}
		q.Set("filters", string(filters))
	}

	client := &http.Client{
		Timeout: 3 * time.Second,
		Transport: &http.Transport{
			DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
				var d net.Dialer
				return d.DialContext(ctx, "unix", dockerSock)
			},
		},
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "http://docker/containers/json?"+q.Encode(), nil)
	if err != nil {
		return nil, err
	}

	res, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("docker: %s", res.Status)
	}

	var raw []dockerContainer
	if err := json.NewDecoder(res.Body).Decode(&raw); err != nil {
		return nil, err
	}

	byService := map[string]containerRow{}
	for _, c := range raw {
		if c.Labels["com.docker.compose.oneoff"] == "True" {
			continue
		}
		name := ""
		if len(c.Names) > 0 {
			name = strings.TrimPrefix(c.Names[0], "/")
		}
		id := c.ID
		if len(id) > 12 {
			id = id[:12]
		}
		service := c.Labels["com.docker.compose.service"]
		key := service
		if key == "" {
			key = name
		}
		status := ""
		if c.State == "running" {
			status = "running"
		}
		row := containerRow{
			ID:      id,
			Name:    name,
			Service: service,
			Image:   c.Image,
			State:   c.State,
			Status:  status,
			Ports:   formatPorts(c.Ports),
		}
		prev, seen := byService[key]
		if !seen || (prev.Status != "running" && row.Status == "running") {
			byService[key] = row
		}
	}
	return byService, nil
}

func composeDefinedServices() []definedService {
	files := os.Getenv("COMPOSE_FILES")
	if files == "" {
		files = "/etc/trong/compose.yaml:/etc/trong/infrastructure/docker/db.yaml"
	}
	seen := map[string]int{}
	var out []definedService
	for _, path := range strings.Split(files, ":") {
		path = strings.TrimSpace(path)
		if path == "" {
			continue
		}
		svcs, err := parseComposeServices(path)
		if err != nil {
			continue
		}
		for _, svc := range svcs {
			if i, ok := seen[svc.Name]; ok {
				if out[i].Image == "" && svc.Image != "" {
					out[i].Image = svc.Image
				}
				if out[i].Dockerfile == "" {
					out[i].Dockerfile = svc.Dockerfile
					out[i].Target = svc.Target
				}
				continue
			}
			seen[svc.Name] = len(out)
			out = append(out, svc)
		}
	}
	root := os.Getenv("COMPOSE_ROOT")
	if root == "" {
		root = "/etc/trong"
	}
	for i, svc := range out {
		if svc.Image != "" || svc.Dockerfile == "" {
			continue
		}
		out[i].Image = dockerfileBaseImage(filepath.Join(root, filepath.FromSlash(svc.Dockerfile)), svc.Target)
	}
	return out
}

func parseComposeServices(path string) ([]definedService, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	var out []definedService
	inServices := false
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimRight(scanner.Text(), " \t")
		if line == "" || strings.HasPrefix(strings.TrimSpace(line), "#") {
			continue
		}
		if !strings.HasPrefix(line, " ") && !strings.HasPrefix(line, "\t") {
			inServices = strings.TrimSuffix(strings.TrimSpace(line), ":") == "services"
			continue
		}
		if !inServices {
			continue
		}
		if len(out) > 0 {
			cur := &out[len(out)-1]
			if v, ok := yamlValue(line, "image"); ok && cur.Image == "" {
				cur.Image = v
				continue
			}
			if v, ok := yamlValue(line, "dockerfile"); ok {
				cur.Dockerfile = v
				continue
			}
			if v, ok := yamlValue(line, "target"); ok {
				cur.Target = v
				continue
			}
		}
		if strings.HasPrefix(line, "  ") && !strings.HasPrefix(line, "   ") {
			key, ok := serviceKey(line)
			if !ok {
				continue
			}
			out = append(out, definedService{Name: key})
		}
	}
	return out, scanner.Err()
}

func yamlValue(line, key string) (string, bool) {
	line = strings.TrimSpace(line)
	prefix := key + ":"
	if !strings.HasPrefix(line, prefix) {
		return "", false
	}
	v := strings.TrimSpace(strings.TrimPrefix(line, prefix))
	v = strings.Trim(v, `"'`)
	if i := strings.Index(v, " #"); i >= 0 {
		v = strings.TrimSpace(v[:i])
	}
	return v, v != ""
}

func dockerfileBaseImage(path, target string) string {
	f, err := os.Open(path)
	if err != nil {
		return ""
	}
	defer f.Close()

	target = strings.ToLower(target)
	last := ""
	matched := ""
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if i := strings.Index(line, "#"); i >= 0 {
			line = strings.TrimSpace(line[:i])
		}
		fields := strings.Fields(line)
		if len(fields) < 2 || !strings.EqualFold(fields[0], "FROM") {
			continue
		}
		img := ""
		stage := ""
		for i := 1; i < len(fields); i++ {
			f := fields[i]
			if strings.HasPrefix(f, "--") {
				if !strings.Contains(f, "=") {
					i++
				}
				continue
			}
			if strings.EqualFold(f, "AS") && i+1 < len(fields) {
				stage = fields[i+1]
				break
			}
			if img == "" {
				img = f
			}
		}
		if img == "" {
			continue
		}
		last = img
		if target != "" && strings.ToLower(stage) == target {
			matched = img
		}
	}
	if matched != "" {
		return matched
	}
	return last
}

func serviceKey(line string) (string, bool) {
	line = strings.TrimSpace(line)
	if !strings.HasSuffix(line, ":") {
		return "", false
	}
	key := strings.TrimSuffix(line, ":")
	if key == "" || strings.ContainsAny(key, " \t{}[]") {
		return "", false
	}
	return key, true
}

func formatPorts(ports []dockerPort) string {
	if len(ports) == 0 {
		return ""
	}
	parts := make([]string, 0, len(ports))
	for _, p := range ports {
		if p.PublicPort == 0 {
			parts = append(parts, fmt.Sprintf("%d/%s", p.PrivatePort, p.Type))
			continue
		}
		ip := p.IP
		if ip == "" {
			ip = "0.0.0.0"
		}
		parts = append(parts, fmt.Sprintf("%s:%d->%d/%s", ip, p.PublicPort, p.PrivatePort, p.Type))
	}
	return strings.Join(parts, ", ")
}
