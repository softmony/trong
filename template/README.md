# Project

## Start

```sh
docker compose up --build
```

Nginx listens on `http://127.0.0.1:8080` and serves the React app. Compose merges each app's `.env.example` into a root `.env` without changing keys that are already set.

```sh
curl http://127.0.0.1:8080/up
curl http://127.0.0.1:8080/up/status
```

Stop with `docker compose down`.

## Live reload

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

This mounts `apps/backend` and the project for Next.js and rebuilds on save. Node.js runs in Docker (`infrastructure/docker/node.Dockerfile`). Install packages with:

```sh
docker compose --profile tools run --rm npm ci
```

## More

[Development](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md)
