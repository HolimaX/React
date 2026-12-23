/**
 * Centralized client security utilities for Cloud Dashboard (CD) Foundation (@HolimaX/beerbank)
 * and downstream HealthDash / PCD integrators.
 *
 * Copyright (c) 2019-2026 Linards Liepins (HolimaX). Licensed under MIT.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;'
};

const DANGEROUS_PROTOTYPE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const ALLOWED_TOKEN_STORAGES = new Set(['memory', 'sessionStorage']);

const S3_BUCKET_REGEX = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;
const IPV4_REGEX = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const GA4_ID_REGEX = /^G-[A-Z0-9]{4,20}$/;
const RECAPTCHA_KEY_REGEX = /^[A-Za-z0-9_-]{20,100}$/;

function hasControlChars(str) {
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

function stripControlChars(str) {
  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code > 0x1f && code !== 0x7f) {
      out += str[i];
    }
  }
  return out;
}

/**
 * Escapes HTML special characters before template interpolation.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).replace(/[&<>"'`]/g, (char) => HTML_ESCAPE_MAP[char]);
}

/**
 * Canonical HTML-escaped component descriptor helper shared across CD and PCD layers.
 */
export function componentIdentityDescriptionAH(REACT_APP_COMPONENT_VERSION, REACT_APP_COMPONENT_NAME) {
  const version = escapeHtml(REACT_APP_COMPONENT_VERSION);
  const component = escapeHtml(REACT_APP_COMPONENT_NAME);
  return `<div>${version}</div><div>${component}</div><div><p>This functionality is not yet supported!</p></div>`;
}

/**
 * Validates and normalizes URLs against an HTTPS allowlist (with optional localhost HTTP in non-production
 * and safe same-origin relative paths). Rejects script/data/cleartext schemes.
 */
export function sanitizeUrl(rawUrl, options = {}) {
  const {
    allowHttpLocalhost = process.env.NODE_ENV !== 'production',
    allowRelative = false,
    fallback = ''
  } = options;

  if (typeof rawUrl !== 'string') {
    return fallback;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return fallback;
  }

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();

    if (protocol === 'https:') {
      return parsed.toString();
    }

    if (
      protocol === 'http:' &&
      allowHttpLocalhost &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]')
    ) {
      return parsed.toString();
    }

    return fallback;
  } catch (_err) {
    return fallback;
  }
}

/**
 * Ensures post-authentication redirect targets remain single-slash same-origin relative paths.
 */
