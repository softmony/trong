# Conventions

Use existing project conventions first. These defaults apply when a new implementation has no established pattern.

## General

- Prefer simple, explicit code and meaningful names over speculative abstractions.
- Organize code around responsibilities and cohesive features.
- Reuse existing code before introducing dependencies or new shared packages.
- Keep public interfaces small; document non-obvious decisions and constraints.
- Use English for source identifiers, technical documentation and commit messages.
- Keep changes focused. Separate unrelated refactoring from feature work.

## Go

- Follow standard Go naming and formatting; use `gofmt`.
- Handle errors explicitly; wrap errors with useful context without exposing internal details to API consumers.
- Propagate cancellation and deadlines through request-bound operations.
- Keep domain rules separate from HTTP transport and external integrations where useful.
- Use transactions for operations that must succeed atomically.
- Bound concurrency and manage goroutine lifecycles. Avoid unnecessary concurrency.
- Test domain rules, authorization and failure cases.

## TypeScript and React

Use strict TypeScript settings, including `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, where applicable to the target configuration.

- Avoid `any`, unsafe assertions and compiler suppressions; narrow `unknown` before using it.
- Validate untrusted data at runtime at the appropriate boundary.
- Use typed component props and keep rendering separate from platform integrations.
- Reuse shared components and hooks. Keep platform-specific routing and SDK calls in adapters or application code.
- Use Tailwind CSS and shared design tokens by default. Use custom CSS where simpler.
- Use Heroicons (`@heroicons/react`) for UI icons. Tailwind CSS itself has no icon set.
- Support keyboard interaction, semantic markup and accessible form labels.
- Use complete statically discoverable Tailwind class names or explicitly configure required sources; do not build arbitrary utility names dynamically.
- Handle loading, empty and error states where relevant.

### TanStack Query

- Include all inputs that affect the result in query keys, including filters, sort order and pagination. Keep secrets out of keys.
- Choose freshness per resource. Use explicit refresh or events for time-sensitive data. After a successful mutation, update or invalidate affected detail and list queries.
- Forward cancellation through the API client. Coordinate retries with the transport and never automatically replay unsafe writes.

## API and persistence

- Use the established OpenAPI contract and generated client rather than inventing parallel request models.
- Preserve compatibility for deployed clients or explicitly plan breaking changes.
- Validate requests and enforce access control in the backend.
- Use parameterized queries and reviewed migrations. Never modify already-applied migrations without an explicit migration strategy.
- Use pagination for potentially large collections. Optimize queries using measured evidence.
- Never expose internal errors, credentials or sensitive data in API responses or logs.

## Desktop and mobile

Electron renderers must not have unrestricted Node.js access. Enable context isolation and sandboxing unless a documented, reviewed requirement prevents it. Expose only necessary preload methods, validate IPC inputs and verify the sender where relevant.

Use platform-appropriate secure credential storage. Request only required device permissions. Do not assume web, desktop and mobile share identical lifecycle or navigation behavior.

## Tests and changes

Test behavior rather than implementation details where practical. Cover changed behavior and relevant failure or authorization cases. Run existing checks before submitting changes. Do not remove tests or weaken quality checks to make a change pass.

Use focused commits and describe the reason for non-obvious changes. Keep generated artifacts consistent with the chosen generation workflow.
