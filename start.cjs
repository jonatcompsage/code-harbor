#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { execFileSync, spawn } = require('node:child_process');
const { skipFolder, allowedSource, wanted, mostFiles, largestFile, limitsFor, snapshotLimits, readBatch } = require('./web/project.js');
const { packFiles, difference } = require('./web/feed.js');
const { repoFrom } = require('./web/github.js');
const { follow, liveFeed } = require('./live.cjs');
const { openWindow } = require('./window.cjs');
const { version } = require('./package.json');

// An executable made by build.cjs carries the page inside it.
const packed = globalThis.codeHarborFiles;
const pageFile = name => packed ? packed(name) : fs.readFileSync(path.join(__dirname, 'web', name), 'utf8');

const usage = (packed ? 'code-harbor' : 'node start.cjs') + ' ["/path/to/project" | https://github.com/owner/name] [--window [app|direct]] [--history 5] [--max-files 500] [--activity counts.json] [--port 7070] [--timelapse [minutes] [--reverse] | --snapshot] [--no-open]';
const siteFiles = {
  'index.html': 'text/html',
  'style.css': 'text/css',
  'mark.svg': 'image/svg+xml',
  'cornice.svg': 'image/svg+xml',
  'arches.svg': 'image/svg+xml',
  'city.js': 'text/javascript',
  'island.js': 'text/javascript',
  'live.js': 'text/javascript',
  'wreck.js': 'text/javascript',
  'roads.js': 'text/javascript',
  'land.js': 'text/javascript',
  'patrol.js': 'text/javascript',
  'traffic.js': 'text/javascript',
  'rails.js': 'text/javascript',
  'calls.js': 'text/javascript',
  'plan.js': 'text/javascript',
  'project.js': 'text/javascript',
  'swift.js': 'text/javascript',
  'xcode.js': 'text/javascript',
  'links.js': 'text/javascript',
  'bridges.js': 'text/javascript',
  'buildings.js': 'text/javascript',
  'gotham.js': 'text/javascript',
  'motion.js': 'text/javascript',
  'steampunk.js': 'text/javascript',
  'cyberpunk.js': 'text/javascript',
  'providers.js': 'text/javascript',
  'constructs.js': 'text/javascript',
  'forms.js': 'text/javascript',
  'library.js': 'text/javascript',
  'newyork.js': 'text/javascript',
  'boroughs.js': 'text/javascript',
  'areas.js': 'text/javascript',
  'services.js': 'text/javascript',
  'ports.js': 'text/javascript',
  'signs.js': 'text/javascript',
  'stacks.js': 'text/javascript',
  'stores.js': 'text/javascript',
  'languages.js': 'text/javascript',
  'shops.js': 'text/javascript',
  'feed.js': 'text/javascript',
  'player.js': 'text/javascript',
  'sources.js': 'text/javascript',
  'github.js': 'text/javascript',
  'session.js': 'text/javascript',
  'photo.js': 'text/javascript',
  'sound.js': 'text/javascript',
  'app.js': 'text/javascript'
};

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
    throw Error('Invalid activity format. See Code-Harbor-Spec.md.');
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
  let limits = allowed(maxFiles);
  const tracked = isCheckout(root);
  if (count && !tracked) throw Error('No Git checkout here. Omit --history for folder monitoring.');
  let previous = await workingTree(root, tracked, limits);
  let past = await history(root, count, limits);
  const describe = batch => ({ title: 'Working tree', ...activityData(activityPath, batch), skipped: batch.skipped, compose: batch.compose,
    manifests: batch.manifests });
  const listeners = new Set();
  let revision = 1, about = describe(previous), noted = JSON.stringify(about);
  const project = {
    root, tracked, listeners, name: path.basename(root), over: previous.over,
    get past() { return past; },
    get limits() { return limits; },
    get revision() { return revision; },
    files: () => previous.files,
    about: () => about,
    async scan() {
      const batch = await workingTree(root, tracked, limits, previous);
      const now = describe(batch), text = JSON.stringify(now), change = difference(previous.files, batch.files);
      previous = batch;
      if (change.files.length || change.gone.length || text !== noted) {
        about = now; noted = text; revision++;
        for (const tell of listeners) tell({ from: revision - 1, revision, ...about, ...change });
      }
      return revision;
    },
    // The page may ask for more files, or fewer. The commits are read again to match.
    async resize(most) {
      const next = allowed(most);
      if (next.files === limits.files) return revision;
      const before = limits;
      limits = next;
      try { past = await history(root, count, limits); return await project.scan(); } catch (error) { limits = before; throw error; }
    },
    follow: look => follow(root, look),
    snapshot: initial => ({ name: project.name, revision, limits, current: packFrame(previous, about), history: initial ? past : [] })
  };
  return project;
}

