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
const { difference } = require('./dist/feed.js');

const open = [];
async function serve(project, how) {
  const { server, prefix } = createServer(project, how);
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

// The page plays the timelapse. The reader says how, and in which order.
async function timelapse(root) {
  const git = (...args) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root });
  fs.mkdirSync(path.join(root, 'src')); git('init', '-q');
  for (const name of ['b', 'a']) { fs.writeFileSync(path.join(root, 'src', name + '.js'), code(name, 4)); git('add', '.'); git('commit', '-qm', name); }
  const base = await serve(await monitor(root), { film: { seconds: 300, reverse: true } }), read = async route => (await fetch(base + route)).json();
  const first = await read('snapshot');
  assert.deepEqual(first.film, { seconds: 300, reverse: true }); assert.equal(first.current.files.length, 2);
  assert.deepEqual(await read('order'), [['src/b.js', 1], ['src/a.js', 2]]);
  console.log('PASS timelapse: the reader passes on its length, its direction and the order of the commits');
}

async function snapshots(root) {
  const base = await serve(await monitor(root), { still: true }), read = async () => (await fetch(base + 'snapshot')).json();
  const first = await read();
  assert(first.still);
  fs.writeFileSync(path.join(root, 'src/later.js'), code('l', 4));
  await wait(200);
  assert.deepEqual(await read(), first);
  assert.equal((await fetch(base + 'events?since=1')).status, 404);
  const command = (...flags) => spawnSync(process.execPath, [path.join(__dirname, 'start.cjs'), root, '--no-open', ...flags], { encoding: 'utf8', timeout: 10000 });
  assert.match(command('--timelapse', '11').stderr, /up to 10 minutes/);
  assert.match(command('--timelapse', '--snapshot').stderr, /not both/);
  assert.match(command('--reverse', '--snapshot').stderr, /not both/);
  // With a repository the page is all there is to serve, and it may ask GitHub.
  const { server, prefix } = createServer(null); await new Promise(done => server.listen(0, '127.0.0.1', done)); open.push(server);
  const page = 'http://127.0.0.1:' + server.address().port + prefix, main = await fetch(page + '?repo=a/b');
  assert.equal(main.status, 200); assert.match(main.headers.get('content-security-policy'), /connect-src https:\/\/api\.github\.com https:\/\/raw\.githubusercontent\.com;/);
  assert(!(await main.text()).includes('code-harbor-local'));
  for (const route of ['snapshot', 'events?since=1', 'order']) assert.equal((await fetch(page + route)).status, 404);
  assert.doesNotMatch((await fetch(base)).headers.get('content-security-policy'), /github/);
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
