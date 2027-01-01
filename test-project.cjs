'use strict';
// A small project for the tests: 40 files in 8 folders, over five moments in
// which one file changes, retires, goes away and comes back.
module.exports = function testProject() {
  const folders = ['catalog', 'orders', 'payments', 'identity', 'store', 'shipping', 'events', 'tests'];
  const names = ['access', 'checkout', 'gateway', 'hours', 'search'], paths = folders.flatMap(f => names.map(n => f + '/' + n + '.js'));
  const body = (path, i) => Array.from({ length: 40 + i * 37 % 260 }, (_, n) => 'export const ' + path.replace(/\W/g, '_') + n + ' = ' + n + ';').join('\n');
  const uses = { 'catalog/search.js': 'lodash', 'identity/access.js': 'jsonwebtoken', 'orders/access.js': 'dayjs', 'store/hours.js': 'dayjs', 'events/hours.js': 'dayjs' };
  const make = (path, more = '') => sourceFile(path, (uses[path] ? "import lib from '" + uses[path] + "';\n" : '') + body(path, paths.indexOf(path)) + more);
  const manifests = [['package.json', JSON.stringify({ dependencies: { dayjs: '^1.11.13', jsonwebtoken: '^9.0.2', lodash: '^4.17.21' } })]];
  const files = new Map(paths.map(p => [p, make(p)])), frames = [], checkout = 'payments/checkout.js';
  const save = title => frames.push({ title, files: new Map(files), manifests });
  save('Start');
  files.set(checkout, make(checkout, '\nif (a) b();')); save('Changed');
  files.set(checkout, { ...files.get(checkout), retired: true }); save('Retired');
  files.delete(checkout); save('Deleted');
  for (const p of [checkout, 'events/search.js', 'shipping/gateway.js']) files.set(p, make(p, '\nif (c) d();'));
  save('Rebuilt');
  return { frames, paths };
};
