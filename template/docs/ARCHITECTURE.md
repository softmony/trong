# Architecture

This document describes the intended TRONG boilerplate architecture. It is not a claim that every target or integration is implemented.

## Stable boundaries

One monorepo, one public API namespace, one logical Go backend and independently deployable clients. Keep the same source tree across regions. Regional configuration selects hosts, certificates and capacity. No regional code forks.

Keep framework versions, generators, identity providers and storage engines replaceable. A change to a public contract, trust boundary or dependency direction needs an explicit decision recording its rationale, compatibility impact, migration and rollback. Security fixes must remain possible.

## Structure

```text
apps/
  backend/       Laravel Go application
  web/           Next.js application
  desktop/       Electron application
  mobile/        Capacitor application
packages/
  ui/            React layouts, components and design tokens
  core/          Shared client logic, hooks and utilities
  types/         Shared non-generated TypeScript types
  api-client/    Generated API types/client and transport adapters
  validation/    Shared runtime validation where needed
  platform/      Shared device capability interfaces
  config/        Shared tooling configuration
contracts/
  openapi.yaml   API specification
infrastructure/
  docker/        Container build files (Go, Node, Nginx, database)
  nginx/         Public reverse-proxy configuration
  scripts/       Version bump and terminal UI helpers
docs/            Technical documentation
```

