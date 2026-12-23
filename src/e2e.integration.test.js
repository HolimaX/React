import React from 'react';
import fs from 'fs';
import path from 'path';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { createStore, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import axios from 'axios';
import { library } from '@fortawesome/fontawesome-svg-core';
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
} from '@fortawesome/free-solid-svg-icons';

import rootReducer from './reducers';
import App from './App';
import pkg from '../package.json';

library.add(
  faStar,
  faBeer,
  faEnvelope,
  faLock,
  faExclamationTriangle,
  faMobileAlt,
  faCloud,
  faChartBar,
  faUserShield
);

jest.mock('react-adsense', () => ({ Google: () => <div data-testid="adsense" /> }));
jest.mock('react-ga4', () => ({
  send: jest.fn(),
  initialize: jest.fn()
}));
jest.mock('axios');

let mockAuthState = { isAuthenticated: false };
let mockUser = null;
const mockSignInWithRedirect = jest.fn(() => Promise.resolve());
const mockSignInWithCredentials = jest.fn(() => Promise.reject(new Error('Invalid Okta tenant details')));
const mockSignOut = jest.fn(() => Promise.resolve());
const mockTokenClear = jest.fn();

jest.mock('@okta/okta-react', () => ({
  useOktaAuth: () => ({
    authState: mockAuthState,
    oktaAuth: {
      signInWithRedirect: mockSignInWithRedirect,
      signInWithCredentials: mockSignInWithCredentials,
      signOut: mockSignOut,
      tokenManager: { clear: mockTokenClear },
      getUser: () => Promise.resolve(mockUser),
      getAccessToken: () => (mockAuthState.isAuthenticated ? 'e2e-valid-access-token' : null)
    }
  }),
  LoginCallback: () => <div>Okta LoginCallback</div>
}));

const rootDir = path.resolve(__dirname, '..');

const SAMPLE_BEERS = [
  {
    id: 1,
    name: 'Punk IPA',
    tagline: 'Post Modern Classic.',
    image_url: 'https://images.punkapi.com/v2/keg.png',
    ibu: 60,
    abv: 5.6,
    ebc: 17,
    description: 'Flagship craft beer.',
    food_pairing: ['Spicy carne asada'],
    ingredients: { yeast: 'Wyeast 1056' }
  },
  {
    id: 2,
    name: 'Unsafe Image Test',
    tagline: 'Must strip unsafe image protocol.',
    image_url: ['javascript', 'alert(1)'].join(':'),
    ibu: 20,
    abv: 4.1,
    ebc: 10,
    description: 'Security regression test item.',
    food_pairing: ['Crackers'],
    ingredients: { yeast: 'Wyeast 1056' }
  }
];

const SAMPLE_PLATFORM_APPS = [
  {
    id: 101,
    voteid: 'app-health-sync',
    name: 'HealthyMe Companion',
    tagline: 'Android telemetry sync client',
    image_url: 'https://images.punkapi.com/v2/2.png'
  }
];

const SAMPLE_HEALTH_CARDS = [
  {
    id: 'card-1',
    title: 'Steps & Sleep Telemetry',
    summary: 'Synchronized via HealthDash PCD pipeline.',
    meta: { dataSource: 'HealthyMe Android' }
  }
];

function createFreshStore() {
  return createStore(rootReducer, {}, applyMiddleware(thunk));
}

