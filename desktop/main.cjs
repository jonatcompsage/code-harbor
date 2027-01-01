'use strict';
// Code Harbor as an Electron app: the same local server, and one window for its page.
// `node build.cjs desktop` puts this next to start.cjs and the web folder.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { app, BrowserWindow, dialog, shell, session } = require('electron');
const harbor = require('./start.cjs');

// What a browser keeps goes into a folder that is removed at the end. Chromium still
// writes there while it closes, so a small process waits for that and then clears up.
const room = fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-'));
app.setPath('userData', room);
app.setPath('sessionData', room);
const sweep = `const fs = require('node:fs'), [room, app] = process.argv.slice(1), there = () => { try { process.kill(Number(app), 0); return true; } catch { return false; } };
let turns = 0; const timer = setInterval(() => {
  if (there() && ++turns < 100) return;
  clearInterval(timer); fs.rmSync(room, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
  // macOS keeps three settings of its own for every app.
  if (process.platform === 'darwin') try { require('node:child_process').execFileSync('defaults', ['delete', 'code-harbor.desktop'], { stdio: 'ignore' }); } catch { /* There were none. */ }
  if (process.platform === 'darwin') fs.rmSync(require('node:path').join(require('node:os').homedir(), 'Library/Preferences/code-harbor.desktop.plist'), { force: true });
}, 200);`;
let left = false;
function leave(code = 0) {
  if (left) return;
  left = true;
  spawn(process.execPath, ['-e', sweep, room, String(process.pid)], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, detached: true, stdio: 'ignore' }).unref();
  app.exit(code);
}
app.on('before-quit', event => { event.preventDefault(); leave(); });
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => leave());

async function start() {
  await app.whenReady();
  const args = process.argv.slice(1).filter(arg => !arg.startsWith('-psn_'));
  // Opened by a double click there is no folder yet, so it asks for one.
  if (!args.length || args[0].startsWith('-')) {
    let folder;
    try { folder = harbor.currentFolder(); } catch {
      const { canceled, filePaths } = await dialog.showOpenDialog({ title: 'Choose a project', message: 'Choose the project to map', buttonLabel: 'Open', properties: ['openDirectory'] });
      if (canceled) return leave();
      folder = filePaths[0];
    }
    args.unshift(folder);
  }
  const shown = await harbor.main([...args, '--no-open']);
  if (!shown) return leave();
  const home = new URL(shown.url), ours = url => { try { return new URL(url).origin === home.origin; } catch { return false; } };
  const outside = url => { if (url.startsWith('https://')) shell.openExternal(url); };
  session.defaultSession.setPermissionRequestHandler((page, name, answer, { requestingUrl }) => answer(ours(requestingUrl) && ['clipboard-sanitized-write', 'fileSystem'].includes(name)));
  const window = new BrowserWindow({
    width: 1400, height: 900, minWidth: 380, minHeight: 420, title: 'Code Harbor', backgroundColor: '#1c1f21',
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  // The map stays here. Links to other places open in the person's browser.
  window.webContents.setWindowOpenHandler(({ url }) => { outside(url); return { action: 'deny' }; });
  window.webContents.on('will-navigate', (event, url) => { if (!ours(url)) { event.preventDefault(); outside(url); } });
  app.on('window-all-closed', () => leave());
  await window.loadURL(shown.url);
}
start().catch(error => {
  console.error('Code Harbor — ' + error.message);
  if (app.isReady() && !process.stdout.isTTY) dialog.showErrorBox('Code Harbor', error.message);
  leave(1);
});
