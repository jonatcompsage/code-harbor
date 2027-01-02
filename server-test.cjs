'use strict';
// The program in server/ against test-reader.cjs: the page must get the same from both, for ordinary projects and for awkward and random ones.
//   node server-test.cjs [/path/to/project ...]   compares them on other projects instead
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { spawn, spawnSync, execFileSync } = require('node:child_process');
const { monitor, createServer, siteFiles } = require('./test-reader.cjs');
const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wait = ms => new Promise(done => setTimeout(done, ms));
const open = [];
for (const signal of ['SIGINT', 'SIGTERM', 'SIGALRM']) process.once(signal, () => { for (const end of open) end(); process.exit(1); });

// Go's files stay in .local/, as with make.
function go(args, more = {}) {
  const top = path.join(__dirname, '.local', 'go'), home = path.join(top, 'home'); fs.mkdirSync(home, { recursive: true });
  const env = { ...process.env, HOME: home, USERPROFILE: home, LOCALAPPDATA: home, APPDATA: home, GOENV: 'off', GOPATH: top, GOCACHE: path.join(top, 'cache'), GOTOOLCHAIN: 'local', GOFLAGS: '-buildvcs=false', GOPROXY: 'off', GOTELEMETRY: 'off', CGO_ENABLED: '0', ...more };
  return execFileSync('go', args, { cwd: __dirname, env, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 });
}

// Go's own test sorts these names.
function build() {
  const folder = path.join(__dirname, '.local', 'testing'), file = path.join(folder, 'code-harbor' + (process.platform === 'win32' ? '.exe' : ''));
  if (spawnSync('go', ['version']).status !== 0) throw Error('These tests need Go 1.24 or newer: https://go.dev/dl/');
  const roll = dice(5), signs = [..."_-—,;:!?.'\"“’()[]{}@*/\\&#%•`^→+<=>|~$€😀0129 aAbBeEosSxXyYzZéÉèüÜßñçöåøØłžœæÆđ漢字я"], names = new Set();
  for (const a of signs) for (const more of ['', 'a', 'B']) names.add(a + more).add(more + a);
  while (names.size < 5000) names.add(Array.from({ length: 1 + Math.floor(roll() * 6) }, () => signs[Math.floor(roll() * signs.length)]).join(''));
  fs.mkdirSync(folder, { recursive: true }); const list = path.join(folder, 'names.json'); fs.writeFileSync(list, JSON.stringify([...names].sort((a, b) => a.localeCompare(b))));
  go(['build', '-o', file, './server']);
  for (const GOOS of ['darwin', 'linux', 'windows']) go(['vet', './server', './tools'], { GOOS });
  go(['test', '-count=1', './server'], { NAMES: list });
  console.log('PASS Go server: builds for every system, sorts ' + names.size + ' names as JavaScript does, and finds the right browser');
  return file;
}
async function goServer(program, args, { cwd, env } = {}) {
  const child = spawn(program, [...args, '--no-open'], { cwd, env: { ...process.env, ...env } }); open.push(() => child.kill());
  let said = ''; child.stdout.on('data', text => { said += text; }); child.stderr.on('data', text => { said += text; });
  for (let i = 0; i < 600 && !/Ctrl\+C to stop\.\n/.test(said) && child.exitCode === null; i++) await wait(20);
  return { url: /^Open (http\S+)/m.exec(said)?.[1], said, child };
}
async function nodeServer(project, how) {
  const { server, prefix } = createServer(project, how); await new Promise(done => server.listen(0, '127.0.0.1', done));
  open.push(() => { server.closeAllConnections?.(); server.close(); });
  return 'http://127.0.0.1:' + server.address().port + prefix;
}
// Everything the page can ask for at the start, from both.
async function same(program, root, { history = 0, most, activity = null, label = root } = {}) {
  let ours, trouble;
  try { ours = await monitor(root, history, activity, most); } catch (error) { trouble = error; }
  const go = await goServer(program, [root, ...history ? ['--history', String(history)] : [], ...most ? ['--max-files', String(most)] : [], ...activity ? ['--activity', activity] : []]);
  if (trouble) { assert(!go.url, label + ': only test-reader.cjs refused: ' + trouble.message); return null; }
  assert(go.url, label + ': ' + go.said);
  const url = await nodeServer(ours), both = await Promise.all([url, go.url].map(async base => [await (await fetch(base + 'snapshot')).json(), await (await fetch(base + 'order')).json()]));
  const [[a, order], [b, goOrder]] = both;
  // Name what differs first, as a whole project is too much to read.
  assert.deepEqual(b.current.files.map(f => f[0]), a.current.files.map(f => f[0]), label + ': files and their order');
  for (const [i, f] of a.current.files.entries()) assert.deepEqual(b.current.files[i], f, label + ': ' + f[0]);
  for (const key of Object.keys(a.current)) assert.deepEqual(b.current[key], a.current[key], label + ': ' + key);
  assert.deepEqual(b, a, label); assert.deepEqual(goOrder, order, label + ': order');
  return { url, go: go.url, first: a, ours };
}

