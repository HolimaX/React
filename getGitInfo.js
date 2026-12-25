'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Executes a git subcommand directly via execFileSync without shell interpolation.
 */
function runGit(args, fallback = 'unknown') {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (_err) {
    return fallback;
  }
}

/**
 * Strips embedded credentials from remote repository URLs and normalizes SSH remotes
 * into public HTTPS links.
 */
function sanitizeRemoteUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'unknown') {
    return 'https://github.com/HolimaX/React.git';
  }

  // Convert SCP-style git@github.com:org/repo.git to https://github.com/org/repo.git
  const sshMatch = rawUrl.match(/^git@([^:]+):(.+)$/);
  if (sshMatch) {
    return `https://${sshMatch[1]}/${sshMatch[2]}`;
  }

  try {
    const parsed = new URL(rawUrl);
    parsed.username = '';
    parsed.password = '';
    return parsed.toString();
  } catch (_err) {
    return 'https://github.com/HolimaX/React.git';
  }
}

const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD'], 'release');
const remoteRepoPath = sanitizeRemoteUrl(runGit(['remote', 'get-url', 'origin'], ''));
const shortHash = runGit(['rev-parse', '--verify', '--short', 'HEAD'], '0000000');

// Keep local build-machine filesystem paths out of frontend bundle metadata.
const gitInfo = {
  branch,
  remoteRepoPath,
  shortHash
};

fs.writeFileSync(path.join(__dirname, 'src', 'gitInfo.json'), `${JSON.stringify(gitInfo, null, 2)}\n`);
