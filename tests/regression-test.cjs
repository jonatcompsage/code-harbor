'use strict';
const assert = require('node:assert/strict');
const Timeline = require('../web/timeline.js');
const { sourceFile } = require('../web/project.js');
const { connect } = require('../web/links.js');

function goPackages() {
  const files = new Map();
  const add = (path, text) => files.set(path, sourceFile(path, text));
  add('cmd/main.go', 'package main\nimport "net/http"\nfunc main(){ http.ListenAndServe(":8080", nil) }');
  add('internal/http/local.go', 'package http\nfunc ListenAndServe(){}');
  add('admin/http/local.go', 'package http\nfunc Get(){}');
  add('web/routes.go', 'package web\nimport (\n "net/http"\n store "shop/internal/http" // local\n)\nfunc Register(){ http.HandleFunc("GET /orders", store.Get) }');
  add('internal/http/orders.go', 'package http\nfunc Get(){ find() }');
  add('internal/http/data.go', 'package http\nfunc find(){}');
  add('admin/main.go', 'package main\nimport "example.org/admin/http"\nfunc main(){ http.Get() }');
  const result = connect(files, undefined, [['go.mod', 'module shop'], ['admin/go.mod', 'module example.org/admin']]);
  assert.equal(result.uses.get('cmd/main.go').size, 0);
  assert.deepEqual([...result.uses.get('web/routes.go')], ['internal/http/data.go']);
  assert.deepEqual([...result.uses.get('admin/main.go')], ['admin/http/local.go']);
  assert.deepEqual([...result.apis[0].reach].sort(), ['internal/http/data.go', 'internal/http/orders.go']);
  assert.equal(connect(files).uses.get('cmd/main.go').size, 0);
}

function history() {
  const frame = text => ({ files: new Map([['a.js', { text }]]) });
  const list = new Timeline(160);
  list.reset([frame('a'), frame('b'), frame('c')], 1);
  list.append(frame('d'), 400, false);
  assert.equal(list.active.files.get('a.js').text, 'b');
  assert.equal(list.frames.length, 3);
  list.append(frame('x'.repeat(500)), 2, true);
  assert.equal(list.frames.length, 2);
  list.append(frame('end'), 400, true);
  assert.equal(list.frames.length, 1);
  assert.equal(list.retained, 0);
  assert(list.latest);
}

async function playback() {
  const { run } = require('./test-scene.cjs')();
  await run(`(async () => {
    painted=async()=>{};
    let resume,send;
    const stub={name:'timing',live:true,limits:snapshotLimits,
      open:async()=>({current:{files:[['a.js','before',null]]}}),
      order:()=>new Promise(done=>{resume=done}),
      watch(tell){send=tell;return ()=>{}}, pace:()=>'Live'};
    await openProject(stub);
    const pending=play(false);
    send({files:[['a.js','after',null]]});
    resume(new Map());await pending;
    assert.equal(whole.files.get('a.js').text,'after');
    assert.equal(film.step(600000).files.get('a.js').text,'after');
    closeFilm();
    assert.equal(active().files.get('a.js').text,'after');
    const stale=play(true);noProject();resume(new Map());await stale;
    assert.equal(film,null);
    assert.equal(whole,null);
  })()`);
}

goPackages();
history();
playback().then(() => console.log('PASS Go module boundaries, history budgets and edits during playback startup'),
  error => { console.error(error); process.exitCode = 1; });
