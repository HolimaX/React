var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/version.js
var PACKAGE_VERSION = "0.1.42";

// src/actions/beerActions.js
var beerActions_exports = {};
__export(beerActions_exports, {
  displayBeer: () => displayBeer,
  displayPlatformapp: () => displayPlatformapp,
  fetchBeers: () => fetchBeers,
  fetchMoreBeers: () => fetchMoreBeers,
  fetchMorePlatformApps: () => fetchMorePlatformApps,
  fetchPlatformApps: () => fetchPlatformApps,
  handleFavourite: () => handleFavourite,
  handleFavouritePlatformapps: () => handleFavouritePlatformapps,
  searchBeers: () => searchBeers,
  searchPlatformapps: () => searchPlatformapps
});

// src/actions/types.js
var beerActionTypes = {
  FETCH_PLATFORMAPPS: "FETCH_PLATFORMAPPS",
  FETCHING_PLATFORMAPPS: "FETCHING_PLATFORMAPPS",
  FETCH_MORE_PLATFORMAPPS: "FETCH_MORE_PLATFORMAPPS",
  SEARCH_PLATFORMAPPS: "SEARCH_PLATFORMAPPS",
  HANDLE_FAVOURITE_PLATFORMAPP: "HANDLE_FAVOURITE_PLATFORMAPP",
  FETCHING_PLATFORMAPPS_ERROR: "FETCHING_PLATFORMAPPS_ERROR",
  DISPLAY_PLATFORMAPP: "DISPLAY_PLATFORMAPP",
  FETCH_BEERS: "FETCH_BEERS",
  FETCHING_BEERS: "FETCHING_BEERS",
  FETCH_MORE_BEERS: "FETCH_MORE_BEERS",
  SEARCH_BEERS: "SEARCH_BEERS",
  HANDLE_FAVOURITE_BEER: "HANDLE_FAVOURITE_BEER",
  DISPLAY_BEER: "DISPLAY_BEER"
};

