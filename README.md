# TRONG Stack : TailwindCSS, React, OpenAPI, NodeJS, GO - Boilerplate for quickstart

## Overview

TRONG is a technology stack for developing web, desktop and mobile applications using Go and TypeScript.

This repository provides a boilerplate, common project structure, architecture guidelines and development conventions for projects based on this stack.

The main objectives are:

- Consistent architecture across projects.
- Shared code across application platforms.
- Type safety and explicit API contracts.
- Performance and maintainability.
- Predictable development environment.
- Compatibility with AI-assisted development.

## Technology Stack

| | Technology | Responsibility |
|---|---|---|
| T | Tailwind CSS / TypeScript | Styling and type safety |
| R | React | User interface |
| O | OpenAPI | API contracts and client generation |
| N | Node.js | Application runtime and frontend backend |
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

Supporting technologies are optional and depend on project requirements.

## Architecture

```
        React / TypeScript / Tailwind CSS
                       |
           Shared frontend packages
                       |
      +----------------+----------------+
      |                |                |
     Web            Desktop          Mobile
   Next.js          Electron        Capacitor
   Node.js          Node.js         iOS/Android
      |                |                |
      +----------------+----------------+
                       |
            TypeScript API Client
                       |
                   REST API
                       |
               Go / Laravel Go
                       |
      +----------------+----------------+
      |                |                |
   Database          Cache           Storage
```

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

**Node.js / Next.js**

Responsible for:

- Backend for Frontend (BFF).
- Server-side rendering.
- Routing.
- Session management.
- API request aggregation.
- SEO and metadata.

Core business logic must not be duplicated in Node.js.

A dedicated frontend backend is optional when direct API communication is sufficient.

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
- Shared application state.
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

```
Go Backend
    |
OpenAPI Specification
    |
Generated TypeScript Types
    |
Generated API Client
    |
Web / Desktop / Mobile
```

API contracts and implementations must remain synchronized.

Generated code must not be modified manually.

## Repository Structure

Monorepo is the preferred repository structure.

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

Only application targets and packages required by the project should be included.

### Shared Packages

| Package | Responsibility |
|---|---|
| ui | React components and design system |
| core | Shared hooks, utilities and application logic |
| types | Common TypeScript types |
| api-client | Generated API client and API types |
| validation | Runtime validation |
| platform | Platform interfaces and adapters |
| config | Shared development configuration |

## Development Principles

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
| Web | Node.js / Docker |
| Desktop | Electron distribution |
| Mobile | iOS / Android distribution |

Application targets should be independently buildable and deployable.

## License

MIT

The license applies to the boilerplate, source code and documentation provided in this repository. Third-party dependencies retain their respective licenses.
