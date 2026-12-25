#!/usr/bin/env node
'use strict';

/**
 * Automated repository security hygiene gate.
 * Run via: npm run security:check
 *
 * Verifies:
 *  1. No committed .env, .npmrc, stale package-lock.backup.json, or binary bytecode artifacts.
 *  2. No static AWS secrets, dangerous REACT_APP_* credential vars, or hardcoded live tenant/project IDs.
 *  3. No unsafe HTML/code sinks (dangerouslySetInnerHTML, eval, new Function) in src/.
 *  4. Presence of core security configuration and documentation files.
 *  5. Every GitHub Actions workflow declares top-level permissions and pins actions to 40-char SHAs.
 *  6. public/index.html declares CSP and Referrer-Policy meta directives.
 *  7. package.json, package-lock.json, and src/version.js versions match; dist bundles stay clean.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const isCi = process.env.CI === 'true';
const failures = [];
const warnings = [];

function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

// 1. Check forbidden files in working tree and git index
check(!fs.existsSync(path.join(rootDir, '.npmrc')), 'Forbidden file: repo-local .npmrc must not exist (store registry auth in user-level ~/.npmrc).');
check(!fs.existsSync(path.join(rootDir, 'package-lock.backup.json')), 'Forbidden file: stale package-lock.backup.json must be removed.');

try {
  const tracked = execFileSync('git', ['ls-files'], { cwd: rootDir, encoding: 'utf8' })
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  if (tracked.includes('.env')) {
    const msg = 'Forbidden tracked file: .env is tracked in git index; run "git rm --cached .env" before committing (use .env.example instead).';
    if (isCi) {
      failures.push(msg);
    } else {
      warnings.push(msg);
    }
  }
  if (tracked.includes('.npmrc')) {
    failures.push('Forbidden tracked file: .npmrc must not be committed.');
  }
  if (tracked.includes('package-lock.backup.json') && isCi) {
    failures.push('Forbidden tracked file: stale package-lock.backup.json must be removed from git.');
  }
  const pycFiles = tracked.filter(f => (f.endsWith('.pyc') || f.endsWith('.pyo')) && fs.existsSync(path.join(rootDir, f)));
  check(pycFiles.length === 0, `Binary bytecode artifacts tracked in git: ${pycFiles.join(', ')}`);
} catch (_err) {
  // Non-git tarball build; skip git ls-files check
}

// 2. Required security & deployment files
const requiredFiles = [
  'SECURITY.md',
  '.env.example',
  'public/_headers',
  'docs/SECURITY_HEADERS.md',
  'docs/ADA_CASA_COMPLIANCE.md'
];
for (const relPath of requiredFiles) {
  check(fs.existsSync(path.join(rootDir, relPath)), `Missing required security file: ${relPath}`);
}

// 3. Version synchronization check
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(rootDir, 'package-lock.json'), 'utf8'));
const versionModule = fs.readFileSync(path.join(rootDir, 'src', 'version.js'), 'utf8');
check(pkg.version === lock.version, `Version mismatch: package.json (${pkg.version}) != package-lock.json (${lock.version}).`);
check(versionModule.includes(`'${pkg.version}'`), `Version mismatch: src/version.js does not match package.json (${pkg.version}).`);

// 4. Static scan of src/ for unsafe sinks and leaked credentials
function walkDir(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full, acc);
    } else if (/\.(js|jsx|mjs|ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.js')) {
      acc.push(full);
    }
  }
  return acc;
}

const srcFiles = walkDir(path.join(rootDir, 'src'));
const forbiddenSourcePatterns = [
  { regex: /dangerouslySetInnerHTML/, desc: 'unsafe raw HTML sink (dangerouslySetInnerHTML)' },
  { regex: /\beval\s*\(/, desc: 'dynamic code evaluation (eval)' },
  { regex: /new\s+Function\s*\(/, desc: 'dynamic code evaluation (new Function)' },
  { regex: /REACT_APP_S3_(?:AK|S|SECRET|ACCESS_KEY)\b/, desc: 'client-exposed AWS credential env var' },
  { regex: /AKIA[0-9A-Z]{16}/, desc: 'hardcoded AWS Access Key ID' },
  { regex: /integrator-\d+\.okta\.com/i, desc: 'hardcoded live Okta tenant URL' },
  { regex: /api-project-\d+/i, desc: 'hardcoded GCP project ID' },
  { regex: /ca-pub-\d{16}/, desc: 'hardcoded live Google AdSense publisher ID' },
  { regex: /circle-artifacts\.com/i, desc: 'hardcoded private CI artifact URL' }
];

for (const filePath of srcFiles) {
  const content = fs.readFileSync(filePath, 'utf8');
  const rel = path.relative(rootDir, filePath);
  for (const pattern of forbiddenSourcePatterns) {
    if (pattern.regex.test(content)) {
      failures.push(`Security violation in ${rel}: detected ${pattern.desc}`);
    }
  }
}

// 5. Public HTML shell CSP & Referrer Policy verification
const indexHtml = fs.readFileSync(path.join(rootDir, 'public', 'index.html'), 'utf8');
check(indexHtml.includes('Content-Security-Policy'), 'public/index.html is missing Content-Security-Policy meta tag.');
check(indexHtml.includes("object-src 'none'"), "public/index.html CSP must enforce object-src 'none'.");
check(indexHtml.includes('strict-origin-when-cross-origin'), 'public/index.html is missing strict Referrer-Policy meta tag.');

// 6. CI/CD least-privilege permissions & pinned action integrity
const workflowDir = path.join(rootDir, '.github', 'workflows');
if (fs.existsSync(workflowDir)) {
  const workflows = fs.readdirSync(workflowDir).filter(f => /\.ya?ml$/.test(f));
  check(workflows.length > 0, 'No GitHub Actions workflows found.');
  for (const wf of workflows) {
    const content = fs.readFileSync(path.join(workflowDir, wf), 'utf8');
    check(/^permissions:\s*/m.test(content), `Workflow .github/workflows/${wf} is missing top-level permissions block.`);
    const usesMatches = content.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm);
    for (const match of usesMatches) {
      const ref = match[1];
      if (!ref.startsWith('./')) {
        const isPinned = /@[0-9a-f]{40}$/.test(ref);
        check(isPinned, `Workflow .github/workflows/${wf} has unpinned action '${ref}' (pin to full 40-char commit SHA).`);
      }
    }
  }
}