// src/utils/security.js
var security_exports = {};
__export(security_exports, {
  componentIdentityDescriptionAH: () => componentIdentityDescriptionAH,
  escapeHtml: () => escapeHtml,
  getAllowedTokenStorage: () => getAllowedTokenStorage,
  isValidGaMeasurementId: () => isValidGaMeasurementId,
  isValidRecaptchaSiteKey: () => isValidRecaptchaSiteKey,
  isValidS3BucketName: () => isValidS3BucketName,
  sanitizeLogUrl: () => sanitizeLogUrl,
  sanitizePathSegment: () => sanitizePathSegment,
  sanitizePlainOptions: () => sanitizePlainOptions,
  sanitizePositiveInt: () => sanitizePositiveInt,
  sanitizeRelativeRedirectUri: () => sanitizeRelativeRedirectUri,
  sanitizeS3KeySegment: () => sanitizeS3KeySegment,
  sanitizeSearchQuery: () => sanitizeSearchQuery,
  sanitizeShareUrl: () => sanitizeShareUrl,
  sanitizeUrl: () => sanitizeUrl,
  validatePasswordPolicy: () => validatePasswordPolicy,
  verifyPcdAccess: () => verifyPcdAccess
});
var HTML_ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "`": "&#96;"
};
var DANGEROUS_PROTOTYPE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var ALLOWED_TOKEN_STORAGES = /* @__PURE__ */ new Set(["memory", "sessionStorage"]);
var S3_BUCKET_REGEX = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;
var IPV4_REGEX = /^\d{1,3}(?:\.\d{1,3}){3}$/;
var GA4_ID_REGEX = /^G-[A-Z0-9]{4,20}$/;
var RECAPTCHA_KEY_REGEX = /^[A-Za-z0-9_-]{20,100}$/;
function hasControlChars(str) {
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code <= 31 || code === 127) {
      return true;
    }
  }
  return false;
}
function stripControlChars(str) {
  let out = "";
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code > 31 && code !== 127) {
      out += str[i];
    }
  }
  return out;
}
function escapeHtml(value) {
  if (value === null || value === void 0) {
    return "";
  }
  return String(value).replace(/[&<>"'`]/g, (char) => HTML_ESCAPE_MAP[char]);
}
function componentIdentityDescriptionAH(REACT_APP_COMPONENT_VERSION, REACT_APP_COMPONENT_NAME) {
  const version = escapeHtml(REACT_APP_COMPONENT_VERSION);
  const component = escapeHtml(REACT_APP_COMPONENT_NAME);
  return `<div>${version}</div><div>${component}</div><div><p>This functionality is not yet supported!</p></div>`;
}
function sanitizeUrl(rawUrl, options = {}) {
  const {
    allowHttpLocalhost = true,
    allowRelative = false,
    fallback = ""
  } = options;
  if (typeof rawUrl !== "string") {
    return fallback;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return fallback;
  }
  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === "https:") {
      return parsed.toString();
    }
    if (protocol === "http:" && allowHttpLocalhost && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]")) {
      return parsed.toString();
    }
    return fallback;
  } catch (_err) {
    return fallback;
  }
}
function sanitizeRelativeRedirectUri(rawUri, fallback = "/") {
  if (typeof rawUri !== "string") {
    return fallback;
  }
  const trimmed = rawUri.trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.includes("\\") || hasControlChars(trimmed)) {
    return fallback;
  }
  try {
    const base = "https://cd.invalid";
    const resolved = new URL(trimmed, base);
    if (resolved.origin !== base) {
      return fallback;
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch (_err) {
    return fallback;
  }
}
function sanitizeSearchQuery(input, maxLength = 100) {
  if (typeof input !== "string") {
    return "";
  }
  return stripControlChars(input).trim().slice(0, maxLength);
}
function sanitizePositiveInt(value, fallback = 1, max = 1e3) {
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > max) {
    return fallback;
  }
  return parsed;
}
function sanitizePathSegment(value, maxLength = 128) {
  if (value === null || value === void 0) {
    return "";
  }
  return stripControlChars(String(value)).replace(/[/\\]/g, "").replace(/\.\./g, "").trim().slice(0, maxLength);
}
function sanitizeS3KeySegment(value, fallback = "default") {
  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }
  const normalized = value.trim().toLowerCase().replace(/\.\./g, "").replace(/\./g, "_").replace(/@/g, "-at-").replace(/[^a-z0-9_-]/g, "");
  return normalized || fallback;
}
function isValidS3BucketName(bucket) {
  if (typeof bucket !== "string") {
    return false;
  }
  const trimmed = bucket.trim();
  if (!S3_BUCKET_REGEX.test(trimmed)) {
    return false;
  }
  if (trimmed.includes("..") || IPV4_REGEX.test(trimmed)) {
    return false;
  }
  return true;
}
function sanitizeShareUrl(rawUrl, fallback = "https://holimax.github.io/React") {
  const safe = sanitizeUrl(rawUrl, { allowHttpLocalhost: true, fallback: "" });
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
function sanitizeLogUrl(rawUrl) {
  if (typeof rawUrl !== "string") {
    return "[invalid-url]";
  }
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.origin}${parsed.pathname}`;
  } catch (_err) {
    return "[redacted-url]";
  }
}
function validatePasswordPolicy(password) {
  if (typeof password !== "string") {
    return { valid: false, message: "Password is required." };
  }
  if (hasControlChars(password)) {
    return { valid: false, message: "Password contains unsupported control characters." };
  }
  if (password.length < 12) {
    return { valid: false, message: "Password must be at least 12 characters long." };
  }
  if (password.length > 128) {
    return { valid: false, message: "Password must not exceed 128 characters." };
  }
  return { valid: true, message: "" };
}
function sanitizePlainOptions(options, protectedKeys = []) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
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
function getAllowedTokenStorage(configuredStorage) {
  if (typeof configuredStorage === "string") {
    const trimmed = configuredStorage.trim();
    if (ALLOWED_TOKEN_STORAGES.has(trimmed)) {
      return trimmed;
    }
  }
  return "memory";
}
function isValidGaMeasurementId(id) {
  return typeof id === "string" && GA4_ID_REGEX.test(id.trim());
}
function isValidRecaptchaSiteKey(key) {
  if (typeof key !== "string") {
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
function verifyPcdAccess(user, authState) {
  if (!authState || typeof authState !== "object" || authState.isAuthenticated !== true || !user || typeof user !== "object") {
    return {
      authorized: false,
      tier: "UNAUTHENTICATED",
      serverVerificationRequired: true,
      reason: "User is not authenticated with Okta."
    };
  }
  const hasOwnTier = Object.prototype.hasOwnProperty.call(user, "tier");
  const rawTier = hasOwnTier && typeof user.tier === "string" ? user.tier.trim().toUpperCase() : "";
  const tokenClaimTier = authState.idToken && authState.idToken.claims && typeof authState.idToken.claims.tier === "string" ? authState.idToken.claims.tier.trim().toUpperCase() : null;
  if (tokenClaimTier !== null && tokenClaimTier !== rawTier) {
    return {
      authorized: false,
      tier: "UNVERIFIED",
      serverVerificationRequired: true,
      reason: "PCD tier claim mismatch between user profile and verified Okta ID token."
    };
  }
  const isProOrPremium = rawTier === "PRO" || rawTier === "PREMIUM";
  if (isProOrPremium) {
    return {
      authorized: true,
      tier: rawTier,
      serverVerificationRequired: true,
      reason: "Active Pro/Premium entitlement verified via Okta OIDC."
    };
  }
  return {
    authorized: false,
    tier: rawTier || "STANDARD",
    serverVerificationRequired: true,
    reason: "PCD access restricted. User must be onboarded as a Pro/Premium customer via the Android mobile app."
  };
}

// src/actions/beerActions.js
var AWS = typeof window !== "undefined" && window.AWS ? window.AWS : null;
var formatDate = (date) => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}${month}${year}`;
};
var getPcdBaseUrl = (pcd_url) => {
  const candidate = pcd_url || process.env.REACT_APP_PCD_PATH || "https://api.example.com/";
  const safe = sanitizeUrl(candidate, {
    allowHttpLocalhost: true,
    fallback: "https://api.example.com/"
  });
  return safe.endsWith("/") ? safe : `${safe}/`;
};
var MAX_RETRIES = 10;
var RETRY_DELAY = 5e3;
var REQUEST_TIMEOUT_MS = 1e4;
var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
var safeFetchJson = async (url, { credentials = "omit" } = {}) => {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;
  try {
    const fetchOptions = {
      credentials,
      referrerPolicy: "no-referrer",
      headers: { Accept: "application/json" }
    };
    if (controller) {
      fetchOptions.signal = controller.signal;
    }
    const res = await fetch(url, fetchOptions);
    if (!res || !res.ok) {
      throw new Error(`HTTP ${res ? res.status : "NETWORK"}`);
    }
    return await res.json();
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};
var isPlatformAppsHalted = false;
var fetchPlatformAppsWithRetry = async (url, maxAttempts = MAX_RETRIES) => {
  if (isPlatformAppsHalted) {
    throw new Error("PlatformApps API requests are halted due to previous permanent failure.");
  }
  const safeLogTarget = sanitizeLogUrl(url);
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await safeFetchJson(url, { credentials: "omit" });
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) {
        console.error(`[FINAL ATTEMPT ${attempt}/${maxAttempts}] Permanently failed: ${safeLogTarget}. Error: ${error.message}`);
        isPlatformAppsHalted = true;
        break;
      }
      console.warn(`[Attempt ${attempt}/${maxAttempts}] Failed: ${safeLogTarget}. Retrying in ${RETRY_DELAY / 1e3}s...`);
      await sleep(RETRY_DELAY);
    }
  }
  throw lastError;
};
var fetchPlatformApps = (page = 1, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  if (safePage === 1) isPlatformAppsHalted = false;
  const state = getState && getState().beer || {};
  if (state.isPlatformAppsLoading || isPlatformAppsHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });
  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const url = `${baseUrl}api/people`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    dispatch({
      type: beerActionTypes.FETCH_PLATFORMAPPS,
      payload: { platformapps, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchPlatformApps failed permanently after max retries.");
    dispatch({
      type: beerActionTypes.FETCH_PLATFORMAPPS,
      payload: { platformapps: [], page: safePage, isLoading: false, error: "Failed to load platform applications." }
    });
  }
};
var fetchMorePlatformApps = (page, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  const state = getState && getState().beer || {};
  if (state.isPlatformAppsLoading || isPlatformAppsHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });
  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const url = `${baseUrl}api/people/${safePage}`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    dispatch({
      type: beerActionTypes.FETCH_MORE_PLATFORMAPPS,
      payload: { platformapps, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchMorePlatformApps failed permanently after max retries.");
    dispatch({
      type: beerActionTypes.FETCH_MORE_PLATFORMAPPS,
      payload: { platformapps: [], page: safePage, isLoading: false, error: "Failed to load more platform applications." }
    });
  }
};
var searchPlatformapps = (keyword, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  isPlatformAppsHalted = false;
  const safeKeyword = sanitizeSearchQuery(keyword);
  if (!safeKeyword) return;
  if (getState && getState().beer?.isPlatformAppsLoading || isPlatformAppsHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });
  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const url = `${baseUrl}api/people/${encodeURIComponent(safeKeyword)}`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    dispatch({
      type: beerActionTypes.SEARCH_PLATFORMAPPS,
      payload: { platformapps, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("searchPlatformapps failed permanently after max retries.");
    dispatch({
      type: beerActionTypes.SEARCH_PLATFORMAPPS,
      payload: { platformapps: [], isLoading: false, error: "Failed to search platform applications." }
    });
  }
};
var handleFavouritePlatformapps = (platformapp) => (dispatch) => dispatch({
  type: beerActionTypes.HANDLE_FAVOURITE_PLATFORMAPP,
  payload: { platformapp }
});
var displayPlatformapp = (platformapp, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  if (!platformapp || typeof platformapp !== "object") return;
  if (getState && getState().beer?.isPlatformAppsLoading || isPlatformAppsHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });
  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const rawId = platformapp.voteid || platformapp.id || "";
    const safeId = sanitizePathSegment(rawId);
    const url = `${baseUrl}api/people/${encodeURIComponent(safeId)}`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    let selected = { ...platformapp, similar: platformapps };
    dispatch({
      type: beerActionTypes.DISPLAY_PLATFORMAPP,
      payload: { selected, isLoading: false }
    });
  } catch (_error) {
    console.warn("API displayPlatformapp failed, checking S3 fallback.");
    const s3Bucket = (process.env.REACT_APP_S3_BUCKET || "").trim();
    if (AWS && isValidS3BucketName(s3Bucket)) {
      try {
        const s3 = new AWS.S3();
        const user = getState && getState().user || {};
        const email = user.email_verified || user.email || "default";
        const safePrefix = sanitizeS3KeySegment(email, "default");
        const rawSuffix = (process.env.REACT_APP_S3_FALLBACK_SUFFIX || "mockuser_chart_sleep.json").trim();
        const safeSuffix = sanitizePathSegment(rawSuffix, 64) || "mockuser_chart_sleep.json";
        const params = {
          Bucket: s3Bucket,
          Key: `${safePrefix}/${formatDate(/* @__PURE__ */ new Date())}_${safeSuffix}`
        };
        s3.getObject(params, (err, data) => {
          if (err) {
            console.warn("S3 fallback failed.");
            dispatch({
              type: beerActionTypes.DISPLAY_PLATFORMAPP,
              payload: { selected: platformapp, isLoading: false }
            });
          } else {
            try {
              const parsed = JSON.parse(data.Body.toString("utf-8"));
              const platformapps = Array.isArray(parsed) ? parsed : [];
              let selected = { ...platformapp, similar: platformapps };
              dispatch({
                type: beerActionTypes.DISPLAY_PLATFORMAPP,
                payload: { selected, isLoading: false }
              });
            } catch (_parseErr) {
              dispatch({
                type: beerActionTypes.DISPLAY_PLATFORMAPP,
                payload: { selected: platformapp, isLoading: false }
              });
            }
          }
        });
        return;
      } catch (_s3InitErr) {
        console.warn("AWS S3 initialization error.");
      }
    }
    dispatch({
      type: beerActionTypes.DISPLAY_PLATFORMAPP,
      payload: { selected: platformapp, isLoading: false }
    });
  }
};
var isApiHalted = false;
var fetchWithRetry = async (url, maxAttempts = MAX_RETRIES) => {
  if (isApiHalted) {
    throw new Error("API requests are halted due to previous permanent failure.");
  }
  const safeLogTarget = sanitizeLogUrl(url);
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await safeFetchJson(url, { credentials: "omit" });
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) {
        console.error(`[FINAL ATTEMPT ${attempt}/${maxAttempts}] Permanently failed: ${safeLogTarget}. Error: ${error.message}`);
        isApiHalted = true;
        break;
      }
      console.warn(`[Attempt ${attempt}/${maxAttempts}] Failed: ${safeLogTarget}. Retrying in ${RETRY_DELAY / 1e3}s...`);
      await sleep(RETRY_DELAY);
    }
  }
  throw lastError;
};
var fetchBeers = (page = 1) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  if (safePage === 1) isApiHalted = false;
  const state = getState && getState().beer || {};
  if (state.isLoading || state.error || isApiHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_BEERS, payload: { isLoading: true } });
  try {
    const url = `https://api.punkapi.com/v2/beers?page=${safePage}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    dispatch({
      type: beerActionTypes.FETCH_BEERS,
      payload: { beers, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchBeers failed permanently after max retries.");
    dispatch({
      type: beerActionTypes.FETCH_BEERS,
      payload: { beers: [], page: safePage, isLoading: false, error: "Failed to load beers after several attempts." }
    });
  }
};
var fetchMoreBeers = (page) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  const state = getState && getState().beer || {};
  if (state.isLoading || state.error || isApiHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_BEERS, payload: { isLoading: true } });
  try {
    const url = `https://api.punkapi.com/v2/beers?page=${safePage}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    dispatch({
      type: beerActionTypes.FETCH_MORE_BEERS,
      payload: { beers, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchMoreBeers failed permanently after max retries.");
    dispatch({
      type: beerActionTypes.FETCH_MORE_BEERS,
      payload: { beers: [], page: safePage, isLoading: false, error: "Failed to load more data." }
    });
  }
};
var searchBeers = (keyword) => async (dispatch, getState) => {
  isApiHalted = false;
  const safeKeyword = sanitizeSearchQuery(keyword);
  if (!safeKeyword) return;
  if (getState && getState().beer?.isLoading || isApiHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_BEERS, payload: { isLoading: true } });
  try {
    const url = `https://api.punkapi.com/v2/beers?beer_name=${encodeURIComponent(safeKeyword)}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    dispatch({
      type: beerActionTypes.SEARCH_BEERS,
      payload: { beers, isLoading: false }
    });
  } catch (_error) {
    console.error("searchBeers failed permanently after max retries.");
    dispatch({ type: beerActionTypes.SEARCH_BEERS, payload: { beers: [], isLoading: false } });
  }
};
var handleFavourite = (beer) => (dispatch) => dispatch({
  type: beerActionTypes.HANDLE_FAVOURITE_BEER,
  payload: { beer }
});
var displayBeer = (beer) => async (dispatch, getState) => {
  if (!beer || typeof beer !== "object") return;
  if (getState && getState().beer?.isLoading || isApiHalted) return;
  dispatch({ type: beerActionTypes.FETCHING_BEERS, payload: { isLoading: true } });
  try {
    const rawYeast = beer.ingredients?.yeast;
    const safeYeast = sanitizeSearchQuery(rawYeast || "");
    if (!safeYeast) {
      dispatch({
        type: beerActionTypes.DISPLAY_BEER,
        payload: { selected: { ...beer, similar: [] }, isLoading: false }
      });
      return;
    }
    const url = `https://api.punkapi.com/v2/beers?per_page=3&yeast=${encodeURIComponent(safeYeast)}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    let selected = { ...beer, similar: beers };
    dispatch({
      type: beerActionTypes.DISPLAY_BEER,
      payload: { selected, isLoading: false }
    });
  } catch (_error) {
    console.error("displayBeer failed permanently after max retries.");
    dispatch({
      type: beerActionTypes.DISPLAY_BEER,
      payload: { selected: beer, isLoading: false }
    });
  }
};

// src/reducers/beerReducer.js
var initialState = {
  platformapps: [],
  beers: [],
  favourites: [],
  selected: {
    beer: {},
    platformapp: {},
    similar: []
  },
  page: 1,
  isLoading: false,
  isPlatformAppsLoading: false,
  error: null,
  platformAppsError: null,
  searchQuery: ""
};
function reduce(state = initialState, action) {
  switch (action.type) {
    case beerActionTypes.FETCH_BEERS:
      return {
        ...state,
        beers: action.payload.beers,
        page: action.payload.error ? state.page : action.payload.page + 1,
        isLoading: action.payload.isLoading,
        error: action.payload.error || null
      };
    case beerActionTypes.FETCHING_BEERS:
      return { ...state, isLoading: action.payload.isLoading };
    case beerActionTypes.FETCH_MORE_BEERS:
      return {
        ...state,
        beers: action.payload.error ? state.beers : [...state.beers, ...action.payload.beers],
        page: action.payload.error ? state.page : action.payload.page + 1,
        isLoading: action.payload.isLoading,
        error: action.payload.error || null
      };
    case beerActionTypes.SEARCH_BEERS:
      return {
        ...state,
        beers: action.payload.beers,
        isLoading: action.payload.isLoading,
        error: null
      };
    case beerActionTypes.HANDLE_FAVOURITE_BEER:
      let favourites = [...state.favourites];
      let favBeer = action.payload.beer;
      if (favourites.indexOf(favBeer) !== -1) {
        favourites = favourites.filter((item) => item !== favBeer);
      } else favourites.push(favBeer);
      return { ...state, favourites };
    case beerActionTypes.DISPLAY_BEER:
      return { ...state, selected: action.payload.selected, isLoading: false };
    case beerActionTypes.FETCH_PLATFORMAPPS:
      return {
        ...state,
        platformapps: action.payload.platformapps || [],
        page: action.payload.error ? state.page : action.payload.page + 1,
        isPlatformAppsLoading: action.payload.isLoading,
        platformAppsError: action.payload.error || null
      };
    case beerActionTypes.FETCHING_PLATFORMAPPS:
      return { ...state, isPlatformAppsLoading: action.payload.isLoading };
    case beerActionTypes.FETCH_MORE_PLATFORMAPPS:
      return {
        ...state,
        platformapps: action.payload.error ? state.platformapps : [...state.platformapps, ...action.payload.platformapps || []],
        page: action.payload.error ? state.page : action.payload.page + 1,
        isPlatformAppsLoading: action.payload.isLoading,
        platformAppsError: action.payload.error || null
      };
    case beerActionTypes.SEARCH_PLATFORMAPPS:
      return {
        ...state,
        platformapps: action.payload.platformapps || [],
        isPlatformAppsLoading: action.payload.isLoading,
        platformAppsError: action.payload.error || null
      };
    case beerActionTypes.HANDLE_FAVOURITE_PLATFORMAPP:
      let favList = [...state.favourites];
      let favApp = action.payload.platformapp;
      const favAppIndex = favList.findIndex(
        (item) => (item.voteid || item.id) === (favApp.voteid || favApp.id)
      );
      if (favAppIndex !== -1) {
        favList.splice(favAppIndex, 1);
      } else {
        favList.push(favApp);
      }
      return { ...state, favourites: favList };
    case beerActionTypes.DISPLAY_PLATFORMAPP:
      return { ...state, selected: action.payload.selected, isPlatformAppsLoading: false };
    case beerActionTypes.FETCHING_PLATFORMAPPS_ERROR:
      return { ...state, isPlatformAppsLoading: false, platformAppsError: action.payload.error };
    default:
      console.warn("Default Action Type fired in Beer Reducer");
      return state;
  }
}

