'use strict';
// Repeatable synthetic workload. Measure graph, layout and mesh separately
// from the live feed's retained heap. Run with node --expose-gc.
const assert = require('node:assert/strict');
const { run, env } = require('./test-scene.cjs')();
const { applyChange } = require('../web/feed.js');
const Timeline = require('../web/timeline.js');

function city(size) {
  env.size = size;
  return run(`(() => {
    const files=new Map();
    for(let i=0;i<size;i++) {
      const p='src/group'+(i%25)+'/item'+i+'.js';
      const use=i<25?'':"import { value as previous } from './item"+(i-25)+".js';";
      files.set(p,sourceFile(p,use+'\\nexport const value = '+(i<25?i:'previous + 1')+';\\n'+'// example\\n'.repeat(i%40)));
    }
    Mesh.baked=false;
    const start=performance.now(),links=connect(files),analyzed=performance.now();
    const world=cityPlan([...files.keys()],files,links),frames=[{files}];
    const lots=buildLots(world,frames,0,links),planned=performance.now();
    assert.equal(lots.length,size);
    assert.equal([...links.uses.values()].filter(set=>set.size).length,size-25);
    const settings={changes:true,coverage:true,fixtures:fixtures(world,links)};
    const scene=cityPieces(null,lots,world,settings),built=performance.now();
    const next=new Map(files),key=next.keys().next().value;
    next.set(key,sourceFile(key,'export const value = 999;\\n'.repeat(20)));
    frames.push({files:next});
    const updated=connect(next);
    weigh(world,next,updated);
    const changed=cityPieces(scene,buildLots(world,frames,1,updated),world,settings);
    assert(changed.drawn>0 && changed.drawn<size/10);
    return {size,analysisMs:Math.round(analyzed-start),layoutMs:Math.round(planned-analyzed),
      meshMs:Math.round(built-planned),editMs:Math.round(performance.now()-built),
      piecesRedrawn:changed.drawn,triangles:[...scene.pieces.values()].reduce((n,p)=>n+p.buffer.length/24,0)};
  })()`);
}
function retained(size) {
  const list = new Timeline();
  let state = applyChange({files: Array.from({ length: size }, (_, i) => [i+'.js', 'const value = '+i+';'])}, new Map());
  list.append(state, 400, true);
  const heap = () => { global.gc(); return +(process.memoryUsage().heapUsed / 1048576).toFixed(1); };
  const baseline = heap();
  const samples = [];
  // 1,200 distinct 64 KiB saves pass through three full history windows.
  for (let i = 1; i <= 1200; i++) {
    const path = (i % 100) + '.js';
    const text = 'const value = '+i+'; // ' + 'x'.repeat(65536);
    state = applyChange({files:[[path,text]]}, state.files);
    list.append(state, 400, true);
    if (i % 400 === 0) samples.push(heap());
  }
  assert(list.retained <= list.budget && list.frames.length <= 400);
  assert.equal(list.active.files.size, size);
  return {size,baselineMiB:baseline,heapMiBAt400_800_1200:samples,frames:list.frames.length};
}
if (!global.gc) throw Error('Run node --expose-gc tests/benchmark.cjs');
for(const size of [500,1500,3000]){
  global.gc();
  console.log(JSON.stringify(city(size)));
  console.log(JSON.stringify(retained(size)));
}
