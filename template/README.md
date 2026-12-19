# Project

## Start

```sh
docker compose up --build
```

Nginx listens on `http://127.0.0.1:8080` and serves the React app. Compose starts PostgreSQL or MySQL on the internal network (chosen at `trong new`; the database port is not published), runs Laravel Go migrations (`migrate --force`) before the API starts, and merges each app's `.env.example` into a root `.env` without changing keys that are already set. `trong new` starts that stack, so migrations run as part of creating the project.

```sh
curl http://127.0.0.1:8080/up
curl http://127.0.0.1:8080/up/status
```

The operator dashboard is `http://127.0.0.1:8080/console` (localhost only). Dashboard shows this README; Database lists tables; Queue lists jobs; Users lists accounts and can add one. Console chrome and shared widgets live in `packages/ui`.

Stop with `docker compose down`.

## Stack

<!-- trong-stack -->
```
port       8080
scheme     major.minor.patch

go         1.27.5
laravel    0.4.0
postgres   19.0
node       22.24.0
next       16.5.3
react      19.3.1
tailwind   4.3.3
```

Built with TRONG 0.1.2
<!-- /trong-stack -->

## Live reload

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

This mounts `apps/backend` and the project for Next.js and rebuilds on save. Node.js runs in Docker (`infrastructure/docker/node.Dockerfile`). Install packages with:

```sh
docker compose --profile tools run --rm npm ci
docker compose --profile tools run --rm go mod tidy
```

## More

[Development](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md)