// src/reducers/index.js
import { combineReducers } from "redux";
var reducers_default = combineReducers({
  beer: reduce
});

// src/store.js
import { createStore, applyMiddleware, compose } from "redux";
import { thunk } from "redux-thunk";
var initialState2 = {};
var middleware = [thunk];
var composeEnhancers = typeof window !== "undefined" && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ : compose;
var store = createStore(
  reducers_default,
  initialState2,
  composeEnhancers(
    applyMiddleware(...middleware)
  )
);
var store_default = store;

// src/app.config.js
var DEFAULT_OKTA_URL = "https://dev-example.okta.com";
var DEFAULT_OKTA_ISSUER = "https://dev-example.okta.com/oauth2/default";
var DEFAULT_PCD_PATH = "https://api.example.com/";
var resolvedUrl = sanitizeUrl(process.env.REACT_APP_OKTA_URL || "", {
  allowHttpLocalhost: false,
  fallback: DEFAULT_OKTA_URL
});
var resolvedIssuer = sanitizeUrl(process.env.REACT_APP_OKTA_ISSUER || "", {
  allowHttpLocalhost: false,
  fallback: DEFAULT_OKTA_ISSUER
});
var rawClientId = (process.env.REACT_APP_AUTHPROVIDERCID || "").trim();
var resolvedClientId = rawClientId && !/[$\s#{}]/.test(rawClientId) && !/^(?:your_|dummy|example|placeholder)/i.test(rawClientId) ? rawClientId : "";
var rawRecaptchaKey = (process.env.REACT_APP_REAPTCHA_SITE_KEY || process.env.REACT_APP_REAPTCHA || "").trim();
var resolvedRecaptchaKey = isValidRecaptchaSiteKey(rawRecaptchaKey) ? rawRecaptchaKey : "";
var resolvedPcdPath = sanitizeUrl(process.env.REACT_APP_PCD_PATH || "", {
  allowHttpLocalhost: true,
  fallback: DEFAULT_PCD_PATH
});
var isAuthConfigured = Boolean(
  resolvedClientId && resolvedIssuer && !resolvedIssuer.includes("example.com") && !resolvedIssuer.includes("dummy") && resolvedIssuer.startsWith("https://")
);
var isPcdConfigured = Boolean(
  resolvedPcdPath && !resolvedPcdPath.includes("example.com") && !resolvedPcdPath.includes("dummy")
);
var appConfig = {
  url: resolvedUrl.replace(/\/$/, ""),
  issuer: resolvedIssuer.replace(/\/$/, ""),
  redirect_uri: typeof window !== "undefined" && window.location ? window.location.origin + "/implicit/callback" : "https://localhost:3000/implicit/callback",
  client_id: resolvedClientId,
  recaptcha_site_key: resolvedRecaptchaKey,
  pcd_base_url: resolvedPcdPath.endsWith("/") ? resolvedPcdPath : `${resolvedPcdPath}/`,
  token_storage: getAllowedTokenStorage(process.env.REACT_APP_OKTA_TOKEN_STORAGE),
  isAuthConfigured,
  isPcdConfigured
};
var app_config_default = appConfig;

// src/components/home.jsx
import React5, { useEffect as useEffect3, useCallback, useState as useState3 } from "react";
import PropTypes4 from "prop-types";
import { connect as connect4 } from "react-redux";
import { useOktaAuth } from "@okta/okta-react";
import AdSense from "react-adsense";
import {
  FacebookShareButton,
  LinkedinShareButton,
  TelegramShareButton,
  TwitterShareButton,
  FacebookIcon,
  LinkedinIcon,
  TelegramIcon,
  TwitterIcon
} from "react-share";

// src/components/search.jsx
import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
var Search = ({ searchBeers: searchBeers2, fetchBeers: fetchBeers2, searchPlatformapps: searchPlatformapps2, fetchPlatformApps: fetchPlatformApps2 }) => {
  const [keyword, setKeyword] = useState("");
  const timeout = useRef(null);
  useEffect(() => () => {
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
  }, []);
  const onSearch = (e) => {
    const value = e.target.value;
    setKeyword(value);
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => handleSearch(value), 500);
  };
  const handleSearch = (rawKeyword) => {
    const trimmed = sanitizeSearchQuery(rawKeyword);
    const shouldQueryPlatformApps = app_config_default.isPcdConfigured || false;
    if (trimmed.length !== 0) {
      searchBeers2(trimmed);
      if (searchPlatformapps2 && shouldQueryPlatformApps) {
        searchPlatformapps2(trimmed);
      }
    } else {
      fetchBeers2();
      if (fetchPlatformApps2 && shouldQueryPlatformApps) {
        fetchPlatformApps2();
      }
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "row justify-content-center" }, /* @__PURE__ */ React.createElement(
    "form",
    {
      className: "col-md-6 col-sm-12",
      role: "search",
      "aria-label": "Catalog search",
      onSubmit: (e) => e.preventDefault()
    },
    /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "beer-search-input", className: "visually-hidden" }, "Search for beer name"), /* @__PURE__ */ React.createElement(
      "input",
      {
        id: "beer-search-input",
        type: "search",
        className: "form-control",
        placeholder: "Search for beer name",
        "aria-label": "Search for beer name",
        maxLength: 100,
        value: keyword,
        onChange: onSearch
      }
    ))
  ));
};
Search.propTypes = {
  searchBeers: PropTypes.func.isRequired,
  fetchBeers: PropTypes.func.isRequired,
  searchPlatformapps: PropTypes.func,
  fetchPlatformApps: PropTypes.func
};
var search_default = connect(
  null,
  { searchBeers, fetchBeers, searchPlatformapps, fetchPlatformApps }
)(Search);

// src/components/beers.jsx
import React4, { useState as useState2 } from "react";

// src/components/beer.jsx
import React2, { useEffect as useEffect2 } from "react";
import PropTypes2 from "prop-types";
import { connect as connect2 } from "react-redux";

// src/utils/interop.js
function unwrapDefault(mod) {
  let current = mod;
  let guard = 0;
  while (guard < 4 && current && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, "default") && current.default !== void 0 && current.default !== null) {
    current = current.default;
    guard += 1;
  }
  return current;
}
function trackPageview(reactGaModule, page) {
  const ga = unwrapDefault(reactGaModule);
  if (ga && typeof ga.send === "function") {
    ga.send({ hitType: "pageview", page });
  }
}

// src/components/beer.jsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ReactGA from "react-ga4";
var Beer = ({ beer, favourites, handleFavourite: handleFavourite2, onDetail }) => {
  useEffect2(() => {
    trackPageview(ReactGA, window.location.pathname);
  }, []);
  const isFavourite = favourites.indexOf(beer) !== -1;
  const onFavouriteToggle = (e) => {
    e.stopPropagation();
    handleFavourite2(beer);
  };
  const handleCardKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (onDetail) {
        onDetail(beer);
      }
    }
  };
  const favLabel = isFavourite ? `Remove ${beer.name} from favourites` : `Add ${beer.name} to favourites`;
  const safeImageUrl = sanitizeUrl(beer.image_url, { allowRelative: true, fallback: "" });
  return /* @__PURE__ */ React2.createElement(
    "div",
    {
      className: "beer-item col-12 col-sm-6 col-md-4 p-3 text-center",
      onClick: () => onDetail && onDetail(beer),
      onKeyDown: handleCardKeyDown,
      tabIndex: 0,
      role: "button",
      "aria-label": `View details for ${beer.name}`
    },
    /* @__PURE__ */ React2.createElement("div", { className: "details bg-white p-3" }, /* @__PURE__ */ React2.createElement("div", { className: "row" }, /* @__PURE__ */ React2.createElement("div", { className: "col-12" }, /* @__PURE__ */ React2.createElement(
      "button",
      {
        type: "button",
        className: "btn btn-link btn-fav float-right " + (isFavourite ? "active" : ""),
        onClick: onFavouriteToggle,
        onKeyDown: (e) => e.stopPropagation(),
        "aria-label": favLabel,
        "aria-pressed": isFavourite,
        title: favLabel
      },
      /* @__PURE__ */ React2.createElement(FontAwesomeIcon, { icon: "star", "aria-hidden": "true" })
    ))), /* @__PURE__ */ React2.createElement("div", { className: "row my-1" }, /* @__PURE__ */ React2.createElement("div", { className: "col" }, safeImageUrl ? /* @__PURE__ */ React2.createElement(
      "img",
      {
        src: safeImageUrl,
        alt: beer.name || "Catalog item thumbnail",
        className: "beer-thumbnail",
        referrerPolicy: "no-referrer"
      }
    ) : null)), /* @__PURE__ */ React2.createElement("h5", { className: "text-warning font-weight-bold" }, beer.name), /* @__PURE__ */ React2.createElement("p", { className: "text-muted" }, beer.tagline))
  );
};
Beer.propTypes = {
  favourites: PropTypes2.array.isRequired,
  handleFavourite: PropTypes2.func.isRequired,
  beer: PropTypes2.object.isRequired,
  onDetail: PropTypes2.func
};
var mapStateToProps = (state) => ({
  favourites: state.beer.favourites
});
var beer_default = connect2(
  mapStateToProps,
  { handleFavourite }
)(Beer);

