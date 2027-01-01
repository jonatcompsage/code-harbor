'use strict';
// Makes Code Harbor into one file for each system. It needs nothing else to run.
//   node build.cjs mac linux windows pi     into bin/, or all four without a name
//   node build.cjs release                  all four, packed with checksums into bin/release/
//   node build.cjs native                   only the windows for macOS, for use with Node.js
//   node build.cjs desktop                  an Electron app for this computer (or desktop-mac,
//                                           desktop-linux, desktop-windows, desktop-pi)
// The server in server/ is written in Go, which builds for every system from any other.
// Nothing is installed: Go's own files stay in .local/go. Electron is downloaded to
// .local/cache, and must match the checksums below.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const here = __dirname, cache = path.join(here, '.local', 'cache'), native = path.join(here, '.local', 'native');
const electronVersion = '45.8.3';
const targets = {
  mac: { go: ['darwin/arm64', 'darwin/amd64'],
    electron: 'darwin-arm64', electronSum: '84f1ec67f762bcdefc201c230cbbf289259e9e095ff7327094f6a3c9776a9cb2' },
  linux: { go: ['linux/amd64'],
    electron: 'linux-x64', electronSum: '274b637d90afc70e027efac2423161769b4ccc953c3af248d0287af6e6fe5d4c' },
  windows: { go: ['windows/amd64'],
    electron: 'win32-x64', electronSum: 'ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600' },
  pi: { go: ['linux/arm64'],
    electron: 'linux-arm64', electronSum: '25f49e194042f771abd72b5524ed4750112d4da7101a3ee35f788c8ddbe1f447' }
};
const thisComputer = ({ 'darwin arm64': 'mac', 'darwin x64': 'mac', 'linux x64': 'linux', 'win32 x64': 'windows', 'linux arm64': 'pi' })[process.platform + ' ' + process.arch];
const run = (command, args, more) => execFileSync(command, args, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8, ...more });
const sumOf = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const size = file => (fs.statSync(file).size / 1e6).toFixed(1) + ' MB';

// Go with its files in this folder, and only the version that is installed.
function go(args, more = {}) {
  const top = path.join(here, '.local', 'go'), home = path.join(top, 'home');
  fs.mkdirSync(home, { recursive: true });
  const env = { ...process.env, HOME: home, USERPROFILE: home, LOCALAPPDATA: home, APPDATA: home, GOENV: 'off', GOPATH: top, GOCACHE: path.join(top, 'cache'), GOTOOLCHAIN: 'local', GOFLAGS: '-buildvcs=false', GOPROXY: 'off', GOTELEMETRY: 'off', CGO_ENABLED: '0', ...more };
  try { return run('go', args, { cwd: here, env }); }
  catch (error) { throw error.code === 'ENOENT' ? Error('Building needs Go 1.24 or newer: https://go.dev/dl/') : error; }
}

async function download(url, sum, name) {
  const file = path.join(cache, name), right = () => sumOf(file) === sum;
  if (fs.existsSync(file) && right()) return file;
  console.log('Downloading ' + name);
  fs.mkdirSync(cache, { recursive: true });
  const answer = await fetch(url);
  if (!answer.ok) throw Error(url + ' answered ' + answer.status);
  await pipeline(Readable.fromWeb(answer.body), fs.createWriteStream(file));
  if (!right()) { fs.rmSync(file); throw Error(name + ' does not match its checksum, so it was not used.'); }
  return file;
}

// One file for Macs with Apple silicon and with Intel.
function bothChips(halves, to) {
  fs.rmSync(to, { force: true }); // macOS remembers the signature of a file it replaces.
  run('strip', ['-x', ...halves], { stdio: 'ignore' });
  run('lipo', ['-create', ...halves, '-output', to]);
  run('codesign', ['--force', '--sign', '-', '--identifier', path.basename(to), to], { stdio: 'ignore' });
  for (const half of halves) fs.rmSync(half);
}