// Serves the page, and with a `project` its files and changes too. `film` has the
// page open with a timelapse. Without a project nothing on this computer is read,
// and the page may ask GitHub instead.
function createServer(project, { still = false, film = null } = {}) {
  const prefix = '/' + randomBytes(24).toString('hex') + '/';
  const assets = new Map();
  for (const [name, type] of Object.entries(siteFiles)) {
    let body = pageFile(name);
    if (project && name === 'index.html') body = body.replace('<head>', '<head><meta name="code-harbor-local" content="1">');
    assets.set(name, { type, body });
  }
  let scanning;
  // Requests and the live updates share one scan at a time.
  // A snapshot stays as it was when the reader started.
  const scan = () => still ? Promise.resolve(project.revision) : scanning ||= project.scan().finally(() => { scanning = null; });
  const resize = most => scanning = (scanning || Promise.resolve()).catch(() => {}).then(() => project.resize(most)).finally(() => { scanning = null; });
  const feed = project && liveFeed(project, scan);
  let order = null;
  const server = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; " + (project ? '' : 'connect-src https://api.github.com https://raw.githubusercontent.com; ') + "style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    const reply = (code, body, type = 'text/plain') => {
      res.writeHead(code, { 'Content-Type': type + '; charset=utf-8' });
      res.end(body);
    };
    const host = '127.0.0.1:' + server.address().port;
    const origin = req.headers.origin;
    const site = req.headers['sec-fetch-site'];
    if (req.method !== 'GET' || req.headers.host !== host || !req.url.startsWith(prefix) ||
        (origin && origin !== 'http://' + host) || (site && !['none', 'same-origin'].includes(site))) {
      return reply(404, 'Not found');
    }
    const route = req.url.slice(prefix.length) || 'index.html';
    const file = assets.get(route.startsWith('?') ? 'index.html' : route);
    if (file) return reply(200, file.body, file.type);
    if (!project) return reply(404, 'Not found');
    const listen = /^events(?:\?since=(\d+))?$/.exec(route);
    if (listen && !still) { if (!feed.add(req, res, listen[1])) reply(503, 'Too many open pages.'); return; }
    // When each file first came in, for the timelapse.
    if (route === 'order') return reply(200, JSON.stringify([...order ||= firstCommits(project)]), 'application/json');
    const match = /^snapshot(?:\?(?:since=(\d+)|most=(\d{1,4})))?$/.exec(route), most = Number(match?.[2]);
    if (!match || match[2] && (most < 1 || most > mostFiles)) return reply(404, 'Not found');
    try {
      const version = most ? await resize(most) : await scan();
      if (Number(match[1]) === version) return reply(204, '');
      reply(200, JSON.stringify({ ...project.snapshot(!match[1]), still, film }), 'application/json');
    } catch {
      reply(503, 'Unable to refresh the project. Retry the scan.');
    }
  });
  // How many pages follow the project now.
  return { server, prefix, pages: () => feed ? feed.size() : 0 };
}

// The address is always printed, so a machine without a browser still works.
function openBrowser(url) {
  const [command, ...args] = process.platform === 'darwin' ? ['open', url]
    : process.platform === 'win32' ? ['rundll32', 'url.dll,FileProtocolHandler', url]
      : ['xdg-open', url];
  const child = spawn(command, args, { stdio: 'ignore', detached: true, windowsHide: true });
  child.on('error', () => {});
  child.unref();
}

// The project to map when none was named: the folder this was started in.
function currentFolder(here = process.cwd(), home = os.homedir()) {
  const real = folder => { try { return fs.realpathSync(folder); } catch { return path.resolve(folder); } };
  const folder = real(here);
  // Started by a double click, this is the home folder or the whole disk.
  if (folder === real(home) || folder === path.parse(folder).root) throw Error('This is not a project folder. Go to one first, or name it: ' + (packed ? 'code-harbor' : 'node start.cjs') + ' "/path/to/project"');
  return folder;
}

