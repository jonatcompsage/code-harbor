'use strict';
// Live updates. The folder is watched, and each saved change is pushed to the
// open pages as server-sent events that hold only what changed.
const fs = require('node:fs');
const path = require('node:path');
const { skipFolder } = require('./dist/project.js');

// What one state of the files has that the one before did not.
function difference(before, after) {
  const files = [], gone = [];
  const covered = f => JSON.stringify(f?.cov ? [...f.cov] : null);
  for (const [name, file] of after) {
    const was = before.get(name);
    if (was === file || (was && was.text === file.text && covered(was) === covered(file))) continue;
    files.push([name, file.text, file.cov ? [...file.cov] : null]);
  }
  for (const name of before.keys()) if (!after.has(name)) gone.push(name);
  return { files, gone };
}

// Calls `wake` when something in the folder changes. Returns a way to stop, or
// null where the system cannot watch a whole folder.
function watchFolder(root, wake) {
  try {
    const watcher = fs.watch(root, { recursive: true }, (event, name) => {
      // Git, editors and builds write all the time in folders that are not mapped.
      const parts = String(name || '').split(/[\\/]/), base = parts.pop();
      if (parts.some(skipFolder) || (base.startsWith('.') && base !== '.gitignore')) return;
      wake();
    });
    watcher.on('error', () => watcher.close());
    return () => watcher.close();
  } catch { return null; }
}

// Runs `scan` soon after the folder changes, and now and then in any case: some
// network drives and containers do not report changes.
function follow(root, scan) {
  let soon = null, latest = 0, stopped = false;
  const run = () => { clearTimeout(soon); soon = null; latest = 0; if (!stopped) scan(); };
  const wake = () => {
    const now = Date.now();
    latest ||= now + 400;
    clearTimeout(soon);
    soon = setTimeout(run, Math.max(0, Math.min(70, latest - now)));
  };
  const unwatch = watchFolder(root, wake);
  const timer = setInterval(run, unwatch && !process.env.CODE_HARBOR_HOST ? 5000 : 1500);
  return () => { stopped = true; clearTimeout(soon); clearInterval(timer); unwatch?.(); };
}

// The open pages. Nothing is read while there are none.
function liveFeed(project, scan) {
  const pages = new Set();
  let stop = null, beat = null;
  const send = (res, event, data) => {
    // A page that cannot keep up is let go. It connects again and catches up.
    if (res.writableLength > 48e6) return res.destroy();
    res.write((data.revision ? 'id: ' + data.revision + '\n' : '') + 'event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n');
  };
  const tell = (data, event = 'change') => { for (const res of pages) send(res, event, data); };
  const look = () => scan().catch(() => tell({}, 'trouble'));
  return {
    add(req, res, since) {
      if (pages.size >= 24) return false;
      const known = Number(req.headers['last-event-id'] || since);
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'X-Accel-Buffering': 'no' });
      res.write('retry: 1500\n\n');
      pages.add(res);
      if (!stop) {
        project.listeners.add(tell);
        stop = project.follow(look);
        beat = setInterval(() => { for (const page of pages) page.write(': still here\n\n'); }, 20000);
      }
      if (known !== project.revision) send(res, 'stale', {});
      res.on('close', () => {
        pages.delete(res);
        if (pages.size || !stop) return;
        stop(); stop = null; clearInterval(beat); project.listeners.delete(tell);
      });
      return true;
    }
  };
}

module.exports = { difference, follow, liveFeed };