const save = (root, name, body) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), body); };
const git = (root, ...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, stdio: 'pipe' });

const plist = `// !$*UTF8*$!
{ objects = { P1 = {isa = PBXProject; mainGroup = G0; targets = (T1, T2, T3, T1); projectDirPath = ""; };
G0 = {isa = PBXGroup; children = (F1, G1, S1, S2, F3, F4); sourceTree = "<group>"; };
G1 = {isa = PBXGroup; path = "In \\"Side\\""; children = (F2); sourceTree = "<group>"; };
F1 = {isa = PBXFileReference; path = App.swift; sourceTree = "<group>"; }; F2 = {path = "../Two.swift"; sourceTree = "<group>"; };
F3 = {path = "../../out.swift"; sourceTree = "<group>"; }; F4 = {path = Lib/x.swift; sourceTree = SOURCE_ROOT; };
S1 = {isa = PBXFileSystemSynchronizedRootGroup; path = Kit; exceptions = (E1, E2); sourceTree = "<group>"; }; S2 = {path = Other; sourceTree = SDKROOT; };
E1 = {membershipExceptions = (Info.plist, "a/b.swift", "../../../far.swift"); target = T1; }; E2 = {membershipExceptions = (lent.swift, note.txt); target = T2; };
T1 = {isa = PBXNativeTarget; name = "App & <Co>"; productType = "com.apple.product-type.application"; buildPhases = (B1, B2); fileSystemSynchronizedGroups = (S1); };
T2 = {isa = PBXNativeTarget; productType = "com.apple.product-type.bundle.unit-test"; buildPhases = (B1); }; T3 = {isa = PBXAggregateTarget; name = No; };
B1 = {isa = PBXSourcesBuildPhase; files = (I1, I2, I3, I4, I1, missing); }; B2 = {isa = PBXFrameworksBuildPhase; files = (I1); };
I1 = {fileRef = F1; }; I2 = {fileRef = F2; }; I3 = {fileRef = F3; }; I4 = {fileRef = F4; }; }; /* end */ rootObject = P1 /* Project */; }`;
const compose = `# all of it\nx-base: &base\n  image: "base/image:1" # note\n  environment:\n    SECRET: hidden\nservices:\n  web:\n    <<: *base\n    ports: ["80:80"]\n\n  'db' :\n  db:\n    image: postgres:16 # the database\n    volumes:\n      - a:/b\n  empty:\nvolumes:\n  a:\n`;