// src/components/beer-details.jsx
import React3 from "react";
var BeerDetails = ({ beer = {}, onClose }) => {
  const safeImageUrl = sanitizeUrl(beer.image_url, { allowRelative: true, fallback: "" });
  const renderFoodPairing = () => {
    return beer.food_pairing?.map((item, key) => /* @__PURE__ */ React3.createElement("li", { key }, item));
  };
  const renderSimilarBeers = () => {
    return beer.similar?.map((similarBeer) => {
      const similarImageUrl = sanitizeUrl(similarBeer.image_url, { allowRelative: true, fallback: "" });
      return /* @__PURE__ */ React3.createElement("div", { className: "col-lg-4 text-center", key: similarBeer.id }, /* @__PURE__ */ React3.createElement("div", { className: "similar-beer m-1 p-3" }, similarImageUrl ? /* @__PURE__ */ React3.createElement(
        "img",
        {
          src: similarImageUrl,
          alt: similarBeer.name,
          className: "img-fluid d-block mx-auto",
          referrerPolicy: "no-referrer"
        }
      ) : null, /* @__PURE__ */ React3.createElement("h6", { className: "font-weight-bold text-muted my-3" }, similarBeer.name)));
    });
  };
  return /* @__PURE__ */ React3.createElement("div", { className: "modal-body py-3" }, /* @__PURE__ */ React3.createElement(
    "button",
    {
      type: "button",
      className: "btn-close float-end",
      onClick: onClose,
      "aria-label": "Close beer details",
      title: "Close beer details"
    }
  ), /* @__PURE__ */ React3.createElement("div", { className: "row p-2 beer-detail" }, /* @__PURE__ */ React3.createElement("div", { className: "col-lg-3 mb-2 p-2" }, safeImageUrl ? /* @__PURE__ */ React3.createElement(
    "img",
    {
      src: safeImageUrl,
      alt: beer.name || "Beer illustration",
      className: "img-fluid d-block mx-auto",
      referrerPolicy: "no-referrer"
    }
  ) : null), /* @__PURE__ */ React3.createElement("div", { className: "col-lg-9 p-2" }, /* @__PURE__ */ React3.createElement("h3", { className: "text-warning font-weight-bold" }, beer.name), /* @__PURE__ */ React3.createElement("h5", { className: "beer-tagline" }, beer.tagline), /* @__PURE__ */ React3.createElement("div", { className: "divider my-2", "aria-hidden": "true" }), /* @__PURE__ */ React3.createElement("ul", { className: "list-inline" }, /* @__PURE__ */ React3.createElement("li", { className: "list-inline-item" }, /* @__PURE__ */ React3.createElement("strong", null, /* @__PURE__ */ React3.createElement("abbr", { title: "International Bitterness Units" }, "IBU"), ":"), " ", beer.ibu ?? "N/A"), /* @__PURE__ */ React3.createElement("li", { className: "list-inline-item" }, /* @__PURE__ */ React3.createElement("strong", null, /* @__PURE__ */ React3.createElement("abbr", { title: "Alcohol by Volume" }, "ABV"), ":"), " ", beer.abv != null ? `${beer.abv}%` : "N/A"), /* @__PURE__ */ React3.createElement("li", { className: "list-inline-item" }, /* @__PURE__ */ React3.createElement("strong", null, /* @__PURE__ */ React3.createElement("abbr", { title: "European Brewery Convention" }, "EBC"), ":"), " ", beer.ebc ?? "N/A")), /* @__PURE__ */ React3.createElement("p", { className: "my-3" }, beer.description), /* @__PURE__ */ React3.createElement("h5", { className: "text-muted" }, "Best served with:"), /* @__PURE__ */ React3.createElement("ul", null, beer.food_pairing && renderFoodPairing()))), /* @__PURE__ */ React3.createElement("div", { className: "row align-items-center p-2" }, /* @__PURE__ */ React3.createElement("div", { className: "col" }, /* @__PURE__ */ React3.createElement("h4", { className: "my-2 text-warning" }, "You might also like:"), /* @__PURE__ */ React3.createElement("div", { className: "row" }, beer.similar && renderSimilarBeers()))));
};
var beer_details_default = BeerDetails;

