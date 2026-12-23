import { beerActionTypes as actionTypes } from "./types";
import {
  isValidS3BucketName,
  sanitizeLogUrl,
  sanitizePathSegment,
  sanitizePositiveInt,
  sanitizeS3KeySegment,
  sanitizeSearchQuery,
  sanitizeUrl
} from "../utils/security";

// Optional browser AWS SDK reference for PlatformApps telemetry fallback.
// Avoid static AWS keys in REACT_APP_* variables; prefer Cognito/STS credentials or presigned URLs.
const AWS = typeof window !== 'undefined' && window.AWS ? window.AWS : null;

const formatDate = (date) => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
  const year = date.getFullYear();
  return `${day}${month}${year}`;
};

const getPcdBaseUrl = (pcd_url) => {
  const candidate = pcd_url || process.env.REACT_APP_PCD_PATH || 'https://api.example.com/';
  const safe = sanitizeUrl(candidate, {
    allowHttpLocalhost: process.env.NODE_ENV !== 'production',
    fallback: 'https://api.example.com/'
  });
  return safe.endsWith('/') ? safe : `${safe}/`;
};

// PlatformApps Circuit Breaker and Resilient Retry Mechanism
const MAX_RETRIES = 10;
const RETRY_DELAY = 5000; // 5 seconds
const REQUEST_TIMEOUT_MS = 10000; // 10 seconds

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const safeFetchJson = async (url, { credentials = 'omit' } = {}) => {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

  try {
    const fetchOptions = {
      credentials,
      referrerPolicy: 'no-referrer',
      headers: { Accept: 'application/json' }
    };
    if (controller) {
      fetchOptions.signal = controller.signal;
    }

    const res = await fetch(url, fetchOptions);
    if (!res || !res.ok) {
      throw new Error(`HTTP ${res ? res.status : 'NETWORK'}`);
    }
    return await res.json();
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

let isPlatformAppsHalted = false;

const fetchPlatformAppsWithRetry = async (url, maxAttempts = MAX_RETRIES) => {
  if (isPlatformAppsHalted) {
    throw new Error("PlatformApps API requests are halted due to previous permanent failure.");
  }

  const safeLogTarget = sanitizeLogUrl(url);
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await safeFetchJson(url, { credentials: 'omit' });
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts) {
        console.error(`[FINAL ATTEMPT ${attempt}/${maxAttempts}] Permanently failed: ${safeLogTarget}. Error: ${error.message}`);
        isPlatformAppsHalted = true; // Trip the circuit breaker for platformapps
        break;
      }

      console.warn(`[Attempt ${attempt}/${maxAttempts}] Failed: ${safeLogTarget}. Retrying in ${RETRY_DELAY / 1000}s...`);
      await sleep(RETRY_DELAY);
    }
  }
  throw lastError;
};

