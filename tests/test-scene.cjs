'use strict';
// Shared by rendering tests, session tests and the synthetic city benchmark.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const page = name => fs.readFileSync(path.join(__dirname, '../web', name), 'utf8');
module.exports = function loadScene() {
  const elements = {};
  const html = page('index.html');
  const ctx = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: img => { ctx.last = img; }
  };
  function element() {
    return {
      clientWidth: 700, clientHeight: 404, offsetWidth: 192, offsetHeight: 220, children: [],
      dataset: {}, style: { setProperty() {} }, classList: { add() {}, toggle() {}, remove() {} },
      append() {}, prepend() {}, before() {}, replaceChildren() {}, setAttribute() {},
      querySelector: () => element(), querySelectorAll: () => [], addEventListener() {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 700, height: 404 }),
      insertAdjacentHTML() {}, getContext: name => name === '2d' ? ctx : null
    };
  }
  for (const [, name] of html.matchAll(/id="([^"]+)"/g)) elements[name] = element();
  elements.panel.hidden = true;
  elements.changes.checked = true;
  const document = {
    getElementById: id => elements[id] ??= element(),
    createElement: element, createTextNode: s => s,
    querySelectorAll: () => [], querySelector: () => null
  };
  const env = vm.createContext({
    Buffer, console, URLSearchParams, URL, location: { search: '', pathname: '/' }, performance, innerWidth: 960, innerHeight: 760, document, assert,
    window: { devicePixelRatio: 1, addEventListener() {} }, requestAnimationFrame() {},
    setInterval: fn => { env.poll = fn; }, clearInterval() {}, setTimeout() {}, clearTimeout() {},
    matchMedia: () => ({ matches: false })
  });
  const run = source => vm.runInContext(source, env);
  // Every script shares one set of names, so a name used twice would quietly
  // replace the first.
  const taken = new Map();
  for (const [, script] of html.matchAll(/<script src="([^"]+)"/g))
    for (const [, name] of page(script).matchAll(/^(?:async )?(?:function\*?|const|let|class) ([\w$]+)/gm)) {
      assert(!taken.has(name), name + ' is in both ' + taken.get(name) + ' and ' + script);
      taken.set(name, script);
    }

  for (const [, script] of html.matchAll(/<script src="([\w.-]+)"/g)) {
    run(page(script));
  }
  return { ctx, env, run };
};
