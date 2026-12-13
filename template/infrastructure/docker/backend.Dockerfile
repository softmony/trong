# Go API. Laravel listens on SERVER_HOST:SERVER_PORT. Do not publish this port.
FROM golang:1.27.5-bookworm AS build
WORKDIR /src
COPY apps/backend/go.mod apps/backend/go.sum ./
RUN go mod download
COPY apps/backend/ ./
RUN CGO_ENABLED=0 go build -o /backend .

# Compiled image for compose.yaml.
FROM debian:bookworm-slim AS release
COPY --from=build /backend /backend
USER nobody
EXPOSE 8080
CMD ["/backend"]

# Toolchain image for compose.dev.yaml. Source is mounted at /src.
FROM golang:1.27.5-bookworm AS dev
WORKDIR /src
COPY apps/backend/go.mod apps/backend/go.sum ./
RUN go mod download
RUN go install github.com/air-verse/air@v1.67.5
EXPOSE 8080
CMD ["air", "-c", ".air.toml"]