// src/components/beers.jsx
import PropTypes3 from "prop-types";
import { connect as connect3 } from "react-redux";
import { Modal, Alert, Spinner } from "react-bootstrap";
import { FontAwesomeIcon as FontAwesomeIcon2 } from "@fortawesome/react-fontawesome";
var Beers = ({
  beers = [],
  platformapps = [],
  displayBeer: displayBeer2,
  displayPlatformapp: displayPlatformapp2,
  selected = {},
  isLoading = false,
  error = null,
  searchQuery = "",
  isGivingUp = false,
  retryCount = 0
}) => {
  const [modalIsOpen, setModalIsOpen] = useState2(false);
  const displayDetails = (beer) => {
    displayBeer2(beer);
    setModalIsOpen(true);
  };
  const displayPlatformAppDetails = (platformapp) => {
    if (displayPlatformapp2) {
      displayPlatformapp2(platformapp);
    } else {
      displayBeer2(platformapp);
    }
    setModalIsOpen(true);
  };
  const closeModal = () => {
    setModalIsOpen(false);
  };
  const renderPlatformApps = () => {
    if (!platformapps || platformapps.length === 0) return null;
    return /* @__PURE__ */ React4.createElement("div", { className: "row row-eq-height py-3" }, /* @__PURE__ */ React4.createElement("div", { className: "col-12 mb-2" }, /* @__PURE__ */ React4.createElement("h4", { className: "text-secondary font-weight-bold" }, "Platform Applications")), platformapps.map((platformapp) => /* @__PURE__ */ React4.createElement(
      beer_default,
      {
        key: platformapp.voteid || platformapp.id,
        beer: platformapp,
        onDetail: displayPlatformAppDetails
      }
    )));
  };
  const renderBeersList = () => {
    if (isGivingUp) {
      return /* @__PURE__ */ React4.createElement("div", { className: "col-12" }, /* @__PURE__ */ React4.createElement(Alert, { variant: "danger", className: "shadow-sm border-0 my-4 text-center" }, /* @__PURE__ */ React4.createElement(FontAwesomeIcon2, { icon: "exclamation-triangle", className: "me-2 text-danger", size: "2x", "aria-hidden": "true" }), /* @__PURE__ */ React4.createElement("h4", { className: "alert-heading font-weight-bold mt-2" }, "Temporary Service Disruption"), /* @__PURE__ */ React4.createElement("p", { className: "lead" }, "Despite multiple consecutive attempts, metrics could not be retrieved at this time."), /* @__PURE__ */ React4.createElement("hr", null), /* @__PURE__ */ React4.createElement("p", { className: "mb-0 small text-muted" }, "The external API service is currently unresponsive. Please try refreshing this page in a few minutes.")));
    }
    if (error) {
      return /* @__PURE__ */ React4.createElement("div", { className: "col-12" }, /* @__PURE__ */ React4.createElement(Alert, { variant: "warning", className: "shadow-sm border-0" }, /* @__PURE__ */ React4.createElement(FontAwesomeIcon2, { icon: "exclamation-triangle", className: "me-2", "aria-hidden": "true" }), /* @__PURE__ */ React4.createElement("strong", null, "Service Connectivity Issue:"), " ", error, ".", " ", isLoading && /* @__PURE__ */ React4.createElement(Spinner, { animation: "border", size: "sm", variant: "dark", className: "ms-2", "aria-hidden": "true" }), /* @__PURE__ */ React4.createElement("br", null), /* @__PURE__ */ React4.createElement("small", { className: "text-dark" }, "Retry attempt ", retryCount, "/5 will occur automatically...")));
    }
    if (isLoading) {
      return /* @__PURE__ */ React4.createElement("div", { className: "col-12 text-center my-5", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React4.createElement(Spinner, { animation: "border", variant: "warning", className: "mb-2", "aria-hidden": "true" }), /* @__PURE__ */ React4.createElement("p", { className: "text-muted" }, "Retrieving catalog data..."));
    }
    if (beers.length === 0) {
      return /* @__PURE__ */ React4.createElement("div", { className: "col-12 my-5 text-center fade-in", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React4.createElement(FontAwesomeIcon2, { className: "beer-icon", icon: "beer", size: "5x", "aria-hidden": "true" }), /* @__PURE__ */ React4.createElement("h4", { className: "mt-4 text-muted font-weight-light" }, searchQuery ? `No records found for "${searchQuery}"` : "No items available in the current view."));
    }
    return beers.map((beer) => /* @__PURE__ */ React4.createElement(beer_default, { key: beer.id, beer, onDetail: displayDetails }));
  };
  return /* @__PURE__ */ React4.createElement(React4.Fragment, null, /* @__PURE__ */ React4.createElement("div", { className: "container" }, renderPlatformApps(), /* @__PURE__ */ React4.createElement("div", { className: "row row-eq-height py-5" }, renderBeersList())), /* @__PURE__ */ React4.createElement(
    Modal,
    {
      show: modalIsOpen,
      onHide: closeModal,
      size: "lg",
      "aria-label": selected?.name ? `${selected.name} details` : "Catalog item details"
    },
    modalIsOpen && !isLoading && /* @__PURE__ */ React4.createElement(beer_details_default, { beer: selected, onClose: closeModal })
  ));
};
Beers.propTypes = {
  displayBeer: PropTypes3.func.isRequired,
  displayPlatformapp: PropTypes3.func,
  selected: PropTypes3.object.isRequired,
  beers: PropTypes3.array,
  platformapps: PropTypes3.array,
  isLoading: PropTypes3.bool,
  error: PropTypes3.string,
  searchQuery: PropTypes3.string,
  isGivingUp: PropTypes3.bool,
  retryCount: PropTypes3.number
};
var mapStateToProps2 = (state) => ({
  selected: state.beer.selected,
  isLoading: state.beer.isLoading,
  error: state.beer.error,
  searchQuery: state.beer.searchQuery
});
var beers_default = connect3(
  mapStateToProps2,
  { displayBeer, displayPlatformapp }
)(Beers);

// src/gitInfo.json
var gitInfo_default = {
  branch: "bugfix/ADA-CASA-Tier2-OWASP-CICD",
  remoteRepoPath: "https://github.com/HolimaX/React.git",
  shortHash: "248ee7f"
};

// src/components/home.jsx
var AdSenseResolved = unwrapDefault(AdSense);
var AdSenseGoogle = AdSenseResolved && AdSenseResolved.Google ? AdSenseResolved.Google : null;
var Home = ({
  beers,
  platformapps,
  page,
  isLoading,
  error,
  searchQuery,
  fetchBeers: fetchBeers2,
  fetchMoreBeers: fetchMoreBeers2,
  fetchPlatformApps: fetchPlatformApps2,
  fetchMorePlatformApps: fetchMorePlatformApps2
}) => {
  const { authState } = useOktaAuth();
  const [attempts, setAttempts] = useState3(0);
  const [isGivingUp, setIsGivingUp] = useState3(false);
  useEffect3(() => {
    const shouldLoadPlatformApps = app_config_default.isPcdConfigured || false;
    if (shouldLoadPlatformApps && platformapps && platformapps.length === 0) {
      fetchPlatformApps2(page);
    }
    if (beers && beers.length === 0) {
      fetchBeers2(page);
    }
  }, [platformapps, beers, fetchPlatformApps2, fetchBeers2, page, isGivingUp]);
  useEffect3(() => {
    if (beers && beers.length > 0 && (attempts > 0 || isGivingUp)) {
      setAttempts(0);
      setIsGivingUp(false);
    }
  }, [beers, attempts, isGivingUp]);
  useEffect3(() => {
    if (error && attempts < 5 && !isLoading) {
      const timer = setTimeout(() => {
        console.info(`Retry attempt ${attempts + 1} for catalog data...`);
        setAttempts((prev) => prev + 1);
        fetchBeers2(page);
      }, 3e4);
      return () => clearTimeout(timer);
    }
    if (error && attempts >= 5) {
      setIsGivingUp(true);
    }
  }, [error, attempts, isLoading, fetchBeers2, page]);
  const onScroll = useCallback(() => {
    if (isLoading) return;
    if (window.innerHeight + document.documentElement.scrollTop > document.documentElement.offsetHeight - 100) {
      fetchMoreBeers2(page);
      if (fetchMorePlatformApps2 && (app_config_default.isPcdConfigured || false)) {
        fetchMorePlatformApps2(page);
      }
    }
  }, [isLoading, fetchMoreBeers2, fetchMorePlatformApps2, page]);
  useEffect3(() => {
    window.addEventListener("scroll", onScroll, false);
    return () => window.removeEventListener("scroll", onScroll, false);
  }, [onScroll]);
  const enableAds = process.env.REACT_APP_ENABLE_ADS === "true";
  const shareUrl = sanitizeShareUrl(
    typeof window !== "undefined" && window.location ? window.location.href : ""
  );
  return /* @__PURE__ */ React5.createElement(React5.Fragment, null, /* @__PURE__ */ React5.createElement("header", { className: "justify-content-center py-2 bg-warning text-center text-white" }, /* @__PURE__ */ React5.createElement("div", { className: "container" }, /* @__PURE__ */ React5.createElement("div", { className: "row" }, /* @__PURE__ */ React5.createElement("div", { className: "col" }, /* @__PURE__ */ React5.createElement("h1", { className: "font-weight-bold" }, "Beer Bank | ", authState?.isAuthenticated ? "The Personalized Cloud Dashboard" : "The Cloud Dashboard", " ", process.env.REACT_APP_VERSION || ""), gitInfo_default && gitInfo_default.remoteRepoPath && /* @__PURE__ */ React5.createElement("p", { className: "d-block small text-dark mb-1" }, gitInfo_default.remoteRepoPath, " (Supported apps: ", gitInfo_default.branch, "/", gitInfo_default.shortHash, ")"), /* @__PURE__ */ React5.createElement("p", null, "Find your favourite beer here (or open your personalized dashboard to access your available services)"))), /* @__PURE__ */ React5.createElement(search_default, null), /* @__PURE__ */ React5.createElement("div", { className: "d-flex justify-content-center gap-2 mt-3", role: "group", "aria-label": "Share this page" }, /* @__PURE__ */ React5.createElement(TwitterShareButton, { url: shareUrl, "aria-label": "Share on Twitter" }, /* @__PURE__ */ React5.createElement(TwitterIcon, { size: 32, round: true })), /* @__PURE__ */ React5.createElement(FacebookShareButton, { url: shareUrl, "aria-label": "Share on Facebook" }, /* @__PURE__ */ React5.createElement(FacebookIcon, { size: 32, round: true })), /* @__PURE__ */ React5.createElement(TelegramShareButton, { url: shareUrl, "aria-label": "Share on Telegram" }, /* @__PURE__ */ React5.createElement(TelegramIcon, { size: 32, round: true })), /* @__PURE__ */ React5.createElement(LinkedinShareButton, { url: shareUrl, "aria-label": "Share on LinkedIn" }, /* @__PURE__ */ React5.createElement(LinkedinIcon, { size: 32, round: true }))))), /* @__PURE__ */ React5.createElement(
    beers_default,
    {
      beers,
      platformapps,
      isLoading,
      error,
      searchQuery,
      isGivingUp,
      retryCount: attempts
    }
  ), enableAds && process.env.REACT_APP_GADS_ID && AdSenseGoogle && /* @__PURE__ */ React5.createElement("div", { className: "container text-center my-4" }, /* @__PURE__ */ React5.createElement(
    AdSenseGoogle,
    {
      client: process.env.REACT_APP_GADS_ID,
      slot: process.env.REACT_APP_GADS_SLOT || "",
      style: { display: "block" },
      format: "auto",
      responsive: "true"
    }
  )));
};
Home.propTypes = {
  fetchBeers: PropTypes4.func.isRequired,
  fetchMoreBeers: PropTypes4.func.isRequired,
  beers: PropTypes4.array.isRequired,
  fetchPlatformApps: PropTypes4.func.isRequired,
  fetchMorePlatformApps: PropTypes4.func.isRequired,
  platformapps: PropTypes4.array,
  page: PropTypes4.number.isRequired,
  isLoading: PropTypes4.bool.isRequired,
  error: PropTypes4.string,
  searchQuery: PropTypes4.string
};
var mapStateToProps3 = (state) => ({
  beers: state.beer.beers,
  platformapps: state.beer.platformapps,
  page: state.beer.page,
  isLoading: state.beer.isLoading,
  error: state.beer.error,
  searchQuery: state.beer.searchQuery
});
var home_default = connect4(
  mapStateToProps3,
  { fetchBeers, fetchMoreBeers, fetchPlatformApps, fetchMorePlatformApps }
)(Home);

// src/components/user.jsx
import React7, { useEffect as useEffect5 } from "react";
import { Link as Link2, useLocation } from "react-router-dom";

// src/components/shared/Navigation.js
import React6, { useCallback as useCallback2, useEffect as useEffect4 } from "react";
import { Link, NavLink } from "react-router-dom";
import { useOktaAuth as useOktaAuth2 } from "@okta/okta-react";
import ReactGA2 from "react-ga4";
var Navigation = () => {
  const { oktaAuth, authState } = useOktaAuth2();
  const logout = useCallback2(async () => {
    try {
      if (oktaAuth?.tokenManager?.clear) {
        oktaAuth.tokenManager.clear();
      }
      if (oktaAuth?.signOut) {
        await oktaAuth.signOut();
      }
    } catch (_err) {
    }
  }, [oktaAuth]);
  useEffect4(() => {
    trackPageview(ReactGA2, window.location.pathname);
  }, []);
  if (!authState) return null;
  const authNav = authState.isAuthenticated ? /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React6.createElement(NavLink, { className: ({ isActive }) => `nav-link font-weight-bold${isActive ? " active" : ""}`, to: "/profile" }, "Profile")), /* @__PURE__ */ React6.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React6.createElement("button", { type: "button", className: "btn btn-link nav-link text-warning", onClick: logout }, "Logout"))) : /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React6.createElement(NavLink, { className: ({ isActive }) => `nav-link${isActive ? " active" : ""}`, to: "/login" }, "Login")), /* @__PURE__ */ React6.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React6.createElement(NavLink, { className: ({ isActive }) => `nav-link text-warning font-weight-bold${isActive ? " active" : ""}`, to: "/register" }, "Register")));
  return /* @__PURE__ */ React6.createElement("nav", { className: "navbar navbar-expand-lg navbar-dark bg-dark shadow-sm", "aria-label": "Dashboard navigation" }, /* @__PURE__ */ React6.createElement("div", { className: "container-fluid" }, /* @__PURE__ */ React6.createElement(Link, { to: "/", className: "navbar-brand text-warning font-weight-bold" }, authState.isAuthenticated ? /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("abbr", { title: "Personalized Cloud Dashboard" }, "PCD"), " Home") : /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement("abbr", { title: "Cloud Dashboard" }, "CD"), " Home")), /* @__PURE__ */ React6.createElement("ul", { className: "navbar-nav ms-auto align-items-center" }, authNav)));
};
var Navigation_default = Navigation;

// src/components/user.jsx
import { useOktaAuth as useOktaAuth3 } from "@okta/okta-react";
import { Alert as Alert2 } from "react-bootstrap";
import ReactGA3 from "react-ga4";
import { FontAwesomeIcon as FontAwesomeIcon3 } from "@fortawesome/react-fontawesome";
var Dashboard = () => {
  const location = useLocation();
  const { authState } = useOktaAuth3();
  useEffect5(() => {
    trackPageview(ReactGA3, location.pathname);
  }, [location.pathname]);
  return /* @__PURE__ */ React7.createElement(React7.Fragment, null, /* @__PURE__ */ React7.createElement(Navigation_default, null), /* @__PURE__ */ React7.createElement("header", { className: "justify-content-center py-2 bg-warning text-center text-white shadow-sm" }, /* @__PURE__ */ React7.createElement("div", { className: "container" }, /* @__PURE__ */ React7.createElement("div", { className: "row" }, /* @__PURE__ */ React7.createElement("div", { className: "col" }, /* @__PURE__ */ React7.createElement("h1", { className: "font-weight-bold" }, "HolimaX Product Ecosystem | ", authState?.isAuthenticated ? /* @__PURE__ */ React7.createElement(React7.Fragment, null, "Personalized Cloud Dashboard (", /* @__PURE__ */ React7.createElement("abbr", { title: "Personalized Cloud Dashboard" }, "PCD"), ")") : /* @__PURE__ */ React7.createElement(React7.Fragment, null, "The Cloud Dashboard (", /* @__PURE__ */ React7.createElement("abbr", { title: "Cloud Dashboard" }, "CD"), ")")), /* @__PURE__ */ React7.createElement("p", null, "Version ", process.env.REACT_APP_VERSION || PACKAGE_VERSION || "0.1.42", " - Please", " ", /* @__PURE__ */ React7.createElement(Link2, { to: "/login", className: "text-white text-decoration-underline fw-bold" }, "Login"), " ", "to view your personalized resources!"))))), /* @__PURE__ */ React7.createElement("section", { className: "py-5 bg-light", "aria-label": "Product Ecosystem Overview" }, /* @__PURE__ */ React7.createElement("div", { className: "container" }, /* @__PURE__ */ React7.createElement(Alert2, { variant: "warning", className: "shadow-sm border-0 mb-5 fw-light" }, /* @__PURE__ */ React7.createElement(FontAwesomeIcon3, { icon: "exclamation-triangle", className: "me-2", "aria-hidden": "true" }), /* @__PURE__ */ React7.createElement("strong", null, "Ecosystem Notice:"), " If you have access to the ", /* @__PURE__ */ React7.createElement("strong", null, "Personalized Cloud Dashboard (", /* @__PURE__ */ React7.createElement("abbr", { title: "Personalized Cloud Dashboard" }, "PCD"), ")"), ", but are currently utilizing the standard ", /* @__PURE__ */ React7.createElement("strong", null, "Cloud Dashboard (", /* @__PURE__ */ React7.createElement("abbr", { title: "Cloud Dashboard" }, "CD"), ")"), " interface, certain premium data synchronization features and advanced analytical modules will remain unused."), /* @__PURE__ */ React7.createElement("div", { className: "row" }, /* @__PURE__ */ React7.createElement("div", { className: "col-md-6 col-lg-4 mb-4" }, /* @__PURE__ */ React7.createElement("div", { className: "card h-100 shadow-sm border-0 rounded-lg text-center p-4" }, /* @__PURE__ */ React7.createElement("div", { className: "text-warning mb-3 display-4" }, /* @__PURE__ */ React7.createElement(FontAwesomeIcon3, { icon: "mobile-alt", "aria-hidden": "true" })), /* @__PURE__ */ React7.createElement("h5", { className: "font-weight-bold" }, "Mobile Application"), /* @__PURE__ */ React7.createElement("p", { className: "small text-muted" }, "Flagship mobile client for real-time telemetry tracking and synchronization."), /* @__PURE__ */ React7.createElement("div", { className: "mt-auto" }, /* @__PURE__ */ React7.createElement("span", { className: "badge bg-secondary" }, "Android Companion")))), /* @__PURE__ */ React7.createElement("div", { className: "col-md-6 col-lg-4 mb-4" }, /* @__PURE__ */ React7.createElement("div", { className: "card h-100 shadow-sm border-0 rounded-lg text-center p-4" }, /* @__PURE__ */ React7.createElement("div", { className: "text-warning mb-3 display-4" }, /* @__PURE__ */ React7.createElement(FontAwesomeIcon3, { icon: "cloud", "aria-hidden": "true" })), /* @__PURE__ */ React7.createElement("h5", { className: "font-weight-bold" }, "Cloud Dashboard (", /* @__PURE__ */ React7.createElement("abbr", { title: "Personalized Cloud Dashboard" }, "PCD"), ")"), /* @__PURE__ */ React7.createElement("p", { className: "small text-muted" }, "Personalized data synchronization and management portal for authenticated users."), /* @__PURE__ */ React7.createElement("div", { className: "mt-auto" }, /* @__PURE__ */ React7.createElement("span", { className: "badge bg-primary" }, "Cloud Core")))), /* @__PURE__ */ React7.createElement("div", { className: "col-md-6 col-lg-4 mb-4" }, /* @__PURE__ */ React7.createElement("div", { className: "card h-100 shadow-sm border-0 rounded-lg text-center p-4" }, /* @__PURE__ */ React7.createElement("div", { className: "text-warning mb-3 display-4" }, /* @__PURE__ */ React7.createElement(FontAwesomeIcon3, { icon: "chart-bar", "aria-hidden": "true" })), /* @__PURE__ */ React7.createElement("h5", { className: "font-weight-bold" }, "Visualizer (", /* @__PURE__ */ React7.createElement("abbr", { title: "Data Source Visualizer" }, "DSV"), ")"), /* @__PURE__ */ React7.createElement("p", { className: "small text-muted" }, "Advanced visualization engine for cross-platform health and activity metrics."), /* @__PURE__ */ React7.createElement("div", { className: "mt-auto" }, /* @__PURE__ */ React7.createElement("span", { className: "badge bg-success" }, "Telemetry Visualizer"))))))));
};
var user_default = Dashboard;

