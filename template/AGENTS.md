# Agent instructions

## Scope

These instructions apply throughout the project. Follow more specific instructions in nested `AGENTS.md` files when present.

Read [README.md](README.md) and consult the relevant documentation before making changes:

- [Architecture](docs/ARCHITECTURE.md): boundaries, responsibilities and API contracts.
- [Conventions](docs/CONVENTIONS.md): coding, testing and security rules.
- [Development](docs/DEVELOPMENT.md): local workflow and verification.
- [Security](docs/SECURITY.md): trust boundaries and platform credentials.
- [Verification](docs/VERIFICATION.md): evidence required before release.
- [Deployment](docs/DEPLOYMENT.md): build and release requirements.

## Repository status

This project was prepared with `trong new`. The tree includes `apps/backend` (Laravel Go) and `apps/web` (Next.js). Do not assume that other application directories, generated clients or extra CI pipelines exist. Inspect the repository before using them.

## Rules

- Route TRONG API calls through the shared TypeScript client and Nginx at `/api`. Do not expose the Go listener or add a Node.js proxy. Keep `/console` and `/api/console` behind the Nginx localhost allow-list.
- Preserve one monorepo across all deployment layouts. Treat the stable boundaries in the architecture guide as design decisions. Keep local startup independent of optional targets.
- Keep changes within the requested scope. Preserve unrelated work.
- Prefer existing implementations, shared components and established patterns. Do not add dependencies or architectural layers without a concrete reason.
- Keep authoritative business rules, authorization and persistence in the Go backend. Node.js handles frontend-specific server operations only.
- Keep shared TypeScript and React packages independent of application targets. Isolate platform-specific code behind adapters.
- Put reusable layouts and components in `packages/ui` and import them as `ui`. Pass nav items, brand and footer from the app; do not hardcode product routes in `ui`. Next.js routing (`usePathname`, `next/link`) stays in the application adapter. Use Heroicons for icons.
- For HTTP API changes, update the OpenAPI contract first, then synchronize the Go implementation and generated clients. Never edit generated code by hand.
- Maintain strict TypeScript checks. Do not bypass compiler, linter or test failures with suppressions, unsafe casts or weakened configuration.
- Validate untrusted data at runtime. Never expose secrets or privileged platform APIs to untrusted clients.
- Add or update tests for changed behavior. Run applicable checks using the repository's actual scripts and report anything that could not be verified.
- Update relevant documentation when architecture, contracts, commands or conventions change. Avoid duplicating detailed rules across documents.
- Do not silently choose unresolved frameworks, generators, package managers or infrastructure components. Document material choices and obtain maintainer approval when they exceed the task scope.
- Do not commit credentials, destructive migrations or unrelated generated artifacts. Do not push directly to protected branches or merge a pull request unless explicitly instructed.

## Completion

Summarize changes, tests performed and any limitations or outstanding decisions. Do not claim successful checks that were not run.
