# TRONG Stack : TailwindCSS, React, OpenAPI, NodeJS, GO - Boilerplate for quickstart

## Overview

TRONG is a technology stack for developing web, desktop and mobile applications using Go and TypeScript.

This repository contains the `trong` command and the project tree in [`template/`](template). `trong new` copies `template/` to the root of a project. The tree includes the Go API and a Next.js + Tailwind CSS web app. The [one-action local start](template/docs/DEVELOPMENT.md#one-action-local-start) is a design requirement.

Start with the [architecture](template/docs/ARCHITECTURE.md), [security model](template/docs/SECURITY.md), [deployment layouts](template/docs/DEPLOYMENT.md), [coding conventions](template/docs/CONVENTIONS.md) and [acceptance tests](template/docs/VERIFICATION.md).

The main objectives are:

- Consistent architecture across projects.
- Shared code across application platforms.
- Type safety and explicit API contracts.
- Performance and maintainability.
- Predictable development environment.
- Compatibility with AI-assisted development.

## Create a project

From this repository:

```sh
./trong install
```

Open a new terminal, then:

```sh
trong new project
```

`trong new .` prepares the current directory. An existing directory, including a fresh clone, keeps its git history and other files. If Compose is already running there, `trong new` stops it, writes files, runs `npm ci`, the web build and `go mod tidy` in Docker, then `docker compose up --build -d`. It asks PostgreSQL or MySQL and starts that engine on the Compose network (not published). Node.js is not required on the host.

Open `http://127.0.0.1:8080` (or the port you chose). The operator dashboard is `http://127.0.0.1:8080/console` and is localhost-only. Health:

```sh
curl http://127.0.0.1:8080/up
curl http://127.0.0.1:8080/up/status
```

Live reload:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

## Version

TRONG itself uses `VERSION` as `major.minor.patch`. Merging to `master` or `main` increments patch, unless that merge already changed `VERSION`.

Generated projects get their own `VERSION`. `trong new` asks `1` (`major.minor.patch`, starts at `0.0.1`) or `2` (`major.minor`, starts at `0.1`). The file's shape is the scheme. Merge CI then increments the smallest part.

```sh
sh scripts/bump-version patch
sh scripts/bump-version minor
sh scripts/bump-version major
```

In a generated project those scripts live under `infrastructure/scripts`. GitHub Actions and GitLab CI both run `ci-bump-on-merge`.

## Technology Stack

| | Technology | Responsibility |
|---|---|---|
| T | Tailwind CSS / TypeScript | Styling and type safety |
| R | React | User interface |
| O | OpenAPI | API contracts and client generation |
| N | Node.js | Web rendering, Electron runtime and build tooling |
| G | Go | Backend API and business logic |

## Application Stack

| Layer | Technology |
|---|---|
| Backend | Go / Laravel Go |
| API | REST / OpenAPI |
| Web | Node.js / Next.js |
| Desktop | Node.js / Electron |
| Mobile | Capacitor |
| Frontend | React / TypeScript |
| Styling | Tailwind CSS |

### Supporting Technologies

| Layer | Technology |
|---|---|
| Database | MySQL / PostgreSQL |
| Cache | Redis |
| Object storage | S3-compatible storage |
| Infrastructure | Linux / Docker |
| Reverse proxy | Nginx |
| Version control | Git |

Nginx is the standard entry point for the Go API. Select the remaining supporting services according to project requirements.

## Architecture

```mermaid
flowchart TD
    W[Web React] --> C[Shared TypeScript API client]
    E[Electron React] --> C
    M[Capacitor React] --> C
    S[Optional Next.js SSR] --> C
    C -->|HTTPS /api| N[Regional Nginx]
    N --> G[Private Go API]
    G --> D[(Application data)]
```

The client is bundled into each caller. A single host, separate frontend and backend hosts, and multiple regional frontends use the same contract. Only deployment configuration changes.

OpenAPI defines the contract between the backend and its clients. It is not an additional runtime service.

## Backend

**Go / Laravel Go**

Responsible for:

- Business logic.
- REST API.
- Authentication and authorization.
- Data validation.
- Database access.
- Background jobs and queues.
- Scheduled tasks.
- External service integrations.

The backend is the authoritative source of business logic and data.

A modular monolith is the preferred starting architecture. Independent services may be introduced when required.

## Web

**Next.js**

Serve static output through Nginx where compatible. Enable the Node.js runtime for features that require a server.

Responsible for:

- Server-side rendering.
- Routing.
- SEO and metadata.

Core business logic must not be duplicated in Node.js.

All application targets use the [shared API client through Nginx](template/docs/ARCHITECTURE.md#runtime-boundaries). Next.js can call the same API during server-side rendering. Browser API requests bypass Next.js.

## Desktop

**Node.js / Electron**

Uses shared React components and application packages.

Platform-specific responsibilities include:

- Native operating system integrations.
- Local filesystem access.
- Local storage.
- Application menus.
- Notifications.
- Background operations.
- Offline functionality.

Privileged Node.js functionality must be isolated from renderer processes and exposed through secure IPC interfaces.

## Mobile

**Capacitor / React**

Uses shared React components and application packages for iOS and Android.

Platform-specific responsibilities include:

- Native device integrations.
- Permissions.
- Push notifications.
- Camera and filesystem access.
- Secure local storage.
- Offline functionality.

A local Node.js runtime is not required.

## Frontend

**React / TypeScript / Tailwind CSS**

The frontend is shared across web, desktop and mobile applications wherever possible.

- Reusable React components.
- Shared hooks and utilities.
- [TanStack Query for server data and React for UI state](template/docs/ARCHITECTURE.md#frontend-state).
- Shared API client.
- Consistent design system.
- Responsive layouts.
- Platform-specific adapters.

Shared components should remain independent of Next.js, Electron and Capacitor.

### TypeScript

TypeScript is the default language for all JavaScript-based application layers.

Strict type checking is enabled by default.

```json
{
    "compilerOptions": {
        "strict": true,
        "noUncheckedIndexedAccess": true,
        "exactOptionalPropertyTypes": true
    }
}
```

Avoid unnecessary use of `any`, unsafe type assertions and suppression of compiler errors.

Validate untrusted external data at runtime.

### Tailwind CSS

Tailwind CSS is the default styling solution.

- Shared design tokens.
- CSS variables.
- Reusable styled components.
- Responsive design.
- Custom CSS where appropriate.

## OpenAPI

OpenAPI defines the communication contract between the Go backend and TypeScript applications.

Used for:

- API documentation.
- Request and response schemas.
- Authentication requirements.
- Error responses.
- TypeScript type generation.
- API client generation.
- Contract testing.
- Mock APIs.

TRONG uses contract-first development. Define the HTTP API in `contracts/openapi.yaml` before implementing it in Go or generating the TypeScript client. See [API contracts](template/docs/ARCHITECTURE.md#api-contracts).

API contracts and implementations must remain synchronized.

Generated code must not be modified manually.

## Repository Structure

In this repository the project tree is [`template/`](template). `trong new` copies it to the project root.

A project is a monorepo with independently releasable applications. Use npm workspaces for JavaScript and TypeScript and Go modules for the backend.

```
project/
├── apps/
│   ├── backend/
│   ├── web/
│   ├── desktop/
│   └── mobile/
│
├── packages/
│   ├── ui/
│   ├── core/
│   ├── types/
│   ├── api-client/
│   ├── validation/
│   ├── platform/
│   └── config/
│
├── contracts/
│   └── openapi.yaml
│
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   └── deployment/
│
├── docs/
├── AGENTS.md
├── compose.yaml
└── README.md
```

Only application targets and packages required by the project should be included. Add them under `template/` when a project needs them. The template includes `packages/ui` (layouts and components). Other listed packages are added when they have a consumer.

### Shared Packages

| Package | Responsibility |
|---|---|
| ui | React components and design system |
| core | Shared hooks, utilities and application logic |
| types | Common TypeScript types |
| api-client | Generated API client and API types |
| validation | Optional shared input checks and runtime parsers |
| platform | Optional shared device capability interfaces. Apps supply the adapters |
| config | Shared development configuration |

## Development Principles

Choose technologies in this order of priority.

1. Security
2. Standards and interoperability
3. Simplicity
4. Maintainability
5. Performance
6. Developer experience

Meet the project's security and performance requirements first. Prefer widely supported standards when several options meet those requirements.

### Engineering practices

- API-first architecture.
- Strict type safety.
- Clear separation of responsibilities.
- Centralized backend business logic.
- Reusable and platform-independent components.
- Minimal external dependencies.
- No premature microservices.
- Asynchronous processing where appropriate.
- Performance optimization based on measurements.
- Latest stable technology versions by default.
- Independently buildable application targets.

## AI-Assisted Development

Projects should maintain an `AGENTS.md` file containing project-specific architecture, conventions and development instructions.

AI agents must:

- Follow established architecture and conventions.
- Inspect existing implementations before introducing new ones.
- Reuse existing components and utilities.
- Respect application and package boundaries.
- Maintain API contract compatibility.
- Avoid unnecessary dependencies.
- Avoid duplication of business logic.
- Never bypass type checking or linting errors.
- Update relevant tests and documentation.
- Run applicable quality checks after implementation.

## Quality Checks

- Go formatting and static analysis.
- Go tests.
- TypeScript type checking.
- ESLint.
- Frontend tests.
- OpenAPI contract validation.
- Dependency security scanning.
- Production build verification.

## Infrastructure

Docker is preferred for backend services and development infrastructure.

| Application | Deployment |
|---|---|
| Backend | Go binary / Docker |
| Web | Static files on Nginx or Next.js runtime behind Nginx |
| Desktop | Electron distribution |
| Mobile | iOS / Android distribution |

Application targets should be independently buildable and deployable.

## License

MIT

The license applies to the boilerplate, source code and documentation provided in this repository. Third-party dependencies retain their respective licenses.