Create directories only when they have a purpose. `packages/ui` ships with the template: layouts (`AppShell`, `Sidebar`, `Page`) and components (`DataTable`, `Notice`, `Panel`, `Field`, `Button`). Pass nav items, brand and footer from the app; `ui` has no product-specific routes or labels. Icons come from [Heroicons](https://heroicons.com/) (`@heroicons/react`), the Tailwind team's icon set. Import layouts from `ui`. Add `core`, `types`, `api-client`, `validation`, `platform` and `config` when they have a consumer. The backend is a modular monolith by default; split services only for demonstrated requirements.

`trong new` copies this tree to the project root. The command stays in the TRONG repository.

## Runtime boundaries

All clients follow one path for TRONG API requests.

```mermaid
flowchart TD
    W[Browser] --> C[Shared TypeScript client]
    D[Electron] --> C
    M[Capacitor] --> C
    S[Next.js SSR] --> C
    C -->|/api/*| N[Nginx]
    N --> G[Private Go API]
```

The client runs in the caller's runtime. Browser code uses same-origin `/api`. Packaged apps and SSR configure an absolute HTTPS base URL ending in `/api` on Nginx. Use platform adapters for credentials and transport. For SSR, isolate credentials per request and forward only those needed for the current user.

Nginx routes API requests to Go without passing through Next.js. It keeps the upstream private, but users can inspect and replay public requests. Go verifies the user and permissions for each protected resource. A proxy certificate authenticates the proxy only.

## Responsibilities

- **Go backend:** Laravel Go application in `apps/backend` (official module `app`: migrations, models, routes, commands, jobs, listeners, services, tests). Authoritative domain rules, authentication, persistence, transactions, integrations and background processing. The public UI is Next.js in `apps/web`, not Inertia. Nginx serves Next.js at `/` and proxies `/api` and `/up` to Laravel Go. `/console` is a localhost-only Next.js dashboard (Dashboard, Containers, Database, Queue, Users). Its JSON lives at `/api/console` and is proxied to Laravel Go. Nginx denies both from non-local addresses.
- **Next.js / Node.js:** page rendering, page routing and server-side data fetching. Do not duplicate backend business rules or access backend persistence directly.
- **Electron:** main process owns privileged OS operations; preload exposes a narrow typed interface; renderer owns presentation and interaction.
- **Capacitor:** native container and plugins for mobile capabilities. No local Node.js server is required.
- **React / TypeScript / Tailwind CSS:** portable UI, client-side state, presentation and interaction. Client validation improves UX but cannot replace backend validation.

## Dependency boundaries

- Application entry points compose routing, platform capabilities and the API client. Shared React features call typed operations through hooks or injected interfaces. Presentation components accept data and callbacks.
- Keep generated transport code independent of React, Node.js and device SDKs. Inject base URL, credentials, cancellation and transport at the application boundary. Never derive a privileged destination from request headers or user input.
- Use browser fetch for ordinary renderer requests. Electron main and native plugins handle narrowly scoped device operations. Never expose a general HTTP relay. For proof-of-possession or keys that must stay outside JavaScript, expose a constrained operation with fixed destination, method and validated input. Keep the same client interface and Nginx route.
- Go owns domain modules and transaction boundaries. Keep HTTP and framework bindings at their edges. Workers use the same application logic in-process. Scheduled work needs one owner or coordinated execution across replicas.
- Enforce an acyclic package graph in CI. Build each target without installing unrelated native SDKs. Keep one JS workspace lockfile and Go module metadata with the backend.

Applications may import shared packages. Shared packages must not import application code. Keep `ui` independent of platform SDKs and application-specific business logic. Keep reusable interfaces separate from platform implementations; do not bundle Node-only code into browser or mobile targets.

Generated API types belong in `api-client`. Do not maintain duplicate handwritten representations of the same API schemas. `types` is for independent shared types.

## Frontend state

Use TanStack Query (`@tanstack/react-query`) for server data across web, desktop and mobile. Shared query and mutation hooks in `packages/core` call the generated client in `packages/api-client`. Keep that client independent of React and TanStack Query.

Keep UI state and unsaved form edits local with `useState` or `useReducer`. Use Context for shared settings and the URL for shareable filters, sorting and pagination. Derive totals from current inputs. Avoid copying query results into another global store. Background refreshes must preserve unsaved edits.

Keep the query cache in memory by default. Scope it to the active user and tenant. On logout or account changes, cancel outstanding reads and discard the previous cache before rendering the new session. Isolate SSR query clients per request. Go remains authoritative for permissions and business decisions.

## When to extract a package

Keep single-use logic in its owning feature. Sharing one React form across three targets does not by itself require another package.

| Example | Owner |
|---|---|
| Highlight an empty quantity field after blur and show errors | React form |
| Parse a positive integer in both an order form and a CSV import | Extract a pure function into `packages/validation` when reused |
| Check the shape of an HTTP response at runtime | API client boundary using contract-derived checks where available |
| Check stock, permissions, current price and every submitted value | Go, even if the client already checked it |
| Save an invoice PDF from the same React action on different devices | Feature requests a save operation. App adapters supply browser download, Electron save dialog or native share sheet |

Keep validation functions independent of rendering and network calls. Return structured issues so each UI can decide when and how to show them. Avoid duplicating generated schemas or domain rules.

Start a platform capability next to its consumer. Extract a narrow interface into `packages/platform` when shared. Model cancellation and unavailable capabilities explicitly. Keep SDK imports and privileged implementation in the respective apps. Do not wrap standard browser APIs that already work identically across supported targets.

## API contracts

The OpenAPI specification describes endpoints, request and response schemas, security requirements and errors. Use contract-first development. The authoritative entry point is `contracts/openapi.yaml`. Split larger contracts into referenced files with `$ref` as needed. Derive TypeScript types and the client from this specification. Any generated Go request and response types must use the same source. Keep persistence models separate.

For API changes: update the authoritative contract and implementation, regenerate clients, check compatibility and test affected consumers. Runtime input validation and authorization are required even when generated types are available. Use a documented representation for IDs, dates and monetary amounts; do not assume arbitrary Go 64-bit integers or exact decimals can be represented safely by JavaScript numbers.

Use `/api` once in the server base URL and relative operation paths beginning with `/` (e.g. `/products`). Test the generated URL against every runtime. Preserve operation IDs and additive compatibility across independent releases. Introduce a parallel version under `/api` for incompatible changes until supported clients migrate.

Document streaming event schemas, authorization, reconnect and replay separately where OpenAPI does not describe the protocol. Keep realtime traffic under the same API namespace. Native sign-in redirects and OS facilities are separate from TRONG data requests.

## Data and security

Follow the [security model](SECURITY.md) for all targets.

Databases are owned by the backend. `trong new` selects PostgreSQL or MySQL, writes `infrastructure/docker/db.yaml`, and sets `DATABASE_URL` for Laravel Go. Cache and storage beyond that are optional infrastructure, not independent sources of business authority. Offline clients may maintain local state, but synchronization and conflict rules must be explicit when implemented.

Keep secrets server-side. Enforce access control in Go for every protected operation. Use HTTPS for network traffic in deployed environments. Select session/token storage appropriate to each platform.

## Open decisions

- OpenAPI generator selection and scope of Go type generation.
- Project-specific data services, enabled sign-in providers, assurance requirements and deployment targets.

Do not treat these as settled implementation choices.
