'use strict';
// Reading a GitHub repository, and the timelapse. No network: a stand-in answers
// as GitHub does.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const { repoFrom, pagesRepo, githubSource } = require('../web/github.js');
const { inOrder, stepsFor, draft, filmOf } = require('../web/player.js');
const { applyChange, applyFrame, difference, packFiles } = require('../web/feed.js');
const { limitsFor, readBatch } = require('../web/project.js');
const { monitor } = require('./test-reader.cjs');

const code = (name, n) => Array.from({ length: n }, (_, i) => 'export const ' + name + i + ' = ' + i + ';').join('\n') + '\n';
const shaOf = text => createHash('sha1').update(text).digest('hex');
// A repository on the stand-in: each commit is a Map of path to text.
function hub(name, { branch = 'main' } = {}) {
  const commits = [], calls = [], heads = new Map();
  const web = {
    calls, commits, left: 60, down: 0,
    commit(files, message = 'Change', on = branch) { const sha = shaOf(commits.length + message); commits.unshift({ sha, message, files: new Map(Object.entries(files)) }); heads.set(on, sha); return sha; },
    async get(url) {
      calls.push(url);
      const answer = (body, status = 200, headers = {}) => {
        const all = { 'x-ratelimit-remaining': String(web.left), 'x-ratelimit-reset': '4000000000', ...headers };
        const res = { ok: status < 300, status, headers: { get: k => all[k] ?? null }, json: async () => JSON.parse(body), text: async () => body, clone: () => res };
        return res;
      };
      if (web.down) { web.down--; throw TypeError('Failed to fetch'); }
      const at = new URL(url);
      if (at.host === 'raw.githubusercontent.com') {
        const [, , , sha, ...rest] = at.pathname.split('/'), text = commits.find(c => c.sha === sha)?.files.get(rest.map(decodeURIComponent).join('/'));
        return text === undefined ? answer('404', 404) : answer(text, 200, { 'x-ratelimit-remaining': null });
      }
      assert.equal(at.host, 'api.github.com');
      if (!web.left) return answer('{}', 403);
      web.left--;
      const route = at.pathname.replace('/repos/' + name, '');
      if (route === at.pathname) return answer('{}', 404);
      if (route === '') return answer(JSON.stringify({ default_branch: branch }));
      if (route.startsWith('/git/ref/heads/')) return heads.has(decodeURIComponent(route.slice(15))) ? answer('{}') : answer('{}', 404);
      if (!commits.length) return answer('{}', 409);
      if (route === '/commits') {
        const many = Number(at.searchParams.get('per_page')), page = Number(at.searchParams.get('page') || 1), pages = Math.ceil(commits.length / many);
        const list = commits.slice((page - 1) * many, page * many).map(c => ({ sha: c.sha, commit: { message: c.message + '\n\nMore.', author: { name: 'A', date: '2026-01-02T03:04:05Z' } } }));
        return answer(JSON.stringify(list), 200, pages > page ? { link: '<https://api.github.com/x?per_page=' + many + '&page=2>; rel="next", <https://api.github.com/x?per_page=' + many + '&page=' + pages + '>; rel="last"' } : {});
      }
      const tree = /^\/git\/trees\/(\w+)$/.exec(route), commit = commits.find(c => c.sha === tree?.[1]);
      if (!commit) return answer('{}', 404);
      const list = [...commit.files].map(([p, text]) => ({ path: p, mode: '100644', type: 'blob', sha: shaOf(text), size: Buffer.byteLength(text) }));
      list.push({ path: 'src', mode: '040000', type: 'tree', sha: 'a' }, { path: 'src/link.js', mode: '120000', type: 'blob', sha: 'b', size: 9 }, { path: 'other', mode: '160000', type: 'commit', sha: 'c' });
      return answer(JSON.stringify({ tree: list, truncated: !!web.cut }));
    }
  };
  return web;
}
const options = web => ({ get: url => web.get(url), store: async () => null, wait: async () => {} });
const open = (web, text, more) => githubSource(repoFrom(text), { ...options(web), ...more });
const textsOf = files => Object.fromEntries([...files].map(([p, f]) => [p, f.text]));
const raw = web => web.calls.filter(u => u.includes('raw.')).length;

