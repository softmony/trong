# Development

## Current status

These documents define a TRONG project. `trong new` copies this tree to the project root. Start the stack from the [project README](../README.md). The web app is Next.js with Tailwind CSS in `apps/web`. Shell UI helpers live in `infrastructure/scripts/ui.sh`. This guide is the longer workflow; commands below that are not in the README are still design notes.

## Environment

Pin Go in `infrastructure/docker/backend.Dockerfile` and Node.js in `infrastructure/docker/node.Dockerfile`. Do not rely on host Node or npm; `trong new` and Compose run them in Docker. Use a supported stable release by default and document any preview dependency.

Docker is preferred for local backend infrastructure such as databases and caches. `docker compose up --build` from the project root starts Nginx on `127.0.0.1:$PORT`, serves the exported Next.js app, proxies `/api` and `/up` to a compiled Laravel Go application, and starts the relational database chosen at `trong new` (PostgreSQL or MySQL). The `migrate` service runs `./backend migrate --force` once the database is healthy. The database is on the Compose network only; its port is not published. On startup Compose merges each app's `.env.example` into a root `.env` without changing keys that are already set. `trong new` runs `npm ci`, `npm run build -w web`, and `go mod tidy` via `docker compose --profile tools run --rm`. For day-to-day work, `docker compose -f compose.yaml -f compose.dev.yaml up --build` mounts the tree and rebuilds on save. From `apps/backend`, `go test ./...` and `go run .` can use a Go toolchain in Docker or on the host. Native desktop and mobile tooling can run on the host. iOS builds require supported Apple tooling; Android builds require the appropriate Android SDK and Java tooling.

Open `http://127.0.0.1:$PORT/console` on the same machine for the operator dashboard (README, tables, queue, users). Nginx refuses that path from other addresses.

## Workspace management

Use [npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces/) for JS and TypeScript packages, one root `package-lock.json` and [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/) for clean builds. Workspaces are `apps/web` and `packages/ui`. Import layouts and components from `ui`. Declare dependencies in each consuming package even if installed at the root. Keep Go modules independent.

## Project setup

1. Select the application targets required by the project.
2. Install dependencies using the committed lockfiles and the workspace tools above.
3. Create local configuration from documented example files; keep real credentials outside version control.
4. Start required infrastructure, initialize the database and apply migrations.
5. Generate API clients from the authoritative OpenAPI source.
6. Start the backend and required application targets.
7. Verify API access through Nginx from each target. Check that unknown API paths return API errors instead of HTML and unauthorized requests are denied.

Exact commands, prerequisites and environment variables must be added once these steps are implemented. Do not create empty packages or services just to match the reference tree.

## Daily workflow

1. Inspect existing implementations and applicable documentation.
2. Make changes in the owning application or shared package.
3. For HTTP API changes, edit and validate the OpenAPI contract first. Check compatibility, regenerate affected types and clients, then implement and test the Go behavior against the contract.
4. Run relevant checks and update tests and documentation.
5. Review the diff for unrelated changes, secrets and unintended generated files.

## Testing baseline

| Scope | Default | Evidence |
|---|---|---|
| Go domain and HTTP | Standard `testing`, `go test` and [httptest](https://pkg.go.dev/net/http/httptest) | Rules, permissions, input errors and HTTP responses |
| Persistence | Go integration tests against the selected database engine | Transactions, constraints and migrations |
| Shared TypeScript and React | [Jest and React Testing Library](https://nextjs.org/docs/app/guides/testing/jest) | Pure functions and observable interactions |
| Web end to end | [Playwright](https://nextjs.org/docs/app/guides/testing/playwright) through Nginx | Critical flows on Chromium, Firefox and WebKit, including server-rendered pages |
| API compatibility | OpenAPI validation and consumer tests | Generated client works against Go and previous supported clients remain compatible |
| Installed applications | Smoke tests of packaged builds on supported operating systems | Sign-in redirects, credential storage, permissions and native adapters |

These tools are project defaults. Keep acceptance scenarios independent of runner APIs. Browser emulation cannot verify native behavior. See [release verification](VERIFICATION.md).

## Quality checks

Use repository-defined scripts when available. Typical checks once tooling exists:

| Area | Check |
|---|---|
| Go | `gofmt`, `go vet ./...`, `go test ./...` from the relevant Go module |
| TypeScript | Type checking with `tsc --noEmit` or the configured project command |
| Frontend | Lint, component/integration tests and production build |
| OpenAPI | Specification validation, regeneration and compatibility checks |
| Infrastructure | Configuration validation and dependency security checks |
| Desktop/mobile | Target-specific builds and smoke tests when supported |

Do not claim a check passed if the necessary tools, configuration or target are missing.

## Documentation

Keep README focused on the stack definition and actual quickstart. Maintain architecture and coding conventions in their respective documents. Keep `AGENTS.md` concise and link to detailed rules rather than duplicating them.

## One-action local start

Design target only. From a clean checkout with Docker Compose available, one documented action starts a working local web application through Nginx. The default profile includes web assets, Go and the database selected at `trong new`. Redis, workers, SSR and native toolchains must not be mandatory for a minimal static web project.

1. Check prerequisites, project identity and port conflicts before mutation. Isolate volumes and networks per checkout.
2. Build from pinned inputs, generate the client and create missing local-only secrets without overwriting existing files. Never require production credentials.
3. Start dependencies with readiness checks. If needed, run pending migrations once under a lock. Stop on failure and report a safe recovery action.
4. Bind only the local frontend to loopback. Verify the web page and a real API round trip through Nginx before reporting success. Support a local secure context for browser authentication.
5. Print the URL, health summary and stop instructions. Repeat startup without data loss. Make destructive reset a separate explicit action.

Native builds and production provisioning have separate prerequisites. Keep local secrets, sample users and development trust settings out of release artifacts.

Reference: [Compose startup ordering](https://docs.docker.com/compose/how-tos/startup-order/).