// The two small programs that show a window on macOS.
function buildNative() {
  if (process.platform !== 'darwin') throw Error('The windows for macOS can only be built on a Mac.');
  fs.mkdirSync(native, { recursive: true });
  for (const [name, source, frameworks] of [['code-harbor-view', 'window.swift', ['AppKit', 'WebKit']], ['code-harbor-direct', 'direct.swift', ['AppKit', 'JavaScriptCore', 'OpenGL']]]) {
    const from = path.join(here, 'native', source), to = path.join(native, name);
    if (fs.existsSync(to) && fs.statSync(to).mtimeMs > fs.statSync(from).mtimeMs) continue;
    const halves = ['arm64', 'x86_64'].map(chip => [chip, to + '-' + chip]);
    try {
      for (const [chip, half] of halves) run('xcrun', ['swiftc', '-O', '-suppress-warnings', '-target', chip + '-apple-macos13.0', ...frameworks.flatMap(f => ['-framework', f]), '-o', half, source], { cwd: path.dirname(from) });
      bothChips(halves.map(h => h[1]), to);
    }
    catch { throw Error(source + ' did not build. It needs Apple\'s command line tools: xcode-select --install'); }
  }
  fs.copyFileSync(path.join(here, 'native', 'stage.js'), path.join(native, 'stage.js'));
}

function build(name) {
  if (name === 'mac') buildNative();
  const work = path.join(here, '.local', 'build', name), out = path.join(here, 'bin', name, 'code-harbor' + (name === 'windows' ? '.exe' : ''));
  fs.mkdirSync(work, { recursive: true });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const made = targets[name].go.map(system => {
    const [GOOS, GOARCH] = system.split('/'), file = path.join(work, 'code-harbor-' + GOARCH);
    go(['build', '-trimpath', '-ldflags', '-s -w', ...name === 'mac' ? ['-tags', 'native'] : [], '-o', file, './server'], { GOOS, GOARCH });
    return file;
  });
  if (name === 'mac') bothChips(made, out);
  else { fs.rmSync(out, { force: true }); fs.renameSync(made[0], out); fs.chmodSync(out, 0o755); }
  fs.rmSync(work, { recursive: true, force: true });
  console.log(path.relative(here, out) + '  ' + size(out));
  return out;
}

// What goes with a release: one archive for each system, which keeps the file
// executable, and the checksums. Nobody's name or folder goes in.
function release(files) {
  const { version } = require('./package.json'), out = path.join(here, 'bin', 'release');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const sums = files.map(file => {
    const name = path.basename(path.dirname(file)), zip = name === 'windows';
    const to = path.join(out, 'code-harbor-' + version + '-' + name + (zip ? '.zip' : '.tar.gz')), from = { cwd: path.dirname(file), env: { ...process.env, COPYFILE_DISABLE: '1' } };
    if (zip && process.platform !== 'win32') run('zip', ['-qX9', to, path.basename(file)], from);
    else run('tar', [...zip ? ['-a'] : ['-z'], ...process.platform === 'linux' ? ['--owner=0', '--group=0', '--numeric-owner'] : ['--uid', '0', '--gid', '0', '--uname', 'root', '--gname', 'root'], '-cf', to, path.basename(file)], from);
    console.log(path.relative(here, to) + '  ' + size(to));
    return sumOf(to) + '  ' + path.basename(to) + '\n';
  });
  fs.writeFileSync(path.join(out, 'SHA256SUMS'), sums.join(''));
}

