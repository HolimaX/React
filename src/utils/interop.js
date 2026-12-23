/**
 * Universal CommonJS-in-ESM default export unwrapper for dual CJS/ESM consumers
 * (Webpack, Create React App, esbuild, Vite, Rollup, and Node.js).
 */
export function unwrapDefault(mod) {
  let current = mod;
  let guard = 0;
  while (
    guard < 4 &&
    current &&
    typeof current === 'object' &&
    Object.prototype.hasOwnProperty.call(current, 'default') &&
    current.default !== undefined &&
    current.default !== null
  ) {
    current = current.default;
    guard += 1;
  }
  return current;
}

export function initAnalytics(reactGaModule, measurementId) {
  const ga = unwrapDefault(reactGaModule);
  if (ga && typeof ga.initialize === 'function') {
    ga.initialize(measurementId);
  }
}

export function trackPageview(reactGaModule, page) {
  const ga = unwrapDefault(reactGaModule);
  if (ga && typeof ga.send === 'function') {
    ga.send({ hitType: 'pageview', page });
  }
}
