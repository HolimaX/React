// App-specific configuration parameterized via environment variables for public CD integrators.
// Do not place backend secrets, API keys, or static cloud credentials in REACT_APP_* variables.

import { getAllowedTokenStorage, isValidRecaptchaSiteKey, sanitizeUrl } from './utils/security';

const DEFAULT_OKTA_URL = 'https://dev-example.okta.com';
const DEFAULT_OKTA_ISSUER = 'https://dev-example.okta.com/oauth2/default';
const DEFAULT_PCD_PATH = 'https://api.example.com/';

const resolvedUrl = sanitizeUrl(process.env.REACT_APP_OKTA_URL || '', {
  allowHttpLocalhost: false,
  fallback: DEFAULT_OKTA_URL
});

const resolvedIssuer = sanitizeUrl(process.env.REACT_APP_OKTA_ISSUER || '', {
  allowHttpLocalhost: false,
  fallback: DEFAULT_OKTA_ISSUER
});

const rawClientId = (process.env.REACT_APP_AUTHPROVIDERCID || '').trim();
const resolvedClientId =
  rawClientId &&
  !/[$\s#{}]/.test(rawClientId) &&
  !/^(?:your_|dummy|example|placeholder)/i.test(rawClientId)
    ? rawClientId
    : '';

const rawRecaptchaKey = (process.env.REACT_APP_REAPTCHA_SITE_KEY || process.env.REACT_APP_REAPTCHA || '').trim();
const resolvedRecaptchaKey = isValidRecaptchaSiteKey(rawRecaptchaKey) ? rawRecaptchaKey : '';

const resolvedPcdPath = sanitizeUrl(process.env.REACT_APP_PCD_PATH || '', {
  allowHttpLocalhost: process.env.NODE_ENV !== 'production',
  fallback: DEFAULT_PCD_PATH
});

const isAuthConfigured = Boolean(
  resolvedClientId &&
  resolvedIssuer &&
  !resolvedIssuer.includes('example.com') &&
  !resolvedIssuer.includes('dummy') &&
  resolvedIssuer.startsWith('https://')
);

const isPcdConfigured = Boolean(
  resolvedPcdPath &&
  !resolvedPcdPath.includes('example.com') &&
  !resolvedPcdPath.includes('dummy')
);

const appConfig = {
  url: resolvedUrl.replace(/\/$/, ''),
  issuer: resolvedIssuer.replace(/\/$/, ''),
  redirect_uri:
    typeof window !== 'undefined' && window.location
      ? window.location.origin + '/implicit/callback'
      : 'https://localhost:3000/implicit/callback',
  client_id: resolvedClientId,
  recaptcha_site_key: resolvedRecaptchaKey,
  pcd_base_url: resolvedPcdPath.endsWith('/') ? resolvedPcdPath : `${resolvedPcdPath}/`,
  token_storage: getAllowedTokenStorage(process.env.REACT_APP_OKTA_TOKEN_STORAGE),
  isAuthConfigured,
  isPcdConfigured
};

export default appConfig;