// src/components/favourites.jsx
import React8, { useEffect as useEffect6 } from "react";
import PropTypes5 from "prop-types";
import { connect as connect5 } from "react-redux";
import { useOktaAuth as useOktaAuth4 } from "@okta/okta-react";
import ReactGA4 from "react-ga4";
var Favourites = ({ favourites = [] }) => {
  const { authState } = useOktaAuth4();
  useEffect6(() => {
    trackPageview(ReactGA4, window.location.pathname);
  }, []);
  return /* @__PURE__ */ React8.createElement(React8.Fragment, null, /* @__PURE__ */ React8.createElement("header", { className: "justify-content-center py-2 bg-warning text-center text-white" }, /* @__PURE__ */ React8.createElement("div", { className: "container" }, /* @__PURE__ */ React8.createElement("div", { className: "row" }, /* @__PURE__ */ React8.createElement("div", { className: "col" }, /* @__PURE__ */ React8.createElement("h1", { className: "font-weight-bold" }, "Beer Bank | ", authState?.isAuthenticated ? "The Personalized Cloud Dashboard" : "The Cloud Dashboard", " ", process.env.REACT_APP_VERSION || ""), /* @__PURE__ */ React8.createElement("p", null, "These are your favourite beers"))))), /* @__PURE__ */ React8.createElement(beers_default, { beers: favourites, platformapps: favourites }));
};
Favourites.propTypes = {
  favourites: PropTypes5.array.isRequired
};
var mapStateToProps4 = (state) => ({
  favourites: state.beer.favourites
});
var favourites_default = connect5(
  mapStateToProps4,
  {}
)(Favourites);

// src/components/navbar.jsx
import React9, { useEffect as useEffect7, useCallback as useCallback3 } from "react";
import { Link as Link3, NavLink as NavLink2, useLocation as useLocation2 } from "react-router-dom";
import { useOktaAuth as useOktaAuth5 } from "@okta/okta-react";
import ReactGA5 from "react-ga4";
var Navbar = () => {
  const location = useLocation2();
  const { authState, oktaAuth } = useOktaAuth5();
  const logout = useCallback3(async () => {
    try {
      if (oktaAuth?.tokenManager?.clear) {
        oktaAuth.tokenManager.clear();
      }
      if (oktaAuth?.signOut) {
        await oktaAuth.signOut();
      }
    } catch (_err) {
    }
  }, [oktaAuth]);
  useEffect7(() => {
    trackPageview(ReactGA5, location.pathname);
  }, [location.pathname]);
  return /* @__PURE__ */ React9.createElement("nav", { className: "navbar navbar-expand fixed-top navbar-dark bg-warning shadow-sm", "aria-label": "Main navigation" }, /* @__PURE__ */ React9.createElement("div", { className: "container-fluid" }, /* @__PURE__ */ React9.createElement(Link3, { to: "/", className: "navbar-brand font-weight-bold text-white" }, "Beer Bank"), /* @__PURE__ */ React9.createElement("div", { className: "collapse navbar-collapse", id: "navbarsExample02" }, /* @__PURE__ */ React9.createElement("ul", { className: "navbar-nav ms-auto align-items-center" }, /* @__PURE__ */ React9.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React9.createElement(NavLink2, { end: true, className: ({ isActive }) => `nav-link text-white${isActive ? " active" : ""}`, to: "/" }, "Home")), /* @__PURE__ */ React9.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React9.createElement(NavLink2, { className: ({ isActive }) => `nav-link text-white${isActive ? " active" : ""}`, to: "/favourite" }, "Favourite")), /* @__PURE__ */ React9.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React9.createElement(NavLink2, { className: ({ isActive }) => `nav-link text-white${isActive ? " active" : ""}`, to: "/user" }, "Dashboard")), authState?.isAuthenticated ? /* @__PURE__ */ React9.createElement(React9.Fragment, null, /* @__PURE__ */ React9.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React9.createElement(NavLink2, { className: ({ isActive }) => `nav-link text-white${isActive ? " active" : ""}`, to: "/profile" }, "Profile")), /* @__PURE__ */ React9.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React9.createElement("button", { type: "button", className: "btn btn-link nav-link text-white", onClick: logout }, "Logout"))) : /* @__PURE__ */ React9.createElement("li", { className: "nav-item" }, /* @__PURE__ */ React9.createElement(NavLink2, { className: ({ isActive }) => `nav-link text-white${isActive ? " active" : ""}`, to: "/login" }, "Login"))))));
};
var navbar_default = Navbar;

