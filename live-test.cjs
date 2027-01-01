'use strict';
// Live updates over HTTP, the timelapse and the snapshot mode.
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const { monitor, createServer, firstCommits } = require('./start.cjs');
const { difference } = require('./live.cjs');
const { playback, inOrder, stepsFor, draft } = require('./playback.cjs');

const open = [];
async function serve(project, still) {
  const { server, prefix } = createServer(project, still);
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  open.push(server);
  return 'http://127.0.0.1:' + server.address().port + prefix;
}
// A page that listens: it keeps every event and the files they add up to.
function listen(base, since, headers = {}) {
  const page = { events: [], status: 0, files: new Map() };
  page.ready = new Promise((done, fail) => {
    page.req = http.get(base + 'events?since=' + since, { headers }, res => {
      page.status = res.statusCode; page.type = res.headers['content-type']; done(page);
      let text = '';
      res.on('data', d => {
        text += d;
        for (let i; (i = text.indexOf('\n\n')) >= 0; text = text.slice(i + 2)) {
          const event = { name: /^event: (.*)$/m.exec(text.slice(0, i))?.[1], data: /^data: (.*)$/m.exec(text.slice(0, i))?.[1] };
          if (!event.data) continue;
          event.data = JSON.parse(event.data); page.events.push(event);
          for (const [name, body] of event.data.files || []) page.files.set(name, body);
          for (const name of event.data.gone || []) page.files.delete(name);
        }
      });
      res.on('error', () => {});
    });
    page.req.on('error', fail);
  });
  page.close = () => page.req.destroy();
  page.until = async (test, limit = 6000) => {
    for (const end = Date.now() + limit; Date.now() < end; await wait(10)) if (test(page)) return;
    assert.fail('Timed out. Events: ' + JSON.stringify(page.events).slice(0, 400));
  };
  return page.ready;
}
const code = (name, n) => Array.from({ length: n }, (_, i) => 'export const ' + name + i + ' = ' + i + ';').join('\n') + '\n';

async function edits(root) {
  const a = { text: 'a' }, b = { text: 'b', cov: new Map([[1, 2]]) };
  assert.deepEqual(difference(new Map([['a', a], ['b', b]]), new Map([['a', { text: 'a' }], ['c', b]])), { files: [['c', 'b', [[1, 2]]]], gone: ['b'] });
  const project = await monitor(root), base = await serve(project);
  assert.equal(project.snapshot().current.files.length, 0);
  const page = await listen(base, project.revision);
  assert.match(page.type, /^text\/event-stream/);
  const started = Date.now();
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src', 'one.js'), code('one', 3));
  await page.until(p => p.files.get('src/one.js') === code('one', 3));
  assert(Date.now() - started < 4000, 'a saved file took too long');
  fs.writeFileSync(path.join(root, 'src', 'two.js'), code('two', 3));
  await page.until(p => p.files.has('src/two.js'));
  // Only what changed is sent, and each event follows the one before it.
  page.events.length = 0;
  fs.writeFileSync(path.join(root, 'src', 'one.js'), code('one', 9));
  await page.until(p => p.files.get('src/one.js') === code('one', 9));
  for (const { name, data } of page.events) {
    assert.equal(name, 'change'); assert.equal(data.revision, data.from + 1);
    assert(!data.files.some(([file]) => file === 'src/two.js'));
  }
  fs.rmSync(path.join(root, 'src', 'two.js'));
  await page.until(p => !p.files.has('src/two.js'));
  // A page that has missed something is told to ask again.
  const late = await listen(base, 1);
  await late.until(p => p.events[0]?.name === 'stale');
  const other = await listen(base, project.revision, { Origin: 'http://example.com' });
  assert.equal(other.status, 404);
  const many = [];
  for (let i = 0; i < 23; i++) many.push(await listen(base, project.revision));
  assert.equal(many.at(-1).status, 503);
  // With no page open the folder is left alone.
  for (const p of [page, late, ...many]) p.close();
  for (let i = 0; i < 200 && project.listeners.size; i++) await wait(10);
  assert.equal(project.listeners.size, 0);
  console.log('PASS live updates: additions, edits, deletion, missed changes, limits, and no reading without a page');
}

