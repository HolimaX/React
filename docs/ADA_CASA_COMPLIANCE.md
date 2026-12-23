# Security Architecture & HealthDash Ecosystem Integration

## 1. Overview & HealthDash Ecosystem Scope

`@HolimaX/beerbank` (**Cloud Dashboard (CD) Foundation**) is the public open-source reference frontend and reusable dual-format NPM library (`dist/cjs`, `dist/esm`) for external integrators and the **HealthDash** ecosystem (aligned with the running `healthdash.lv` / **Personalized Cloud Dashboard (PCD)** tier and **HealthyMe** Android companion).

The security controls across the React SPA, reusable library exports, build pipeline, CI/CD workflows, and IaC templates are aligned with CASA / MASA / OWASP application security practices while keeping the template deployable as-is for partners and preserving original authorship (`Copyright (c) 2019-2026 Linards Liepins / HolimaX`, MIT license).

---

## 2. Implemented Security Controls Summary

| Area | Implementation in `@HolimaX/beerbank` (CD Foundation) | Key Files |
| :--- | :--- | :--- |
| **Authentication & Sessions** | Okta OIDC Authorization Code + PKCE (`pkce: true`), minimal profile scopes (`openid`, `profile`, `email`), in-memory token storage by default (`sessionStorage` supported via env; `localStorage` disabled), `SameSite` + `Secure` cookies, OIDC redirect login option, credential clearing from React state, generic login/registration error notices, 12–128 char password bounds, and active reCAPTCHA verification when configured. | `src/index.js`, `src/app.config.js`, `src/components/auth/LoginForm.js`, `RegistrationForm.js` |
| **Access Control & CD/PCD Boundary** | Fail-closed `<ProtectedProfileRoute>` redirecting unauthenticated `/profile` visitors to `/login`; strict `verifyPcdAccess` checking boolean auth state, own-property tier values, and Okta ID-token claim consistency while flagging `serverVerificationRequired: true` for backend JWT validation. | `src/App.js`, `src/components/auth/ProfilePage.js`, `src/utils/security.js` |
| **Input Validation & Encoding** | Centralized `securityUtils` (`escapeHtml`, safe `componentIdentityDescriptionAH`, strict HTTPS `sanitizeUrl`, same-origin `sanitizeRelativeRedirectUri`, search/pagination/path/S3-key sanitizers, prototype-key filtering in `myFunction`, XML escaping in sitemap generation). | `src/utils/security.js`, `src/actions/beerActions.js`, `src/generate-sitemap.mjs` |
| **Data & Transport Protection** | `credentials: 'same-origin'` + `cache: 'no-store'` + timeouts on `/api/health-cards`; `credentials: 'omit'` + `referrerPolicy: 'no-referrer'` on public catalog fetches; query/fragment stripping on social share URLs and log URLs; pathname-only analytics; HTTPS enforcement for external config/image URLs. | `src/App.js`, `src/actions/beerActions.js`, `src/components/home.jsx`, `public/_headers` |
| **Build, Headers & CI/CD Hygiene** | Redux DevTools disabled in production; `getGitInfo.js` strips local paths and remote git credentials; `INLINE_RUNTIME_CHUNK=false` + `GENERATE_SOURCEMAP=false`; CSP + `Referrer-Policy` in `public/index.html` + `public/_headers` + `docs/SECURITY_HEADERS.md`; CodeQL v4, Gitleaks, PR Dependency Review, `npm audit`, CycloneDX SBOM, pinned 40-char GitHub Action SHAs, and least-privilege workflow `permissions`. | `src/store.js`, `getGitInfo.js`, `package.json`, `scripts/security-check.js`, `.github/workflows/` |
| **Infrastructure Templates** | Parameterized S3 deploy script (`--sse AES256`), ephemeral Jenkins `.npmrc` credentials, IMDSv2 + encrypted EBS on EC2 Launch Templates, private EKS worker nodes + control-plane audit logs + encrypted state backend, scoped K8s RBAC and hardened pod `securityContext`, and `no_log: true` on Ansible cluster join tokens. | `deploy.sh`, `.jenkinsci/`, `.k8sconfig/`, `.ansibleconfig/`, `.terraformconfig/` |

---

## 3. HealthDash Ecosystem Alignment & CD/PCD Integration Contract

| Ecosystem Component | Integration & Alignment |
| :--- | :--- |
| **`HealthDash_GHOrg/CloudDash-Frontend-ReactJS` (PCD)** | Consumes `@HolimaX/beerbank` via dual CJS/ESM exports (`dist/cjs`, `dist/esm`). Inherits hardened `myFunction()`, `verifyPcdAccess()` (`serverVerificationRequired: true`), escaped `componentIdentityDescriptionAH()`, CJS/ESM-safe components, and `securityUtils`. |
| **`Healthdash/CloudDash-Infra`** | Aligned `.npmrc` publishing policy (user-level `~/.npmrc` `chmod 600` or ephemeral CI `NODE_AUTH_TOKEN`, never repo-local `.npmrc`), AWS CloudFront/Nginx/Apache/EKS security headers (`docs/SECURITY_HEADERS.md`), IMDSv2, encrypted EBS/state, private EKS workers, and scoped K8s RBAC. |
| **HealthyMe Android Companion** | Preserves `public/manifest.json` `protocol_handlers` (`web+cd`, `web+pcd`), `related_applications`, and Okta OIDC onboarding (`PRO`/`PREMIUM` claims verified via Okta). |
| **CD-Only Un-Restricted Features (`PLATFORMAPPS`, IaC, Man Pages)** | Preserves `PLATFORMAPPS` circuit-breaker, search, modal, and S3 fallback logic (with sanitized bucket/key handling and overridable `REACT_APP_S3_FALLBACK_SUFFIX`), Terraform/K8s/Ansible templates, and UNIX `man/beerbank.1` generation. |

---

## 4. Public Integrator Usability & Original Author Rights

- **Deployable As-Is**: Default cookie consent (`CD12_CookieAcceptv12022`), S3 fallback suffix (`mockuser_chart_sleep.json`), and HealthDash-aligned Terraform variables work out of the box while remaining overridable via environment variables.
- **Public Package Access**: `package.json` defaults `publish` access to public (`--access "${npm_package_config_publishAccess:-public}"`) for open integrator adoption.
- **Original Authorship Preserved**: Copyright (`2019–2026 Linards Liepins / HolimaX`), MIT licensing metadata (`package.json`, `public/manifest.json`), and commercial separation of the proprietary PCD tier remain intact.
