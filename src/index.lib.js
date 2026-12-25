import { PACKAGE_VERSION } from "./version";
import * as beerActions from "./actions/beerActions";
import { beerActionTypes } from "./actions/types";
import beerReducer from "./reducers/beerReducer";
import rootReducer from "./reducers/index";
import store from "./store";
import appConfig from "./app.config";
import * as securityUtils from "./utils/security";
import {
  componentIdentityDescriptionAH,
  sanitizePlainOptions,
  verifyPcdAccess
} from "./utils/security";

import Home from "./components/home";
import Dashboard from "./components/user";
import Favourites from "./components/favourites";
import Navbar from "./components/navbar";
import Search from "./components/search";
import Beer from "./components/beer";
import Beers from "./components/beers";
import BeerDetails from "./components/beer-details";
import Navigation from "./components/shared/Navigation";
import LoginForm from "./components/auth/LoginForm";
import LoginPage from "./components/auth/LoginPage";
import ProfilePage from "./components/auth/ProfilePage";
import RegistrationForm from "./components/auth/RegistrationForm";

const RESOLVED_VERSION = PACKAGE_VERSION || "0.1.42";

const PROTECTED_OPTION_KEYS = [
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

export { verifyPcdAccess, componentIdentityDescriptionAH };

export function myFunction(options = {}) {
  console.info("[CD Foundation] Initialized CD base module (@HolimaX/beerbank) with core services.");

  const safeInput = options && typeof options === "object" && !Array.isArray(options) ? options : {};
  const authState = safeInput.authState || null;
  const user = safeInput.user || null;
  const entitlement = verifyPcdAccess(user, authState);

  // If caller illicitly attempts to claim Pro/Premium tier without valid Okta verification, log security warning
  if (
    (safeInput.tier === 'PRO' || safeInput.tier === 'PREMIUM' || safeInput.isPcdAuthorized === true) &&
    !entitlement.authorized
  ) {
    console.warn(
      "[CD Foundation Security Alert] Unauthorized attempt to activate PCD premium tier detected. " +
      "Access denied: caller does not hold verified Pro/Premium Okta entitlement."
    );
  }

  // Drop prototype keys and protected metadata fields from caller options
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

export {
  beerActions,
  beerActionTypes,
  beerReducer,
  rootReducer,
  store,
  appConfig,
  securityUtils,
  Home,
  Dashboard,
  Favourites,
  Navbar,
  Search,
  Beer,
  Beers,
  BeerDetails,
  Navigation,
  LoginForm,
  LoginPage,
  ProfilePage,
  RegistrationForm
};

export * from "./actions/beerActions";

Object.assign(myFunction, {
  myFunction,
  verifyPcdAccess,
  componentIdentityDescriptionAH,
  beerActions,
  beerActionTypes,
  beerReducer,
  rootReducer,
  store,
  appConfig,
  securityUtils,
  Home,
  Dashboard,
  Favourites,
  Navbar,
  Search,
  Beer,
  Beers,
  BeerDetails,
  Navigation,
  LoginForm,
  LoginPage,
  ProfilePage,
  RegistrationForm
});

export default myFunction;
