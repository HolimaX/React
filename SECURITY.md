# Security Policy

## Supported Versions

The following versions of `@HolimaX/beerbank` (**Cloud Dashboard (CD) Foundation**) are actively supported with security and WCAG 2.2 AA/AAA updates:

| Version | Supported | Notes |
| ------- | --------- | ----- |
| `>= 0.1.42` | :white_check_mark: | Current release (React 18.3, Bootstrap 5.3.8, hardened security baseline, WCAG 2.2 AA/AAA) |
| `< 0.1.42` | :x: | Legacy releases; upgrade to `>= 0.1.42` |

## Architectural Security Safeguards

`@HolimaX/beerbank` is built as a secure public foundation aligned with CASA / MASA / OWASP application security practices for HealthDash integrators and Personalized Cloud Dashboard (PCD) hosts:

1. **Public Repository Sanitization**:
   - No hardcoded secrets, Okta client IDs, static AWS keys, private S3 bucket names, or live tenant IDs exist in source code or IaC templates.
   - Runtime configuration is parameterized via `.env.example` (never commit `.env` or repo-local `.npmrc`). Keep backend secrets and cloud access keys out of client-bundled `REACT_APP_*` variables.
2. **OAuth 2.0 / Okta OIDC & Session Hardening**:
   - Enforces Authorization Code + PKCE (`pkce: true`) with minimal profile scopes (`openid`, `profile`, `email`).
   - Stores Okta tokens in memory by default (`tokenManager.storage: 'memory'`, optionally `'sessionStorage'` via `REACT_APP_OKTA_TOKEN_STORAGE`; `'localStorage'` is disabled).
   - Enforces `SameSite=Strict` + `Secure` flags on consent cookies, `SameSite=Lax` + `Secure` on auth cookies, `Cache-Control: no-store` on authenticated health card fetches, and same-origin relative redirect validation on login callbacks.
3. **Input Validation, Output Encoding & CSP**:
   - Centralized security helpers (`src/utils/security.js`, exported as `securityUtils`) enforce HTML escaping, strict HTTPS URL validation, bounded search and path sanitization, prototype-key filtering, password length bounds (`12–128` characters), and active reCAPTCHA verification when a valid site key is configured.
   - Ships defense-in-depth Content Security Policy (`INLINE_RUNTIME_CHUNK=false` with no inline runtime scripts), `Referrer-Policy: strict-origin-when-cross-origin`, and reverse-proxy header templates (`public/_headers`, `docs/SECURITY_HEADERS.md`).
4. **PCD Tier Entitlement Verification (`verifyPcdAccess`)**:
   - Personalized Cloud Dashboard (`PCD`) Pro/Premium capabilities require verified Okta OIDC authentication with an active `PRO` or `PREMIUM` tier claim provisioned via the HealthDash Android companion application. Passing `{ tier: "PRO" }` to `myFunction()` without a verified Okta session is blocked and logged.
   - Client-side checks act as UI presentation guards only (`serverVerificationRequired: true`). Privileged PCD backend APIs must independently verify Okta JWT signatures and tier claims server-side.
5. **CI/CD & Dependency Hygiene**:
   - Automated CodeQL SAST, Gitleaks secret scanning, PR Dependency Review, `npm audit --omit=dev --audit-level=high`, CycloneDX SBOM generation, least-privilege workflow `permissions`, pinned 40-char GitHub Action SHAs, and `npm run security:check` run continuously.

## Reporting a Vulnerability

If you discover a security vulnerability within `@HolimaX/beerbank`, please report it responsibly by opening a private security advisory on the [HolimaX/React GitHub repository](https://github.com/HolimaX/React/security) rather than filing a public issue with exploit details. You can expect an initial acknowledgment within 72 hours.