function awkward(root) {
  save(root, 'src/a.ts', 'export const price = 1;\n// é ü 漢字 😀 \u2028 <b> & "q"\n'); save(root, 'src/B.ts', 'b'); save(root, 'src/b.ts.js', ''); save(root, 'src/é.js', 'é'); save(root, 'src/space name.py', 'x=1\r\ny=2\r\n');
  save(root, 'src/quote\'s "x".js', '1'); save(root, 'src/😀.js', '1'); save(root, 'src/bom.js', '\ufeffvar a'); save(root, 'src/10.js', '1'); save(root, 'src/9.js', '1'); save(root, 'src/_x.js', '1'); save(root, 'src/-x.js', '1');
  save(root, 'src/broken.js', Buffer.from([0x61, 0xe2, 0x82, 0x62, 0xf0, 0x9f, 0x98, 0xff, 0xc0, 0xaf, 0xed, 0xa0, 0x80, 0xe2])); save(root, 'src/binary.js', Buffer.from([1, 0, 2])); save(root, 'src/big.js', 'x'.repeat(650001)); save(root, 'src/fits.js', 'y'.repeat(650000));
  save(root, 'src/app.min.js', '1'); save(root, 'node_modules/n.js', '1'); save(root, 'Build/b.js', '1'); save(root, '.hidden/h.js', '1'); save(root, 'src/.env', 'KEY=1'); save(root, 'ignored/i.js', '1'); save(root, '.gitignore', 'ignored/\ncoverage/\n*.log\n');
  save(root, 'package.json', '{"dependencies":{"a":"git+https://user:secret@example.com/a.git","b":"https://example.com/@x"}}'); save(root, 'kit/build.gradle.kts', 'plugins {}'); save(root, 'kit/go.mod', ''); save(root, 'requirements-dev.txt', 'flask\n');
  save(root, 'docker-compose.yml', compose); save(root, 'deploy/compose.prod.yaml', compose.replace(/\n/g, '\r\n')); save(root, 'deploy/compose.yml', '\tservices:\n'); save(root, 'App/App.xcodeproj/project.pbxproj', plist); save(root, 'Bad.xcodeproj/project.pbxproj', '{ a = ( b');
  save(root, 'coverage/lcov.info', 'SF:/home/me/project/src/a.ts\r\nDA:1,3\r\nDA:2,0\nDA:x,1\nDA:1,0\nend_of_record\nSF:none.js\nDA:1,1\nSF:.\\src\\B.ts\nDA: 4 , 2 \n'); save(root, 'lcov.info', 'SF:src/a.ts\nDA:9,1,abc\n');
  if (process.platform !== 'win32') { fs.symlinkSync(path.join(root, 'src/a.ts'), path.join(root, 'src/link.ts')); fs.symlinkSync(os.tmpdir(), path.join(root, 'linked')); }
  save(root, '../activity.json', '{"more":1,"retired":["src/B.ts","gone.js",5],"requests":{"src/a.ts":12,"10":1,"src/B.ts":0,"x.js":4}}');
}

async function fixed(program, top) {
  const root = path.join(top, 'awkward'), activity = path.join(top, 'activity.json'); awkward(root);
  await same(program, root, { label: 'plain folder', activity });
  git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, 'commit', '-qm', 'one');
  save(root, 'src/a.ts', 'export const price = 2;'); save(root, 'src/later.js', 'later'); fs.rmSync(path.join(root, 'src/B.ts')); git(root, 'add', '-A'); git(root, 'commit', '-qm', 'two');
  save(root, 'src/a.ts', 'export const price = 3;'); save(root, 'src/new.js', 'not in Git yet'); fs.rmSync(path.join(root, 'src/later.js'));
  const got = await same(program, root, { label: 'Git checkout', history: 5, activity });
  assert(got.first.history.length === 2 && got.first.current.compose.length > 4 && got.first.current.manifests.some(([p, t]) => p.endsWith('pbxproj') && JSON.parse(t).length === 2), 'the awkward project has lost its point');
  for (const most of [1, 4, 9]) await same(program, root, { label: 'at most ' + most, most, history: 2 });
  await same(program, path.join(root, 'src'), { label: 'subfolder', history: 5 });
  const empty = path.join(top, 'empty'); fs.mkdirSync(empty); await same(program, empty, { label: 'empty folder' }); await same(program, empty, { label: 'history without Git', history: 2 });
  git(empty, 'init', '-q'); await same(program, empty, { label: 'no commits' }); await same(program, path.join(top, 'nowhere'), { label: 'no folder' });
  for (const text of ['[]', '{"requests":{"src/a.ts":-1}}', '{"requests":[]}', '{"retired":{}}', '{"requests":null}', 'no', '{"requests":{"src/a.ts":1.5}}', '{"requests":{"src/a.ts":2.0}}']) { save(top, 'other.json', text); await same(program, root, { label: 'activity ' + text, activity: path.join(top, 'other.json') }); }
  console.log('PASS both servers: the same files, history, coverage, containers, Xcode targets, counts and limits');
  return root;
}

