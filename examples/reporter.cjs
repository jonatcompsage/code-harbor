'use strict';
// Optional example for a single Node process in development. Call hit() at
// the boundary you care about. Only aggregate counts and relative paths leave
// the process. Pick a dedicated output filename owned by this reporter.
const fs = require('node:fs');
const path = require('node:path');

module.exports = function createReporter(output, retired = [], windowMs = 15000) {
  const destination = path.resolve(output);
  const counts = new Map();
  function flush() {
    const report = { requests: Object.fromEntries(counts), retired };
    const tmp = destination + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(report), { mode: 0o600 });
    fs.renameSync(tmp, destination);
    counts.clear();
  }
  flush();
  const timer = setInterval(flush, windowMs);
  timer.unref();
  return {
    hit(relativePath) {
      counts.set(relativePath, (counts.get(relativePath) || 0) + 1);
    },
    flush,
    stop() { clearInterval(timer); }
  };
};
