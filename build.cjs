'use strict';
// Makes Code Harbor into one file that needs neither Node.js nor Docker.
//   node build.cjs mac linux windows pi     into bin/, or all four without a name
//   node build.cjs native                   only the windows for macOS, for use with Node.js
//   node build.cjs desktop                  an Electron app for this computer (or desktop-mac,
//                                           desktop-linux, desktop-windows, desktop-pi)
// It uses Node's own single executable feature. Nothing is installed: the official
// files are downloaded to .local/cache, and must match the checksums below.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const here = __dirname, cache = path.join(here, '.local', 'cache'), native = path.join(here, '.local', 'native');
const nodeVersion = '26.15.1', electronVersion = '45.8.3';
const targets = {
  mac: { node: 'node-v26.15.1-darwin-arm64.tar.gz', sum: '61736b6519adcc3142aba5a7cffe0763cd750f96b58a27ea4c95f109d9fe6515',
    electron: 'darwin-arm64', electronSum: '84f1ec67f762bcdefc201c230cbbf289259e9e095ff7327094f6a3c9776a9cb2' },
  linux: { node: 'node-v26.15.1-linux-x64.tar.gz', sum: '1866b4e5a0116e006cdffd40c32980429760613406df18fa5e8900efd0a662cd',
    electron: 'linux-x64', electronSum: '274b637d90afc70e027efac2423161769b4ccc953c3af248d0287af6e6fe5d4c' },
  windows: { node: 'win-x64/node.exe', sum: 'b1ace379282a421fdd144e7b4b6870bec23daba268f8919e3405b307d7c5500e',
    electron: 'win32-x64', electronSum: 'ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600' },
  pi: { node: 'node-v26.15.1-linux-arm64.tar.gz', sum: '445cbe20f8dd106dabd470c81bcb0f7758684dac81dc2b68dffcb8af6de927b5',
    electron: 'linux-arm64', electronSum: '25f49e194042f771abd72b5524ed4750112d4da7101a3ee35f788c8ddbe1f447' }
};
const thisComputer = ({ 'darwin arm64': 'mac', 'linux x64': 'linux', 'win32 x64': 'windows', 'linux arm64': 'pi' })[process.platform + ' ' + process.arch];
const run = (command, args, more) => execFileSync(command, args, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8, ...more });
const size = file => Math.round(fs.statSync(file).size / 1e6) + ' MB';

