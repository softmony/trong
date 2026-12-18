# Project

## Start

```sh
docker compose up --build
```

Nginx listens on `http://127.0.0.1:8080`. Compose merges each app's `.env.example` into a root `.env` without changing keys that are already set.

```sh
curl http://127.0.0.1:8080/up
curl http://127.0.0.1:8080/up/status
```

Stop with `docker compose down`.

## Live reload

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

This mounts `apps/backend` and rebuilds the API when you save a `.go` file.

## More

[Development](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md)
