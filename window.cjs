'use strict';
// Opens the map in a window of its own, in place of a browser tab.
//   view    the web engine built into macOS, in a small program of ours
//   app     Chrome, Edge or Chromium, without tabs or an address bar
//   direct  a trial on macOS: drawn straight to the graphics card, without a page
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

// What to try, in order.
function waysFor(kind, platform = process.platform) {
  if (kind === 'app') return ['app'];
  if (kind === 'direct') return platform === 'darwin' ? ['direct'] : [];
  return platform === 'darwin' ? ['view', 'app'] : ['app'];
}

function findBrowser({ platform = process.platform, env = process.env, there = fs.existsSync } = {}) {
  // Another browser of the same family can be named.
  if (env.CODE_HARBOR_BROWSER) return there(env.CODE_HARBOR_BROWSER) ? env.CODE_HARBOR_BROWSER : null;
  const join = platform === 'win32' ? path.win32.join : path.posix.join;
  const places = platform === 'darwin'
    ? ['/Applications', env.HOME && join(env.HOME, 'Applications')].filter(Boolean).flatMap(top =>
      ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser'].map(name => join(top, name + '.app/Contents/MacOS', name)))
    : platform === 'win32'
      ? ['Microsoft\\Edge\\Application\\msedge.exe', 'Google\\Chrome\\Application\\chrome.exe', 'Chromium\\Application\\chrome.exe'].flatMap(name =>
        [env['ProgramFiles(x86)'], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean).map(top => join(top, name)))
      : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser'].flatMap(name =>
        String(env.PATH || '').split(':').filter(Boolean).map(top => join(top, name)));
  return places.find(place => there(place)) || null;
}

// The Mac programs are inside the executable. With plain Node.js they are where
// `make native` leaves them.
function helper(name, room) {
  const packed = globalThis.codeHarborFiles;
  if (!packed) {
    const file = path.join(__dirname, '.local', 'native', name);
    if (!fs.existsSync(file)) throw Error('Run "make native" first. It builds the window for macOS.');
    return file;
  }
  if (name === 'code-harbor-direct') fs.writeFileSync(path.join(room, 'stage.js'), packed('native/stage.js'));
  const file = path.join(room, name);
  fs.writeFileSync(file, packed('native/' + name, true), { mode: 0o700 });
  return file;
}

// Starts one program. Resolves once its window is up, and rejects if it never is.
function start(way, url, room, pages) {
  if (way === 'app') {
    const browser = findBrowser();
    if (!browser) throw Error('Chrome, Edge or Chromium was not found.');
    // A profile of its own, so that closing the window ends the program.
    const child = spawn(browser, ['--app=' + url, '--user-data-dir=' + path.join(room, 'profile'), '--window-size=1400,900',
      '--no-first-run', '--no-default-browser-check', '--disable-sync', '--disable-background-networking', '--disable-component-update',
      // Without these macOS asks for the keychain.
      '--use-mock-keychain', '--password-store=basic'], { stdio: 'ignore' });
    return new Promise((done, fail) => {
      const up = setTimeout(() => done(child), 2500);
      child.once('error', fail);
      child.once('exit', code => { clearTimeout(up); fail(Error(path.basename(browser) + ' closed at once' + (code ? ' (code ' + code + ')' : '') + '.')); });
      // On macOS a browser stays open after its last window closes. The page that
      // was following the project is gone then, and does not come back.
      let seen = false, gone = 0;
      const timer = setInterval(() => {
        const open = pages();
        if (open) { seen = true; gone = 0; } else if (seen && ++gone >= 4) child.kill();
      }, 1000);
      timer.unref();
      child.once('exit', () => clearInterval(timer));
    });
  }
  const child = spawn(helper('code-harbor-' + way, room), [], { stdio: ['pipe', 'pipe', 'pipe'] });
  // The address goes in this way, as other users can see a command line. When this
  // program ends, the input ends, and the window closes.
  child.stdin.on('error', () => {});
  child.stdin.write(url + '\n');
  return new Promise((done, fail) => {
    let said = '', trouble = '';
    const late = setTimeout(() => { child.kill(); fail(Error('The window did not open in time.')); }, 30000);
    child.stdout.on('data', text => { said += text; if (/^ready$/m.test(said)) { clearTimeout(late); done(child); } });
    child.stderr.on('data', text => { trouble = (trouble + text).slice(-2000); });
    child.once('error', error => { clearTimeout(late); fail(error); });
    child.once('exit', () => { clearTimeout(late); fail(Error(trouble.trim().split('\n').pop() || 'The window closed at once.')); });
  });
}

// Resolves to null when no window could be opened, or else to what `closed` and
// `close` need. `tell` gets a line to print for each way that failed.
async function openWindow(kind, url, { pages = () => 0, tell = () => {} } = {}) {
  const ways = waysFor(kind);
  if (!ways.length) tell('Drawing without a web page works on macOS only, for now.');
  for (const way of ways) {
    const room = fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-'));
    const clear = () => { try { fs.rmSync(room, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* The system clears it later. */ } };
    try {
      const child = await start(way, url, room, pages);
      const closed = new Promise(done => child.exitCode === null && child.signalCode === null ? child.once('exit', done) : done()).then(clear);
      return { way, closed, close: () => { child.kill(); return closed; } };
    } catch (error) { clear(); tell('No window: ' + error.message); }
  }
  return null;
}

module.exports = { waysFor, findBrowser, openWindow };