// Names, bytes, compose files and property lists that nobody would think of.
async function random(program, top) {
  const roll = dice(7), pick = list => list[Math.floor(roll() * list.length)], some = (n, list) => Array.from({ length: 1 + Math.floor(roll() * n) }, () => pick(list)).join(''), root = path.join(top, 'random');
  const signs = [..."abcxyzABCXYZ0129_-,;!.'()[]{}@&#%`^+=~$ éÉèüßñçöåøłžœæ"], words = ['a', 'B', 'b', 'test', 'Test', 'docs', 'é', 'e', 'É', '1', '10', '2', '_', '-', ' '];
  for (let i = 0; i < 260; i++) { const name = (roll() < .5 ? some(3, words) + '/' : '') + (roll() < .5 ? some(7, signs) : some(4, words)) + pick(['.js', '.ts', '.html', '.test.js', '.py']); try { save(root, name, Buffer.from(Array.from({ length: Math.floor(roll() * 30) }, () => pick([97, 10, 13, 34, 92, 0xc3, 0xa9, 0xe2, 0x80, 0xa8, 0xf0, 0x9f, 0x98, 0x80, 0xed, 0xbf, 0xff, 0xe0, 0xf4, 0x90])))); } catch { /* A folder has this name, or the disk does not take it. */ } }
  const lines = ['services:', 'services: &s', 'x-a: &a', 'x-b: &b-1 # c', '  web:', '  "db":', '  api: *a', '    image: a/b:1', "    image: 'c' # no", '    <<: *a', '    <<: [*a, *b-1]', '      - x', '# note', '   ', '\t- tab', 'volumes:', '  # in', '    image:', '  web: {image: z}', '\u00a0 odd', ' one:', '  a#b:', '  c: #'];
  for (let i = 0; i < 90; i++) save(root, 'c' + i + '/compose.yml', Array.from({ length: 14 }, () => pick(lines) + pick(['', '', '', '\r'])).join('\n'));
  const tokens = ['objects', '=', ';', '{', '}', '(', ')', ',', 'P1', '"a b"', '"\\n\\x"', '/* c */', '// d\n', ' ', 'a/b', '/', '"', 'rootObject', '\\', 'é'], cut = [...plist];
  for (let i = 0; i < 90; i++) { const a = [...cut]; for (let n = 0; n < 1 + i % 4; n++) a.splice(Math.floor(roll() * a.length), Math.floor(roll() * 3), ...(roll() < .7 ? [pick(tokens)] : [])); save(root, 'x' + i + '/project.pbxproj', a.join('')); }
  for (let i = 0; i < 19; i++) { const ids = ['G0', 'G1', 'F1', 'F2', 'S1', 'S2', 'E1', 'T1', 'T2', 'B1', 'I1', 'P1']; save(root, 'y' + i + '/a/project.pbxproj', plist.replace(/\b(G1|F1|F2|S1|S2|E1|E2|T2|B1|I1)\b/g, id => roll() < .12 ? pick(ids) : id)); }
  const { first } = await same(program, root, { label: 'random project', most: 400 }); await same(program, root, { label: 'random project, few files', most: 90 });
  assert(first.current.files.length > 150 && first.current.compose.length > 60 && first.current.manifests.length > 20, 'the random project has lost its point');
  console.log('PASS both servers: the same order, text and facts for ' + first.current.files.length + ' files with random names, bytes and settings');
}

function follow(url, since) {
  const events = [], request = http.get(url + 'events?since=' + since, response => {
    let rest = ''; response.setEncoding('utf8');
    response.on('data', text => { const parts = (rest + text).split('\n\n'); rest = parts.pop(); for (const part of parts) if (part.includes('event: ')) events.push({ kind: /event: (\w+)/.exec(part)[1], id: Number(/^id: (\d+)/m.exec(part)?.[1]), ...JSON.parse(/^data: (.*)$/m.exec(part)[1]) }); });
  });
  request.on('error', () => {}); open.push(() => request.destroy());
  return events;
}