// src/components/auth/LoginForm.js
import React10, { useEffect as useEffect8, useState as useState4 } from "react";
import { Link as Link4 } from "react-router-dom";
import { useOktaAuth as useOktaAuth6 } from "@okta/okta-react";
import { FontAwesomeIcon as FontAwesomeIcon4 } from "@fortawesome/react-fontawesome";
import { faBeer, faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";
var GENERIC_AUTH_ERROR = "Login failed. Please verify your credentials and try again.";
var LoginForm = () => {
  const { oktaAuth } = useOktaAuth6();
  const [sessionToken, setSessionToken] = useState4(null);
  const [error, setError] = useState4(null);
  const [username, setUsername] = useState4("");
  const [password, setPassword] = useState4("");
  const [isSubmitting, setIsSubmitting] = useState4(false);
  useEffect8(() => () => {
    setPassword("");
    setSessionToken(null);
  }, []);
  const handleOidcRedirect = () => {
    setError(null);
    if (oktaAuth?.signInWithRedirect) {
      Promise.resolve(oktaAuth.signInWithRedirect()).catch(() => {
        setError("Unable to initiate Okta OIDC sign-in. Please verify authentication configuration.");
      });
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Please enter both username and password.");
      return;
    }
    const signInFn = oktaAuth?.signInWithCredentials || oktaAuth?.signIn;
    if (!signInFn) {
      setError("Authentication provider is unavailable in this environment.");
      return;
    }
    const submittedPassword = password;
    setPassword("");
    setIsSubmitting(true);
    Promise.resolve(
      signInFn.call(oktaAuth, {
        username: trimmedUsername,
        password: submittedPassword
      })
    ).then((res) => {
      if (res && res.sessionToken) {
        setSessionToken(res.sessionToken);
      } else {
        setError(GENERIC_AUTH_ERROR);
      }
    }).catch(() => {
      setError(GENERIC_AUTH_ERROR);
    }).finally(() => {
      setIsSubmitting(false);
    });
  };
  const handleUsernameChange = (e) => setUsername(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);
  if (sessionToken) {
    if (oktaAuth?.signInWithRedirect) {
      oktaAuth.signInWithRedirect({ sessionToken });
    }
    return null;
  }
  return /* @__PURE__ */ React10.createElement("div", { className: "bg-light py-5 min-vh-100 mt-5" }, error && /* @__PURE__ */ React10.createElement("div", { className: "alert alert-warning alert-dismissible fade show shadow-sm", role: "alert" }, /* @__PURE__ */ React10.createElement("strong", null, "Notice:"), " ", error, /* @__PURE__ */ React10.createElement("button", { type: "button", className: "btn-close", onClick: () => setError(null), "aria-label": "Close" })), /* @__PURE__ */ React10.createElement("div", { className: "row justify-content-center" }, /* @__PURE__ */ React10.createElement("div", { className: "col-md-8 col-lg-5" }, /* @__PURE__ */ React10.createElement("div", { className: "card shadow-sm border-0 rounded-3" }, /* @__PURE__ */ React10.createElement("div", { className: "card-header bg-white border-bottom-0 pt-4 text-center" }, /* @__PURE__ */ React10.createElement("div", { className: "text-warning mb-2 display-4" }, /* @__PURE__ */ React10.createElement(FontAwesomeIcon4, { icon: faBeer, "aria-hidden": "true" })), /* @__PURE__ */ React10.createElement("h3", { className: "fw-light my-2" }, "Account Login"), /* @__PURE__ */ React10.createElement("p", { className: "text-muted small" }, "Access Personalized Cloud Dashboard (", /* @__PURE__ */ React10.createElement("abbr", { title: "Personalized Cloud Dashboard" }, "PCD"), ") features!")), /* @__PURE__ */ React10.createElement("div", { className: "card-body px-4" }, /* @__PURE__ */ React10.createElement("form", { onSubmit: handleSubmit, noValidate: true }, /* @__PURE__ */ React10.createElement("div", { className: "mb-3" }, /* @__PURE__ */ React10.createElement("label", { htmlFor: "username", className: "form-label small text-muted" }, "Username:"), /* @__PURE__ */ React10.createElement("div", { className: "input-group input-group-alternative" }, /* @__PURE__ */ React10.createElement("span", { className: "input-group-text", "aria-hidden": "true" }, /* @__PURE__ */ React10.createElement(FontAwesomeIcon4, { icon: faEnvelope, className: "text-muted", "aria-hidden": "true" })), /* @__PURE__ */ React10.createElement(
    "input",
    {
      className: "form-control",
      placeholder: "Username or Email",
      type: "text",
      id: "username",
      name: "username",
      autoComplete: "username",
      maxLength: 254,
      value: username,
      onChange: handleUsernameChange,
      required: true
    }
  ))), /* @__PURE__ */ React10.createElement("div", { className: "mb-4" }, /* @__PURE__ */ React10.createElement("label", { htmlFor: "password", className: "form-label small text-muted" }, "Password:"), /* @__PURE__ */ React10.createElement("div", { className: "input-group input-group-alternative" }, /* @__PURE__ */ React10.createElement("span", { className: "input-group-text", "aria-hidden": "true" }, /* @__PURE__ */ React10.createElement(FontAwesomeIcon4, { icon: faLock, className: "text-muted", "aria-hidden": "true" })), /* @__PURE__ */ React10.createElement(
    "input",
    {
      className: "form-control",
      placeholder: "Password",
      type: "password",
      id: "password",
      name: "password",
      autoComplete: "current-password",
      maxLength: 128,
      value: password,
      onChange: handlePasswordChange,
      required: true
    }
  ))), /* @__PURE__ */ React10.createElement("div", { className: "text-center mb-3" }, /* @__PURE__ */ React10.createElement(
    "button",
    {
      type: "submit",
      id: "submit",
      disabled: isSubmitting,
      className: "btn btn-warning w-100 shadow-sm py-2 fw-bold text-uppercase"
    },
    "Login"
  )), oktaAuth?.signInWithRedirect && /* @__PURE__ */ React10.createElement("div", { className: "text-center mb-3" }, /* @__PURE__ */ React10.createElement(
    "button",
    {
      type: "button",
      onClick: handleOidcRedirect,
      className: "btn btn-outline-dark w-100 py-2 fw-semibold"
    },
    "Sign in with Okta (OIDC / PKCE)"
  )), /* @__PURE__ */ React10.createElement("div", { className: "text-center mt-3" }, /* @__PURE__ */ React10.createElement("p", { className: "small text-muted mb-0" }, "Don't have an account?", " ", /* @__PURE__ */ React10.createElement(Link4, { to: "/register", className: "text-warning fw-bold" }, "Register here")))))))));
};
var LoginForm_default = LoginForm;

// src/components/auth/LoginPage.js
import React11 from "react";
import { Navigate } from "react-router-dom";
import { useOktaAuth as useOktaAuth7 } from "@okta/okta-react";
var LoginPage = ({ baseUrl }) => {
  const { authState, oktaAuth } = useOktaAuth7();
  if (!oktaAuth) {
    return /* @__PURE__ */ React11.createElement("div", { className: "p-5 text-center" }, /* @__PURE__ */ React11.createElement("h1", null, "Login Unavailable"), /* @__PURE__ */ React11.createElement("p", null, "Authentication service is not configured in this environment."));
  }
  if (authState?.isAuthenticated) {
    return /* @__PURE__ */ React11.createElement(Navigate, { to: "/profile", replace: true });
  }
  return /* @__PURE__ */ React11.createElement(LoginForm_default, { baseUrl });
};
var LoginPage_default = LoginPage;

// src/components/auth/ProfilePage.js
import React12, { useEffect as useEffect9, useRef as useRef2, useState as useState5 } from "react";
import { useOktaAuth as useOktaAuth8 } from "@okta/okta-react";
var ProfilePage = ({ healthCards = [] }) => {
  const { oktaAuth, authState } = useOktaAuth8();
  const [user, setUser] = useState5(null);
  const isAuthenticated = Boolean(authState?.isAuthenticated);
  const oktaAuthRef = useRef2(oktaAuth);
  oktaAuthRef.current = oktaAuth;
  useEffect9(() => {
    let isMounted = true;
    const currentOktaAuth = oktaAuthRef.current;
    if (isAuthenticated && currentOktaAuth?.getUser) {
      currentOktaAuth.getUser().then((profile) => {
        if (isMounted) {
          setUser(profile || null);
        }
      }).catch(() => {
        if (isMounted) {
          setUser(null);
        }
      });
    } else {
      setUser((prev) => prev === null ? prev : null);
    }
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);
  if (!user) return null;
  const pcdEntitlement = verifyPcdAccess(user, authState);
  const isPro = pcdEntitlement.authorized;
  return /* @__PURE__ */ React12.createElement("div", { className: "profile-wrapper container py-5 mt-5" }, /* @__PURE__ */ React12.createElement("section", { className: "pro-appreciation" }, isPro && /* @__PURE__ */ React12.createElement("div", { className: "alert alert-warning shadow-sm mb-4" }, /* @__PURE__ */ React12.createElement("h4", { className: "fw-bold" }, "Welcome, Valued Customer!"), /* @__PURE__ */ React12.createElement("p", { className: "mb-0" }, "Your account is enabled for Personalized Cloud Dashboard (PCD) integration features."))), /* @__PURE__ */ React12.createElement("div", { className: "card shadow-sm border-0 rounded-3 mb-4" }, /* @__PURE__ */ React12.createElement("div", { className: "card-header bg-white border-bottom-0 pt-4" }, /* @__PURE__ */ React12.createElement("h3", { className: "fw-light mb-1" }, "User Profile"), /* @__PURE__ */ React12.createElement("p", { className: "text-muted small" }, "Personalized account overview and configuration settings")), /* @__PURE__ */ React12.createElement("div", { className: "card-body px-4" }, /* @__PURE__ */ React12.createElement("ul", { className: "list-group list-group-flush mb-3" }, /* @__PURE__ */ React12.createElement("li", { className: "list-group-item d-flex justify-content-between align-items-center" }, /* @__PURE__ */ React12.createElement("strong", null, "Name:"), /* @__PURE__ */ React12.createElement("span", null, user.name || "N/A")), /* @__PURE__ */ React12.createElement("li", { className: "list-group-item d-flex justify-content-between align-items-center" }, /* @__PURE__ */ React12.createElement("strong", null, "Email / Account:"), /* @__PURE__ */ React12.createElement("span", null, user.email || "N/A")), /* @__PURE__ */ React12.createElement("li", { className: "list-group-item d-flex justify-content-between align-items-center" }, /* @__PURE__ */ React12.createElement("strong", null, "Locale:"), /* @__PURE__ */ React12.createElement("span", null, user.locale || "en_US")), /* @__PURE__ */ React12.createElement("li", { className: "list-group-item d-flex justify-content-between align-items-center" }, /* @__PURE__ */ React12.createElement("strong", null, "Access Tier:"), /* @__PURE__ */ React12.createElement("span", { className: "badge bg-warning text-dark" }, pcdEntitlement.tier)), /* @__PURE__ */ React12.createElement("li", { className: "list-group-item d-flex justify-content-between align-items-center" }, /* @__PURE__ */ React12.createElement("strong", null, "Sync Status:"), /* @__PURE__ */ React12.createElement("span", { className: "text-success fw-bold" }, "Active"))))), /* @__PURE__ */ React12.createElement("div", { className: "card shadow-sm border-0 rounded-3 mb-4" }, /* @__PURE__ */ React12.createElement("div", { className: "card-header bg-white border-bottom-0 pt-4" }, /* @__PURE__ */ React12.createElement("h4", { className: "fw-light mb-1" }, "Your Cloud Dashboard Cards"), /* @__PURE__ */ React12.createElement("p", { className: "text-muted small" }, "Processed telemetry cards and synchronized targets")), /* @__PURE__ */ React12.createElement("div", { className: "card-body px-4" }, Array.isArray(healthCards) && healthCards.length > 0 ? healthCards.map((card) => /* @__PURE__ */ React12.createElement("div", { className: "border rounded p-3 mb-2 shadow-sm", key: card.id }, /* @__PURE__ */ React12.createElement("div", { className: "d-flex justify-content-between align-items-center" }, /* @__PURE__ */ React12.createElement("strong", null, card.title), /* @__PURE__ */ React12.createElement("span", { className: "badge bg-info text-dark" }, "Source: ", card.meta?.dataSource || "Sync Target")), /* @__PURE__ */ React12.createElement("p", { className: "mb-1 mt-2" }, card.summary))) : /* @__PURE__ */ React12.createElement("p", { className: "text-muted font-italic mb-0" }, "No custom telemetry cards configured yet. Synchronize your mobile app or external integrations to view cards here."))));
};
var ProfilePage_default = ProfilePage;

// src/components/auth/RegistrationForm.js
import React13, { useState as useState6, useCallback as useCallback4, useEffect as useEffect10 } from "react";
import { useOktaAuth as useOktaAuth9 } from "@okta/okta-react";
import Reaptcha from "reaptcha";
import axios from "axios";
import { FontAwesomeIcon as FontAwesomeIcon5 } from "@fortawesome/react-fontawesome";
import { faBeer as faBeer2, faEnvelope as faEnvelope2, faLock as faLock2 } from "@fortawesome/free-solid-svg-icons";
var ReaptchaWidget = unwrapDefault(Reaptcha);
var httpClient = unwrapDefault(axios);
var GENERIC_REGISTRATION_ERROR = "Unable to complete registration. Please check your details and try again.";
var RegistrationForm = () => {
  const { oktaAuth } = useOktaAuth9();
  const [fields, setFields] = useState6({ firstName: "", lastName: "", email: "", password: "" });
  const [captchaToken, setCaptchaToken] = useState6(null);
  const [error, setError] = useState6(null);
  const [sessionToken, setSessionToken] = useState6(null);
  const [isSubmitting, setIsSubmitting] = useState6(false);
  const rawKey = (process.env.REACT_APP_REAPTCHA_SITE_KEY || process.env.REACT_APP_REAPTCHA || "").trim();
  const key = isValidRecaptchaSiteKey(rawKey) ? rawKey : "";
  useEffect10(() => () => {
    setFields({ firstName: "", lastName: "", email: "", password: "" });
    setCaptchaToken(null);
    setSessionToken(null);
  }, []);
  const handleChange = useCallback4((e) => {
    const { id, value } = e.target;
    setFields((prev) => ({ ...prev, [id]: value }));
  }, []);
  const handleCaptchaVerify = useCallback4((token) => {
    setCaptchaToken(token || null);
  }, []);
  const handleCaptchaExpire = useCallback4(() => {
    setCaptchaToken(null);
  }, []);
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    const firstName = fields.firstName.trim().slice(0, 100);
    const lastName = fields.lastName.trim().slice(0, 100);
    const email = fields.email.trim().slice(0, 254);
    const submittedPassword = fields.password;
    if (!firstName || !lastName || !email) {
      setError("Please complete all required registration fields.");
      return;
    }
    const passwordCheck = validatePasswordPolicy(submittedPassword);
    if (!passwordCheck.valid) {
      setError(passwordCheck.message);
      return;
    }
    if (key && !captchaToken) {
      setError("Please complete the anti-automation verification challenge before registering.");
      return;
    }
    setFields((prev) => ({ ...prev, password: "" }));
    setIsSubmitting(true);
    const payload = {
      firstName,
      lastName,
      email,
      password: submittedPassword
    };
    if (captchaToken) {
      payload.captchaToken = captchaToken;
    }
    httpClient.post("/api/users", payload, {
      withCredentials: true,
      timeout: 1e4,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest"
      }
    }).then(() => {
      const signInFn = oktaAuth?.signInWithCredentials || oktaAuth?.signIn;
      if (signInFn) {
        return signInFn.call(oktaAuth, {
          username: email,
          password: submittedPassword
        }).then((res) => setSessionToken(res?.sessionToken || null)).catch(() => {
          setError("Registration successful, but auto-login failed. Please login manually.");
        });
      }
      return void 0;
    }).catch(() => {
      setError(GENERIC_REGISTRATION_ERROR);
      setCaptchaToken(null);
    }).finally(() => {
      setIsSubmitting(false);
    });
  };
  if (sessionToken) {
    if (oktaAuth?.signInWithRedirect) {
      oktaAuth.signInWithRedirect({ sessionToken });
    }
    return null;
  }
  return /* @__PURE__ */ React13.createElement("div", { className: "bg-light py-5 min-vh-100 mt-5" }, error && /* @__PURE__ */ React13.createElement("div", { className: "alert alert-warning alert-dismissible fade show shadow-sm", role: "alert" }, /* @__PURE__ */ React13.createElement("strong", null, "Notice:"), " ", error, /* @__PURE__ */ React13.createElement("button", { type: "button", className: "btn-close", onClick: () => setError(null), "aria-label": "Close" })), /* @__PURE__ */ React13.createElement("div", { className: "row justify-content-center" }, /* @__PURE__ */ React13.createElement("div", { className: "col-md-8 col-lg-5" }, /* @__PURE__ */ React13.createElement("div", { className: "card shadow-sm border-0 rounded-3" }, /* @__PURE__ */ React13.createElement("div", { className: "card-header bg-white border-bottom-0 pt-4 text-center" }, /* @__PURE__ */ React13.createElement("div", { className: "text-warning mb-2 display-4" }, /* @__PURE__ */ React13.createElement(FontAwesomeIcon5, { icon: faBeer2, "aria-hidden": "true" })), /* @__PURE__ */ React13.createElement("h3", { className: "fw-light my-2" }, "Create Account"), /* @__PURE__ */ React13.createElement("p", { className: "text-muted small" }, "Access Personalized Cloud Dashboard (", /* @__PURE__ */ React13.createElement("abbr", { title: "Personalized Cloud Dashboard" }, "PCD"), ") features!")), /* @__PURE__ */ React13.createElement("div", { className: "card-body px-4" }, /* @__PURE__ */ React13.createElement("form", { onSubmit: handleSubmit }, /* @__PURE__ */ React13.createElement("div", { className: "mb-3" }, /* @__PURE__ */ React13.createElement("label", { htmlFor: "email", className: "form-label small text-muted" }, "Email Address:"), /* @__PURE__ */ React13.createElement("div", { className: "input-group input-group-alternative" }, /* @__PURE__ */ React13.createElement("span", { className: "input-group-text", "aria-hidden": "true" }, /* @__PURE__ */ React13.createElement(FontAwesomeIcon5, { icon: faEnvelope2, className: "text-muted", "aria-hidden": "true" })), /* @__PURE__ */ React13.createElement(
    "input",
    {
      className: "form-control",
      placeholder: "Email Address",
      type: "email",
      id: "email",
      name: "email",
      autoComplete: "email",
      maxLength: 254,
      value: fields.email,
      onChange: handleChange,
      required: true
    }
  ))), /* @__PURE__ */ React13.createElement("div", { className: "row" }, /* @__PURE__ */ React13.createElement("div", { className: "col-6 pe-1" }, /* @__PURE__ */ React13.createElement("div", { className: "mb-3" }, /* @__PURE__ */ React13.createElement("label", { htmlFor: "firstName", className: "form-label small text-muted" }, "First Name:"), /* @__PURE__ */ React13.createElement(
    "input",
    {
      className: "form-control",
      placeholder: "First Name",
      type: "text",
      id: "firstName",
      name: "firstName",
      autoComplete: "given-name",
      maxLength: 100,
      value: fields.firstName,
      onChange: handleChange,
      required: true
    }
  ))), /* @__PURE__ */ React13.createElement("div", { className: "col-6 ps-1" }, /* @__PURE__ */ React13.createElement("div", { className: "mb-3" }, /* @__PURE__ */ React13.createElement("label", { htmlFor: "lastName", className: "form-label small text-muted" }, "Last Name:"), /* @__PURE__ */ React13.createElement(
    "input",
    {
      className: "form-control",
      placeholder: "Last Name",
      type: "text",
      id: "lastName",
      name: "lastName",
      autoComplete: "family-name",
      maxLength: 100,
      value: fields.lastName,
      onChange: handleChange,
      required: true
    }
  )))), /* @__PURE__ */ React13.createElement("div", { className: "mb-4" }, /* @__PURE__ */ React13.createElement("label", { htmlFor: "password", className: "form-label small text-muted" }, "Password:"), /* @__PURE__ */ React13.createElement("div", { className: "input-group input-group-alternative" }, /* @__PURE__ */ React13.createElement("span", { className: "input-group-text", "aria-hidden": "true" }, /* @__PURE__ */ React13.createElement(FontAwesomeIcon5, { icon: faLock2, className: "text-muted", "aria-hidden": "true" })), /* @__PURE__ */ React13.createElement(
    "input",
    {
      className: "form-control",
      placeholder: "Password",
      type: "password",
      id: "password",
      name: "password",
      autoComplete: "new-password",
      minLength: 12,
      maxLength: 128,
      "aria-describedby": "password-policy-hint",
      value: fields.password,
      onChange: handleChange,
      required: true
    }
  )), /* @__PURE__ */ React13.createElement("div", { id: "password-policy-hint", className: "form-text text-muted small" }, "Minimum 12 characters (maximum 128 characters).")), /* @__PURE__ */ React13.createElement("div", { className: "d-flex justify-content-center mb-4" }, key && ReaptchaWidget ? /* @__PURE__ */ React13.createElement(
    ReaptchaWidget,
    {
      sitekey: key,
      onVerify: handleCaptchaVerify,
      onExpire: handleCaptchaExpire
    }
  ) : null), /* @__PURE__ */ React13.createElement("div", { className: "text-center" }, /* @__PURE__ */ React13.createElement(
    "button",
    {
      type: "submit",
      id: "submit",
      disabled: isSubmitting,
      className: "btn btn-warning w-100 shadow-sm py-2 fw-bold text-uppercase"
    },
    "Register"
  ))))))));
};
var RegistrationForm_default = RegistrationForm;

