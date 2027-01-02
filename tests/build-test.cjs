'use strict';
// What goes into the executable and the Docker image, and direct drawing, without
// building anything. server-test.cjs looks at the executable itself.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { monitor } = require('./test-reader.cjs');
const top = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(top, name), 'utf8');

function parts() {
  // Every web asset must match the Go embed patterns.
  for (const name of fs.readdirSync(path.join(top, 'web'))) if (!name.startsWith('.')) assert(read('embed.go').includes('web/*' + path.extname(name)), name);
  // The Docker image builds from the same files as the executable.
  const inImage = read('.dockerignore'), carried = [...read('embed.go').matchAll(/^\/\/go:embed (.+)$/gm)].flatMap(m => m[1].split(' '));
  assert(carried.length > 4); for (const name of [...carried, ...fs.readdirSync(top).filter(n => /^(go\.mod|embed.*\.go)$/.test(n)), 'server/*.go', 'native/*.go', 'server/GO-LICENSE']) assert(inImage.includes('\n!' + name + '\n'), name + ' is not in the Docker image');
  console.log('PASS build: every page file has a place in the executable and the image');
}

// Direct drawing runs the page's scripts on native/stage.js. Here the graphics card only counts.
async function direct() {
  let drawn = 0, clock = 0; const calls = [], count = new Proxy({}, { get: (_, name) => (...a) => name === 'drawArrays' ? void (drawn += a[2]) : /^create|Parameter$/.test(name) ? name === 'getProgramParameter' && a[1] === 0x8B86 ? 0 : 4096 : /InfoLog/.test(name) ? '' : 0 });
  const context = vm.createContext({ host: { gl: count, now: () => clock, log: text => { throw Error(text); }, fetch: (id, url) => calls.push([id, url]), listen: (id, url) => calls.push([id, url]), hush() {} } });
  const run = code => vm.runInContext(code, context);
  run(read('native/stage.js')); run('rig.resize(1200,800,2)');
  context.page = read('web/index.html');
  const scripts = JSON.parse(run('rig.page(page)')); assert(scripts.length > 40 && scripts.every(name => fs.existsSync(path.join(top, 'web', name))));
  for (const name of scripts) vm.runInContext(read('web/' + name), context, { filename: name });
  run('rig.ready()');
  const pass = async n => { for (let i = 0; i < n; i++) { clock += 20; run('rig.frame(false)'); await new Promise(setImmediate); } };
  // The mouse may already move before the project has been read.
  const early = () => run("rig.mouse('move',500,400,0,false);rig.mouse('wheel',500,400,0,false,0,40);rig.key('keydown','h')");
  early();
  await pass(2); assert.match(calls[0][1], /^snapshot/);
  const project = await monitor(path.join(top, 'examples')), { snapshot } = project;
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

(async () => { parts(); await direct(); })().catch(error => { console.error(error); process.exit(1); });