// Saved changes, one after the other, as both tell them.
async function live(program, top) {
  const root = path.join(top, 'live'); save(root, 'src/a.js', 'a'); save(root, 'src/b.js', 'b'); git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, 'commit', '-qm', 'one');
  const { url, go } = await same(program, root, { label: 'live' }), ours = follow(url, 1), theirs = follow(go, 1), late = follow(go, 77); await wait(400);
  const steps = [() => save(root, 'src/a.js', 'changed'), () => save(root, 'deep/er/new.js', 'new'), () => fs.rmSync(path.join(root, 'src/b.js')), () => fs.renameSync(path.join(root, 'src/a.js'), path.join(root, 'src/c.js')), () => save(root, 'package.json', '{}'),
    () => { save(root, 'src/c.tmp', 'swapped'); fs.renameSync(path.join(root, 'src/c.tmp'), path.join(root, 'src/c.js')); }, () => save(root, 'docker-compose.yml', 'services:\n  web:\n    image: x\n'), () => save(root, 'lcov.info', 'SF:src/c.js\nDA:1,1\n'), () => save(root, '.gitignore', 'deep/\n'), () => save(root, 'notes.txt', 'not on the map')];
  const times = [];
  for (const [i, step] of steps.entries()) {
    const from = performance.now(), due = Math.min(i + 1, 9); step();
    for (let n = 0; n < 450 && (theirs.length < due || ours.length < due); n++) { if (theirs.length >= due && !times[i]) times[i] = performance.now() - from; await wait(15); }
    times[i] ??= performance.now() - from; await wait(i === 9 ? 700 : 60);
    assert.deepEqual(theirs, ours, 'step ' + i); assert.equal(ours.length, due, 'step ' + i);
  }
  assert.equal(late[0].kind, 'stale');
  const ends = await Promise.all([url, go].map(async base => (await fetch(base + 'snapshot?since=3')).json())); assert.deepEqual(ends[1], ends[0]);
  for (const base of [url, go]) { const size = (await (await fetch(base + 'snapshot?most=1')).json()); assert.equal(size.current.files.length, 1); assert.equal(size.limits.files, 1); }
  // Files that come and go while it reads. It never stops, and ends up right.
  let busy = true; const churn = (async () => { for (let i = 0; busy; i++) { save(root, 'src/busy' + i % 5 + '.js', 'x'.repeat(i % 97)); if (i % 3 === 0) fs.rmSync(path.join(root, 'src/busy' + (i + 2) % 5 + '.js'), { force: true }); await wait(1); } })();
  for (let i = 0; i < 40; i++) assert.equal((await fetch(go + 'snapshot')).status, 200); busy = false; await churn;
  const [a, b] = await Promise.all([url, go].map(async base => (await fetch(base + 'snapshot?most=500')).json())); assert.deepEqual(b.current.files, a.current.files); assert(!theirs.some(e => e.kind === 'trouble'));
  console.log('PASS both servers: the same changes, told within ' + Math.round(Math.max(...times.slice(0, 8))) + ' ms, also while files come and go');
}

const raw = (url, { method = 'GET', headers = {}, at } = {}) => new Promise((done, fail) => {
  const u = new URL(url), r = http.request({ host: u.hostname, port: u.port, path: at ?? u.pathname + u.search, method, headers }, answer => { let body = ''; answer.on('data', t => { body += t; if (answer.headers['content-type']?.startsWith('text/event-stream')) r.destroy(); }); answer.on('close', () => done({ status: answer.statusCode, body, headers: answer.headers })); }); r.on('error', fail); r.end();
}).catch(error => ({ status: 0, error: error.code }));

