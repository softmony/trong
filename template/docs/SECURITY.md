# Security model

Treat clients, installed apps, network inputs and forwarded headers as untrusted. A user can reproduce every public request. A compromised frontend can act within user sessions. Regional proxies terminate TLS and can see plaintext. Only deploy them in approved locations and trust domains. Geographic routing alone cannot guarantee residency.

## Trust boundaries

| Boundary | Required controls | What this does not prove |
|---|---|---|
| Client to Nginx | HTTPS, approved hosts, bounded requests, TLS certificate validation | User identity or authorization |
| Nginx to Go | Restricted local socket or private host network on one machine. Across hosts use mTLS with verified upstream name, trusted CA and distinct revocable proxy identities | User identity, tenant or permission |
| Go to application data | Authenticate each protected operation, enforce tenant, object, action and field permissions, default deny | Correctness of client-supplied ownership or price |
| Go to external services | Scoped credentials, approved destinations, redirect checks, timeouts and egress limits | Safety of returned data |

Strip client-supplied identity and proxy headers at the first trusted hop. Rebuild forwarding metadata from the actual connection and explicitly trusted upstreams only. Reject unexpected hosts and ambiguous paths. Go must accept proxy metadata only from known peers. Keep administrative, debug, metrics and readiness endpoints off public routes. `/console` and `/api/console` are operator pages: Nginx allows loopback and RFC1918 (Docker NAT makes the browser's packets arrive from the bridge) and denies everything else. Compose still binds the public port to `127.0.0.1`. Do not publish that port on a public address without tightening the allow-list. The local backend mounts the Docker socket read-only so Console can list containers; that is host-root equivalent and is for loopback use only.

Apply cheap request limits at each frontend. Enforce account, tenant and expensive-operation limits centrally in Go across all regions. Bound bodies, decompression, queries, queue depth and concurrent streams. Log access decisions and security events without tokens, cookies, request bodies or sensitive query strings. Restrict audit access and define retention.

## Sign-in and interoperability

Use [OpenID Connect](https://openid.net/specs/openid-connect-core-1_0.html) for federated sign-in and OAuth 2.0 for delegated access. Use authorization code flow with PKCE S256 for providers that support it. Require PKCE for native public clients. Follow [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html). Keep the provider replaceable. A local web login can issue the same Go session without operating an OAuth server.

Support [Microsoft](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols), [Google](https://developers.google.com/identity/openid-connect/openid-connect) and [Apple](https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web/) as independently enabled sign-in options. No external provider or identity broker is required for local web login. Use one Go sign-in flow and keep provider differences at its boundary.

- Configure permitted Microsoft tenants and account types per project. Validate the issuer against that policy.
- Request only the Google identity scopes needed for sign-in. Ask separately for access to other services.
- Configure Apple's Services ID and associated primary App ID for web sign-in. Keep signing keys in Go. Test cross-site POST callbacks with the selected cookie policy. Bind each callback to a short-lived, single-use login transaction without weakening normal session cookies.
- Map validated identities to the same internal user model. Never merge accounts based solely on a matching email. Require proof of control before linking. Never accept a provider token for another service as a TRONG API credential.

For web SSO, Go handles the callback through Nginx, verifies the response and creates the browser session. Keep provider tokens server-side. Bind callbacks to the initiating login, validate state and nonce, and verify ID token signature, issuer, audience and expiry with a maintained library. Identify an external account by issuer and subject together. Keep account linking explicit.

For native OAuth, use separate public client registrations per platform. Accept only access tokens intended for the TRONG API. Support the selected issuer's validation mechanism (local verification for signed JWTs or authenticated introspection for opaque tokens). Resolve both sessions and tokens to the same internal principal and enforce the same Go policies.

## Browser and SSR

- Default to an opaque, revocable Go session shared across frontends. Use a host-only `__Host-` cookie with Secure, HttpOnly, Path=/ and explicit SameSite policy. Rotate on login and privilege changes. Enforce idle and absolute expiry, revocation and logout centrally.
- Protect cookie-authenticated mutations with backend CSRF validation and trusted origin checks. Keep GET free of business mutations. CORS controls browser access, not authorization. Web uses same-origin requests. Allow only explicitly required packaged origins, methods and headers. Reject wildcard credential policies and blanket trust of null origins.
- Use a restrictive CSP, safe rendering and framing restrictions. Test hashes for static assets or per-response nonces for dynamic pages. HttpOnly limits cookie extraction but injected code can still issue requests. Keep secrets and session identifiers out of browser storage.
- SSR receives web cookies. Forward only required credentials to a fixed trusted Nginx endpoint, isolate state per request and prevent cross-origin credential redirects. Disable shared caching of personalized HTML, server component payloads and API responses at every layer. Never serialize private credentials into hydration data. Avoid renewing sessions during SSR unless cookie updates reach the browser.
- Keep provider secrets and third-party tokens in Go. If an identity provider requires a confidential client, Go can handle the callback and issue the web session. Do not put secrets in frontend build variables.

## Installed applications

Treat Electron and Capacitor as public clients. A bundled secret is recoverable. For OAuth use the system browser, authorization code with PKCE S256, bound state, exact registered redirect validation and OIDC nonce validation where applicable. Validate issuer, audience, signature and lifetime in Go for signed access tokens. Never use ID tokens as API access tokens.

Keep refresh credentials in OS-protected storage. Require rotation with reuse detection or sender constraints. Fail closed if secure storage is unavailable. Use short-lived scoped access tokens in memory only when the threat model permits renderer access. For higher assurance keep credentials and signing keys outside the renderer and use restricted native operations as described in [Architecture](ARCHITECTURE.md#dependency-boundaries). A compromised renderer can still invoke exposed operations. Require independent confirmation for high-risk actions.

Bundle trusted UI locally. Restrict navigation, external links, plugins and permissions. Enable Electron sandboxing and context isolation, disable renderer Node integration and validate IPC sender, frame and payload. Use a controlled application origin. Verify actual origins and redirect handling on each platform. Sign packages and updates and reject invalid signatures.

## Higher assurance

For sensitive operations require fresh authentication, phishing-resistant MFA or transaction confirmation based on risk. Validate WebSocket origins, authorize subscriptions and messages and terminate expired sessions. Avoid durable credentials in stream URLs. Rotate certificates and secrets, rehearse proxy compromise and revoke affected sessions. If regional operators cannot be trusted with plaintext, review the TLS termination boundary before deployment.

Use [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) to define risk-based verification requirements. Track applicable controls and evidence per release. This design alone provides no certification.

### References

- [OWASP API risks](https://owasp.org/API-Security/editions/2023/en/0x11-t10/), [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [WebSockets](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html)
- [OAuth for native apps](https://www.rfc-editor.org/rfc/rfc8252.html), [OAuth security best practices](https://www.rfc-editor.org/rfc/rfc9700.html)
- [Electron security](https://www.electronjs.org/docs/latest/tutorial/security), [safeStorage limitations](https://www.electronjs.org/docs/latest/api/safe-storage), [Capacitor configuration](https://capacitorjs.com/docs/config)