// Every script that `first` needs, by its path. An executable can only load what is in it.
function scriptsFrom(first) {
  const found = new Map(), look = name => {
    if (found.has(name)) return;
    const text = fs.readFileSync(path.join(here, name), 'utf8').replace(/^#!.*/, '');
    found.set(name, text);
    if (name.endsWith('.json')) return;
    for (const [, next] of text.matchAll(/\brequire\('(\.[^']+)'\)/g)) look(path.posix.join(path.posix.dirname(name), next));
  };
  look(first);
  return found;
}

// Those scripts as one, which starts the way `node start.cjs` does.
function joined(first = 'start.cjs') {
  const parts = [...scriptsFrom(first)].map(([name, text]) => JSON.stringify(name) + ': ' + (name.endsWith('.json')
    ? '{ data: ' + JSON.stringify({ version: JSON.parse(text).version }) + ' }'
    : '{ run(module, exports, require, __filename, __dirname) {' + text + '\n} }'));
  return `'use strict';
const sea = require('node:sea'), posix = require('node:path').posix, modules = new Map();
globalThis.codeHarborFiles = (name, raw) => raw ? Buffer.from(sea.getRawAsset(name)) : sea.getAsset(name, 'utf8');
const scripts = {
${parts.join(',\n')}
};
function load(name) {
  if (modules.has(name)) return modules.get(name).exports;
  const script = scripts[name], module = { exports: script.data || {} };
  modules.set(name, module);
  const inside = next => next.startsWith('.') ? load(posix.join(posix.dirname(name), next)) : require(next);
  inside.main = modules.get(${JSON.stringify(first)});
  script.run?.(module, module.exports, inside, name, posix.dirname(name));
  return module.exports;
}
load(${JSON.stringify(first)});
`;
}

async function download(url, sum, name) {
  const file = path.join(cache, name), right = () => createHash('sha256').update(fs.readFileSync(file)).digest('hex') === sum;
  if (fs.existsSync(file) && right()) return file;
  console.log('Downloading ' + name);
  fs.mkdirSync(cache, { recursive: true });
  const answer = await fetch(url);
  if (!answer.ok) throw Error(url + ' answered ' + answer.status);
  await pipeline(Readable.fromWeb(answer.body), fs.createWriteStream(file));
  if (!right()) { fs.rmSync(file); throw Error(name + ' does not match its checksum, so it was not used.'); }
  return file;
}

// Node itself for one system, and its licence.
async function nodeFor(name) {
  const { node, sum } = targets[name], site = 'https://nodejs.org/dist/v' + nodeVersion + '/';
  const file = await download(site + node, sum, node.replace('/', '-').replace('win-x64-node.exe', 'node-v' + nodeVersion + '-win-x64.exe'));
  if (!file.endsWith('.tar.gz')) return { node: file };
  const folder = file.slice(0, -7), top = path.basename(folder);
  if (!fs.existsSync(path.join(folder, 'LICENSE')) || !fs.existsSync(path.join(folder, 'bin/node')))
    run('tar', ['-xzf', file, '-C', cache, top + '/bin/node', top + '/LICENSE']);
  return { node: path.join(folder, 'bin/node'), license: path.join(folder, 'LICENSE') };
}

// The two small programs that show a window on macOS.
function buildNative() {
  if (process.platform !== 'darwin') throw Error('The windows for macOS can only be built on a Mac.');
  fs.mkdirSync(native, { recursive: true });
  for (const [name, source, frameworks] of [['code-harbor-view', 'window.swift', ['AppKit', 'WebKit']], ['code-harbor-direct', 'direct.swift', ['AppKit', 'JavaScriptCore', 'OpenGL']]]) {
    const from = path.join(here, 'native', source), to = path.join(native, name);
    if (fs.existsSync(to) && fs.statSync(to).mtimeMs > fs.statSync(from).mtimeMs) continue;
    try { run('xcrun', ['swiftc', '-O', '-suppress-warnings', '-target', 'arm64-apple-macos13.0', ...frameworks.flatMap(f => ['-framework', f]), '-o', to, from]); }
    catch { throw Error(source + ' did not build. It needs Apple\'s command line tools: xcode-select --install'); }
  }
  fs.copyFileSync(path.join(here, 'native', 'stage.js'), path.join(native, 'stage.js'));
}

async function build(name) {
  if (name === 'mac') buildNative();
  const { siteFiles } = require('./start.cjs');
  const [target, host] = [await nodeFor(name), await nodeFor(thisComputer)];
  const work = path.join(here, '.local', 'build', name), out = path.join(here, 'bin', name, 'code-harbor' + (name === 'windows' ? '.exe' : ''));
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const assets = { LICENSES: path.join(work, 'LICENSES') };
  // Windows comes without a licence file. It is the same text for every system.
  const nodeLicense = target.license || host.license || (await nodeFor('linux')).license;
  fs.writeFileSync(assets.LICENSES, 'Code Harbor\n\n' + fs.readFileSync(path.join(here, 'LICENSE'), 'utf8') + '\n\nNode.js\n\n' + fs.readFileSync(nodeLicense, 'utf8'));
  for (const file of Object.keys(siteFiles)) assets[file] = path.join(here, 'web', file);
  if (name === 'mac') for (const file of ['code-harbor-view', 'code-harbor-direct', 'stage.js']) assets['native/' + file] = path.join(native, file);
  fs.writeFileSync(path.join(work, 'main.cjs'), joined());
  // A new file each time: macOS remembers the signature of the one it replaces.
  const made = path.join(work, path.basename(out));
  fs.writeFileSync(path.join(work, 'sea.json'), JSON.stringify({
    main: path.join(work, 'main.cjs'), output: made, executable: target.node, assets,
    // Both hold code for the computer that builds, and break on any other.
    useCodeCache: false, useSnapshot: false, disableExperimentalSEAWarning: true
  }));
  run(host.node, ['--build-sea', path.join(work, 'sea.json')]);
  if (name === 'mac') run('codesign', ['--force', '--sign', '-', made], { stdio: ['ignore', 'pipe', 'ignore'] });
  fs.chmodSync(made, 0o755);
  fs.renameSync(made, out);
  fs.rmSync(work, { recursive: true, force: true });
  console.log(path.relative(here, out) + '  ' + size(out));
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
  if (!names.length || names.includes('all')) names = ['mac', 'linux', 'windows', 'pi'];
  for (const name of names) if (!targets[name] && !/^(native|desktop(-(mac|linux|windows|pi))?)$/.test(name)) throw Error('Choose mac, linux, windows, pi, native or desktop.');
  if (!thisComputer) throw Error('This builds on Apple silicon Macs, and on 64-bit Linux and Windows.');
  for (const name of names) {
    if (name === 'mac' && process.platform !== 'darwin') { console.log('mac: skipped, it can only be built on a Mac.'); continue; }
    if (name === 'native') buildNative();
    else if (name.startsWith('desktop')) await desktop(name.slice(8) || thisComputer);
    else await build(name);
  }
}

if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error('Build — ' + error.message); process.exitCode = 1; });
module.exports = { scriptsFrom, joined, targets };