// src/index.lib.js
var RESOLVED_VERSION = PACKAGE_VERSION || "0.1.42";
var PROTECTED_OPTION_KEYS = [
  "name",
  "version",
  "tier",
  "isPcdAuthorized",
  "pcdEntitlement",
  "capabilities",
  "status",
  "initialized",
  "compliance",
  "author",
  "license"
];
function myFunction(options = {}) {
  console.info("[CD Foundation] Initialized CD base module (@HolimaX/beerbank) with core services.");
  const safeInput = options && typeof options === "object" && !Array.isArray(options) ? options : {};
  const authState = safeInput.authState || null;
  const user = safeInput.user || null;
  const entitlement = verifyPcdAccess(user, authState);
  if ((safeInput.tier === "PRO" || safeInput.tier === "PREMIUM" || safeInput.isPcdAuthorized === true) && !entitlement.authorized) {
    console.warn(
      "[CD Foundation Security Alert] Unauthorized attempt to activate PCD premium tier detected. Access denied: caller does not hold verified Pro/Premium Okta entitlement."
    );
  }
  const safeOptions = sanitizePlainOptions(safeInput, PROTECTED_OPTION_KEYS);
  return {
    name: "@HolimaX/beerbank",
    version: RESOLVED_VERSION,
    author: "Linards Liepins (HolimaX)",
    license: "MIT",
    tier: entitlement.authorized ? `Cloud Dashboard (CD) + PCD ${entitlement.tier}` : "Cloud Dashboard (CD) Foundation",
    isPcdAuthorized: entitlement.authorized,
    pcdEntitlement: entitlement,
    status: "active",
    compliance: {
      securityBaseline: "CASA / OWASP aligned",
      wcag: "2.2 Level AA & AAA"
    },
    capabilities: [
      "catalog-browsing",
      "debounced-search",
      "platformapps-telemetry",
      "circuit-breaker-retry",
      "okta-oidc-auth",
      "favourites-sync",
      "wcag-2.2-aa-aaa-compliance",
      "hardened-security-controls"
    ],
    initialized: true,
    ...safeOptions
  };
}
Object.assign(myFunction, {
  myFunction,
  verifyPcdAccess,
  componentIdentityDescriptionAH,
  beerActions: beerActions_exports,
  beerActionTypes,
  beerReducer: reduce,
  rootReducer: reducers_default,
  store: store_default,
  appConfig: app_config_default,
  securityUtils: security_exports,
  Home: home_default,
  Dashboard: user_default,
  Favourites: favourites_default,
  Navbar: navbar_default,
  Search: search_default,
  Beer: beer_default,
  Beers: beers_default,
  BeerDetails: beer_details_default,
  Navigation: Navigation_default,
  LoginForm: LoginForm_default,
  LoginPage: LoginPage_default,
  ProfilePage: ProfilePage_default,
  RegistrationForm: RegistrationForm_default
});
var index_lib_default = myFunction;
export {
  beer_default as Beer,
  beer_details_default as BeerDetails,
  beers_default as Beers,
  user_default as Dashboard,
  favourites_default as Favourites,
  home_default as Home,
  LoginForm_default as LoginForm,
  LoginPage_default as LoginPage,
  navbar_default as Navbar,
  Navigation_default as Navigation,
  ProfilePage_default as ProfilePage,
  RegistrationForm_default as RegistrationForm,
  search_default as Search,
  app_config_default as appConfig,
  beerActionTypes,
  beerActions_exports as beerActions,
  reduce as beerReducer,
  componentIdentityDescriptionAH,
  index_lib_default as default,
  displayBeer,
  displayPlatformapp,
  fetchBeers,
  fetchMoreBeers,
  fetchMorePlatformApps,
  fetchPlatformApps,
  handleFavourite,
  handleFavouritePlatformapps,
  myFunction,
  reducers_default as rootReducer,
  searchBeers,
  searchPlatformapps,
  security_exports as securityUtils,
  store_default as store,
  verifyPcdAccess
};
