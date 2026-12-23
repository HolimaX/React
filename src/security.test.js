import fs from 'fs';
import path from 'path';
import {
  escapeHtml,
  componentIdentityDescriptionAH,
  sanitizeUrl,
  sanitizeRelativeRedirectUri,
  sanitizeSearchQuery,
  sanitizePositiveInt,
  sanitizePathSegment,
  sanitizeS3KeySegment,
  isValidS3BucketName,
  sanitizeShareUrl,
  sanitizeLogUrl,
  validatePasswordPolicy,
  sanitizePlainOptions,
  getAllowedTokenStorage,
  isValidGaMeasurementId,
  isValidRecaptchaSiteKey,
  verifyPcdAccess
} from './utils/security';

const rootDir = path.resolve(__dirname, '..');

describe('Client Security & Repository Hygiene Suite', () => {
  describe('HTML Escaping & Template Safety', () => {
    it('escapes HTML special characters in escapeHtml', () => {
      expect(escapeHtml('<script>alert("xss")</script>')).toBe(
        '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
      );
      expect(escapeHtml("`'&<>")).toBe('&#96;&#39;&amp;&lt;&gt;');
      expect(escapeHtml(null)).toBe('');
      expect(escapeHtml(undefined)).toBe('');
    });

    it('neutralizes raw HTML payloads in componentIdentityDescriptionAH while preserving safe output', () => {
      expect(componentIdentityDescriptionAH('v1.0.0', 'BeerCatalog')).toBe(
        '<div>v1.0.0</div><div>BeerCatalog</div><div><p>This functionality is not yet supported!</p></div>'
      );
      const xssOutput = componentIdentityDescriptionAH('<img src=x onerror=alert(1)>', '"><svg/onload=alert(2)>');
      expect(xssOutput).not.toContain('<img');
      expect(xssOutput).not.toContain('<svg');
      expect(xssOutput).toContain('&lt;img src=x onerror=alert(1)&gt;');
    });
  });

  describe('URL & Redirect Validation', () => {
    it('allows valid HTTPS URLs and blocks script, data, and cleartext HTTP URLs', () => {
      const jsProto = ['javascript', 'alert(1)'].join(':');
      expect(sanitizeUrl('https://images.punkapi.com/v2/keg.png')).toBe('https://images.punkapi.com/v2/keg.png');
      expect(sanitizeUrl(jsProto)).toBe('');
      expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
      expect(sanitizeUrl('vbscript:msgbox(1)')).toBe('');
      expect(sanitizeUrl('http://evil.example.com/img.png', { allowHttpLocalhost: false })).toBe('');
      expect(sanitizeUrl('http://localhost:3001/api', { allowHttpLocalhost: true })).toBe('http://localhost:3001/api');
      expect(sanitizeUrl('/assets/logo.png', { allowRelative: true })).toBe('/assets/logo.png');
      expect(sanitizeUrl('//evil.example.com/phish', { allowRelative: true })).toBe('');
    });

    it('blocks external and protocol-relative redirects in sanitizeRelativeRedirectUri', () => {
      expect(sanitizeRelativeRedirectUri('/profile')).toBe('/profile');
      expect(sanitizeRelativeRedirectUri('/user?tab=overview#top')).toBe('/user?tab=overview#top');
      expect(sanitizeRelativeRedirectUri('//evil.com/steal')).toBe('/');
      expect(sanitizeRelativeRedirectUri('/\\evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectUri('https://evil.com/phish')).toBe('/');
      expect(sanitizeRelativeRedirectUri(['javascript', 'alert(1)'].join(':'))).toBe('/');
    });
  });

  describe('Input, Path & S3 Key Sanitization', () => {
    it('sanitizes search queries, pagination numbers, and path segments', () => {
      expect(sanitizeSearchQuery('  IPA\u0000\u0007  ')).toBe('IPA');
      expect(sanitizeSearchQuery('a'.repeat(250)).length).toBe(100);
      expect(sanitizePositiveInt('3')).toBe(3);
      expect(sanitizePositiveInt('-5', 1)).toBe(1);
      expect(sanitizePositiveInt('abc', 1)).toBe(1);
      expect(sanitizePositiveInt('999999', 1, 1000)).toBe(1);
      expect(sanitizePathSegment('../../etc/passwd')).toBe('etcpasswd');
    });

    it('sanitizes S3 key segments and validates S3 bucket names', () => {
      expect(sanitizeS3KeySegment('User.Name@Example.com')).toBe('user_name-at-example_com');
      expect(sanitizeS3KeySegment('../../admin/secret')).toBe('adminsecret');
      expect(isValidS3BucketName('my-cd-telemetry-bucket-1')).toBe(true);
      expect(isValidS3BucketName('Invalid_Bucket')).toBe(false);
      expect(isValidS3BucketName('192.168.1.1')).toBe(false);
      expect(isValidS3BucketName('bad..bucket')).toBe(false);
    });
  });

  describe('Token, Query & Placeholder Filtering', () => {
    it('strips query parameters and fragments from social share URLs and log URLs', () => {
      expect(sanitizeShareUrl('https://cd.example.com/implicit/callback?code=secret&state=xyz#id_token=jwt')).toBe(
        'https://cd.example.com/implicit/callback'
      );
      expect(sanitizeLogUrl('https://user:pass@api.example.com/api/people?token=abc#frag')).toBe(
        'https://api.example.com/api/people'
      );
    });

    it('validates GA4 measurement IDs and reCAPTCHA site keys strictly', () => {
      expect(isValidGaMeasurementId('G-ABCD1234EF')).toBe(true);
      expect(isValidGaMeasurementId(['javascript', 'alert(1)'].join(':'))).toBe(false);
      expect(isValidGaMeasurementId('')).toBe(false);

      expect(isValidRecaptchaSiteKey(['$', '{REAPTCHA_SITE_KEY} # value?'].join(''))).toBe(false);
      expect(isValidRecaptchaSiteKey('your_recaptcha_site_key')).toBe(false);
      expect(isValidRecaptchaSiteKey('6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI')).toBe(true);
    });
  });

  describe('Auth, Token Storage & Entitlement Hardening', () => {
    it('enforces password length boundaries (12-128 chars)', () => {
      expect(validatePasswordPolicy('short123').valid).toBe(false);
      expect(validatePasswordPolicy('a'.repeat(129)).valid).toBe(false);
      expect(validatePasswordPolicy('ValidPassphrase12!').valid).toBe(true);
    });

    it('restricts Okta token storage to memory (default) or sessionStorage and blocks localStorage', () => {
      expect(getAllowedTokenStorage(undefined)).toBe('memory');
      expect(getAllowedTokenStorage('memory')).toBe('memory');
      expect(getAllowedTokenStorage('sessionStorage')).toBe('sessionStorage');
      expect(getAllowedTokenStorage('localStorage')).toBe('memory');
      expect(getAllowedTokenStorage('cookie')).toBe('memory');
    });

    it('strips prototype keys and protected fields in sanitizePlainOptions', () => {
      const payload = JSON.parse('{"__proto__":{"polluted":true},"constructor":"bad","version":"9.9.9","safeKey":"ok"}');
      const cleaned = sanitizePlainOptions(payload, ['version']);
      expect(cleaned.safeKey).toBe('ok');
      expect(cleaned.version).toBeUndefined();
      expect(Object.prototype.hasOwnProperty.call(cleaned, '__proto__')).toBe(false);
      expect(({}).polluted).toBeUndefined();
    });

    it('hardens verifyPcdAccess against non-boolean auth, prototype spoofing, and ID-token claim mismatch', () => {
      expect(verifyPcdAccess({ tier: 'PRO' }, { isAuthenticated: 'true' }).authorized).toBe(false);

      const inheritedUser = Object.create({ tier: 'PRO' });
      expect(verifyPcdAccess(inheritedUser, { isAuthenticated: true }).authorized).toBe(false);

      const mismatched = verifyPcdAccess(
        { tier: 'PRO' },
        { isAuthenticated: true, idToken: { claims: { tier: 'STANDARD' } } }
      );
      expect(mismatched.authorized).toBe(false);
      expect(mismatched.tier).toBe('UNVERIFIED');

      const validPro = verifyPcdAccess(
        { tier: 'PRO' },
        { isAuthenticated: true, idToken: { claims: { tier: 'PRO' } } }
      );
      expect(validPro.authorized).toBe(true);
      expect(validPro.serverVerificationRequired).toBe(true);
    });
  });

  describe('CI/CD Security & Repository Hygiene Verification', () => {
    it('pins all GitHub Actions to 40-char SHAs and declares top-level permissions', () => {
      const workflowDir = path.join(rootDir, '.github/workflows');
      const files = fs.readdirSync(workflowDir).filter(f => /\.ya?ml$/.test(f));
      expect(files.length).toBeGreaterThanOrEqual(4);

      for (const file of files) {
        const content = fs.readFileSync(path.join(workflowDir, file), 'utf8');
        expect(content).toMatch(/^permissions:\s*/m);
        const usesMatches = [...content.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)];
        expect(usesMatches.length).toBeGreaterThan(0);
        for (const match of usesMatches) {
          if (!match[1].startsWith('./')) {
            expect(match[1]).toMatch(/@[0-9a-f]{40}$/);
          }
        }
      }
    });

    it('enforces CSP and Referrer-Policy in public/index.html and removes stale lockfile backup', () => {
      const html = fs.readFileSync(path.join(rootDir, 'public/index.html'), 'utf8');
      expect(html).toContain('http-equiv="Content-Security-Policy"');
      expect(html).toContain("object-src 'none'");
      expect(html).toContain('name="referrer" content="strict-origin-when-cross-origin"');
      expect(fs.existsSync(path.join(rootDir, 'public/_headers'))).toBe(true);
      expect(fs.existsSync(path.join(rootDir, 'package-lock.backup.json'))).toBe(false);
    });

    it('provides sanitized .env.example with deployable CD defaults and no client-exposed AWS keys', () => {
      const envExample = fs.readFileSync(path.join(rootDir, '.env.example'), 'utf8');
      expect(envExample).not.toMatch(/REACT_APP_S3_(?:AK|S|SECRET|ACCESS_KEY)\b/);
      expect(envExample).toContain('REACT_APP_OKTA_TOKEN_STORAGE=memory');
      expect(envExample).toContain('REACT_APP_COOKIE_CONSENT_NAME=CD12_CookieAcceptv12022');
      expect(envExample).toContain('REACT_APP_S3_FALLBACK_SUFFIX=mockuser_chart_sleep.json');
    });

    it('keeps real credentials, private CI artifact URLs, and internal IPs out of public configs', () => {
      const checkedFiles = [
        '.github/workflows/nodejs.yml',
        '.k8sconfig/README.md',
        '.jenkinsci/go_project.groovy',
        '.jenkinsci/java_project.groovy',
        '.jenkinsci/python_project.groovy'
      ];
      for (const rel of checkedFiles) {
        const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
        expect(content).not.toMatch(/googlegroups\.com/i);
        expect(content).not.toMatch(/circle-artifacts\.com/i);
        expect(content).not.toMatch(/ip-172-31-\d+-\d+/);
        expect(content).not.toMatch(/weave-passwd/i);
      }
    });
  });
});
