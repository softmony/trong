# Deployment

This document defines deployment principles for the intended boilerplate. Hosting, build pipelines, release scripts and environments have not yet been selected or implemented.

## Application targets

| Target | Distribution |
|---|---|
| Go backend | Compiled binary or container image |
| Next.js web | Node.js runtime/container, or static output where compatible |
| Electron desktop | Platform-specific packaged application |
| Capacitor mobile | Native iOS and Android application builds |

Build and release only the targets required by the project. Shared packages are built or bundled according to the consuming application's configuration.

## Backend and web

- Pin runtime and dependency versions for reproducible builds.
- Build immutable release artifacts; do not install dependencies or compile application code on production startup unless specifically justified.
- Inject environment-specific configuration and secrets securely at runtime or through the appropriate build mechanism. Never embed server secrets in frontend bundles.
- Terminate public HTTPS at Nginx. Forward `/api` and `/api/*` to Go with the path and query intact. Keep API errors out of the web fallback. Serve other paths from static files or Next.js.
- Bind Go to loopback or a private interface. Across data centers, restrict ingress to the proxy and use mutually authenticated TLS with upstream hostname verification. Measure inter-site latency.
- For cross-origin renderer or WebView requests, explicitly allow required origins and preflights. Test credential handling on each platform. Protect cookie-authenticated state changes against CSRF.
- For streaming endpoints, configure buffering and timeouts per route. Forward upgrade headers for WebSockets.
- Run services with least privilege. Configure timeouts, graceful shutdown, health checks and structured logging as appropriate.
- Use persistent storage and tested backups for stateful services.
- Review database migrations for compatibility and execute them through a controlled process. Plan rollback or forward recovery before deployment.
- Monitor deployed services and verify health after rollout.

## Desktop and mobile

Use target-specific packaging and signing. Distribute builds through the appropriate channels. Keep signing credentials outside source control. Configure API endpoints and supported environments explicitly.

Desktop and mobile clients may remain installed after a backend release. Maintain API compatibility across supported client versions and plan migrations or forced updates only when necessary.

## Release checks

- Relevant tests and static checks pass.
- OpenAPI contracts and generated clients are synchronized.
- Release artifacts are built and verified for their intended targets.
- Dependency/security checks are reviewed.
- Configuration, migrations and rollback plans are reviewed.
- Post-deployment smoke checks are performed where applicable.

Record the actual deployment commands, environments and recovery procedures when selected. Do not treat this guide as executable deployment automation.

## Deployment layouts

| Layout | Public frontend | Private backend | Failure boundary |
|---|---|---|---|
| Single server | Nginx serves static web or forwards pages to local Next.js | Go on a restricted socket, loopback or isolated container network | Host loss stops both |
| Split | Nginx and web on frontend host | Go on separate host, verified mTLS between hosts | Link loss interrupts API access |
| Regional frontends | Same hostname and compatible assets on multiple Nginx sites | Each site connects to one logical Go backend over mTLS | Regional failover cannot repair a central outage |

Only publish frontend listeners. In containers, loopback belongs to the container. Use a dedicated internal network for separate containers and never publish Go or database ports. Keep frontend hosts off data networks. Place Go close to storage. Cross-site links require authenticated private connectivity, certificate rotation and tested revocation. Configure Nginx upstream verification, trusted CA, expected name, SNI and client certificate explicitly.

## Regional operation

- Route one stable HTTPS hostname through health-aware DNS or a managed traffic service. Use latency routing for speed or geographic policy for placement. Provide a permitted fallback for unmapped clients. DNS caches and persistent connections delay failover. Enforce residency independently.
- Keep frontends disposable. Store session and revocation state centrally. Never depend on sticky routing. Keep clocks synchronized. Retain hashed assets from active and previous releases across sites. Roll out compatible backend changes before clients and remove old fields only after retirement.
- Prefer static assets where supported. For replicated Next.js runtimes distribute the same build and deployment ID per release. Coordinate Server Function keys when used and cache invalidation when sharing cached content. Disable unsupported caching features until verified. Pin SSR to a trusted local Nginx route to avoid geographic DNS detours.
- Distinguish frontend liveness from end-to-end readiness. On central failure avoid moving all traffic repeatedly between healthy sites. Return bounded API failures, show a clear unavailable state and avoid reporting unconfirmed writes as successful.
- One physical backend remains a single point of failure. If availability targets require redundancy, replicate Go behind the same private service address, coordinate workers and provide data failover. Define recovery time and tolerated data loss, then test restore and failover.

## Performance and correctness

A nearby frontend speeds up static delivery. Every uncached API call still crosses the frontend-to-backend link. With warm connections, three sequential calls over an 80 ms inter-site round trip spend roughly 240 ms on that link alone. This is an illustration, not a benchmark. Measure complete user actions from each region.

- Reuse upstream connections. Avoid request waterfalls and duplicate hydration requests. Parallelize independent reads within limits. Supply coarse-grained Go queries for common screens, paginate lists and inspect query counts, indexes and pool wait time.
- Cache fingerprinted public assets aggressively. Default private responses to `Cache-Control: no-store`. Enable shared API caching only for reviewed public data with explicit keys and invalidation.
- Propagate cancellation, set deadlines within the caller's budget and bound database connections across all replicas. Keep streaming routes separate from ordinary request timeout and buffering policies.
- Choose one retry owner. Use limited backoff with jitter for transient, safe requests. Do not automatically replay unsafe writes at the proxy. For retryable mutations, reuse a client operation key across attempts and regions. Go binds it to principal, tenant, operation and payload, records the outcome atomically with the mutation and rejects mismatched reuse. Protect external side effects with durable delivery and downstream deduplication.

### References

[NGINX proxy directives](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) · [WebSocket upgrade](https://nginx.org/en/docs/http/websocket.html) · [Next.js multi-server guidance](https://nextjs.org/docs/app/guides/self-hosting) · [Static export limits](https://nextjs.org/docs/app/guides/static-exports) · [Latency routing](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html) · [Retry safety](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) · [Go connection management](https://go.dev/doc/database/manage-connections)
