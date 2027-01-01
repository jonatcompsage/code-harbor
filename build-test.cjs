'use strict';
// The executable and its windows, without building or downloading anything.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const { scriptsFrom, joined, targets } = require('./build.cjs');
const { siteFiles, currentFolder } = require('./start.cjs');
const { waysFor, findBrowser, openWindow } = require('./window.cjs');
const wait = ms => new Promise(done => setTimeout(done, ms));
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

function parts() {
  const names = [...scriptsFrom('start.cjs').keys()];
  for (const name of ['start.cjs', 'live.cjs', 'window.cjs', 'package.json', 'web/project.js', 'web/services.js']) assert(names.includes(name), name);
  for (const name of Object.keys(siteFiles)) assert(fs.existsSync(path.join(__dirname, 'web', name)), name);
  for (const { sum, electronSum } of Object.values(targets)) assert(/^[0-9a-f]{64}$/.test(sum) && /^[0-9a-f]{64}$/.test(electronSum));
  // The Docker image needs the same scripts.
  for (const name of names.filter(n => !n.startsWith('web/'))) assert(read('Dockerfile').includes(name) && read('.dockerignore').includes('!' + name), name + ' is not in the Docker image');
  console.log('PASS build: every script and page file has a place in the executable and the image');
}

// The joined script, with a stand-in for the part of Node that only an executable has.
async function packed(top) {
  const main = path.join(top, 'joined.cjs'), stand = path.join(top, 'stand.cjs'), project = path.join(top, 'project');
  fs.mkdirSync(path.join(project, 'src'), { recursive: true });
  fs.writeFileSync(path.join(project, 'src/a.js'), 'export const a = 1;\n');
  fs.writeFileSync(main, joined());
  fs.writeFileSync(stand, `const M = require('node:module'), load = M._load, fs = require('node:fs');
M._load = (name, ...more) => name === 'node:sea' ? { getAsset: n => n === 'LICENSES' ? 'MIT' : fs.readFileSync(${JSON.stringify(path.join(__dirname, 'web') + path.sep)} + n, 'utf8') } : load(name, ...more);`);
  const run = (cwd, ...args) => spawnSync(process.execPath, ['-r', stand, main, ...args], { cwd, encoding: 'utf8', timeout: 20000 });
  assert.equal(run(top, '--version').stdout.trim(), 'Code Harbor ' + require('./package.json').version);
  assert.match(run(top, '--help').stdout, /^code-harbor \[/);
  assert.match(run(os.homedir(), '--no-open').stderr, /not a project folder.*code-harbor "/);
  assert.match(run(project, '--window', '--no-open').stderr, /needs a screen/);
  assert.match(run(project, '--window', 'direct', '--snapshot').stderr, /live changes only/);
  // Without a path it maps the folder it was started in, also with only options.
  const child = spawn(process.execPath, ['-r', stand, main, '--no-open'], { cwd: project });
  try {
    let said = ''; child.stdout.on('data', text => { said += text; }); child.stderr.on('data', text => { said += text; });
    for (let i = 0; i < 200 && !/Open http/.test(said); i++) await wait(50);
    const url = /Open (http\S+)/.exec(said)?.[1]; assert(url, said);
    const data = await (await fetch(url + 'snapshot')).json();
    assert.equal(data.name, 'project'); assert.deepEqual(data.current.files.map(f => f.path ?? f[0]), ['src/a.js']);
    for (const name of ['app.js', 'mark.svg']) assert.equal(await (await fetch(url + name)).text(), read('web/' + name));
  } finally { child.kill(); }
  assert.throws(() => currentFolder(path.parse(top).root, top), /not a project folder/);
  assert.throws(() => currentFolder(top, top), /not a project folder/);
  assert.equal(currentFolder(project, top), fs.realpathSync(project));
  console.log('PASS build: as one file it serves the same page and maps the current folder, but never the home folder');
}

async function windows(top) {
  assert.deepEqual([waysFor('view', 'darwin'), waysFor('view', 'linux'), waysFor('app', 'darwin'), waysFor('direct', 'darwin'), waysFor('direct', 'win32')], [['view', 'app'], ['app'], ['app'], ['direct'], []]);
  const only = (...places) => place => places.includes(place);
  assert.equal(findBrowser({ platform: 'darwin', env: { HOME: '/Users/a' }, there: only('/Users/a/Applications/Chromium.app/Contents/MacOS/Chromium') }), '/Users/a/Applications/Chromium.app/Contents/MacOS/Chromium');
  assert.equal(findBrowser({ platform: 'win32', env: { 'ProgramFiles(x86)': 'C:\\P' }, there: only('C:\\P\\Microsoft\\Edge\\Application\\msedge.exe') }), 'C:\\P\\Microsoft\\Edge\\Application\\msedge.exe');
  assert.equal(findBrowser({ platform: 'linux', env: { PATH: '/usr/bin:/opt/bin' }, there: only('/opt/bin/chromium') }), '/opt/bin/chromium');
  assert.equal(findBrowser({ platform: 'linux', env: { PATH: '/usr/bin' }, there: () => false }), null);
  if (process.platform === 'win32') return;
  // Browsers that are not there, that end at once, and that stay open without a window.
  const fake = (name, code) => { const file = path.join(top, name); fs.writeFileSync(file, '#!' + process.execPath + '\n' + code, { mode: 0o755 }); return file; };
  const log = path.join(top, 'log'), said = [], tell = line => said.push(line), before = process.env.CODE_HARBOR_BROWSER;
  try {
    process.env.CODE_HARBOR_BROWSER = path.join(top, 'none'); assert.equal(await openWindow('app', 'http://127.0.0.1:1/', { tell }), null); assert.match(said.pop(), /not found/);
    process.env.CODE_HARBOR_BROWSER = fake('brief', 'process.exit(3)'); assert.equal(await openWindow('app', 'http://127.0.0.1:1/', { tell }), null); assert.match(said.pop(), /closed at once \(code 3\)/);
    process.env.CODE_HARBOR_BROWSER = fake('stays', `require('fs').writeFileSync(${JSON.stringify(log)}, process.argv.slice(2).join('\\n')); setInterval(() => {}, 1000);`);
    let pages = 1; const shown = await openWindow('app', 'http://127.0.0.1:1/x/', { tell, pages: () => pages }), args = fs.readFileSync(log, 'utf8').split('\n'), profile = args.find(a => a.startsWith('--user-data-dir=')).slice(16);
    assert.equal(args[0], '--app=http://127.0.0.1:1/x/'); assert(fs.existsSync(path.dirname(profile)));
    await wait(1500); pages = 0; await shown.closed; assert(!fs.existsSync(path.dirname(profile)), 'the profile is removed');
  } finally { if (before === undefined) delete process.env.CODE_HARBOR_BROWSER; else process.env.CODE_HARBOR_BROWSER = before; }
  console.log('PASS windows: the right program opens, ends with its page, and leaves nothing behind');
}

// Direct drawing runs the page's scripts on native/stage.js. Here the graphics card only counts.
async function direct() {
  let drawn = 0, clock = 0; const calls = [], count = new Proxy({}, { get: (_, name) => (...a) => name === 'drawArrays' ? void (drawn += a[2]) : /^create|Parameter$/.test(name) ? name === 'getProgramParameter' && a[1] === 0x8B86 ? 0 : 4096 : /InfoLog/.test(name) ? '' : 0 });
  const context = vm.createContext({ host: { gl: count, now: () => clock, log: text => { throw Error(text); }, fetch: (id, url) => calls.push([id, url]), listen: (id, url) => calls.push([id, url]), hush() {} } });
  const run = code => vm.runInContext(code, context);
  run(read('native/stage.js')); run('rig.resize(1200,800,2)');
  context.page = read('web/index.html');
  const scripts = JSON.parse(run('rig.page(page)')); assert(scripts.length > 40 && scripts.every(name => siteFiles[name]));
  for (const name of scripts) vm.runInContext(read('web/' + name), context, { filename: name });
  run('rig.ready()');
  const pass = async n => { for (let i = 0; i < n; i++) { clock += 20; run('rig.frame(false)'); await new Promise(setImmediate); } };
  // The mouse may already move before the project has been read.
  const early = () => run("rig.mouse('move',500,400,0,false);rig.mouse('wheel',500,400,0,false,0,40);rig.key('keydown','h')");
  early();
  await pass(2); assert.match(calls[0][1], /^snapshot/);
  const { monitor } = require('./start.cjs'), project = await monitor(path.join(__dirname, 'examples')), { snapshot } = project;
  context.answer = JSON.stringify(snapshot(true)); run('rig.fetched(' + calls[0][0] + ',200,answer)');
  // It has been read here, but nothing is drawn yet.
  for (let i = 0; i < 20; i++) { await new Promise(setImmediate); early(); }
  for (let i = 0; i < 400 && !run('rig.shown()'); i++) await pass(1);
  assert(run('rig.shown()')); await pass(3); assert(drawn > 10000); assert(JSON.parse(run('rig.sent=""; rig.names()')).length);
  assert.match(calls.at(-1)[1], /^events\?since=/);
  const from = run('cam.az'); run("rig.mouse('down',500,400,1,false);rig.mouse('move',560,400,1,false);rig.mouse('move',600,400,1,false);rig.mouse('up',600,400,0,false)"); assert.notEqual(run('cam.az'), from);
  // A change arrives in two halves.
  const wire = calls.at(-1)[0], revision = run('origin ? 1 : 0') && snapshot(true).revision;
  context.part = 'event: change\ndata: ' + JSON.stringify({ from: revision, revision: revision + 1, set: [], gone: [] }) + '\n\n';
  run('rig.opened(' + wire + ',true); rig.took(' + wire + ',part.slice(0,20)); rig.took(' + wire + ',part.slice(20))'); await pass(3);
  console.log('PASS direct drawing: the page\'s own scripts draw the city, its names and live changes without a page');
}

(async () => {
  const top = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-build-')));
  try { parts(); await Promise.all([packed(top), windows(top), direct()]); }
  finally { fs.rmSync(top, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exit(1); });