// The same app in a window with its own Chromium, from the official Electron files.
async function desktop(name) {
  const { electron, electronSum } = targets[name], zip = 'electron-v' + electronVersion + '-' + electron + '.zip';
  const file = await download('https://github.com/electron/electron/releases/download/v' + electronVersion + '/' + zip, electronSum, zip);
  const out = path.join(here, 'bin', 'desktop-' + name);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  run(...process.platform === 'win32' ? ['tar', ['-xf', file, '-C', out]] : ['unzip', ['-q', file, '-d', out]]);
  const title = 'Code Harbor', bundle = path.join(out, title + '.app'), mac = name === 'mac';
  if (mac) {
    fs.renameSync(path.join(out, 'Electron.app'), bundle);
    // macOS shows the name from these files. The helpers have to carry the same one.
    const rename = (app, was, now, id) => {
      const plist = path.join(app, 'Contents', 'Info.plist');
      fs.renameSync(path.join(app, 'Contents', 'MacOS', was), path.join(app, 'Contents', 'MacOS', now));
      for (const [key, value] of [['CFBundleExecutable', now], ['CFBundleName', now], ['CFBundleDisplayName', now], ['CFBundleIdentifier', id]]) run('plutil', ['-replace', key, '-string', value, plist]);
    };
    const helpers = path.join(bundle, 'Contents', 'Frameworks');
    for (const old of fs.readdirSync(helpers).filter(n => n.startsWith('Electron Helper'))) {
      const now = old.replace('Electron', title), app = path.join(helpers, now);
      fs.renameSync(path.join(helpers, old), app);
      rename(app, old.slice(0, -4), now.slice(0, -4), 'code-harbor.desktop.helper' + (/\((\w+)\)/.exec(old)?.[1] ?? '').replace(/^(?=.)/, '.'));
    }
    rename(bundle, 'Electron', title, 'code-harbor.desktop');
  } else {
    const end = name === 'windows' ? '.exe' : '';
    fs.renameSync(path.join(out, 'electron' + end), path.join(out, 'code-harbor' + end));
  }
  const resources = mac ? path.join(bundle, 'Contents', 'Resources') : path.join(out, 'resources'), app = path.join(resources, 'app');
  fs.rmSync(path.join(resources, 'default_app.asar'), { force: true });
  fs.mkdirSync(path.join(app, 'web'), { recursive: true });
  for (const script of ['start.cjs', 'live.cjs', 'window.cjs', 'LICENSE']) fs.copyFileSync(path.join(here, script), path.join(app, script));
  for (const script of Object.keys(require('./start.cjs').siteFiles)) fs.copyFileSync(path.join(here, 'web', script), path.join(app, 'web', script));
  fs.copyFileSync(path.join(here, 'desktop', 'main.cjs'), path.join(app, 'main.cjs'));
  const { version, license } = require('./package.json');
  fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name: 'code-harbor', productName: title, version, license, main: 'main.cjs' }));
  if (mac && process.platform === 'darwin') run('codesign', ['--force', '--deep', '--sign', '-', bundle], { stdio: ['ignore', 'pipe', 'ignore'] });
  console.log(path.relative(here, mac ? bundle : out));
}

async function main(names) {
  const pack = names.includes('release');
  if (pack && process.platform !== 'darwin') throw Error('A release holds the Mac version too, so it can only be made on a Mac.');
  if (!names.length || names.includes('all') || pack) names = ['mac', 'linux', 'windows', 'pi'];
  for (const name of names) if (!targets[name] && !/^(native|desktop(-(mac|linux|windows|pi))?)$/.test(name)) throw Error('Choose mac, linux, windows, pi, release, native or desktop.');
  const made = [];
  for (const name of names) {
    if (name === 'mac' && process.platform !== 'darwin') { console.log('mac: skipped, it can only be built on a Mac.'); continue; }
    if (name === 'native') buildNative();
    else if (name.startsWith('desktop')) {
      if (name === 'desktop' && !thisComputer) throw Error('Name a system: desktop-mac, desktop-linux, desktop-windows or desktop-pi.');
      await desktop(name.slice(8) || thisComputer);
    } else made.push(build(name));
  }
  if (pack) release(made);
}

if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error('Build — ' + error.message); process.exitCode = 1; });
module.exports = { go, targets };