// Starts the map. Resolves to its address once it can be opened.
async function main(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) return console.log(usage);
  if (args.length === 1 && ['--version', '-v'].includes(args[0])) return console.log('Code Harbor ' + version);
  if (args.length === 1 && args[0] === '--licenses' && packed) return console.log(packed('LICENSES'));
  if (!args.length || args[0].startsWith('-')) args = [currentFolder(), ...args];
  // The Docker image sets both. Elsewhere only this computer can open the map.
  const listenOn = process.env.CODE_HARBOR_HOST || '127.0.0.1';
  let count, activity = null, maxFiles, play = false, back = false, still = false, minutes, open = !process.env.CODE_HARBOR_HOST;
  let port = Number(process.env.CODE_HARBOR_PORT || 0), kind = null;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--no-open') { open = false; continue; }
    if (args[i] === '--snapshot') { still = true; continue; }
    if (args[i] === '--reverse') { play = back = true; continue; }
    if (args[i] === '--window') { kind = ['app', 'direct'].includes(args[i + 1]) ? args[++i] : 'view'; continue; }
    if (args[i] === '--timelapse' || args[i] === '--playback') {
      play = true;
      if (/^(\d+(\.\d+)?|\.\d+)$/.test(args[i + 1])) minutes = Number(args[++i]);
      continue;
    }
    const name = args[i], arg = args[++i];
    if (name === '--history' && /^\d+$/.test(arg)) count = Number(arg);
    else if (name === '--max-files' && /^\d+$/.test(arg)) maxFiles = Number(arg);
    else if (name === '--activity' && arg) activity = path.resolve(arg);
    else if (name === '--port' && /^\d+$/.test(arg)) port = Number(arg);
    else throw Error(usage);
  }
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('The port must be 0 to 65535.');
  if (kind && !open) throw Error('--window needs a screen. Leave out --no-open, and run it outside Docker.');
  if (kind === 'direct' && (play || still)) throw Error('--window direct shows live changes only.');
  if (play && still) throw Error('Choose --timelapse or --snapshot, not both.');
  if (minutes !== undefined && (minutes < .1 || minutes > 10)) throw Error('A timelapse takes up to 10 minutes, for example --timelapse 5.');
  const film = play ? { seconds: (minutes || 0) * 60, reverse: back } : null;
  const remote = /^(https?:\/\/|git@|(www\.)?github\.com\/)/i.test(args[0]) && !fs.existsSync(args[0]);
  if (kind === 'direct' && remote) throw Error('--window direct shows a folder on this computer only.');
  const { server, prefix, query, pages } = remote ? fromGitHub(args[0], { activity, still, count, maxFiles, film }) : await fromFolder(args[0], { count, activity, maxFiles, still, film });
  // As the first process in a container, Node ignores Ctrl+C unless told to stop.
  if (process.pid === 1) for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(0));
  await new Promise((done, fail) => {
    server.once('error', error => fail(error.code === 'EADDRINUSE' ? Error('Port ' + port + ' is in use. Choose another with --port.') : error));
    server.listen(port, listenOn, done);
  });
  const url = 'http://127.0.0.1:' + server.address().port + prefix + (query || '');
  console.log('Open ' + url);
  console.log('Keep this address private. Press Ctrl+C to stop.');
  if (kind) await inWindow(kind, url, pages); else if (open) openBrowser(url);
  return { url, server };
}

// The window and this program end together.
async function inWindow(kind, url, pages) {
  const shown = await openWindow(kind, url, { pages, tell: line => console.error(line) });
  if (!shown) return console.error('Open the address above in a browser instead.');
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => shown.close().then(() => process.exit(0)));
  shown.closed.then(() => process.exit(0));
}

// The browser reads the repository by itself. This only serves the page.
function fromGitHub(address, { activity, still, count, maxFiles, film }) {
  const repo = repoFrom(address);
  if (!repo) throw Error('Use an address such as https://github.com/owner/name.');
  if (activity || still) throw Error('--activity and --snapshot are for a folder on this computer.');
  if (maxFiles !== undefined && (maxFiles < 1 || maxFiles > mostFiles)) throw Error('Max files must be 1 to ' + mostFiles + '.');
  const parts = [repo.owner, repo.name, ...repo.ref.length ? ['tree', ...repo.ref] : []];
  const query = ['repo=' + parts.map(encodeURIComponent).join('/'), maxFiles && 'max=' + maxFiles, count !== undefined && 'history=' + Math.min(10, count),
    film && 'timelapse=' + (film.seconds / 60 || ''), film?.reverse && 'reverse'].filter(Boolean).join('&');
  console.log('GitHub: the page reads ' + repo.owner + '/' + repo.name + ' by itself and looks for new commits. No folder on this computer is read.');
  return { ...createServer(null), query: '?' + query };
}

async function fromFolder(folder, { count = 0, activity, maxFiles, still, film }) {
  const project = await monitor(folder, film ? 0 : count, activity, maxFiles), { current, history } = project.snapshot(true);
  console.log(current.files.length + ' source files, ' + current.skipped + ' skipped, ' +
    history.length + ' Git revisions. ' + (project.tracked ? 'Git working tree.' : 'Plain directory.'));
  if (film) console.log('Timelapse: the city is ' + (film.reverse ? 'taken down to nothing' : 'built from nothing') + ' when the page opens, and follows your edits.');
  else if (still) console.log('Snapshot: the city as it is now. Later edits are not shown.');
  else if (!current.files.length) console.log('No supported source files here yet. The city grows as they are saved.');
  if (project.over) {
    const all = current.files.length + project.over;
    console.log(project.over + ' files are over the limit and not on the map. ' + (all > mostFiles
      ? 'Choose a subfolder, or add --max-files ' + mostFiles + '.'
      : 'Add --max-files ' + all + ' to include them.'));
  }
  if (project.tracked && !count && !film) console.log('Add --history 5 to put recent commits on the timeline.');
  return createServer(project, { still, film });
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
  console.error('Code Harbor — ' + error.message);
  process.exitCode = 1;
});
module.exports = { monitor, createServer, wanted, firstCommits, currentFolder, siteFiles, main };
