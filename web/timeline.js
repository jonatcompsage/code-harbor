'use strict';
// Bound the cost of retained edits independently of the size of the current
// project. An unchanged file is shared with the next frame and costs no text.
// Byte estimates cover source and map entries, not JS engine or GPU overhead.
class Timeline {
  constructor(budget = 96 * 1024 * 1024) {
    this.budget = budget;
    this.reset();
  }
  reset(history = [], index = history.length - 1) {
    this.frames = [];
    this.index = 0;
    this.retained = 0;
    this.costs = [];
    for (const frame of history) this.append(frame, Infinity, true);
    this.select(index - (history.length - this.frames.length));
  }
  select(at) {
    this.index = Math.max(0, Math.min(this.frames.length - 1, at));
  }
  get active() { return this.frames[this.index]; }
  get latest() { return this.index === this.frames.length - 1; }
  append(frame, limit, follow) {
    const previous = this.frames.at(-1);
    if (previous) {
      let bytes = previous.files.size * 64;
      for (const [path, file] of previous.files) {
        if (frame.files.get(path)?.text !== file.text) bytes += file.text.length * 2;
      }
      for (const [, text] of previous.manifests || []) bytes += text.length * 2;
      this.costs.push(bytes);
      this.retained += bytes;
    }
    this.frames.push(frame);
    if (this.frames.length > 3) {
      const old = this.frames.at(-4);
      old.web = old.uses = old.shelf = undefined;
    }
    while (this.frames.length > 1 && (this.frames.length > limit || this.retained > this.budget)) {
      this.frames.shift();
      this.retained -= this.costs.shift();
      this.index = Math.max(0, this.index - 1);
    }
    if (follow) this.index = this.frames.length - 1;
  }
}
if (typeof module !== 'undefined') module.exports = Timeline;