// 7. Library distribution bundle metadata & ESM browser compatibility check
for (const bundleRel of ['dist/cjs/index.js', 'dist/esm/index.js']) {
  const bundlePath = path.join(rootDir, bundleRel);
  if (fs.existsSync(bundlePath)) {
    const bundleText = fs.readFileSync(bundlePath, 'utf8');
    check(!bundleText.includes('redux-mock-store'), `Bundle ${bundleRel} leaked devDependencies from package.json.`);
    check(!/REACT_APP_S3_(?:AK|S)\b/.test(bundleText), `Bundle ${bundleRel} contains forbidden client AWS credential env vars.`);
    if (bundleRel === 'dist/esm/index.js') {
      check(!/__require\(["']react["']\)/.test(bundleText), 'dist/esm/index.js contains dynamic __require("react") which breaks ESM browser consumers.');
    }
  }
}

// 8. Secret & private infrastructure leak check across docs, CI, and IaC
const reconDirs = ['.github', '.jenkinsci', '.k8sconfig', '.ansibleconfig', '.terraformconfig', 'docs'];
const reconFiles = ['README.md', 'SECURITY.md', '.env.example'];
for (const d of reconDirs) {
  const dirPath = path.join(rootDir, d);
  if (fs.existsSync(dirPath)) {
    (function collect(curr) {
      for (const entry of fs.readdirSync(curr, { withFileTypes: true })) {
        const full = path.join(curr, entry.name);
        if (entry.isDirectory()) collect(full);
        else if (/\.(md|yml|yaml|tf|tfvars|groovy|html|txt|sh)$/i.test(entry.name)) {
          reconFiles.push(path.relative(rootDir, full));
        }
      }
    })(dirPath);
  }
}

const forbiddenConfigPatterns = [
  { regex: /googlegroups\.com/i, desc: 'hardcoded mailing list address' },
  { regex: /circle-artifacts\.com/i, desc: 'hardcoded private CI artifact URL' },
  { regex: /integrator-\d+\.okta\.com/i, desc: 'hardcoded live Okta tenant URL' },
  { regex: /api-project-\d+/i, desc: 'hardcoded GCP project ID' },
  { regex: /ca-pub-\d{16}/, desc: 'hardcoded live Google AdSense publisher ID' },
  { regex: /ip-172-31-\d+-\d+/, desc: 'internal AWS EC2 private IP hostname' },
  { regex: /weave-passwd/i, desc: 'hardcoded CNI secret name' },
  { regex: /eks_gitlab_hiring|lliepins-/i, desc: 'personal/private infrastructure identifier' }
];

for (const rel of reconFiles) {
  const full = path.join(rootDir, rel);
  if (!fs.existsSync(full)) continue;
  const text = fs.readFileSync(full, 'utf8');
  for (const p of forbiddenConfigPatterns) {
    if (p.regex.test(text)) {
      failures.push(`Sensitive configuration leak in ${rel}: detected ${p.desc}`);
    }
  }
}

if (warnings.length > 0) {
  console.warn('Security Hygiene Gate WARNINGS:');
  for (const msg of warnings) {
    console.warn(`  [WARN] ${msg}`);
  }
}

if (failures.length > 0) {
  console.error('Security Hygiene Gate FAILED:\n');
  for (const msg of failures) {
    console.error(`  - ${msg}`);
  }
  process.exit(1);
}

console.log('Security Hygiene Gate PASSED.');