// PlatformApps Action Creators
export const fetchPlatformApps = (page = 1, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  if (safePage === 1) isPlatformAppsHalted = false; // Reset circuit breaker on page 1

  const state = (getState && getState().beer) || {};
  if (state.isPlatformAppsLoading || isPlatformAppsHalted) return;

  dispatch({ type: actionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });

  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const url = `${baseUrl}api/people`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    dispatch({
      type: actionTypes.FETCH_PLATFORMAPPS,
      payload: { platformapps, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchPlatformApps failed permanently after max retries.");
    dispatch({
      type: actionTypes.FETCH_PLATFORMAPPS,
      payload: { platformapps: [], page: safePage, isLoading: false, error: "Failed to load platform applications." }
    });
  }
};

export const fetchMorePlatformApps = (page, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  const state = (getState && getState().beer) || {};
  if (state.isPlatformAppsLoading || isPlatformAppsHalted) return;

  dispatch({ type: actionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });

  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const url = `${baseUrl}api/people/${safePage}`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    dispatch({
      type: actionTypes.FETCH_MORE_PLATFORMAPPS,
      payload: { platformapps, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchMorePlatformApps failed permanently after max retries.");
    dispatch({
      type: actionTypes.FETCH_MORE_PLATFORMAPPS,
      payload: { platformapps: [], page: safePage, isLoading: false, error: "Failed to load more platform applications." }
    });
  }
};

export const searchPlatformapps = (keyword, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  isPlatformAppsHalted = false; // Reset circuit breaker on search

  const safeKeyword = sanitizeSearchQuery(keyword);
  if (!safeKeyword) return;

  if ((getState && getState().beer?.isPlatformAppsLoading) || isPlatformAppsHalted) return;

  dispatch({ type: actionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });

  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const url = `${baseUrl}api/people/${encodeURIComponent(safeKeyword)}`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];
    dispatch({
      type: actionTypes.SEARCH_PLATFORMAPPS,
      payload: { platformapps, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("searchPlatformapps failed permanently after max retries.");
    dispatch({
      type: actionTypes.SEARCH_PLATFORMAPPS,
      payload: { platformapps: [], isLoading: false, error: "Failed to search platform applications." }
    });
  }
};

export const handleFavouritePlatformapps = platformapp => dispatch =>
  dispatch({
    type: actionTypes.HANDLE_FAVOURITE_PLATFORMAPP,
    payload: { platformapp }
  });

export const displayPlatformapp = (platformapp, pcd_url = process.env.REACT_APP_PCD_PATH) => async (dispatch, getState) => {
  if (!platformapp || typeof platformapp !== 'object') return;
  if ((getState && getState().beer?.isPlatformAppsLoading) || isPlatformAppsHalted) return;

  dispatch({ type: actionTypes.FETCHING_PLATFORMAPPS, payload: { isLoading: true } });

  try {
    const baseUrl = getPcdBaseUrl(pcd_url);
    const rawId = platformapp.voteid || platformapp.id || '';
    const safeId = sanitizePathSegment(rawId);
    const url = `${baseUrl}api/people/${encodeURIComponent(safeId)}`;
    const data = await fetchPlatformAppsWithRetry(url);
    const platformapps = Array.isArray(data) ? data : [];

    let selected = { ...platformapp, similar: platformapps };
    dispatch({
      type: actionTypes.DISPLAY_PLATFORMAPP,
      payload: { selected, isLoading: false }
    });
  } catch (_error) {
    console.warn("API displayPlatformapp failed, checking S3 fallback.");

    const s3Bucket = (process.env.REACT_APP_S3_BUCKET || '').trim();
    if (AWS && isValidS3BucketName(s3Bucket)) {
      try {
        const s3 = new AWS.S3();
        const user = (getState && getState().user) || {};
        const email = user.email_verified || user.email || 'default';
        const safePrefix = sanitizeS3KeySegment(email, 'default');
        const rawSuffix = (process.env.REACT_APP_S3_FALLBACK_SUFFIX || 'mockuser_chart_sleep.json').trim();
        const safeSuffix = sanitizePathSegment(rawSuffix, 64) || 'mockuser_chart_sleep.json';
        const params = {
          Bucket: s3Bucket,
          Key: `${safePrefix}/${formatDate(new Date())}_${safeSuffix}`
        };

        s3.getObject(params, (err, data) => {
          if (err) {
            console.warn("S3 fallback failed.");
            dispatch({
              type: actionTypes.DISPLAY_PLATFORMAPP,
              payload: { selected: platformapp, isLoading: false }
            });
          } else {
            try {
              const parsed = JSON.parse(data.Body.toString('utf-8'));
              const platformapps = Array.isArray(parsed) ? parsed : [];
              let selected = { ...platformapp, similar: platformapps };
              dispatch({
                type: actionTypes.DISPLAY_PLATFORMAPP,
                payload: { selected, isLoading: false }
              });
            } catch (_parseErr) {
              dispatch({
                type: actionTypes.DISPLAY_PLATFORMAPP,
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
      type: actionTypes.DISPLAY_PLATFORMAPP,
      payload: { selected: platformapp, isLoading: false }
    });
  }
};

// Beers with Circuit Breaker and Resilient Retry Mechanism
let isApiHalted = false;

const fetchWithRetry = async (url, maxAttempts = MAX_RETRIES) => {
  if (isApiHalted) {
    throw new Error("API requests are halted due to previous permanent failure.");
  }

  const safeLogTarget = sanitizeLogUrl(url);
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await safeFetchJson(url, { credentials: 'omit' });
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts) {
        console.error(`[FINAL ATTEMPT ${attempt}/${maxAttempts}] Permanently failed: ${safeLogTarget}. Error: ${error.message}`);
        isApiHalted = true; // Trip the circuit breaker
        break;
      }

      console.warn(`[Attempt ${attempt}/${maxAttempts}] Failed: ${safeLogTarget}. Retrying in ${RETRY_DELAY / 1000}s...`);
      await sleep(RETRY_DELAY);
    }
  }
  throw lastError;
};

export const fetchBeers = (page = 1) => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  if (safePage === 1) isApiHalted = false; // Reset circuit breaker on a fresh page 1 load

  const state = (getState && getState().beer) || {};
  // Guard: Stop if already loading, if circuit is broken, or if we have an error
  if (state.isLoading || state.error || isApiHalted) return;

  dispatch({ type: actionTypes.FETCHING_BEERS, payload: { isLoading: true } });

  try {
    const url = `https://api.punkapi.com/v2/beers?page=${safePage}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    dispatch({
      type: actionTypes.FETCH_BEERS,
      payload: { beers, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchBeers failed permanently after max retries.");
    dispatch({
      type: actionTypes.FETCH_BEERS,
      payload: { beers: [], page: safePage, isLoading: false, error: "Failed to load beers after several attempts." }
    });
  }
};

export const fetchMoreBeers = page => async (dispatch, getState) => {
  const safePage = sanitizePositiveInt(page, 1);
  const state = (getState && getState().beer) || {};
  // Guard: Prevent Page 2+ from starting if the circuit is broken
  if (state.isLoading || state.error || isApiHalted) return;

  dispatch({ type: actionTypes.FETCHING_BEERS, payload: { isLoading: true } });

  try {
    const url = `https://api.punkapi.com/v2/beers?page=${safePage}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    dispatch({
      type: actionTypes.FETCH_MORE_BEERS,
      payload: { beers, page: safePage, isLoading: false, error: null }
    });
  } catch (_error) {
    console.error("fetchMoreBeers failed permanently after max retries.");
    dispatch({
      type: actionTypes.FETCH_MORE_BEERS,
      payload: { beers: [], page: safePage, isLoading: false, error: "Failed to load more data." }
    });
  }
};

export const searchBeers = keyword => async (dispatch, getState) => {
  isApiHalted = false; // Reset circuit breaker when user performs a new search

  const safeKeyword = sanitizeSearchQuery(keyword);
  if (!safeKeyword) return;

  // Prevent multiple simultaneous searches
  if ((getState && getState().beer?.isLoading) || isApiHalted) return;

  // dispatch loading state: true
  dispatch({ type: actionTypes.FETCHING_BEERS, payload: { isLoading: true } });

  try {
    const url = `https://api.punkapi.com/v2/beers?beer_name=${encodeURIComponent(safeKeyword)}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];
    dispatch({
      type: actionTypes.SEARCH_BEERS,
      payload: { beers, isLoading: false }
    });
  } catch (_error) {
    console.error("searchBeers failed permanently after max retries.");
    dispatch({ type: actionTypes.SEARCH_BEERS, payload: { beers: [], isLoading: false } });
  }
};

export const handleFavourite = beer => dispatch =>
  dispatch({
    type: actionTypes.HANDLE_FAVOURITE_BEER,
    payload: { beer }
  });

export const displayBeer = beer => async (dispatch, getState) => {
  if (!beer || typeof beer !== 'object') return;
  // Prevent details fetch if circuit is broken
  if ((getState && getState().beer?.isLoading) || isApiHalted) return;

  // dispatch loading state: true
  dispatch({ type: actionTypes.FETCHING_BEERS, payload: { isLoading: true } });

  try {
    const rawYeast = beer.ingredients?.yeast;
    const safeYeast = sanitizeSearchQuery(rawYeast || '');
    if (!safeYeast) {
      dispatch({
        type: actionTypes.DISPLAY_BEER,
        payload: { selected: { ...beer, similar: [] }, isLoading: false }
      });
      return;
    }

    const url = `https://api.punkapi.com/v2/beers?per_page=3&yeast=${encodeURIComponent(safeYeast)}`;
    const data = await fetchWithRetry(url);
    const beers = Array.isArray(data) ? data : [];

    // compose selected beer and similar beers into bundle
    let selected = { ...beer, similar: beers };
    dispatch({
      type: actionTypes.DISPLAY_BEER,
      payload: { selected, isLoading: false }
    });
  } catch (_error) {
    console.error("displayBeer failed permanently after max retries.");
    dispatch({
      type: actionTypes.DISPLAY_BEER,
      payload: { selected: beer, isLoading: false }
    });
  }
};
