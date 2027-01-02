'use strict';
// Runs every test file at the same time and prints each one's output whole.
const { execFile } = require('node:child_process');
const tests = [['regression-test.cjs'], ['monitor-test.cjs'], ['source-test.cjs'], ['links-test.cjs'], ['build-test.cjs'], ['server-test.cjs'],
  ['scene-test.cjs'], ['scene-test.cjs', 'gotham'], ['scene-test.cjs', 'steampunk'], ['scene-test.cjs', 'cyberpunk'], ['scene-test.cjs', 'realistic'], ['realistic-test.cjs', 'buildings'],
  ['realistic-test.cjs', 'variety'], ['realistic-test.cjs', 'things', 'aerials', 'deck', 'pictures']];

Promise.all(tests.map(args => new Promise(done => {
  execFile(process.execPath, args, { cwd: __dirname, maxBuffer: 1e8 }, (error, out, trouble) => {
    process.stdout.write(out);
    if (error) process.stderr.write('FAIL ' + args.join(' ') + '\n' + trouble);
    done(!error);
  });
}))).then(results => { process.exitCode = results.every(Boolean) ? 0 : 1; });