// What each refuses, and how each answers.
async function requests(program, top) {
  const root = path.join(top, 'asked'); save(root, 'a.js', '1');
  const pairs = [['folder', await nodeServer(await monitor(root)), (await goServer(program, [root])).url], ['snapshot', await nodeServer(await monitor(root), { still: true }), (await goServer(program, [root, '--snapshot'])).url], ['film', await nodeServer(await monitor(root), { film: { seconds: 90, reverse: true } }), (await goServer(program, [root, '--timelapse', '1.5', '--reverse'])).url], ['GitHub', await nodeServer(null), (await goServer(program, ['https://github.com/a/b'])).url.split('?')[0]]];
  const keep = ['cache-control', 'referrer-policy', 'x-content-type-options', 'cross-origin-resource-policy', 'content-security-policy', 'content-type', 'access-control-allow-origin'];
  for (const [name, ours, theirs] of pairs) {
    const asks = [...Object.keys(siteFiles).map(f => [f]), [''], ['?repo=a/b'], ['snapshot'], ['snapshot?since=1'], ['snapshot?since=9'], ['snapshot?most=0'], ['snapshot?most=3001'], ['snapshot?most=x'], ['snapshot?since=1&most=2'], ['order'], ['order?x'], ['events?since=x'], ['events?since=1'], ['app.js?x'], ['../package.json'], ['web/app.js'], ['%61pp.js'], ['embed.go'], ['LICENSE'],
      ['', { method: 'POST' }], ['', { method: 'HEAD' }], ['', { method: 'OPTIONS' }], ['', { headers: { host: 'evil.example' } }], ['', { headers: { host: 'localhost:1' } }], ['', { headers: { origin: 'http://evil.example' } }], ['', { headers: { origin: 'null' } }], ['', { headers: { 'sec-fetch-site': 'cross-site' } }], ['', { headers: { 'sec-fetch-site': 'same-site' } }], ['', { headers: { 'sec-fetch-site': 'same-origin' } }], ['', { at: '/' }], ['', { at: '/app.js' }], ['', { at: '//x/' }]];
    for (const [route, how] of asks) {
      const [a, b] = await Promise.all([ours, theirs].map(base => raw(base + route, { ...how, ...how?.headers?.origin === 'self' ? {} : {} }))), what = name + ' ' + (how ? JSON.stringify(how) : '') + ' ' + route;
      assert.equal(b.status, a.status, what); for (const key of keep) assert.equal(b.headers[key], a.headers[key], what + ' ' + key);
      if (route.startsWith('snapshot') && a.status === 200) assert.deepEqual(JSON.parse(b.body), JSON.parse(a.body), what); else assert.equal(b.body, a.body, what);
    }
    for (const base of [ours, theirs]) { const { origin } = new URL(base); assert.equal((await raw(base, { headers: { origin } })).status, 200); assert(/^\/[0-9a-f]{48}\/$/.test(new URL(base).pathname)); }
  }
  console.log('PASS both servers: the same answers, headers and refusals');
}