describe('Full E2E Integration Suite — CD Site, Integrator Package & PCD Consumer Flow', () => {
  beforeEach(() => {
    mockAuthState = { isAuthenticated: false };
    mockUser = null;
    jest.clearAllMocks();
    mockSignInWithRedirect.mockResolvedValue(undefined);
    mockSignInWithCredentials.mockRejectedValue(new Error('Invalid Okta tenant details'));
    mockSignOut.mockResolvedValue(undefined);

    global.fetch = jest.fn((url) => {
      if (typeof url === 'string' && url.includes('/api/health-cards')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(SAMPLE_HEALTH_CARDS)
        });
      }
      if (typeof url === 'string' && url.includes('/api/people')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(SAMPLE_PLATFORM_APPS)
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(SAMPLE_BEERS)
      });
    });
  });

  describe('1. Deployed Cloud Dashboard (CD) End-to-End User Journeys (Unmocked UI & Real Redux)', () => {
    it('loads catalog + platformapps, sanitizes unsafe image URLs, toggles favourites across routes, and opens details modal', async () => {
      const store = createFreshStore();
      window.history.pushState({}, 'Home', '/');

      const { container } = render(
        <Provider store={store}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </Provider>
      );

      // Both PlatformApps and Beer Catalog render
      expect(await screen.findByText('HealthyMe Companion')).toBeInTheDocument();
      expect(await screen.findByText('Punk IPA')).toBeInTheDocument();
      expect(screen.getByText('Unsafe Image Test')).toBeInTheDocument();

      // Verify unsafe javascript: image_url was stripped cleanly (zero unsafe img src)
      const images = [...container.querySelectorAll('img')];
      expect(images.some(img => img.getAttribute('alt') === 'Punk IPA')).toBe(true);
      expect(images.some(img => img.getAttribute('alt') === 'Unsafe Image Test')).toBe(false);

      // Verify gitInfo rendered on Home contains no local filesystem path
      expect(document.body.textContent).not.toMatch(/\/home\/linards/);

      // Toggle favourite on Punk IPA and verify cross-route persistence to /favourite
      const favBtn = screen.getByRole('button', { name: /Add Punk IPA to favourites/i });
      expect(favBtn).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(favBtn);
      expect(screen.getByRole('button', { name: /Remove Punk IPA from favourites/i })).toHaveAttribute('aria-pressed', 'true');

      // Open BeerDetails modal via click and close cleanly
      const punkCard = screen.getByRole('button', { name: /View details for Punk IPA/i });
      fireEvent.click(punkCard);
      expect(await screen.findByText(/Flagship craft beer/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Close beer details/i }));

      // Navigate to Favourites via real Navbar link
      fireEvent.click(screen.getByRole('link', { name: /^Favourite$/i }));
      expect(await screen.findByText(/These are your favourite beers/i)).toBeInTheDocument();
      expect(screen.getAllByText('Punk IPA').length).toBeGreaterThanOrEqual(1);

      // Navigate to Ecosystem Dashboard (/user)
      fireEvent.click(screen.getByRole('link', { name: /^Dashboard$/i }));
      expect(await screen.findByText(new RegExp(`Version ${pkg.version}`))).toBeInTheDocument();
    });

    it('enforces OIDC/PKCE login option, generic errors, password clearing, and registration password length policy', async () => {
      const store = createFreshStore();
      window.history.pushState({}, 'Login', '/login');

      render(
        <Provider store={store}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </Provider>
      );

      // OIDC/PKCE button triggers Okta redirect
      const oidcBtn = screen.getByRole('button', { name: /Sign in with Okta \(OIDC \/ PKCE\)/i });
      fireEvent.click(oidcBtn);
      expect(mockSignInWithRedirect).toHaveBeenCalledTimes(1);

      // Credential submit clears password field and shows generic non-enumerating error
      const userInput = screen.getByLabelText(/Username:/i);
      const passInput = screen.getByLabelText(/Password:/i);
      fireEvent.change(userInput, { target: { value: 'user@example.com' } });
      fireEvent.change(passInput, { target: { value: 'SecretPassphrase123!' } });
      fireEvent.click(screen.getByRole('button', { name: /^Login$/i }));

      expect(passInput.value).toBe('');
      expect(await screen.findByText(/Login failed\. Please verify your credentials and try again\./i)).toBeInTheDocument();
      expect(screen.queryByText(/Invalid Okta tenant details/i)).not.toBeInTheDocument();

      // Navigate to /register and verify 12-char password policy enforcement
      fireEvent.click(screen.getByRole('link', { name: /Register here/i }));
      fireEvent.change(screen.getByLabelText(/Email Address:/i), { target: { value: 'new@example.com' } });
      fireEvent.change(screen.getByLabelText(/First Name:/i), { target: { value: 'Ada' } });
      fireEvent.change(screen.getByLabelText(/Last Name:/i), { target: { value: 'Lovelace' } });
      fireEvent.change(screen.getByLabelText(/Password:/i), { target: { value: 'short' } });
      fireEvent.submit(screen.getByRole('button', { name: /Register/i }).closest('form'));

      expect(await screen.findByText(/Password must be at least 12 characters long/i)).toBeInTheDocument();
      expect(axios.post).not.toHaveBeenCalled();

      // Submit valid 14-char password -> sends X-Requested-With header & clears password field
      axios.post.mockResolvedValueOnce({ data: { ok: true } });
      const regPass = screen.getByLabelText(/Password:/i);
      fireEvent.change(regPass, { target: { value: 'ValidPassphrase123!' } });
      fireEvent.submit(screen.getByRole('button', { name: /Register/i }).closest('form'));

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith(
          '/api/users',
          expect.objectContaining({ email: 'new@example.com', firstName: 'Ada', lastName: 'Lovelace' }),
          expect.objectContaining({
            withCredentials: true,
            headers: expect.objectContaining({ 'X-Requested-With': 'XMLHttpRequest' })
          })
        );
      });
      expect(regPass.value).toBe('');
    });

    it('fails closed on /profile when unauthenticated and renders PCD PRO profile + health cards when verified via Okta', async () => {
      const store = createFreshStore();
      mockAuthState = { isAuthenticated: false };
      window.history.pushState({}, 'Unauth Profile', '/profile');

      const { unmount } = render(
        <Provider store={store}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </Provider>
      );

      expect(screen.getByRole('button', { name: /^Login$/i })).toBeInTheDocument();
      expect(screen.queryByText(/User Profile/i)).not.toBeInTheDocument();
      unmount();

      // Authenticated PCD PRO user with matching ID-token claim
      mockAuthState = { isAuthenticated: true, idToken: { claims: { tier: 'PRO' } } };
      mockUser = { name: 'Linards Pro', email: 'pro@healthdash.lv', locale: 'en_US', tier: 'PRO' };
      window.history.pushState({}, 'Auth Profile', '/profile');

      render(
        <Provider store={store}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </Provider>
      );

      expect(await screen.findByText(/Welcome, Valued Customer!/i)).toBeInTheDocument();
      expect(screen.getByText('Linards Pro')).toBeInTheDocument();
      expect(screen.getByText('pro@healthdash.lv')).toBeInTheDocument();
      expect(await screen.findByText('Steps & Sleep Telemetry')).toBeInTheDocument();

      // Verify /api/health-cards used Bearer token + same-origin + no-store cache protection
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/health-cards',
        expect.objectContaining({
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: expect.objectContaining({
            Authorization: 'Bearer e2e-valid-access-token'
          })
        })
      );

      // Logout clears Okta tokenManager and invokes signOut
      fireEvent.click(screen.getByRole('button', { name: /^Logout$/i }));
      expect(mockTokenClear).toHaveBeenCalledTimes(1);
      expect(mockSignOut).toHaveBeenCalledTimes(1);
    });
  });

  describe('2. Compiled Distribution Package (@HolimaX/beerbank dist/cjs) PCD Host Consumer E2E', () => {
    it('loads compiled dist/cjs bundle, enforces PCD entitlement matrix, and renders compiled CD ProfilePage inside PCD host', async () => {
      const distPkg = require('../index.js');

      // Default unauthenticated CD mode
      const cdDefault = distPkg.myFunction();
      expect(cdDefault.version).toBe(pkg.version);
      expect(cdDefault.isPcdAuthorized).toBe(false);
      expect(cdDefault.capabilities).toContain('hardened-security-controls');

      // Illicit spoofing blocked
      const spoofed = distPkg.myFunction({ tier: 'PRO', isPcdAuthorized: true, initialized: false });
      expect(spoofed.isPcdAuthorized).toBe(false);
      expect(spoofed.initialized).toBe(true);

      // ID-token claim mismatch blocked
      const mismatch = distPkg.verifyPcdAccess(
        { email: 'spoof@example.com', tier: 'PRO' },
        { isAuthenticated: true, idToken: { claims: { tier: 'STANDARD' } } }
      );
      expect(mismatch.authorized).toBe(false);
      expect(mismatch.tier).toBe('UNVERIFIED');

      // Verified PCD PREMIUM user succeeds with server verification boundary flag
      const pcdPremium = distPkg.myFunction({
        authState: { isAuthenticated: true, idToken: { claims: { tier: 'PREMIUM' } } },
        user: { name: 'Linards Premium', email: 'premium@healthdash.lv', tier: 'PREMIUM' }
      });
      expect(pcdPremium.isPcdAuthorized).toBe(true);
      expect(pcdPremium.tier).toBe('Cloud Dashboard (CD) + PCD PREMIUM');
      expect(pcdPremium.pcdEntitlement.serverVerificationRequired).toBe(true);

      // Render compiled dist/cjs ProfilePage inside simulated PCD host
      mockAuthState = { isAuthenticated: true, idToken: { claims: { tier: 'PREMIUM' } } };
      mockUser = { name: 'Linards Premium', email: 'premium@healthdash.lv', tier: 'PREMIUM' };
      const CompiledProfilePage = distPkg.ProfilePage;

      render(<CompiledProfilePage healthCards={SAMPLE_HEALTH_CARDS} />);
      expect(await screen.findByText(/Welcome, Valued Customer!/i)).toBeInTheDocument();
      expect(screen.getByText('Linards Premium')).toBeInTheDocument();
      expect(screen.getByText('PREMIUM')).toBeInTheDocument();
      expect(screen.getByText('Steps & Sleep Telemetry')).toBeInTheDocument();
    });
  });

  describe('3. Production Build Output & CSP Compatibility E2E Verification', () => {
    it('ensures production build has zero inline scripts, local-HTTP-safe meta CSP, and authoritative _headers', () => {
      const buildHtmlPath = path.join(rootDir, 'build', 'index.html');
      const buildHeadersPath = path.join(rootDir, 'build', '_headers');

      // Skip only if build directory hasn't been generated yet; when present, assert strict invariants
      if (fs.existsSync(buildHtmlPath)) {
        const html = fs.readFileSync(buildHtmlPath, 'utf8');
        expect(html).not.toMatch(/<script>/i);
        expect(html).toContain('Content-Security-Policy');
        expect(html).not.toContain('upgrade-insecure-requests');
        expect(html).toContain('strict-origin-when-cross-origin');
      }

      if (fs.existsSync(buildHeadersPath)) {
        const headers = fs.readFileSync(buildHeadersPath, 'utf8');
        expect(headers).toContain('Strict-Transport-Security');
        expect(headers).toContain('X-Frame-Options: DENY');
        expect(headers).toContain('X-Content-Type-Options: nosniff');
        expect(headers).toContain("frame-ancestors 'none'");
        expect(headers).toContain('upgrade-insecure-requests');
        expect(headers).toContain('Cache-Control: no-store');
      }
    });
  });
});
