'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync, spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { setTimeout: wait } = require('node:timers/promises');
const { monitor, createServer, wanted } = require('./start.cjs');

// Run the real command with a stand-in for the system's browser opener.
async function commandLine(root) {
  const bin = path.join(root, 'fake-bin'), opened = path.join(root, 'opened.txt');
  fs.mkdirSync(bin);
  for (const name of ['open', 'xdg-open']) {
    fs.writeFileSync(path.join(bin, name), '#!/bin/sh\nprintf %s "$1" > "' + opened + '"\n', { mode: 0o755 });
  }
  const launch = async (...flags) => {
    const child = spawn(process.execPath, [path.join(__dirname, 'start.cjs'), root, ...flags], {
      env: { ...process.env, PATH: bin + path.delimiter + process.env.PATH }
    });
    let out = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { out += d; });
    const exit = once(child, 'exit');
    for (let i = 0; i < 100 && child.exitCode === null && !out.includes('Ctrl+C'); i++) await wait(50);
    for (let i = 0; i < 30 && child.exitCode === null && !fs.existsSync(opened); i++) await wait(50);
    const url = fs.existsSync(opened) ? fs.readFileSync(opened, 'utf8') : null;
    fs.rmSync(opened, { force: true });
    child.kill();
    await exit;
    return { out, url };
  };
  const plain = await launch('--max-files', '1');
  assert(plain.url && plain.out.includes('Open ' + plain.url), plain.out);
  assert.match(plain.out, /over the limit and not on the map\. Add --max-files \d+ /);
  assert.match(plain.out, /--history 5/);
  const quiet = await launch('--no-open', '--history', '2');
  assert.equal(quiet.url, null);
  assert.match(quiet.out, /2 Git revisions/);
  assert.match((await launch('--max-files')).out, /Code Harbor — node start\.cjs/);
  const probe = require('node:net').createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  assert.match((await launch('--no-open', '--port', String(port))).out, /is in use\. Choose another with --port/);
  probe.close();
  await once(probe, 'close');
  assert.match((await launch('--no-open', '--port', String(port))).out, new RegExp('Open http://127\\.0\\.0\\.1:' + port + '/'));
  assert.match((await launch('--port', '70000')).out, /The port must be 0 to 65535/);
  console.log('PASS command line, browser launch, --no-open, --max-files, --port');
}