// What the program says, word for word. X is its address.
async function commands(program, top) {
  const root = path.join(top, 'asked2'), awkward = path.join(top, 'awkward'); save(root, 'a.js', '1');
  const plain = text => text.replace(/127\.0\.0\.1:\d+\/[0-9a-f]{48}/g, 'X').trim();
  const ask = args => new Promise(done => { const c = spawn(program, args, { cwd: root }); let out = '', err = ''; c.stdout.on('data', t => { out += t; }); c.stderr.on('data', t => { err += t; }); c.on('close', code => done({ code, out: plain(out), err: plain(err) })); });
  const usage = 'code-harbor ["/path/to/project" | https://github.com/owner/name] [--window [app|direct]] [--history 5] [--max-files 500] [--activity counts.json] [--port 7070] [--timelapse [minutes] [--reverse] | --snapshot] [--no-open]';
  assert.deepEqual(await ask(['--help']), { code: 0, out: usage, err: '' });
  assert.deepEqual(await ask(['--version']), { code: 0, out: 'Code Harbor ' + require('./package.json').version, err: '' });
  const wrong = [
    [[root, '--history'], usage],
    [[root, '--history', 'x'], usage],
    [[root, '--history', '11'], 'History must be 0 to 10.'],
    [[root, '--max-files', '0'], 'Max files must be 1 to 3000.'],
    [[root, '--max-files', '3001'], 'Max files must be 1 to 3000.'],
    [[root, '--port', '70000'], 'The port must be 0 to 65535.'],
    [[root, '--nope'], usage],
    [[root, '--timelapse', '11'], 'A timelapse takes up to 10 minutes, for example --timelapse 5.'],
    [[root, '--timelapse', '--snapshot'], 'Choose --timelapse or --snapshot, not both.'],
    [[root, '--reverse', '--snapshot'], 'Choose --timelapse or --snapshot, not both.'],
    [[root, '--window', '--no-open'], '--window needs a screen. Leave out --no-open, and run it outside Docker.'],
    [[root, '--window', 'direct', '--snapshot'], '--window direct shows live changes only.'],
    [[root, '--activity'], usage],
    [['https://github.com/a', '--no-open'], 'Use an address such as https://github.com/owner/name.'],
    [['https://github.com/a/b', '--snapshot'], '--activity and --snapshot are for a folder on this computer.'],
    [['https://github.com/a/b', '--max-files', '0'], 'Max files must be 1 to 3000.'],
    [['github.com/a/b/tree/%zz', '--no-open'], 'Use an address such as https://github.com/owner/name.'],
  ];
  await Promise.all(wrong.map(async ([args, why]) => assert.deepEqual(await ask(args), { code: 1, out: '', err: 'Code Harbor — ' + why }, args.join(' '))));
  const talks = [
    [[root], '1 source files, 0 skipped, 0 Git revisions. Plain directory.\nOpen http://X/'],
    [[root, '--snapshot'], '1 source files, 0 skipped, 0 Git revisions. Plain directory.\nSnapshot: the city as it is now. Later edits are not shown.\nOpen http://X/'],
    [[root, '--timelapse'], '1 source files, 0 skipped, 0 Git revisions. Plain directory.\nTimelapse: the city is built from nothing when the page opens, and follows your edits.\nOpen http://X/'],
    [[root, '--reverse', '--timelapse', '.5'], '1 source files, 0 skipped, 0 Git revisions. Plain directory.\nTimelapse: the city is taken down to nothing when the page opens, and follows your edits.\nOpen http://X/'],
    [['git@github.com:a/b.git'], 'GitHub: the page reads a/b by itself and looks for new commits. No folder on this computer is read.\nOpen http://X/?repo=a/b'],
    [['https://www.github.com/a/b.c/tree/x%2Fy/d é?q', '--history', '50', '--max-files', '7', '--timelapse', '2.5', '--reverse'], 'GitHub: the page reads a/b.c by itself and looks for new commits. No folder on this computer is read.\nOpen http://X/?repo=a/b.c/tree/x%2Fy/d%20%C3%A9&max=7&history=10&timelapse=2.5&reverse'],
    [['github.com/a/b/blob/main', '--timelapse'], 'GitHub: the page reads a/b by itself and looks for new commits. No folder on this computer is read.\nOpen http://X/?repo=a/b&timelapse='],
    [[awkward, '--max-files', '3'], '3 source files, 14 skipped, 0 Git revisions. Git working tree.\n14 files are over the limit and not on the map. Add --max-files 17 to include them.\nAdd --history 5 to put recent commits on the timeline.\nOpen http://X/'],
  ];
  for (const [args, says] of talks) { const { child, said } = await goServer(program, args); assert.equal(plain(said), says + '\nKeep this address private. Press Ctrl+C to stop.', args.join(' ')); child.kill(); }
  // Without a path it maps the folder it was started in, but never the home folder or the whole disk.
  const here = await goServer(program, [], { cwd: root }); assert.equal((await (await fetch(here.url + 'snapshot')).json()).name, 'asked2');
  const home = spawnSync(program, [], { cwd: root, env: { ...process.env, HOME: root, USERPROFILE: root }, encoding: 'utf8' }); assert.match(home.stderr, /not a project folder/); assert.equal(home.status, 1);
  const disk = spawnSync(program, [], { cwd: path.parse(root).root, encoding: 'utf8' }); assert.match(disk.stderr, /not a project folder/); assert.equal(disk.status, 1);
  const taken = spawnSync(program, [root, '--no-open', '--port', new URL(here.url).port], { encoding: 'utf8' }); assert.match(taken.stderr, /is in use/);
  assert.match(spawnSync(program, ['--licenses'], { encoding: 'utf8' }).stdout, /MIT[\s\S]*The Go Authors/);
  if (process.platform !== 'win32') { const ended = new Promise(done => here.child.once('exit', code => done(code))); here.child.kill('SIGTERM'); assert.equal(await ended, 0); }
  console.log('PASS command line: options, messages and addresses, and the home folder is never mapped');
}

