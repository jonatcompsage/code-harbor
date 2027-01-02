'use strict';
// Offline test oracle. Compare the browser's file rules with Go on the same fixtures.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { skipFolder, allowedSource, wanted, mostFiles, largestFile, limitsFor, snapshotLimits, readBatch } = require('../web/project.js');
const { packFiles } = require('../web/feed.js');

// Use fixed read-only Git commands and never invoke a checkout, hook or build.
function git(root, args, input) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/^GIT_/i.test(key)) delete env[key];
  Object.assign(env, {
    GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1',
    GIT_ALLOW_PROTOCOL: '', GIT_NO_REPLACE_OBJECTS: '1'
  });
  return execFileSync('git', ['--no-pager', '-c', 'core.fsmonitor=false', ...args], {
    cwd: root, env, input, windowsHide: true, timeout: 30000,
    maxBuffer: 160000000, stdio: ['pipe', 'pipe', 'pipe']
  });
}

function isCheckout(root) {
  // A broken/unavailable Git must not silently expose ignored files in a checkout.
  const device = fs.statSync(root).dev;
  for (let at = root; ; at = path.dirname(at)) {
    if (fs.statSync(at).dev !== device) return false;
    const marker = path.join(at, '.git');
    // Empty mount placeholders are common in sandboxes and exported trees.
    // A real .git directory contains HEAD and metadata, or is a gitfile.
    if (fs.existsSync(marker) &&
        (!fs.lstatSync(marker).isDirectory() || fs.readdirSync(marker).length > 0)) {
      if (git(root, ['rev-parse', '--is-inside-work-tree']).toString().trim() === 'true') return true;
      throw Error('Cannot read the Git working tree.');
    }
    if (path.dirname(at) === at) return false;
  }
}

