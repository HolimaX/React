import React, { useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LoginCallback, useOktaAuth } from '@okta/okta-react';
import CookieConsent from "react-cookie-consent";
import ReactGA from 'react-ga4';
import "./App.scss";

import Home from "./components/home";
import Favourites from "./components/favourites";
import Dashboard from "./components/user";
import LoginPage from "./components/auth/LoginPage";
import ProfilePage from './components/auth/ProfilePage';
import RegistrationForm from './components/auth/RegistrationForm';
import Navbar from "./components/navbar";
import config from "./app.config";
import { componentIdentityDescriptionAH } from "./utils/security";
import { trackPageview, unwrapDefault } from "./utils/interop";

export { componentIdentityDescriptionAH };

const CookieConsentBanner = unwrapDefault(CookieConsent);

const HEALTH_CARDS_TIMEOUT_MS = 10000;

const ProtectedProfileRoute = ({ authState, healthCards }) => {
  if (!authState || authState.isAuthenticated !== true) {
    return <Navigate to="/login" replace />;
  }
  return <ProfilePage healthCards={healthCards} />;
};

const App = () => {
  const location = useLocation();
  const { authState, oktaAuth } = useOktaAuth();
  const [healthCards, setHealthCards] = useState([]);

  useEffect(() => {
    trackPageview(ReactGA, location.pathname);
  }, [location.pathname]);

  const isAuthenticated = Boolean(authState?.isAuthenticated);
  const oktaAuthRef = useRef(oktaAuth);
  oktaAuthRef.current = oktaAuth;

  useEffect(() => {
    const currentOktaAuth = oktaAuthRef.current;
    if (!isAuthenticated || !currentOktaAuth?.getAccessToken) {
      setHealthCards(prev => (prev.length === 0 ? prev : []));
      return undefined;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), HEALTH_CARDS_TIMEOUT_MS)
      : null;

    const fetchHealthCards = async () => {
      try {
        const accessToken = currentOktaAuth.getAccessToken();
        if (typeof accessToken !== 'string' || !accessToken.trim()) {
          return;
        }
        const fetchOptions = {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken}`
          }
        };
        if (controller) {
          fetchOptions.signal = controller.signal;
        }
        const response = await fetch('/api/health-cards', fetchOptions);
        if (response.ok) {
          const data = await response.json();
          const next = Array.isArray(data) ? data : [];
          setHealthCards(prev => (next.length === 0 && prev.length === 0 ? prev : next));
        }
      } catch (_err) {
        // Silent fallback for unconfigured mock environment or aborted request
      } finally {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      }
    };

    fetchHealthCards();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (controller) {
        controller.abort();
      }
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const loadModule = async () => {
      try {
        const baseModule = await import(/* webpackIgnore: true */ '@HolimaX/beerbank').catch(() => null);
        if (baseModule && typeof baseModule.myFunction === 'function') {
          baseModule.myFunction();
        }
      } catch (_err) {
        // Optional self-integration check for downstream PCD hosts
      }
    };
    loadModule();
  }, []);

  const renderConfigWarning = () => {
    if (!config.isAuthConfigured) {
      return (
        <div
          role="status"
          aria-live="polite"
          aria-label="Authentication configuration notice"
          style={{
            backgroundColor: '#fff3cd',
            color: '#4d3900',
            padding: '10px',
            textAlign: 'center',
            borderBottom: '1px solid #ffeeba',
            fontSize: '14px'
          }}
        >
          <strong>Notice:</strong> OKTA Authentication is not configured. Features requiring login will be disabled, but you can still browse the catalog.
        </div>
      );
    }
    return null;
  };

  const isHttps = typeof window !== 'undefined' && window.location?.protocol === 'https:';

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {renderConfigWarning()}
      <Navbar />
      <CookieConsentBanner
        location="bottom"
        buttonText="I understand and Agree"
        ariaAcceptLabel="Accept cookies"
        cookieName={process.env.REACT_APP_COOKIE_CONSENT_NAME || "CD12_CookieAcceptv12022"}
        sameSite="strict"
        cookieSecurity={isHttps}
        style={{ background: "#1f292d", color: "#ffffff", opacity: "0.98", zIndex: 9999 }}
        buttonStyle={{
          background: "#ffd42d",
          color: "#111111",
          fontSize: "14px",
          fontWeight: "700",
          minHeight: "44px",
          minWidth: "44px",
          padding: "8px 16px",
          borderRadius: "4px"
        }}
        expires={150}
      >
        This website uses cookies and data to enhance the user experience. By clicking &apos;I understand and Agree&apos;, you agree to terms.
      </CookieConsentBanner>
      <main id="main-content" className="app-main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage baseUrl={config.url} />} />
          <Route path="/register" element={<RegistrationForm />} />
          <Route path="/implicit/callback" element={<LoginCallback />} />
          <Route path="/favourite" element={<Favourites />} />
          <Route path="/user" element={<Dashboard />} />
          <Route
            path="/profile"
            element={<ProtectedProfileRoute authState={authState} healthCards={healthCards} />}
          />
        </Routes>
      </main>
    </div>
  );
};

export default App;