async function repository() {
  for (const text of ['https://github.com/a-b/c.d', 'github.com/a-b/c.d.git', 'git@github.com:a-b/c.d.git', 'a-b/c.d', ' www.github.com/a-b/c.d/?tab=readme '])
    assert.deepEqual(repoFrom(text), { owner: 'a-b', name: 'c.d', ref: [] }, text);
  for (const text of ['', 'a', 'https://gitlab.com/a/b', 'https://evil.example/github.com/a/b', 'a/..', 'a/b<c', '../../etc', 'https://github.com/a/b/tree/%E0%A4%A']) assert.equal(repoFrom(text), null, text);

  const web = hub('o/app'), one = code('one', 4), two = code('two', 6);
  web.commit({ 'src/one.js': one }, 'First');
  web.commit({ 'src/one.js': one, 'src/two.js': two }, 'Second');
  web.commit({ 'src/one.js': one, 'src/two.js': two, 'src/a b#c.js': 'x\n', 'README.md': 'hi', 'node_modules/x.js': 'x', 'src/<img onerror=x>.js': 'y\n' }, 'Third <b>bold</b>');
  const app = open(web, 'https://github.com/o/app'), first = await app.open();
  assert.deepEqual(Object.keys(textsOf(first.current.files)).sort(), ['src/<img onerror=x>.js', 'src/a b#c.js', 'src/one.js', 'src/two.js']);
  assert.equal(first.current.files.get('src/one.js').text, one);
  assert.deepEqual(first.history.map(f => [f.title, f.files.size]), [['First', 1], ['Second', 2]]);
  assert.equal(raw(web), 4, 'a file that two commits share is read once');
  assert.equal(first.current.link, 'https://github.com/o/app/commit/' + web.commits[0].sha);
  assert.equal(app.link('src/a b#c.js', 3), 'https://github.com/o/app/blob/' + web.commits[0].sha + '/src/a%20b%23c.js#L3');
  assert.deepEqual([...await app.order()].sort(), [['src/<img onerror=x>.js', 2], ['src/a b#c.js', 2], ['src/one.js', 0], ['src/two.js', 1]]);

  // New commits arrive one at a time, and only what changed is read.
  const told = [], stop = app.watch(change => told.push(change));
  await stop.look(); assert.deepEqual(told.splice(0), [null]);
  let now = applyFrame(first.current).files;
  web.calls.length = 0;
  web.commit({ 'src/one.js': code('one', 9), 'src/two.js': two }, 'Edit and delete');
  web.commit({ 'src/one.js': code('one', 9), 'src/two.js': two, 'src/new.js': 'n\n' }, 'Add');
  await stop.look();
  assert.deepEqual(told.map(c => [c.title, c.files.map(([p]) => p), c.gone.length]), [['Edit and delete', ['src/one.js'], 2], ['Add', ['src/new.js'], 0]]);
  for (const change of told.splice(0)) now = applyChange(change, now).files;
  assert.deepEqual(textsOf(now), Object.fromEntries(web.commits[0].files)); assert.equal(raw(web), 2);
  // A rewritten history, lost connections, and too many requests.
  web.commits.splice(0, 5); web.commit({ 'main.py': 'x = 1\n' }, 'Start over');
  web.down = 2; await stop.look();
  assert.deepEqual([told[0].title, told[0].gone.sort(), told[0].files.length], ['Start over', ['src/new.js', 'src/one.js', 'src/two.js'], 1]); told.length = 0;
  web.left = 0; for (let i = 0; i < 5; i++) await stop.look();
  assert.deepEqual(told, [], 'it waits until GitHub answers again'); web.left = 60;
  web.down = 99; for (let i = 0; i < 3; i++) await stop.look();
  assert.match(told[0].trouble, /can’t be reached/); web.down = 0; stop();
  await stop.look(); assert.equal(told.length, 1, 'nothing follows after it has stopped');

  // A branch with a slash, and a folder in it.
  const side = hub('o/app');
  side.commit({ 'a.js': 'a\n' }); side.commit({ 'web/src/x.js': 'x\n', 'web/y.js': 'y\n', 'website/z.js': 'z\n' }, 'Side', 'feature/new');
  const part = open(side, 'github.com/o/app/tree/feature/new/web');
  assert.deepEqual(Object.keys(textsOf((await part.open()).current.files)).sort(), ['src/x.js', 'y.js']); assert.equal(part.name, 'app/web');
  assert(side.calls.some(u => u.includes('sha=feature%2Fnew') && u.includes('path=web')));
  // Nothing there, an empty repository, and the hourly limit.
  await assert.rejects(open(side, 'o/none').open(), /No public repository or branch at o\/none/);
  await assert.rejects(open(side, 'o/app/tree/main/x/y/z').open().then(f => assert.equal(f.current.files.size, 0)).then(() => { throw Error('ok'); }), /ok/);
  const empty = hub('o/app'), blank = open(empty, 'o/app'); assert.equal((await blank.open()).current.files.size, 0);
  const news = [], end = blank.watch(c => news.push(c)); empty.commit({ 'a.js': 'a\n' }, 'Hello'); await end.look(); end();
  assert.deepEqual(news.map(c => c.title), ['Hello']);
  side.left = 0; await assert.rejects(open(side, 'o/app').open(), /60 requests an hour/);
  // A long history is sampled, within what is left of the allowance.
  const long = hub('o/app'), all = {};
  for (let i = 0; i < 260; i++) { all['f' + String(i).padStart(3, '0') + '.js'] = i + '\n'; long.commit(all, 'c' + i); }
  const old = open(long, 'o/app', { history: 0 }); await old.open(); const before = long.left, born = await old.order();
  assert(before - long.left <= 20); assert.equal(born.get('f000.js'), 0); assert(born.get('f100.js') < born.get('f250.js')); assert.equal(born.size, 260);
  long.left = 11; assert.equal((await open(long, 'o/app', { history: 0 }).order()).size, 0);
  console.log('PASS GitHub: addresses, files, commits one by one, deletions, branches, folders, limits and lost connections');
}

