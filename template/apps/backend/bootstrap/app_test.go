package bootstrap_test

import (
	"encoding/json"
	"net/http/httptest"
	"runtime"
	"strings"
	"testing"

	"backend/bootstrap"

	laravel "go.laravel.com"
)

func TestUp(t *testing.T) {
	t.Setenv("APP_ENV", "testing")
	t.Setenv("APP_URL", "http://localhost")
	app, err := laravel.New(bootstrap.Options())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = app.Close() })
	w := httptest.NewRecorder()
	app.ServeHTTP(w, httptest.NewRequest("GET", "http://localhost/up", nil))
	if w.Code != 200 {
		t.Fatalf("up returned %d %.200s", w.Code, w.Body.String())
	}
}

func TestUpStatus(t *testing.T) {
	t.Setenv("APP_ENV", "testing")
	t.Setenv("APP_URL", "http://localhost")
	app, err := laravel.New(bootstrap.Options())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = app.Close() })
	w := httptest.NewRecorder()
	app.ServeHTTP(w, httptest.NewRequest("GET", "http://localhost/up/status", nil))
	if w.Code != 200 {
		t.Fatalf("status returned %d %.200s", w.Code, w.Body.String())
	}
	if ct := w.Header().Get("Content-Type"); !strings.HasPrefix(ct, "application/json") {
		t.Fatalf("content-type %q", ct)
	}
	var body struct {
		Backend struct {
			Go   string `json:"go"`
			OS   string `json:"os"`
			Arch string `json:"arch"`
		} `json:"backend"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body.Backend.Go != runtime.Version() {
		t.Fatalf("go %q", body.Backend.Go)
	}
	if body.Backend.OS != runtime.GOOS || body.Backend.Arch != runtime.GOARCH {
		t.Fatalf("platform %s/%s", body.Backend.OS, body.Backend.Arch)
	}
}
