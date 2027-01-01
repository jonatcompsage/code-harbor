'use strict';
// Plays the building of a project from nothing. It reads the real files again
// and again and hands them on a piece at a time, in the order they were first
// committed, through the same live updates as real edits. Nothing is written,
// and when it has caught up the map goes on following the folder.
const { difference } = require('./live.cjs');

function randomFrom(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

// Files of one commit are built by a few crews, each busy in its own folder:
// code before tests, tests before pages, and the way in before the rest.
function inOrder(names, born) {
  const rounds = new Map();
  for (const name of names) {
    const round = born.get(name) ?? Infinity;
    if (!rounds.has(round)) rounds.set(round, []);
    rounds.get(round).push(name);
  }
  const late = n => /\.(html?|css|scss)$/i.test(n) || /(^|\/)(docs?|examples?)\//i.test(n) ? 2 : /(^|\/)(tests?|__tests__|specs?)\/|[._-](test|spec)\.|(^|\/)test_/i.test(n) ? 1 : 0;
  const first = n => /(^|\/)(main|app|index|__init__|server|settings|config)\.\w+$/i.test(n) ? 0 : 1;
  const deep = n => n.split('/').length;
  const out = [];
  for (const round of [...rounds.keys()].sort((a, b) => a - b)) {
    const folders = new Map();
    for (const name of rounds.get(round)) {
      const key = late(name) + ' ' + name.split('/').slice(0, -1).join('/');
      if (!folders.has(key)) folders.set(key, []);
      folders.get(key).push(name);
    }
    const queues = [...folders].sort(([a, x], [b, y]) => a[0] - b[0] || deep(x[0]) - deep(y[0]) || (a < b ? -1 : 1))
      .map(([kind, list]) => Object.assign(list.sort((a, b) => first(a) - first(b) || (a < b ? -1 : 1)), { kind: kind[0] }));
    while (queues.length) {
      // No crew starts on the tests while there is code to write.
      const { kind } = queues[0];
      for (let i = 0; i < 3 && queues[i]?.kind === kind;) {
        out.push(queues[i].shift());
        if (queues[i].length) i++; else queues.splice(i, 1);
      }
    }
  }
  return out;
}

// A file starts as its first lines. Longer ones are opened again and added to.
function stepsFor(names, files, born) {
  const random = randomFrom(1968), steps = [];
  inOrder(names, born).forEach((name, i) => {
    const lines = files.get(name).text.split('\n').length, more = lines < 25 ? 0 : lines < 120 ? 1 : lines < 400 ? 2 : 3;
    for (let k = 0; k <= more; k++) {
      steps.push({ at: i * 3 + k * (20 + random() * 90), name, share: more ? .35 + .65 * k / more : 1 });
    }
  });
  return steps.sort((a, b) => a.at - b.at);
}
function draft(text, share) {
  if (share >= 1) return text;
  const lines = text.split('\n');
  return lines.slice(0, Math.max(1, Math.ceil(lines.length * share))).join('\n') + '\n';
}

const beat = 420;
function playback(source, { seconds, born = new Map() } = {}) {
  const listeners = new Set();
  let revision = 1, built = new Map(), shares = new Map(), steps = [], total = 0, done = 0, spent = 0, held = false, over = false, length = 0;
  function plan() {
    const files = source.files();
    steps = stepsFor([...files.keys()], files, born);
    total = steps.length; done = 0; spent = 0; over = !total; held = false;
    built = new Map(); shares = new Map();
    length = (seconds || Math.min(240, Math.max(45, 40 + files.size * .25))) * 1000;
  }
  plan();
  const about = () => {
    const now = source.about(), started = over || done > total * .1;
    return {
      ...now, title: over ? now.title : 'Being built',
      requests: now.requests && now.requests.filter(([name]) => built.has(name)),
      retired: now.retired.filter(name => over && built.has(name)),
      compose: started ? now.compose : [],
      // Files that are still being written have a crane beside them.
      build: { files: built.size, of: source.files().size, part: total ? done / total : 1, over, held, sites: over ? [] : [...shares].filter(([, share]) => share < 1).map(([name]) => name) }
    };
  };
  const tell = (before, event) => {
    const change = { from: revision, revision: ++revision, ...about(), ...difference(before, built) };
    for (const listener of listeners) listener(change, event);
  };
  // One beat: read the folder again, then do the work that has come due.
  async function step(time) {
    await source.scan();
    const files = source.files(), before = built;
    spent += time; built = new Map(built);
    // It starts slowly, so the first buildings can be seen one by one.
    const due = Math.ceil(total * Math.min(1, spent / length) ** 1.6);
    while (done < due) { const { name, share } = steps[done++]; if (files.has(name)) shares.set(name, share); }
    if (done >= total) { over = true; built = new Map(files); } else {
      for (const name of built.keys()) if (!files.has(name)) built.delete(name);
      for (const [name, share] of shares) if (files.has(name)) {
        const file = files.get(name), was = built.get(name), text = share < 1 ? draft(file.text, share) : file.text;
        if (was?.text !== text) built.set(name, share < 1 ? { text } : file);
      }
    }
    const change = difference(before, built);
    if (over || change.files.length || change.gone.length) tell(before);
  }
  return {
    root: source.root, tracked: source.tracked, past: [], over: source.over, listeners,
    get revision() { return revision; },
    async scan() { return revision; },
    snapshot: () => ({
      name: source.name, revision, limits: source.limits, history: [],
      current: { ...about(), files: [...built].map(([name, f]) => [name, f.text, f.cov ? [...f.cov] : null]) }
    }),
    // Runs while a page is open. After the last step it passes on real edits.
    follow(look) {
      let busy = false, stopFollowing = null;
      const passOn = () => { if (over) { const before = built; built = new Map(source.files()); tell(before); } };
      source.listeners.add(passOn);
      const timer = setInterval(async () => {
        if (busy) return;
        if (over) { stopFollowing ||= source.follow(() => source.scan().catch(() => look())); return; }
        stopFollowing?.(); stopFollowing = null;
        if (held) return;
        busy = true;
        try { await step(beat); } catch { for (const listener of listeners) listener({}, 'trouble'); } finally { busy = false; }
      }, beat);
      return () => { clearInterval(timer); stopFollowing?.(); source.listeners.delete(passOn); };
    },
    control(what) {
      if (what === 'again') { plan(); revision++; for (const listener of listeners) listener({ revision }, 'restart'); }
      else if (!over) { held = what === 'hold'; tell(built); }
    }
  };
}
module.exports = { playback, inOrder, stepsFor, draft };