// A folder and a repository with the same files arrive as the same project.
async function sameEitherWay() {
  assert.deepEqual([['me.github.io', '/app/web/'], ['me.github.io', '/'], ['me.github.io', '/index.html'], ['127.0.0.1', '/app/'], ['github.io.evil.com', '/app/']].map(([hostname, pathname]) => pagesRepo({ hostname, pathname })), ['me/app', null, null, null, null]);
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'code-harbor-source-')));
  try {
    const files = { 'src/main.js': code('m', 30), 'src/deep/er.ts': code('d', 12), 'test/a.test.js': code('t', 9), 'page.html': '<p>\n', 'docs/guide.js': 'g\n', 'compose.yaml': 'services:\n  db:\n    image: postgres:16\n', 'web/package.json': '{"dependencies":{"vue":"3"}}' };
    for (const [name, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), text); }
    for (const most of [480, 3]) {
      const web = hub('o/app'); web.commit(files);
      const local = (await monitor(root, 0, null, most)).snapshot(true).current, far = (await open(web, 'o/app', { limits: limitsFor(most) }).open()).current;
      assert.deepEqual(packFiles(far.files), local.files); assert.deepEqual(far.compose, local.compose); assert.deepEqual(far.manifests, [['web/package.json', files['web/package.json']]]); assert.deepEqual(far.manifests, local.manifests); assert.equal(far.skipped, local.skipped);
      // When not everything fits, tests and pages are left out first.
      if (most === 3) assert.deepEqual(local.files.map(([p]) => p), ['src/deep/er.ts', 'src/main.js', 'test/a.test.js']);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
  // Files are read side by side, a few at a time, and in the same order.
  let busy = 0, most = 0;
  const entries = Array.from({ length: 40 }, (_, i) => ({ path: 'f' + String(i).padStart(2, '0') + '.js', get: async () => ({ size: 2, lastModified: i, text: async () => { most = Math.max(most, ++busy); await new Promise(r => setTimeout(r, 2)); busy--; return i + '\n'; } }) }));
  const batch = await readBatch(entries, null, undefined, { width: 8 });
  assert.equal(most, 8); assert.deepEqual([...batch.files.values()].map(f => f.text), entries.map((_, i) => i + '\n'));
  console.log('PASS one feed: a folder and a repository give the same project, within the same limits');
}