async function timelapse(root) {
  const files = { 'src/main.js': 40, 'src/core/a.js': 150, 'src/core/b.js': 10, 'src/core/c.js': 500, 'test/a.test.js': 30, 'web/page.html': 20 };
  for (const [name, n] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), code('x', n));
  }
  const project = await monitor(root), names = [...project.files().keys()];
  assert.deepEqual(inOrder(names, new Map()).sort(), [...names].sort());
  assert.equal(inOrder(names, new Map())[0], 'src/main.js');
  assert(inOrder(names, new Map()).indexOf('src/core/c.js') < inOrder(names, new Map()).indexOf('test/a.test.js'));
  // The first commit that has a file decides before anything else.
  assert.equal(inOrder(names, new Map(names.map(n => [n, n === 'web/page.html' ? 1 : 2])))[0], 'web/page.html');
  const steps = stepsFor(names, project.files(), new Map());
  for (const name of names) {
    const shares = steps.filter(s => s.name === name).map(s => s.share);
    assert.equal(shares.at(-1), 1); assert.deepEqual(shares, [...shares].sort((a, b) => a - b));
  }
  assert.equal(draft('a\nb\nc\nd\n', .5), 'a\nb\nc\n');
  const film = playback(project, { seconds: 4 }), base = await serve(film), get = async route => (await fetch(base + route));
  assert.equal((await (await get('snapshot')).json()).current.files.length, 0);
  await wait(600);
  assert.equal(film.snapshot().current.files.length, 0, 'it waits for a page');
  const page = await listen(base, film.revision), seen = new Set(), half = new Set();
  await page.until(p => p.events.length > 1);
  await get('playback?do=hold'); await page.until(p => p.events.at(-1).data.build?.held);
  const held = page.files.size; await wait(900); assert.equal(page.files.size, held, 'it stops while it is held');
  await get('playback?do=play');
  // A real edit during the film ends up in it.
  fs.writeFileSync(path.join(root, 'src/core/b.js'), code('y', 12)); files['src/core/b.js'] = 0;
  await page.until(p => p.events.at(-1).data.build?.over, 15000);
  let revision = 0;
  for (const { name, data } of page.events) {
    assert.equal(name, 'change'); if (revision) assert.equal(data.from, revision); revision = data.revision;
    for (const [file, text] of data.files) {
      seen.add(file); const real = fs.readFileSync(path.join(root, file), 'utf8');
      if (text !== real && file !== 'src/core/b.js') { half.add(file); assert(real.startsWith(text), file + ' is not the start of the real file'); }
    }
    for (const site of data.build.sites) assert(half.has(site) || site === 'src/core/b.js');
  }
  assert.deepEqual([...seen].sort(), [...names].sort()); assert(half.has('src/core/c.js'));
  for (const name of names) assert.equal(page.files.get(name), fs.readFileSync(path.join(root, name), 'utf8'));
  // Then it follows the folder, and it can start again.
  fs.writeFileSync(path.join(root, 'src/new.js'), code('n', 4));
  await page.until(p => p.files.has('src/new.js'));
  await get('playback?do=again');
  await page.until(p => p.events.at(-1).name === 'restart' || p.events.some(e => e.name === 'restart'));
  assert((await (await get('snapshot')).json()).current.files.length < names.length);
  page.close();
  console.log('PASS timelapse: order, first lines first, holding, edits on the way, the real files at the end, and again');
}

async function snapshots(root) {
  const base = await serve(await monitor(root), true), read = async () => (await fetch(base + 'snapshot')).json();
  const first = await read();
  assert(first.still);
  fs.writeFileSync(path.join(root, 'src/later.js'), code('l', 4));
  await wait(200);
  assert.deepEqual(await read(), first);
  assert.equal((await fetch(base + 'events?since=1')).status, 404);
  const command = (...flags) => spawnSync(process.execPath, [path.join(__dirname, 'start.cjs'), root, '--no-open', ...flags], { encoding: 'utf8', timeout: 10000 });
  assert.match(command('--timelapse', '11').stderr, /up to 10 minutes/);
  assert.match(command('--timelapse', '--snapshot').stderr, /not both/);
  console.log('PASS snapshot: the city as it was, whatever is saved later');
}

(async () => {
  const top = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-live-')));
  const room = name => { const folder = path.join(top, name); fs.mkdirSync(folder); return folder; };
  try {
    assert.equal(firstCommits({ tracked: false }).size, 0);
    await Promise.all([edits(room('edits')), timelapse(room('film'))]);
    await snapshots(path.join(top, 'film'));
  } finally {
    for (const server of open) { server.closeAllConnections?.(); server.close(); }
    fs.rmSync(top, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exit(1); });
