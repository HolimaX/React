#!/usr/bin/env node

const pkg = require('./package.json');
const beerbank = require('./dist/cjs/index.js');

if (require.main === module) {
  const metadata = typeof beerbank.myFunction === 'function' ? beerbank.myFunction() : {};
  console.log("=====================================================");
  console.log("@HolimaX/beerbank - Cloud Dashboard (CD) Foundation");
  console.log(`Version: ${metadata.version || pkg.version}`);
  console.log(`Tier: ${metadata.tier || "Cloud Dashboard (CD) Foundation"}`);
  console.log(`License: ${metadata.license || pkg.license} | Copyright (c) 2019-2026 Linards Liepins`);
  console.log("=====================================================");
  console.log("Exported Base Functions & Services:");
  console.log(" - myFunction(): Base lifecycle initializer with tier entitlement safeguards");
  console.log(" - verifyPcdAccess(user, authState): Strict Okta Pro/Premium entitlement validator");
  console.log(" - componentIdentityDescriptionAH(version, name): XSS-safe component descriptor helper");
  console.log(" - securityUtils: Input sanitization, URL/redirect validation, and auth helpers");
  console.log(" - beerActions: fetchBeers, searchBeers, handleFavourite, fetchPlatformApps, searchPlatformapps");
  console.log(" - beerReducer, rootReducer, store");
  console.log(" - Components: Home, Dashboard, Favourites, Navbar, Search, Beer, Beers, BeerDetails");
  console.log(" - Config: appConfig");
  console.log("=====================================================");
  console.log("Status: Active and ready for REPL, Node, and client integration.");
}

module.exports = beerbank;
