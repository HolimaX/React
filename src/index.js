import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { Security, LoginCallback } from "@okta/okta-react";
import { OktaAuth, toRelativeUrl } from '@okta/okta-auth-js';
import "./index.css";
import config from './app.config';
import App from "./App";
import { isValidGaMeasurementId, sanitizeRelativeRedirectUri } from './utils/security';
import { initAnalytics } from './utils/interop';

import { Provider } from "react-redux";
import * as serviceWorker from "./serviceWorker";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";

import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faStar,
  faBeer,
  faEnvelope,
  faLock,
  faExclamationTriangle,
  faMobileAlt,
  faCloud,
  faChartBar,
  faUserShield
} from "@fortawesome/free-solid-svg-icons";

import ReactGA from 'react-ga4';
import store from "./store";

library.add(faStar, faBeer, faEnvelope, faLock, faExclamationTriangle, faMobileAlt, faCloud, faChartBar, faUserShield);

// Initialize GA4 only when a valid measurement ID (G-XXXXXXXX) is provided
const gaId = process.env.REACT_APP_GA_TRACKING_ID || process.env.REACT_APP_GA_MEASUREMENT_ID;
if (isValidGaMeasurementId(gaId)) {
  initAnalytics(ReactGA, gaId.trim());
}

const isHttps = typeof window !== 'undefined' && window.location?.protocol === 'https:';
const origin = typeof window !== 'undefined' && window.location ? window.location.origin : 'https://localhost:3000';

// Configure Okta OIDC with PKCE, minimal profile scopes, in-memory/sessionStorage token management,
// and Secure/SameSite cookie flags.
const oktaAuth = new OktaAuth({
  issuer: config.isAuthConfigured ? config.issuer : 'https://dev-example.okta.com/oauth2/default',
  clientId: config.isAuthConfigured ? config.client_id : 'dummy-client-id',
  redirectUri: config.redirect_uri || `${origin}/implicit/callback`,
  postLogoutRedirectUri: origin,
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
  devMode: false,
  tokenManager: {
    storage: config.token_storage,
    autoRenew: true,
    autoRemove: true,
    secure: isHttps
  },
  cookies: {
    secure: isHttps,
    sameSite: 'lax'
  }
});

const AppWithRouter = () => {
  const navigate = useNavigate();

  const restoreOriginalUri = async (_oktaAuth, originalUri) => {
    const relativeUri = toRelativeUrl(originalUri || '/', window.location.origin);
    navigate(sanitizeRelativeRedirectUri(relativeUri, '/'), { replace: true });
  };

  return (
    <Security oktaAuth={oktaAuth} restoreOriginalUri={restoreOriginalUri}>
      <Routes>
        <Route path="/implicit/callback" element={<LoginCallback />} />
        <Route path="/*" element={<App />} />
      </Routes>
    </Security>
  );
};

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <Provider store={store}>
    <Router>
      <AppWithRouter />
    </Router>
  </Provider>
);

serviceWorker.unregister();