async function timelapse() {
  const files = { 'src/main.js': 40, 'src/core/a.js': 150, 'src/core/b.js': 10, 'src/core/c.js': 500, 'test/a.test.js': 30, 'web/page.html': 20 }, names = Object.keys(files);
  const whole = applyFrame({ files: names.map(n => [n, code('x', files[n]), null]), title: 'Now', skipped: 0, compose: [{ name: 'db' }], requests: [['src/main.js', 4]] });
  assert.deepEqual(inOrder(names, new Map()).sort(), [...names].sort());
  assert.equal(inOrder(names, new Map())[0], 'src/main.js');
  assert(inOrder(names, new Map()).indexOf('src/core/c.js') < inOrder(names, new Map()).indexOf('test/a.test.js'));
  // The first commit that has a file decides before anything else.
  assert.equal(inOrder(names, new Map(names.map(n => [n, n === 'web/page.html' ? 1 : 2])))[0], 'web/page.html');
  for (const name of names) {
    const steps = stepsFor(names, whole.files, new Map()).filter(s => s.name === name);
    assert.equal(steps.at(-1).share, 1); assert.deepEqual(steps.map(s => s.was), [0, ...steps.slice(0, -1).map(s => s.share)]);
  }
  // Also when many long files are written at the same time.
  const many = new Map(Array.from({ length: 60 }, (_, i) => ['src/f' + i + '.js', { text: code('m', 401 + i) }])), last = new Map();
  for (const s of stepsFor([...many.keys()], many, new Map())) { assert.equal(s.was, last.get(s.name) || 0); last.set(s.name, s.share); }
  assert([...last.values()].every(share => share === 1));
  assert.equal(draft('a\nb\nc\nd\n', .5), 'a\nb\nc\n');

  // Up: each file starts as its first lines, and the end is the real thing.
  const film = filmOf(whole, { seconds: 10 }), moments = [film.batch()]; let steps = 0;
  assert.equal(film.batch().files.size, 0);
  while (!film.about().over) { const next = film.step(250); if (next) moments.push(next); assert(++steps < 99); }
  assert(steps >= 39 && steps <= 41, 'it takes as long as it was told');
  for (const { files: now } of moments) for (const [name, f] of now) assert(whole.files.get(name).text.startsWith(f.text));
  assert.deepEqual(moments.at(-1).files.size, 6); for (const [name, f] of whole.files) assert.equal(moments.at(-1).files.get(name), f);
  assert.equal(moments.at(-1).title, 'Now'); assert.equal(film.step(250), null);
  assert.deepEqual(film.about().sites, []);
  // Down again through the same moments, and nothing is left.
  film.play(true); const back = [moments.at(-1)];
  while (!film.about().empty) { const next = film.step(250); if (next) back.push(next); assert(++steps < 199); }
  assert.equal(back.at(-1).files.size, 0); assert.equal(film.step(250), null);
  const tell = m => JSON.stringify([...m.files].map(([n, f]) => [n, f.text.length]).sort());
  assert.deepEqual(back.map(tell).reverse(), moments.map(tell));
  // It can stop, turn round halfway, and change its length.
  film.play(false); for (let i = 0; i < 20; i++) film.step(250);
  const half = film.about().files; film.hold(); assert.equal(film.step(5000), null);
  film.play(true); for (let i = 0; i < 8; i++) film.step(250); assert(film.about().files < half && film.about().files > 0);
  film.last(100); film.play(false); film.step(250); assert(!film.about().over);
  // The project changes on the way: an edit, a new file and a deletion.
  const later = applyChange({ files: [['src/main.js', code('y', 44), null], ['src/new.js', 'n\n', null]], gone: ['web/page.html'] }, whole.files);
  assert(film.take(later).files.has('src/new.js'), 'a new file is there at once');
  film.last(6); while (!film.about().over) { film.step(400); assert(++steps < 999); }
  assert.deepEqual(textsOf(film.batch().files), textsOf(later.files));
  film.play(true); while (!film.about().empty) { film.step(400); assert(++steps < 1999); }
  assert(film.take(whole).files.has('web/page.html'), 'also when it was taken down');
  // A file that arrives in either direction does not go again right away.
  for (const reverse of [false, true]) {
    const on = filmOf(whole, { seconds: 60, reverse }); for (let i = 0; i < 40; i++) on.step(250);
    on.take(applyChange({ files: [1, 2, 3].map(i => ['new' + i + '.js', 'n\n', null]) }, whole.files));
    for (let i = 0; i < 20; i++) { on.step(20); assert([1, 2, 3].every(i => on.batch().files.has('new' + i + '.js'))); }
  }
  // Taking down can come first.
  const down = filmOf(whole, { seconds: 6, reverse: true }); assert.equal(down.batch().files.size, 6);
  while (!down.about().empty) { down.step(300); assert(++steps < 2999); } assert.equal(down.again(false).files.size, 0); assert.equal(down.again(true).files.size, 6);
  const none = filmOf(applyFrame({ files: [] }), {}); assert(none.about().over && !none.about().empty);
  assert.deepEqual(difference(whole.files, new Map([...whole.files].slice(1))), { files: [], gone: ['src/main.js'] });
  console.log('PASS timelapse: order, first lines first, both directions through the same moments, holding, and edits on the way');
}

Promise.resolve().then(repository).then(sameEitherWay).then(timelapse).catch(error => { console.error(error); process.exit(1); });
