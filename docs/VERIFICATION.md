# Architecture acceptance tests

These are planned checks. No runtime results exist yet. Run applicable cases on built artifacts and record the commit, environment, commands, observed outcomes and unresolved risks. A skipped case requires an explicit reason.

## Before accepting the first boilerplate release

| Exercise | Pass condition |
|---|---|
| Clean checkout, second startup, second checkout, occupied port, failed migration | One local action reaches a usable page and Go response. Repetition preserves data. Checkouts remain isolated. Failure gives actionable diagnostics without destructive reset. |
| Build web, desktop and mobile independently | Shared feature uses the same typed operation. No Node-only imports in browser bundles, no generic IPC proxy, no unrelated native SDK required. |
| Edit a record during background refresh, save it and revisit the list | Unsaved edits survive refresh. Detail and list views reflect the saved change. |
| Switch accounts or tenants during an in-flight query | Late responses cannot populate the new session or expose previous data. |
| Validate specification and regenerate | No client drift. Test the Go implementation against schemas, auth failures and previous supported clients. |
| Run all three layouts with identical app artifacts per target | Only frontend ports reachable publicly. API path and query preserved. Unknown API routes return API errors. Test encoded separators, dot segments, duplicate slashes and spoofed forwarding headers. |
| Invalid client certificate, wrong upstream hostname, expired certificate, key rotation | Invalid peers fail closed. Rotation succeeds and revoked peers cannot reconnect. |
| Enable Microsoft, Google and Apple individually, together and all disabled | Local login remains independent. Each enabled provider completes sign-in. Reject replayed callbacks, unauthorized tenants, wrong audiences and automatic linking by email. |
| Change object ID, tenant, role and protected fields. Replay after logout on a second site. | Go denies each unauthorized action. No data crosses accounts. Global quotas survive site changes. |
| Cross-site mutation, hostile origin, concurrent SSR users, cache replay | CSRF attempts fail. No credential forwarding to untrusted hosts. No personalized content in shared caches or another response. |
| Inspect packaged assets and storage. Simulate hostile IPC, redirect interception and missing secure storage. | No embedded service secrets. Unauthorized operations and untrusted redirects fail. No plaintext fallback. |
| Drop response after commit, switch region, repeat concurrently | One durable effect and consistent outcome. Different payload with same key rejected. |
| Drain site during rollout and reconnect streams | Existing session continues on another frontend. Older assets remain available. Streams reauthorize and recover by cursor or fresh snapshot. |
| Disconnect central backend, exhaust pool, restore backup | Requests fail within budget without retry storms. No false success. Recovery meets agreed data loss and downtime limits. |

## Performance evidence

Before testing, define expected concurrency, realistic data sizes, target regions, p95 and p99 latency budgets per user action, acceptable error rate and resource limits. Record throughput, response bytes, CPU, memory, connection waits and query counts. Compare cold and warm runs with identical datasets and load. Include list/search, authenticated writes, report generation and streaming where enabled.

Measure browser-to-frontend, frontend-to-Go and Go-to-storage separately with correlated request IDs. Compare single-host, split and regional runs at normal load and saturation. Repeat with injected latency and loss. Verify overload recovery. Treat a faster static page and slower authenticated workflow as separate results.

## Release evidence

Check dependency advisories, Go vulnerability scans, secret scans, immutable build provenance and native signatures. Verify least privilege, backups, rollback and supported client versions. Review [security controls](SECURITY.md) against the project's threat model. Re-run affected cases after framework, proxy, authentication or topology changes.