async function test() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harbor-test-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Test',
    '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false',
    '-c', 'core.hooksPath=' + path.join(root, 'no-hooks'), ...args], { cwd: root });
  const save = (p, data) => {
    fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true });
    fs.writeFileSync(path.join(root, p), data);
  };
  let server;
  try {
    git('init', '-q');
    save('.gitignore', 'coverage/\nignored.js\n');
    save('src/a.ts', 'export const price = 1;');
    save('src/catalog/space name.py', 'def update(): pass');
    save('src/.private/key.py', 'hidden');
    save('node_modules/lib.js', 'dependency');
    save('src/huge.py', 'a'.repeat(650001));
    save('dist/out.js', 'generated');
    save('src/binary.js', 'a\0b');
    save('ignored.js', 'ignored');
    save('src/worker.go', 'package main');
    save('package.json', '{"dependencies":{"vue":"3"}}');
    git('add', '.');
    git('commit', '-qm', 'foundation');
    fs.unlinkSync(path.join(root, 'src/worker.go'));
    save('src/a.ts', 'export const price = 2;');
    git('add', '-u');
    git('commit', '-qm', 'demolish');
    save('src/worker.go', 'package worker');
    save('coverage/lcov.info', 'SF:/checkout/src/a.ts\nDA:1,1\nDA:2,0\nend_of_record');
    save('telemetry.json', JSON.stringify({
      requests: { 'src/a.ts': 12, 'outside.js': 3 },
      retired: ['src/worker.go'], extra: 'ignored'
    }));
    if (process.platform !== 'win32') {
      fs.symlinkSync(path.join(root, 'ignored.js'), path.join(root, 'symlink.js'));
      fs.symlinkSync(path.join(root, 'node_modules'), path.join(root, 'link'));
    }
    assert(!wanted('../x.js') && !wanted('.env') && !wanted('/tmp/hidden.go'));
    const m = await monitor(root, 5, path.join(root, 'telemetry.json'));
    const { history, current } = m.snapshot(true);
    assert.equal(history.length, 2);
    assert.equal(history[0].files.length, 3);
    assert.equal(history[1].files.length, 2);
    assert.equal(current.skipped, 2);
    assert.deepEqual(current.files.map(f => f[0]), ['src/a.ts', 'src/catalog/space name.py', 'src/worker.go']);
    assert.deepEqual(current.files[0][2], [[1, true], [2, false]]);
    assert.deepEqual(current.requests, [['src/a.ts', 12]]);
    assert.deepEqual(current.manifests, [['package.json', '{"dependencies":{"vue":"3"}}']]);
    assert.deepEqual(current.retired, ['src/worker.go']);
    const sub = await monitor(path.join(root, 'src'), 1);
    assert.equal(sub.past[0].files[0][0], 'a.ts');
    assert.equal(await m.scan(), 1);
    save('src/a.ts', 'export const price = 300;');
    assert.equal(await m.scan(), 2);
    save('src/new.rs', 'fn main() {}');
    assert.equal(await m.scan(), 3);
    fs.unlinkSync(path.join(root, 'src/worker.go'));
    assert.equal(await m.scan(), 4);
    save('src/worker.go', 'package rebuilt');
    assert.equal(await m.scan(), 5);
    save('telemetry.json', '{"requests":{"src/a.ts":7}}');
    assert.equal(await m.scan(), 6);
    assert.deepEqual(m.snapshot(false).current.requests, [['src/a.ts', 7]]);
    // A formatter rewrites one file and another vanishes between the check and the read.
    save('src/a.ts', 'export const price = 1');
    save('src/new.rs', 'fn main() { }');
    const open = fs.openSync;
    let meddled = 0;
    fs.openSync = (file, ...rest) => {
      if (String(file).endsWith('a.ts') && !meddled++) save('src/a.ts', 'export const price = 1; // formatted');
      if (String(file).endsWith('new.rs')) fs.rmSync(file, { force: true });
      return open(file, ...rest);
    };
    try { assert.equal(await m.scan(), 7); } finally { fs.openSync = open; }
    const raced = m.snapshot(false).current.files;
    assert.equal(raced.find(f => f[0] === 'src/a.ts')[1], 'export const price = 1; // formatted');
    assert(!raced.some(f => f[0] === 'src/new.rs'));
    const small = await monitor(root, 5, null, 1);
    assert.equal(small.snapshot(true).current.files.length, 1);
    // Large and binary candidates count too. They are never opened past the limit.
    assert.equal(small.over, 4);
    assert(small.past.every(f => f.files.length === 1));
    await assert.rejects(monitor(root, 0, null, 3001), /Max files/);
    console.log('PASS files changing during a scan, file limit');
    const reporter = require('./examples/reporter.cjs')(path.join(root, 'telemetry.json'));
    reporter.hit('src/a.ts');
    reporter.hit('src/a.ts');
    reporter.flush();
    reporter.stop();
    assert.equal(await m.scan(), 8);
    assert.deepEqual(m.snapshot(false).current.requests, [['src/a.ts', 2]]);
    console.log('PASS live edits, ignore rules, additions, deletion, rebuild, Git, subfolder, LCOV, counts, retirement');
    const instance = createServer(m);
    server = instance.server;
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    const url = origin + instance.prefix;
    const page = await (await fetch(url)).text();
    assert(page.includes('code-harbor-local'));
    for (const [, asset] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
      assert.equal((await fetch(url + asset)).status, 200, asset);
    }
    const response = await fetch(url + 'snapshot');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const body = await response.json();
    assert.equal(body.history.length, 2);
    assert.equal(body.revision, 8);
    assert.deepEqual([body.limits.files, body.limits.bytes], [1500, 56.25e6]);
    assert.equal((await fetch(url + 'snapshot?since=8')).status, 204);
    assert.equal((await fetch(origin + '/snapshot')).status, 404);
    assert.equal((await fetch(url + 'src/a.ts')).status, 404);
    assert.equal((await fetch(url + 'snapshot', { method: 'POST' })).status, 404);
    assert.equal((await fetch(url + 'snapshot', { headers: { origin: 'https://elsewhere.invalid' } })).status, 404);
    save('src/a.ts', 'return 4;');
    const next = await (await fetch(url + 'snapshot?since=8')).json();
    assert.equal(next.history.length, 0);
    assert.equal(next.current.files[0][1], 'return 4;');
    assert.equal(next.revision, 9);
    // The page can ask for another number of files. Commits follow the same limit.
    const few = await (await fetch(url + 'snapshot?most=1')).json();
    assert.deepEqual([few.limits.files, few.current.files.length, few.current.skipped > 0], [1, 1, true]);
    assert(few.history.length === 2 && few.history.every(frame => frame.files.length <= 1));
    assert.equal((await (await fetch(url + 'snapshot')).json()).limits.files, 1);
    for (const bad of ['0', '3001', '99999', '-5', 'x']) assert.equal((await fetch(url + 'snapshot?most=' + bad)).status, 404, bad);
    const back = await (await fetch(url + 'snapshot?most=1500')).json();
    assert.deepEqual([back.limits.files, back.current.files.length], [1500, body.current.files.length]);
    console.log('PASS loopback API, asset allowlist, update polling, origin and method checks');
    if (process.platform !== 'win32') await commandLine(root);
  } finally {
    if (server) { server.close(); server.closeAllConnections(); }
    fs.rmSync(root, { recursive: true, force: true });
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
