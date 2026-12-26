# PR #1004 — auth login flow (no UI surface change)

The Next.js sign-in screen and layout are unchanged. This fix changes **server-side** behavior when `Demo=false` and SAML is not configured.

## Before

```text
Browser → GET /api/auth/login (anonymous)
       → 302 Redirect to /Auth/Login?returnUrl=…
       → MVC pipeline resolves Saml2Configuration (not registered in Negotiate deployments)
       → 500 / configuration exception
```

Representative failure (Negotiate-only environment):

![Before — redirect into SAML MVC login that fails without Saml2 DI](before-negotiate-login-failure.svg)

## After

```text
Browser → GET /api/auth/login (anonymous)
       → Challenge Negotiate (401 + WWW-Authenticate: Negotiate)
       → Windows integrated auth completes
       → Resume GET /api/auth/login?returnUrl=… (authenticated)
       → Redirect with login code → session JWT (same as other non-demo paths)
```

Representative success path:

![After — Negotiate challenge then JWT issuance](after-negotiate-login-flow.svg)

## Manual check on `:3001` (Demo / SAML deployments)

Local frontend on port 3001 typically runs with **Demo** or **SAML** enabled, so you will not see a Negotiate challenge there. Validate this PR with unit tests and a Negotiate-configured backend host.