const gone = error => ['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code);

function listFolder(dir, prefix = '', out = []) {
  let items;
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch (error) {
    // A subfolder can disappear during a scan. The project root cannot.
    if (prefix && gone(error)) return out;
    throw error;
  }
  for (const item of items) {
    const name = prefix + item.name;
    if (item.isDirectory() && !skipFolder(item.name)) {
      listFolder(path.join(dir, item.name), name + '/', out);
    } else if (item.isFile() && wanted(name)) out.push(name);
  }
  return out;
}

function regularFile(root, name) {
  // Check every component so a linked directory cannot lead outside the project.
  const full = path.join(root, name);
  let current = root;
  let stat;
  try {
    for (const part of name.split('/')) {
      current = path.join(current, part);
      stat = fs.lstatSync(current);
      if (stat.isSymbolicLink()) return null;
    }
    return stat.isFile() && fs.realpathSync(full) === full ? stat : null;
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
}

// Returns null when the file is gone. Editors and formatters replace files at
// any moment, so a file that moved between the check and the read is checked again.
function readRegular(root, name, stat) {
  for (let attempt = 0; stat && attempt < 20; attempt++, stat = regularFile(root, name)) {
    let fd;
    try {
      fd = fs.openSync(path.join(root, name), fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      const check = fs.fstatSync(fd);
      if (check.isFile() && check.ino === stat.ino && check.dev === stat.dev &&
          check.size === stat.size) return fs.readFileSync(fd, 'utf8');
    } catch (error) {
      if (!gone(error)) throw error;
    } finally { if (fd !== undefined) fs.closeSync(fd); }
  }
  if (stat) throw Error('File kept changing during the scan: ' + name);
  return null;
}

function entryFor(root, name) {
  return { path: name, get: async () => {
    const stat = regularFile(root, name);
    return stat && {
      size: stat.size, lastModified: stat.mtimeMs + '-' + stat.ctimeMs,
      text: async () => readRegular(root, name, stat)
    };
  } };
}

async function workingTree(root, tracked, limits, previous) {
  const names = tracked ? git(root, ['ls-files', '-z', '--cached', '--others',
    '--exclude-standard', '--', '.']).toString().split('\0').filter(wanted) : listFolder(root);
  // Coverage reports are often ignored by Git. Only these specific extra paths are read.
  if (tracked) names.push('coverage/lcov.info', 'lcov.info');
  const entries = [...new Set(names)].filter(name => regularFile(root, name))
    .map(name => entryFor(root, name));
  return readBatch(entries, previous, limits);
}

// An optional instrumentation export is data only. Do not retain any unmapped
// keys or raw request bodies, even if the producer includes extra fields.
function activityData(filename, batch) {
  if (!filename) return { requests: null, retired: [] };
  const stat = fs.lstatSync(filename);
  if (!stat.isFile() || stat.size > 1000000) throw Error('Use a regular activity JSON file up to 1 MB.');
  const report = JSON.parse(fs.readFileSync(filename, 'utf8'));
  const { requests = null, retired = [] } = report;
  if (!Array.isArray(retired) || (requests !== null &&
      (typeof requests !== 'object' || Array.isArray(requests)))) {
    throw Error('Invalid activity format. See docs/Code-Harbor-Spec.md.');
  }
  const counts = requests === null ? null : [];
  for (const [key, value] of Object.entries(requests || {})) {
    if (!Number.isInteger(value) || value < 0 || value > 1000000000) {
      throw Error('Each request count must be an integer from 0 to 1000000000.');
    }
    if (batch.files.has(key)) counts.push([key, value]);
  }
  return { requests: counts, retired: retired.filter(key => batch.files.has(key)) };
}

function packFrame(batch, about) {
  return {
    ...about,
    files: packFiles(batch.files)
  };
}

async function history(root, limit, limits) {
  if (!limit) return [];
  const refs = git(root, ['log', '--first-parent', '--format=%H %cs', '-n', String(limit),
    '--', '.']).toString().trim().split('\n').filter(Boolean);
  const result = [];
  let total = 0;
  const addresses = new Set();
  for (const ref of refs) {
    const [commit, date] = ref.split(' ');
    if (!/^[a-f0-9]{40,64}$/.test(commit)) throw Error('Invalid revision');
    const tree = git(root, ['ls-tree', '-rlz', commit, '--', '.']).toString().split('\0');
    const blobs = [];
    for (const line of tree) {
      const match = /^100(?:644|755) blob ([0-9a-f]+)\s+(\d+)\t([\s\S]+)$/.exec(line);
      if (!match || !wanted(match[3])) continue;
      const base = path.posix.basename(match[3]);
      if (base !== 'lcov.info' && !allowedSource(base)) continue;
      blobs.push({ oid: match[1], size: Number(match[2]), path: match[3] });
    }
    blobs.sort((a, b) => a.path.localeCompare(b.path));
    let used = 0, skipped = 0, mapped = 0;
    const chosen = blobs.filter(b => {
      // Ignore historical reports and use the same source limits as live scans.
      if (b.path.endsWith('lcov.info')) return false;
      if (mapped >= limits.files || b.size > largestFile || used + b.size > limits.bytes) { skipped++; return false; }
      mapped++;
      used += b.size;
      return true;
    });
    for (const b of chosen) addresses.add(b.path);
    if (total + used > limits.historyBytes || addresses.size > limits.historyPaths) break;
    total += used;
    const files = [];
    if (chosen.length) {
      const buf = git(root, ['cat-file', '--batch'], chosen.map(b => b.oid + '\n').join(''));
      let pos = 0;
      for (const b of chosen) {
        const end = buf.indexOf(10, pos);
        if (end === -1 || buf.toString('utf8', pos, end) !== b.oid + ' blob ' + b.size) {
          throw Error('Could not read a historical blob.');
        }
        const text = buf.toString('utf8', end + 1, end + 1 + b.size);
        pos = end + 2 + b.size;
        if (text.includes('\0')) skipped++;
        else files.push([b.path, text, null]);
      }
    }
    result.unshift({ title: date + ' · ' + commit.slice(0, 8), skipped, files });
  }
  return result;
}

// When each file first came into the project, as the number of its commit.
function firstCommits(project) {
  const born = new Map();
  if (!project.tracked) return born;
  try {
    let commit = 0;
    for (const line of git(project.root, ['log', '--reverse', '--no-renames', '--diff-filter=A', '--relative',
      '--name-only', '-z', '--format=%x01', '--', '.']).toString().split('\0')) {
      if (line.includes('\x01')) commit++;
      const name = line.replace(/[\x01\n]/g, '');
      if (name && !born.has(name)) born.set(name, commit);
    }
  } catch { /* A checkout without commits has no order of its own. */ }
  return born;
}

async function monitor(folder, count = 0, activityPath = null, maxFiles = snapshotLimits.files) {
  const root = fs.realpathSync(folder);
  if (!fs.statSync(root).isDirectory()) throw Error('Choose a directory.');
  if (!Number.isInteger(count) || count < 0 || count > 10) throw Error('History must be 0 to 10.');
  const allowed = most => {
    if (!Number.isInteger(most) || most < 1 || most > mostFiles) throw Error('Max files must be 1 to ' + mostFiles + '.');
    return limitsFor(most);
  };
  const limits = allowed(maxFiles);
  const tracked = isCheckout(root);
  if (count && !tracked) throw Error('No Git checkout here. Omit --history for folder monitoring.');
  const previous = await workingTree(root, tracked, limits);
  const past = await history(root, count, limits);
  const describe = batch => ({ title: 'Working tree', ...activityData(activityPath, batch), skipped: batch.skipped, compose: batch.compose,
    manifests: batch.manifests });
  const about = describe(previous);
  return {
    root, tracked,
    snapshot: () => ({ name: path.basename(root), revision: 1, limits, current: packFrame(previous, about), history: past })
  };
}
module.exports = { monitor, firstCommits };
