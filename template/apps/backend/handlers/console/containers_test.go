package console

import (
	"os"
	"path/filepath"
	"testing"
)

func TestParseComposeServicesKeepsFileOrder(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "compose.yaml")
	if err := os.WriteFile(path, []byte(`
include:
  - path: db.yaml
services:
  env:
    image: alpine:3.21
  migrate:
    build:
      context: .
  backend:
    build:
      context: .
  nginx:
    build:
      context: .
  npm:
    profiles: ["tools"]
  go:
    profiles: ["tools"]
networks:
  app:
`), 0o644); err != nil {
		t.Fatal(err)
	}

	got, err := parseComposeServices(path)
	if err != nil {
		t.Fatal(err)
	}
	want := []string{"env", "migrate", "backend", "nginx", "npm", "go"}
	if len(got) != len(want) {
		t.Fatalf("got %#v", got)
	}
	for i, name := range want {
		if got[i].Name != name {
			t.Fatalf("index %d: got %q want %q", i, got[i].Name, name)
		}
	}
	if got[0].Image != "alpine:3.21" {
		t.Fatalf("env image %q", got[0].Image)
	}
}

func TestDockerfileBaseImageUsesTargetStage(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "Dockerfile")
	if err := os.WriteFile(path, []byte(`
FROM node:22.24.0-bookworm
FROM golang:1.27.5-bookworm AS build
FROM debian:bookworm-slim AS release
FROM golang:1.27.5-bookworm AS dev
`), 0o644); err != nil {
		t.Fatal(err)
	}
	if got := dockerfileBaseImage(path, "dev"); got != "golang:1.27.5-bookworm" {
		t.Fatalf("dev: %q", got)
	}
	if got := dockerfileBaseImage(path, "release"); got != "debian:bookworm-slim" {
		t.Fatalf("release: %q", got)
	}
	if got := dockerfileBaseImage(path, ""); got != "golang:1.27.5-bookworm" {
		t.Fatalf("last: %q", got)
	}
}

func TestParseComposeServicesReadsDockerfile(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "compose.yaml")
	if err := os.WriteFile(path, []byte(`
services:
  npm:
    build:
      dockerfile: infrastructure/docker/node.Dockerfile
  go:
    build:
      dockerfile: infrastructure/docker/backend.Dockerfile
      target: dev
`), 0o644); err != nil {
		t.Fatal(err)
	}
	got, err := parseComposeServices(path)
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 2 {
		t.Fatalf("got %#v", got)
	}
	if got[0].Dockerfile != "infrastructure/docker/node.Dockerfile" {
		t.Fatalf("npm dockerfile %q", got[0].Dockerfile)
	}
	if got[1].Dockerfile != "infrastructure/docker/backend.Dockerfile" || got[1].Target != "dev" {
		t.Fatalf("go %#v", got[1])
	}
}
