# HTTP Security Headers Deployment Guide

While `public/index.html` embeds a defense-in-depth `<meta http-equiv="Content-Security-Policy">` and `<meta name="referrer" content="strict-origin-when-cross-origin" />`, browsers only enforce certain security headers (`Strict-Transport-Security`, `frame-ancestors`, `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`, `Cache-Control`) when delivered as **HTTP response headers** by the serving reverse proxy, CDN, or ingress controller.

All production builds of `@HolimaX/beerbank` run with `INLINE_RUNTIME_CHUNK=false` so `script-src` operates cleanly without `'unsafe-inline'` or `'unsafe-eval'`.

---

## 1. Static Hosts (`public/_headers`)

`public/_headers` is copied automatically into `build/_headers` during `npm run build` and applies out-of-the-box on static hosts supporting `_headers` (e.g., Cloudflare Pages, Netlify).

---

## 2. Nginx Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name cd.example.com;

    root /var/www/html;
    index index.html;

    # TLS protocol hardening
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    # Production HTTP security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://www.google.com https://www.gstatic.com https://pagead2.googlesyndication.com; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self' data:; connect-src 'self' https://api.punkapi.com https://*.okta.com https://*.oktapreview.com https://www.google-analytics.com https://region1.google-analytics.com; frame-src 'self' https://www.google.com https://recaptcha.google.com https://*.okta.com https://*.oktapreview.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://*.okta.com https://*.oktapreview.com; upgrade-insecure-requests;" always;

    # Disable caching on authenticated and OAuth callback routes
    location ~ ^/(profile|implicit/callback) {
        add_header Cache-Control "no-store, no-cache, must-revalidate, private" always;
        add_header Pragma "no-cache" always;
        try_files $uri /index.html;
    }

    location / {
        try_files $uri /index.html;
    }
}
```

---

## 3. Apache HTTPD Configuration

```apache
<IfModule mod_headers.c>
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    Header always set X-Frame-Options "DENY"
    Header always set X-Content-Type-Options "nosniff"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
    Header always set Cross-Origin-Opener-Policy "same-origin-allow-popups"
    Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    Header always set Content-Security-Policy "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://www.google.com https://www.gstatic.com https://pagead2.googlesyndication.com; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self' data:; connect-src 'self' https://api.punkapi.com https://*.okta.com https://*.oktapreview.com https://www.google-analytics.com https://region1.google-analytics.com; frame-src 'self' https://www.google.com https://recaptcha.google.com https://*.okta.com https://*.oktapreview.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://*.okta.com https://*.oktapreview.com; upgrade-insecure-requests;"
</IfModule>

<LocationMatch "^/(profile|implicit/callback)">
    Header always set Cache-Control "no-store, no-cache, must-revalidate, private"
    Header always set Pragma "no-cache"
</LocationMatch>
```

---

## 4. AWS CloudFront Response Headers Policy (Terraform)

Integrators deploying to S3 + CloudFront (aligned with `Healthdash/CloudDash-Infra`) should attach an `aws_cloudfront_response_headers_policy` with:

- `strict_transport_security`: `access_control_max_age_sec = 31536000`, `include_subdomains = true`, `preload = true`, `override = true`
- `content_type_options`: `override = true` (`nosniff`)
- `frame_options`: `frame_option = "DENY"`, `override = true`
- `referrer_policy`: `referrer_policy = "strict-origin-when-cross-origin"`, `override = true`
- `content_security_policy`: set to the CSP string above (`override = true`)
- Custom headers: `Permissions-Policy` and `Cross-Origin-Opener-Policy`

---

## 5. Extending CSP for Custom Okta / PCD API Origins

When an integrator configures a custom `REACT_APP_OKTA_ISSUER` domain (outside `*.okta.com`) or a custom `REACT_APP_PCD_PATH` gateway origin, append that exact `https://` origin to `connect-src` (and `frame-src` / `form-action` for custom Okta domains) in the deployment HTTP header configuration rather than relaxing `default-src` or adding `'unsafe-inline'` to `script-src`.