// The address opens in the browser. A stand-in for the system's opener writes it down.
async function launches(program, top) {
  if (process.platform === 'win32') return;
  const root = path.join(top, 'awkward'), bin = path.join(top, 'fake-bin'), opened = path.join(top, 'opened.txt'); fs.mkdirSync(bin);
  for (const name of ['open', 'xdg-open']) fs.writeFileSync(path.join(bin, name), '#!/bin/sh\nprintf %s "$1" > "' + opened + '"\n', { mode: 0o755 });
  const launch = async (...flags) => {
    const child = spawn(program, [root, ...flags], { env: { ...process.env, PATH: bin + path.delimiter + process.env.PATH } }); open.push(() => child.kill());
    let out = ''; child.stdout.on('data', t => { out += t; }); child.stderr.on('data', t => { out += t; });
    const ended = new Promise(done => child.once('close', done));
    for (let i = 0; i < 100 && child.exitCode === null && !out.includes('Ctrl+C'); i++) await wait(50);
    for (let i = 0; i < 30 && child.exitCode === null && !(fs.existsSync(opened) && fs.statSync(opened).size); i++) await wait(50);
    const url = fs.existsSync(opened) ? fs.readFileSync(opened, 'utf8') : null; fs.rmSync(opened, { force: true }); child.kill(); await ended;
    return { out, url };
  };
  const plain = await launch('--max-files', '1'); assert(plain.url && plain.out.includes('Open ' + plain.url), plain.out);
  assert.match(plain.out, /over the limit and not on the map\. Add --max-files \d+ /); assert.match(plain.out, /--history 5/);
  const quiet = await launch('--no-open', '--history', '2'); assert.equal(quiet.url, null); assert.match(quiet.out, /2 Git revisions/);
  const probe = http.createServer(); await new Promise(done => probe.listen(0, '127.0.0.1', done)); const { port } = probe.address();
  assert.match((await launch('--no-open', '--port', String(port))).out, /is in use\. Choose another with --port/);
  await new Promise(done => probe.close(done));
  assert.match((await launch('--no-open', '--port', String(port))).out, new RegExp('Open http://127\\.0\\.0\\.1:' + port + '/'));
  console.log('PASS browser launch, --no-open, --max-files, --port');
}

// Closing a window ends the program, and ending the program closes the window.
async function windows(program, top) {
  if (process.platform === 'win32') return;
  const root = path.join(top, 'shown'), room = path.join(top, 'rooms'), browser = path.join(top, 'browser'); save(root, 'a.js', '1'); fs.mkdirSync(room);
  const show = async code => {
    fs.writeFileSync(browser, '#!' + process.execPath + '\n' + code, { mode: 0o755 });
    const child = spawn(program, [root, '--window', 'app'], { env: { ...process.env, TMPDIR: room, CODE_HARBOR_BROWSER: browser } }); open.push(() => child.kill()); let said = ''; child.stdout.on('data', t => { said += t; }); child.stderr.on('data', t => { said += t; });
    return { child, text: () => said, ended: new Promise(done => child.once('exit', code => done(code))) };
  };
  const pid = path.join(top, 'pid'), alive = () => { try { process.kill(Number(fs.readFileSync(pid, 'utf8')), 0); return true; } catch { return false; } };
  const page = "const http=require('http'),fs=require('fs');fs.writeFileSync(" + JSON.stringify(pid) + ",String(process.pid));const url=process.argv[2].slice(6);const r=http.get(url+'events?since=1',a=>{a.resume()});r.on('error',()=>{});setInterval(()=>{},1000);";
  const closes = await show(page + 'setTimeout(()=>r.destroy(),3200);'); assert.equal(await closes.ended, 0); assert(!alive()); assert.deepEqual(fs.readdirSync(room), []);
  const stops = await show(page); await wait(3600); assert(alive()); stops.child.kill('SIGTERM'); assert.equal(await stops.ended, 0); assert(!alive()); assert.deepEqual(fs.readdirSync(room), []);
  const early = await show(page); await wait(900); early.child.kill('SIGINT'); assert.equal(await early.ended, 0); assert(!alive()); assert.deepEqual(fs.readdirSync(room), []);
  const breaks = await show('process.exit(3)'); for (let i = 0; i < 100 && !/address above/.test(breaks.text()); i++) await wait(30); assert.match(breaks.text(), /closed at once \(code 3\)[\s\S]*Open the address above/); assert.equal(breaks.child.exitCode, null);
  console.log('PASS window: it and the program end together, and leave nothing behind');
}

(async () => {
  const program = build();
  const top = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-go-')));
  try {
    const others = process.argv.slice(2);
    for (const root of others) { const from = performance.now(), { first } = await same(program, path.resolve(root), { history: fs.existsSync(path.join(root, '.git')) ? 5 : 0 }); console.log('PASS same for ' + path.basename(path.resolve(root)) + ': ' + first.current.files.length + ' files, ' + first.history.length + ' revisions, ' + Math.round(performance.now() - from) + ' ms'); }
    if (!others.length) { await fixed(program, top); await Promise.all([random(program, top), live(program, top), requests(program, top), commands(program, top), launches(program, top), windows(program, top)]); }
  } finally { for (const end of open) end(); await wait(100); fs.rmSync(top, { recursive: true, force: true }); }
})().then(() => process.exit(0), error => { for (const end of open) end(); console.error(String(error.stack).slice(0, 2500)); process.exit(1); });