export function sanitizeRelativeRedirectUri(rawUri, fallback = '/') {
  if (typeof rawUri !== 'string') {
    return fallback;
  }

  const trimmed = rawUri.trim();
  if (
    !trimmed ||
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes('\\') ||
    hasControlChars(trimmed)
  ) {
    return fallback;
  }

  try {
    const base = 'https://cd.invalid';
    const resolved = new URL(trimmed, base);
    if (resolved.origin !== base) {
      return fallback;
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch (_err) {
    return fallback;
  }
}

/**
 * Strips control characters and enforces bounded length on catalog search queries.
 */
export function sanitizeSearchQuery(input, maxLength = 100) {
  if (typeof input !== 'string') {
    return '';
  }
  return stripControlChars(input).trim().slice(0, maxLength);
}

/**
 * Validates bounded positive integer parameters (e.g., pagination indices).
 */
export function sanitizePositiveInt(value, fallback = 1, max = 1000) {
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > max) {
    return fallback;
  }
  return parsed;
}

/**
 * Sanitizes single URL path segments by removing slashes, traversal sequences, and control characters.
 */
export function sanitizePathSegment(value, maxLength = 128) {
  if (value === null || value === undefined) {
    return '';
  }
  return stripControlChars(String(value))
    .replace(/[/\\]/g, '')
    .replace(/\.\./g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes user-derived S3 key prefixes into a strict alphanumeric/underscore/hyphen format.
 */
export function sanitizeS3KeySegment(value, fallback = 'default') {
  if (typeof value !== 'string' || !value.trim()) {
    return fallback;
  }
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/\.\./g, '')
    .replace(/\./g, '_')
    .replace(/@/g, '-at-')
    .replace(/[^a-z0-9_-]/g, '');
  return normalized || fallback;
}

/**
 * Validates AWS S3 bucket naming syntax.
 */
export function isValidS3BucketName(bucket) {
  if (typeof bucket !== 'string') {
    return false;
  }
  const trimmed = bucket.trim();
  if (!S3_BUCKET_REGEX.test(trimmed)) {
    return false;
  }
  if (trimmed.includes('..') || IPV4_REGEX.test(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Strips query strings and hash fragments before passing page URLs to third-party share widgets.
 */
export function sanitizeShareUrl(rawUrl, fallback = 'https://holimax.github.io/React') {
  const safe = sanitizeUrl(rawUrl, { allowHttpLocalhost: true, fallback: '' });
  if (!safe) {
    return fallback;
  }
  try {
    const parsed = new URL(safe);
    return `${parsed.origin}${parsed.pathname}`;
  } catch (_err) {
    return fallback;
  }
}

/**
 * Strips credentials, query strings, and fragments before logging request URLs.
 */
export function sanitizeLogUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return '[invalid-url]';
  }
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.origin}${parsed.pathname}`;
  } catch (_err) {
    return '[redacted-url]';
  }
}

/**
 * Enforces minimum (12) and maximum (128) password length and rejects control characters.
 */
export function validatePasswordPolicy(password) {
  if (typeof password !== 'string') {
    return { valid: false, message: 'Password is required.' };
  }
  if (hasControlChars(password)) {
    return { valid: false, message: 'Password contains unsupported control characters.' };
  }
  if (password.length < 12) {
    return { valid: false, message: 'Password must be at least 12 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, message: 'Password must not exceed 128 characters.' };
  }
  return { valid: true, message: '' };
}

/**
 * Copies plain object properties while dropping prototype keys and protected field names.
 */
export function sanitizePlainOptions(options, protectedKeys = []) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    return {};
  }
  const blocked = new Set(protectedKeys);
  const result = {};
  for (const key of Object.keys(options)) {
    if (DANGEROUS_PROTOTYPE_KEYS.has(key) || blocked.has(key)) {
      continue;
    }
    result[key] = options[key];
  }
  return result;
}

/**
 * Resolves allowed OAuth token storage mode: defaults to 'memory', permits 'sessionStorage',
 * and falls back to 'memory' for persistent storage modes such as 'localStorage'.
 */
export function getAllowedTokenStorage(configuredStorage) {
  if (typeof configuredStorage === 'string') {
    const trimmed = configuredStorage.trim();
    if (ALLOWED_TOKEN_STORAGES.has(trimmed)) {
      return trimmed;
    }
  }
  return 'memory';
}

/**
 * Validates Google Analytics 4 measurement ID format.
 */
export function isValidGaMeasurementId(id) {
  return typeof id === 'string' && GA4_ID_REGEX.test(id.trim());
}

/**
 * Validates Google reCAPTCHA site key syntax and ignores unexpanded env placeholders
 * (e.g. "${REAPTCHA_SITE_KEY}", "# value?", or "your_recaptcha_site_key").
 */
export function isValidRecaptchaSiteKey(key) {
  if (typeof key !== 'string') {
    return false;
  }
  const trimmed = key.trim();
  if (!RECAPTCHA_KEY_REGEX.test(trimmed)) {
    return false;
  }
  if (/^(?:your_|example|dummy|placeholder|test_)/i.test(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Validates client-side PCD tier entitlement against authenticated Okta session state and ID-token claims.
 * PCD access is restricted to users onboarded via the HealthDash Android companion app
 * with an active 'PRO' or 'PREMIUM' tier claim.
 *
 * Client-side checks act as UI presentation guards only; backend PCD endpoints must
 * independently verify Okta JWT signatures and tier claims on every request.
 */
export function verifyPcdAccess(user, authState) {
  if (
    !authState ||
    typeof authState !== 'object' ||
    authState.isAuthenticated !== true ||
    !user ||
    typeof user !== 'object'
  ) {
    return {
      authorized: false,
      tier: 'UNAUTHENTICATED',
      serverVerificationRequired: true,
      reason: 'User is not authenticated with Okta.'
    };
  }

  const hasOwnTier = Object.prototype.hasOwnProperty.call(user, 'tier');
  const rawTier = hasOwnTier && typeof user.tier === 'string' ? user.tier.trim().toUpperCase() : '';

  // Cross-check Okta ID-token claims when present to catch client-side profile tampering
  const tokenClaimTier =
    authState.idToken &&
    authState.idToken.claims &&
    typeof authState.idToken.claims.tier === 'string'
      ? authState.idToken.claims.tier.trim().toUpperCase()
      : null;

  if (tokenClaimTier !== null && tokenClaimTier !== rawTier) {
    return {
      authorized: false,
      tier: 'UNVERIFIED',
      serverVerificationRequired: true,
      reason: 'PCD tier claim mismatch between user profile and verified Okta ID token.'
    };
  }

  const isProOrPremium = rawTier === 'PRO' || rawTier === 'PREMIUM';

  if (isProOrPremium) {
    return {
      authorized: true,
      tier: rawTier,
      serverVerificationRequired: true,
      reason: 'Active Pro/Premium entitlement verified via Okta OIDC.'
    };
  }

  return {
    authorized: false,
    tier: rawTier || 'STANDARD',
    serverVerificationRequired: true,
    reason: 'PCD access restricted. User must be onboarded as a Pro/Premium customer via the Android mobile app.'
  };
}
