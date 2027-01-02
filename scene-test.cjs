'use strict';
// Headless logic and mesh tests. No browser, GPU, native modules or npm installs.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { monitor } = require('./test-reader.cjs');
const elements = {};
const html = fs.readFileSync('web/index.html', 'utf8');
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
  for (const [, name] of fs.readFileSync('web/' + script, 'utf8').matchAll(/^(?:async )?(?:function\*?|const|let|class) ([\w$]+)/gm)) {
    assert(!taken.has(name), name + ' is in both ' + taken.get(name) + ' and ' + script);
    taken.set(name, script);
  }

for (const [, script] of html.matchAll(/<script src="([\w.-]+)"/g)) {
  run(fs.readFileSync('web/' + script, 'utf8'));
}
// Every check below also holds in the other cities. Name one to run them there.
const where = process.argv[2];
if (where) run(`setCity('${where}');assert.equal(city,cities['${where}'])`);
// What the page shows before a project opens, and a project to check it with.
run('var testProject=' + require('./test-project.cjs'));
run(`assert.equal(lots.length,0);assert.equal(source,'');
function openTest(){
  noProject();const sample=testProject();source='snapshot';frames=sample.frames;slots=sample.paths;index=4;
  grid=cityPlan(slots,active().files);updateScene();home(true)
}
openTest()`);
async function check() {
  assert.equal(run('lots.length'), 40);
  run('tick(performance.now())');
  assert(new Set(new Uint32Array(ctx.last.data.buffer)).size > 200);
  run("openFile('payments/checkout.js'); $('inside').onclick()");
  assert(run('cutaway && mode==="file"'));
  run('gotoFrame(3)');
  assert(run("!cutaway && focusLot().status==='deleted'"));
  run('closePanel(); activity();');
  assert.equal(run('mode'), 'activity');
  run("closePanel();gotoFrame(4);$('flow').checked=true;reroute();");
  assert.equal(run('routes.length'), 6);
  run(`
    const testPlan=districtPlan(slots, active().files);
    assert.equal(testPlan.address.size, slots.length);
    const parcel=testPlan.address.get(slots[0]);
    assignLots(testPlan,[...slots,'util/new.ts']);
    assert.equal(parcel,testPlan.address.get(slots[0]));
    assert(new Set(testPlan.blocks.map(b=>b.right-b.left)).size>3);
    assert(testPlan.park.cells.length>=2);
    const l=lots[0];
    view.camera({az:.4,el:1.43,dist:96,target:[l.x,0,l.z]},0,0);
    const xy=view.project([l.x,l.body/2,l.z]);
    assert.equal(view.pick(xy[0],xy[1],[l]).path,l.path);
    const visits=counts=>trafficMesh(routesFor(grid,[l],fixtures(grid,null),{counts}),3,true).buffer.length;
    assert.equal(visits(new Map()),0);
    assert(visits(new Map([[l.path,10]]))>0);
    assert(mesh.buffer.every(Number.isFinite));
  `);
  console.log('PASS renderer, selection, cutaway, timeline, activity, routes and lot stability');
  // Run on the scanner's own front-end source. This works after unzipping too.
  const real = await monitor('web');
  const data = real.snapshot(true);
  assert.equal(data.current.files.length, fs.readdirSync('web').filter(n => /\.(js|css|html)$/.test(n)).length);
  data.history = [{ title: 'Initial', files: [['app.js', 'old', null]], skipped: 0 }];
  data.current.retired = ['plan.js'];
  data.current.requests = [['app.js', 2]];
  env.data = data;
  // A source that says what it is told to.
  run("let speak;const stub={kind:'local',name:'stub',keep:400,limits:limitsFor(3000),live:true,open:async()=>data,watch(tell){speak=tell;return ()=>{}},pace:()=>'Live'}");
  // The message in the middle waits for a picture. Nothing is painted here.
  run('painted=async()=>{}');
  await run('openProject(stub)');
  assert(run("$('loading').hidden===true&&$('loadingText').textContent==='Building the city…'"));
  assert(run("frames.length===2 && active().files.size==="+data.current.files.length+" && active().files.get('plan.js').retired"));
  assert(run("active().requests.get('app.js')===2 && source==='watch'"));
  run(`
    const batch=applyFrame({files:[['a.js','const x=1',null]],skipped:0,requests:[['a.js',9]]});
    applyBatch(batch,true);
    assert.equal(frames.length,3);
    applyBatch({...batch,requests:new Map([['a.js',4]])},true);
    assert.equal(frames.length,3);
    assert.equal(active().requests.get('a.js'),4);
    assert.equal(esc('<svg onload>'),'&lt;svg onload&gt;');
    const f=new Map();
    for(let i=0;i<480;i++){
      const key='src/group-'+i%25+'/file-'+i+'.js';
      f.set(key,sourceFile(key,'const n = 1;\\n'.repeat(25+i%200)));
    }
    const world=cityPlan([...f.keys()],f),layout=world.islands[0].plan;
    const buildings=buildLots(world,[{files:f}],0);
    const triangleData=sceneMesh(buildings,world,{changes:true,coverage:true});
    assert.equal(new Set(buildings.map(b=>b.x+','+b.z)).size,480);
    assert(triangleData.buffer.every(Number.isFinite));
    assert(triangleData.buffer.length%24===0);
    // Lots stay clear of each other and of the diagonal avenue.
    const taken=layout.parcels,clear=(a,b)=>Math.abs(a.x-b.x)>=6*(a.sx+b.sx)-.01||Math.abs(a.z-b.z)>=5.9*(a.sz+b.sz)-.01;
    for(let i=0;i<taken.length;i++)for(let j=0;j<i;j++)assert(clear(taken[i],taken[j]),'lots overlap');
    assert(layout.diagonal&&layout.plazas.length>0);
    const [[x1,z1],[x2,z2]]=layout.diagonal,L=Math.hypot(x2-x1,z2-z1);
    for(const p of taken){
      const c=(x2-x1)/L,s=(z2-z1)/L,along=(p.x-x1)*c+(p.z-z1)*s,off=Math.abs((p.z-z1)*c-(p.x-x1)*s);
      if(along>0&&along<L)assert(off>=6*p.sx*Math.abs(s)+5.9*p.sz*c+2.2,'lot on the avenue');
    }
    // Every folder is one connected area with nothing else inside, and
    // boroughs that touch never look alike.
    globalThis.checkAreas=(plan,label)=>{
      const visit=a=>{
        assert(a.cells.length&&pieces(a.cells).length===1,label+': '+a.name+' is split');
        const own=new Set(filesOf(a));
        for(const c of a.cells)assert(!c.lot?.path||own.has(c.lot.path),label+': a stranger in '+a.name);
        const cells=new Set(a.cells);for(const p of own)assert(cells.has(plan.address.get(p).cell),label+': '+p+' is outside '+a.name);
        a.kids.forEach(visit)
      };
      visit(plan.tree);
      for(const b of plan.boroughs)for(const o of plan.beside.get(b))assert(o.quarter!==b.quarter,label+': neighbors look alike');
    };
    checkAreas(layout,'480 files');
    // A building looks the same on every scan, and no type takes over.
    const again=buildLots(cityPlan([...f.keys()],f),[{files:f}],0),kinds={};
    buildings.forEach((b,i)=>{assert.equal(JSON.stringify(b.design),JSON.stringify(again[i].design));assert.equal(b.x,again[i].x);kinds[b.design.type]=(kinds[b.design.type]||0)+1});
    assert(Object.keys(kinds).length>=4,'too few types');assert(Math.max(...Object.values(kinds))<240,JSON.stringify(kinds));
    assert(new Set(buildings.map(b=>b.turn.toFixed(2))).size>8);
    // Loose files in one large folder are grouped, and the groups say so.
    const loose=new Map();
    for(const p of [...Array.from({length:8},(_,i)=>'graph_'+'abcdefgh'[i]+'x.py'),...Array.from({length:6},(_,i)=>'api_'+'abcdef'[i]+'x.py'),...Array.from({length:6},(_,i)=>'plain'+'abcdef'[i]+'.py'),...['one','two','three','four'].flatMap(d=>[1,2,3,4].map(i=>d+'/f'+i+'.py'))])loose.set('core/'+p,sourceFile('core/'+p,'x = 1'));
    const parts=cityPlan([...loose.keys()],loose).islands[0].plan;checkAreas(parts,'loose files');
    const guesses=parts.boroughs.filter(b=>b.guess);
    assert(guesses.some(b=>b.name==='graph'&&b.count===8));assert(guesses.length>1&&guesses.every(b=>b.path==='core'));
    assert(['one','two','three','four'].every(d=>parts.boroughs.some(b=>b.name===d&&!b.guess&&b.count===4)));
    assert.deepEqual([...parts.address].map(([p,l])=>p+l.x),[...cityPlan([...loose.keys()],loose).islands[0].plan.address].map(([p,l])=>p+l.x));
    // A new file joins its folder. Nothing else moves, even when lots run out.
    const before=new Map(parts.address);
    assignLots(parts,[...loose.keys(),'core/two/new.py']);
    assert.equal(parts.owner.get('core/two/new.py').in.name,'two');checkAreas(parts,'one more file');
    assignLots(parts,[...loose.keys(),...Array.from({length:90},(_,i)=>'core/three/more'+i+'.py')]);
    for(const [p,l] of before)assert.equal(parts.address.get(p),l);
    assert.equal(new Set(parts.address.values()).size,parts.address.size);
    console.log('PASS boroughs: connected, distinct, repeatable and stable');
    console.log('PASS 480 mapped files in ' + layout.cols + ' strips, ' +
      triangleData.buffer.length/24 + ' triangles');
  `);
  console.log('PASS self-scan, history loading and traffic updates without extra frames');
  // Draw every arrangement of islands. Each must be finite and free of overlaps.
  const { project } = require('./links-test.cjs');
  env.shop = project();
  env.samples = { full: project(), 'no interface': project(p => !/^(web|admin)\//.test(p)), 'models only': project(p => /ai\/(gateway|settings)/.test(p)), plain: project(p => p.startsWith('shared/')) };
  run(`
    // Only providers that are called have an island, clear of land, terminals, bridges and the other islands.
    globalThis.clearOf=(w,f,sites,label)=>{
      const beds=[...w.beds.values()],main=w.islands[0];
      assert.deepEqual(f.beds.map(b=>b.key).sort(),f.trunks.map(t=>t.llm.key).sort(),label);assert(beds.length===f.beds.length,label+' an island nobody uses');
      for(const b of beds){
        const mid=bedMiddle(b);
        for(const isle of w.islands)for(const s of [-1,1])for(const q of coasts(isle.plan,s))assert(bedGap(b,isle.at(...q))>0,label+' '+b.key+' touches '+isle.name);
        for(const o of beds)if(o!==b)assert(Math.hypot(...bedMiddle(o).map((v,i)=>v-mid[i]))>(o.length+b.length)*.5,label+' '+b.key+' and '+o.key);
        for(const p of sites)assert(bedGap(b,[p.x,p.z])>p.port.R,label+' '+b.key+' and the '+p.port.key+' terminal');
        for(const s of f.spans)assert(toLine(mid,s.a,s.b)>b.deep,label+' '+b.key+' under a bridge');
        for(const t of f.trunks)if(t.bed!==b)assert(bedGap(b,t.b)>0&&toLine(mid,t.a,t.b)>b.deep*.9,label+' '+b.key+' under the bridge to '+t.bed.key)
      }
      for(const t of f.trunks){assert(t.land>0&&t.land<Math.hypot(t.b[0]-t.a[0],t.b[1]-t.a[1]),label);for(const p of sites)assert(toLine([p.x,p.z],t.a,t.b)>p.port.R,label+' terminal under '+t.key)}
    };
    for(const [name,texts] of Object.entries(samples)){
      const files=new Map(Object.entries(texts).map(([p,t])=>[p,sourceFile(p,t)])),links=connect(files);
      const world=cityPlan([...files.keys()],files,links),fix=fixtures(world,links);
      const lots=buildLots(world,[{files}],0,links);
      assert.equal(new Set(lots.map(l=>l.x+','+l.z+','+(l.order||0))).size,lots.length);
      assert(new Set(lots.filter(l=>l.stack).map(l=>l.x+','+l.z)).size<=2);
      for(const isle of world.islands)checkAreas(isle.plan,name);
      const drawn=sceneMesh(lots,world,{changes:true,names:true,fixtures:fix});
      assert(drawn.buffer.every(Number.isFinite),name);
      const at=fix.spans.map(s=>s.a[0]);
      assert.equal(new Set(at).size,at.length);
      const shore=s=>s.app+(s.side<0?' north':'');
      for(const app of new Set(fix.spans.map(shore))){
        const own=fix.spans.filter(s=>shore(s)===app).sort((a,b)=>a.a[0]-b.a[0]);
        for(let i=1;i<own.length;i++)assert(own[i].b[0]>own[i-1].b[0],'bridges cross');
      }
      // No bridge looks like the one beside it, and a rescan changes nothing.
      const row=[...fix.spans].sort((a,b)=>a.app-b.app||(b.side||1)-(a.side||1)||a.a[0]-b.a[0]);
      for(let i=1;i<row.length;i++)if(shore(row[i])===shore(row[i-1]))assert(row[i].style!==row[i-1].style,'two bridges alike');
      const redo=fixtures(cityPlan([...files.keys()],files,connect(files)),links);
      assert.deepEqual(redo.spans.map(s=>s.style+s.paint+s.a),fix.spans.map(s=>s.style+s.paint+s.a));
      // The port: one ship per container, clear of islands, bridges and itself.
      const fleet=[{name:'db',image:'postgres:16',size:30,file:'compose.yaml'},{name:'api',image:'',size:8,file:'compose.yaml'},{name:'cache',image:'redis:7',size:4,file:'compose.yaml'}];
      const list=outside(links,fleet);placePorts(world,list);
      const ports=portsFor(world,list),spot=JSON.stringify([...world.ports.values()]);
      placePorts(world,list);assert.equal(JSON.stringify([...world.ports.values()]),spot);
      assert.deepEqual(ports.map(p=>p.port.key).sort(),['database','docker','redis']);
      clearOf(world,fix,ports,name);
      const harbor=sceneMesh(lots,world,{fixtures:fix,ports,night:true});
      assert(harbor.buffer.every(Number.isFinite),name+' port');
      const ships=ports.find(p=>p.port.key==='docker').berths;
      assert.deepEqual(ships.map(b=>b.name),['db','api','cache']);assert(ships[0].l>ships[1].l&&ships[1].l>ships[2].l);
      for(const p of ports)for(const isle of world.islands)for(const s of [-1,1])for(const q of coasts(isle.plan,s)){const c=isle.at(...q);assert(Math.hypot(c[0]-p.x,c[1]-p.z)>p.port.R,'terminal on an island')}
      for(let i=0;i<ports.length;i++)for(let j=0;j<i;j++)assert(Math.hypot(ports[i].x-ports[j].x,ports[i].z-ports[j].z)>ports[i].port.R+ports[j].port.R);
      // Six ships at most lie along the quay, apart from each other. The rest are at anchor.
      const wide=outside(links,Array.from({length:11},(_,i)=>({name:'job-'+i,image:'',size:60-i*4,file:'compose.yaml'}))),bay=cityPlan([...files.keys()],files,connect(files));
      placePorts(bay,wide);const docks=portsFor(bay,wide);assert(sceneMesh([],bay,{fixtures:fix,ports:docks}).buffer.every(Number.isFinite));
      const pier=docks.find(p=>p.port.key==='docker'),quayside=pier.berths.filter(b=>b.x!==undefined),waiting=pier.berths.filter(b=>b.x===undefined);
      assert(quayside.length>=4&&waiting.length&&pier.berths.length===11,name+' fleet of '+pier.berths.length);
      for(const a of quayside)for(const b of quayside)assert(a===b||a.z*b.z<0||Math.abs(a.x-b.x)>=(a.l+b.l)/2,'berths overlap');
      for(const a of pier.port.anchors)for(const b of pier.port.anchors)assert(a===b||Math.hypot(a.x-b.x,a.z-b.z)>(a.l+b.l)*.55,'anchored ships touch');
      const routes=routesFor(world,lots,fix,{});
      assert(trafficMesh(routes,2).buffer.every(Number.isFinite));
      samples[name]={islands:world.islands.map(i=>i.name).join(),bridges:fix.spans.length,landings:fix.docks.length,models:fix.models.length,trunk:fix.trunks.map(t=>t.llm.key).join()};
      if(name==='full'){
        // A new API gets a bridge. Existing files keep their lots.
        const spot=world.islands[0].plan.address.get('server/app.js');
        files.set('server/extra.js',sourceFile('server/extra.js',"const router=require('express').Router();\\nrouter.get('/api/v1/refunds',(q,r)=>r.json([]));"));
        files.set('web/src/Refunds.jsx',sourceFile('web/src/Refunds.jsx',"export const load=()=>fetch('/api/v1/refunds');"));
        const next=connect(files,world.apps);growCity(world,[...files.keys()],next);
        assert.equal(fixtures(world,next).spans.length,fix.spans.length+1);
        assert.equal(world.islands[0].plan.address.get('server/app.js'),spot);
        assert(world.islands[1].plan.address.has('web/src/Refunds.jsx'));
      }
    }
  `);
  // Every island is joined to the main one: by an API bridge, or else by land.
  const hush = t => t.replace(/\bfetch\(/g, 'later(').replace(/axios\.\w+\(/g, 'later(').replace(/(['"`])\/api\//g, '$1/nothing/').replace(/EventSource|WebSocket/g, 'Later');
  const quiet = where => Object.fromEntries(Object.entries(env.shop).map(([p, t]) => [p, where.test(p) ? hush(t) : t]));
  const papers = Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['tests/test_' + i + '.js', "import x from '../server/app.js';\n" + 'check(1);\n'.repeat(40 + i * 9)]));
  env.apart = { 'one without calls': quiet(/^admin\//), 'no calls at all': quiet(/^(?:admin|web)\//), 'with tests': { ...env.shop, ...papers } };
  run(`
    for(const [name,texts] of Object.entries(apart)){
      const files=new Map(Object.entries(texts).map(([p,t])=>[p,sourceFile(p,t)])),links=connect(files),world=cityPlan([...files.keys()],files,links),fix=fixtures(world,links),lots=buildLots(world,[{files}],0,links);
      assert(world.islands.length>2,name);assert.equal(fix.necks.length,{'one without calls':1,'no calls at all':2,'with tests':1}[name],name);
      const joined=(f,w)=>{for(const o of w.islands.slice(1))assert.equal(f.necks.some(n=>n.app===o.app),!f.spans.some(s=>s.app===o.app),name+': '+o.name)};
      joined(fix,world);
      const ringOf=o=>[...coasts(o.plan,-1),...coasts(o.plan,1).reverse()].map(p=>o.at(...p));
      for(const n of fix.necks){
        // It starts and ends on land, keeps off every other island and crosses no bridge.
        const line=spanLine(n,40),own=world.islands[n.app+1];
        assert(inside(line[0],ringOf(world.islands[0]))&&inside(line.at(-1),ringOf(own)),name+' ends in the water');
        for(const o of world.islands)if(o!==own&&o.app>=0)for(const p of line)assert(!inside(p,ringOf(o)),name+' runs over '+o.name);
        for(const s of fix.spans)for(const p of line)for(const q of spanLine(s))assert(Math.hypot(p[0]-q[0],p[1]-q[1])>s.width/2+n.wide/2,name+' meets a bridge');
        for(const way of carWays(world,n))assert(way.length>Math.hypot(n.b[0]-n.a[0],n.b[1]-n.a[1]),name);
        assert(n.shared.length,name+' shares code')
      }
      const list=outside(links,[{name:'db',image:'postgres:16',size:30,file:'compose.yaml'}]);placePorts(world,list);
      for(const p of portsFor(world,list))for(const n of fix.necks)assert(toLine([p.x,p.z],n.a,n.b)>p.port.R,name+' terminal on the land bridge');
      assert(sceneMesh(lots,world,{fixtures:fix}).buffer.every(Number.isFinite),name);
      // At a time when nothing was called yet, land stands in for every bridge.
      const before=new Map([...files].map(([p,f])=>[p,/^(?:web|admin)[/]/.test(p)?sourceFile(p,'export const a=1;'):f])),then=fixtures(world,connect(before,world.apps));joined(then,world);assert.equal(then.necks.length,world.islands.length-1,name);
      // Once a call is found, the bridge takes over.
      if(name==='one without calls'){
        const now=new Map(Object.entries(shop).map(([p,t])=>[p,sourceFile(p,t)])),next=connect(now,world.apps);growCity(world,[...now.keys()],next);
        const later=fixtures(world,next);joined(later,world);assert.equal(later.necks.length,0);assert.equal(world.necks.size,0)
      }
    }
    // Police go where the code guards something. Words in comments, patterns and tests do not count.
    const guard=(p,t)=>guardsOf(p,sourceFile(p,t)).join();
    assert.equal(guard('a/login.js',"const b=require('bcrypt'),j=require('jsonwebtoken');"),'passwords,signing in');
    assert.equal(guard('a/deploy.py','import paramiko\\nc = paramiko.SSHClient()'),'SSH');assert.equal(guard('deploy.sh','ssh me@host ls'),'SSH');
    assert.equal(guard('a/keys.ts',"import {randomBytes} from 'node:crypto';export const k=()=>randomBytes(9);"),'secrets');
    for(const [p,t] of [['a/x.js','// check_password(a) with bcrypt.hash(b)'],['a/x.js','const words=/bcrypt\\\\.hash\\\\(|known_hosts/;'],['tests/login.js',"require('bcrypt')"],['a/form.jsx','<input type="password" />']])assert.equal(guard(p,t),'',p+' '+t);
    {
      const texts={...shop,'server/login.js':"const bcrypt=require('bcrypt');module.exports=bcrypt;"},files=new Map(Object.entries(texts).map(([p,t])=>[p,sourceFile(p,t)])),links=connect(files),world=cityPlan([...files.keys()],files,links),fix=fixtures(world,links),lots=buildLots(world,[{files}],0,links);
      const cars=patrolsFor(world,lots,fix.spans),again=patrolsFor(world,lots,fix.spans);
      assert.deepEqual(cars.map(c=>c.key+c.cars),['police2','own car1']);cars.forEach((c,i)=>assert.equal(c.way,again[i].way));
      for(const c of cars)for(let d=0;d<c.way.length;d+=1){const [x,z]=pointOn(c.way,d);for(const l of lots){const u=x-l.x,v=z-l.z,a=Math.cos(l.turn),b=Math.sin(l.turn);assert(Math.abs(u*a+v*b)>5.4*l.sx||Math.abs(v*a-u*b)>5.2*l.sz,c.key+' drives through '+l.path)}}
      assert.equal(patrolsFor(world,lots.filter(l=>l.path!=='server/login.js'),fix.spans).some(c=>c.key==='police'),false)
    }
  `);
  console.log('PASS every island is joined, by a bridge or by land, and police go where the code guards something');
  const seen = JSON.parse(run('JSON.stringify(samples)'));
  assert.deepEqual(seen.full, { islands: 'server and shared,web,admin', bridges: 4, landings: 0, models: 2, trunk: 'bedrock' });
  assert.deepEqual(seen['no interface'], { islands: '', bridges: 4, landings: 0, models: 2, trunk: 'bedrock' });
  assert.deepEqual(seen['models only'], { islands: '', bridges: 0, landings: 0, models: 2, trunk: 'bedrock' });
  assert.deepEqual(seen.plain, { islands: '', bridges: 0, landings: 0, models: 0, trunk: '' });
  // A project gains a bridge to each provider once its code calls it, and the
  // islands stay where they are. Names and comments alone build nothing.
  run(`{
    const calls={
      openai:'from openai import OpenAI\\nclient = OpenAI()\\nmain_model = "gpt-5.6"\\n',
      xai:'from xai_sdk import Client\\nclient = Client()\\nmain_model = "grok-4.7"\\n',
      anthropic:'import anthropic\\nclient = anthropic.Anthropic()\\nmain_model = "claude-opus-5-6"\\n'
    };
    for(const [label,base] of [['alone',Object.fromEntries(Object.entries(shop).filter(([p])=>p.startsWith('shared/')))],['with Bedrock',shop]]){
      const files=new Map(Object.entries(base).map(([p,t])=>[p,sourceFile(p,t)])),first=connect(files),world=cityPlan([...files.keys()],files,first);
      const where=()=>new Map([...world.beds.values()].map(b=>[b.key,[b.x,b.z,b.turn].join()])),had=fixtures(world,first).trunks.length;
      const shown=(l,f,w)=>{const list=outside(w,[]);placePorts(world,list);return cityPieces(null,l,world,{fixtures:f,ports:portsFor(world,list)})};
      let n=had,scene=shown(buildLots(world,[{files}],0,first),fixtures(world,first),first);
      for(const [key,text] of Object.entries(calls)){
        const path=(label==='alone'?'shared/':'server/')+key+'_client.py';files.set(path,sourceFile(path,text));
        const next=connect(files,world.apps?.length?world.apps:undefined);const spot=where();growCity(world,[...files.keys()],next);
        const fix=fixtures(world,next),lots=buildLots(world,[{files}],0,next);
        assert.equal(fix.trunks.length,++n,label+' '+key);for(const [k,at] of spot)assert.equal(where().get(k),at,label+' an island moved');
        const list=outside(next,[{name:'db',image:'postgres:16',size:30,file:'compose.yaml'}]);placePorts(world,list);clearOf(world,fix,portsFor(world,list),label+' '+key);
        // The island and its bridge are new pieces that rise.
        const now=shown(lots,fix,next);assert(!scene.pieces.has('provider:'+key)&&!scene.pieces.has('island '+key)&&now.pieces.has('provider:'+key));
        stir(scene,now,0);assert(now.moves.get('provider:'+key)?.rise&&now.moves.get('island '+key)?.rise,label+' the bridge to '+key+' does not rise');scene=now;
        const trunk=fix.trunks.find(t=>t.llm.key===key);assert(trunk&&fix.models.some(m=>m.at===key&&m.road&&m.stop),label+' '+key+' has no model');
        assert(sceneMesh(lots,world,{fixtures:fix,ports:portsFor(world,list),night:true}).buffer.every(Number.isFinite));
        assert(trafficMesh(routesFor(world,lots,fix,{}),2).buffer.every(Number.isFinite))
      }
      assert.equal(n,had+3)
    }
  }`);
  // The added shapes fit their lots and their heights, with any roof.
  if (['steampunk', 'cyberpunk'].includes(process.argv[2])) {
  run(`{
    const was=Object.keys(cities).find(k=>cities[k]===city);const key='${process.argv[2]}';setCity(key);
    if(key==='steampunk')for(const type of Object.keys(city.tops))for(const e of city.eras)assert(type==='rookery'?e.tall.some(t=>t[0]===type):!e.tall.some(t=>t[0]===type),type+' is in the wrong class');
    const used=new Set(city.eras.flatMap(e=>[...e.tall,...e.middle,...e.low]).map(t=>t[0]));for(const type of Object.keys(city.tops))assert(used.has(type),type+' is never built');
    const ends=['c','cpp','py','java','go','swift'],trouble=[];
    for(const [type,own] of Object.entries(city.tops))for(const h of type==='rookery'?[25,40,66]:key==='steampunk'?[3.8,6,10.5,15,24.5]:['plantroom','coolworks'].includes(type)?[3.8,6,10.5]:[3.8,8,15,30,66])for(let i=0;i<6;i++)for(const top of [own,'flat','bare'])for(const rich of [true,false]){
      const file=sourceFile('a.'+ends[i],'x\\n'),design=designOf(i*7919+Math.round(h*10),h,'',city.quarters[i%city.quarters.length],false,city.eras[i]);Object.assign(design,{type,top,crown:top===own?city.rises[own]*design.scale:5});
      const m=new Mesh();addBuilding(m,{file,body:h,design,path:'a.'+ends[i],lang:languageOf('a.'+ends[i]),sx:1,sz:1},false,false,rich);let high=0,wide=0,deep=0,sound=true;
      for(let k=0;k<m.n;k+=STRIDE){sound&&=Number.isFinite(m.raw[k]+m.raw[k+1]+m.raw[k+2]+m.raw[k+3]);high=Math.max(high,m.raw[k+1]);wide=Math.max(wide,Math.abs(m.raw[k]));deep=Math.max(deep,-m.raw[k+2])}
      if(!sound||wide>=6.9||deep>=6.6||high>h+design.crown+2.5||!m.deck)trouble.push([type,top,h,rich,sound,'wide '+wide.toFixed(2),'deep '+deep.toFixed(2),'over '+(high-h-design.crown).toFixed(2)].join(' '))
    }
    assert(!trouble.length,trouble.length+' do not fit:\\n'+trouble.slice(0,40).join('\\n'));setCity(was);
  }`);
  console.log('PASS ' + process.argv[2] + ': every added shape fits its lot at every height');
  }
  // Every city has many types, and each fits its lot at any size, with parts on its roof or none.
  run(`{
    const keep=Mesh.baked;Mesh.baked=false;const family=Object.values(city.forms).flat(),own=[...new Set(city.eras.flatMap(e=>[...e.tall,...e.middle,...e.low,e.grand]).map(t=>city.spare[t[0]]||t[0]))],types=[...new Set([...family,...own])],trouble=[];
    assert(types.length>=25,'only '+types.length+' types');for(const [k,list] of Object.entries(city.forms))assert(list.length>=2,k+' has one body');
    const shape=m=>Buffer.from(m.raw.buffer,0,m.n*4).toString('latin1'),file=sourceFile('a.js','x\\n'),at=(m,k)=>m.raw[k].toFixed(3)+','+m.raw[k+1].toFixed(3)+','+m.raw[k+2].toFixed(3),
      // Two faces in one place with different colors flicker. Walls are left out, as they may meet inside a building.
      flickers=m=>{const seen=new Map(),six=STRIDE*6;let n=0;for(let k=0;k+six<=m.n;k+=STRIDE*3){if(at(m,k)!==at(m,k+STRIDE*5)||at(m,k+STRIDE*2)!==at(m,k+STRIDE*3))continue;let wall=false;for(let i=k+6;i<k+six;i+=STRIDE)wall||=m.raw[i]!==0||m.raw[i+1]!==0;if(!wall){const q=[0,1,2,4].map(i=>at(m,k+i*STRIDE)).sort().join(' '),hue=m.raw.slice(k+3,k+6).join();if(seen.has(q)&&seen.get(q)!==hue)n++;seen.set(q,hue)}k+=STRIDE*3}return n},
      lotOf=(type,h,id,parts=[])=>{
      const main=Object.keys(city.forms).find(k=>city.forms[k].includes(type))||'plain';let design;do design=designOf(id++,h,'',city.quarters[id%city.quarters.length],false,city.eras[id%6],{main,parts,pattern:[],units:2+id%4});while(main!=='plain'&&design.type!==type);
      design.type=type;return {file,body:h,design,path:'a.js',lang:languageOf('a.js'),sx:1,sz:1}
    },draw=(l,rich=true)=>{const m=new Mesh();addBuilding(m,l,false,false,rich);assert.equal(m.seed,null);return m};
    for(const type of types)for(const [i,h] of [3.7,7,12,24,62].entries())for(const parts of [[],['cache','list','tree','queries']]){
      const l=lotOf(type,h,i*31+type.length,parts),m=draw(l,i%2===0);let high=0,wide=0,deep=0,front=0,sound=true;
      for(let k=0;k<m.n;k+=STRIDE){const x=m.raw[k],y=m.raw[k+1],z=m.raw[k+2];sound&&=Number.isFinite(x+y+z+m.raw[k+3]);high=Math.max(high,y);wide=Math.max(wide,Math.abs(x));deep=Math.max(deep,-z);front=Math.max(front,z)}
      if(!sound||wide>=6.95||deep>=6.8||front>=7.3||high>h+l.design.crown+2.5||!m.deck||m.spots.length<l.design.onRoof.length||m.n/STRIDE/3>9000)trouble.push([type,h,parts.length,l.design.top,'wide '+wide.toFixed(2),'deep '+deep.toFixed(2),'front '+front.toFixed(2),'over '+(high-h-l.design.crown).toFixed(2),Math.round(m.n/STRIDE/3)+' triangles'].join(' '))
    }
    assert(!trouble.length,trouble.length+' do not fit:\\n'+trouble.slice(0,40).join('\\n'));
    // Two of a type differ, and one alone never changes.
    for(const type of types){const a=lotOf(type,18,3),drawn=[3,40,77,500].map(id=>draw(lotOf(type,18,id))),looks=new Set(drawn.map(shape));for(const m of drawn)assert.equal(flickers(m),0,type+' has faces that flicker');assert.equal(shape(draw(a)),shape(draw(a)),type+' changes by itself');assert.equal(looks.size,4,type+' has copies')}
    Mesh.baked=keep
  }`);
  if (where === 'gotham') run(`{
    // Every kind of beast and pinnacle is used, each with two eyes, and a building keeps to two kinds at most.
    const m=new Mesh(),beasts=new Set(),points=new Set();assert(beastKinds.length>=6);
    for(let seed=0;seed<400;seed++){m.seed=seed;beasts.add(variantOf(m,beastKinds.length,22));points.add(variantOf(m,4,21))}assert.equal(beasts.size,beastKinds.length);assert.equal(points.size,4);
    for(let i=0;i<beastKinds.length;i++){const b=new Mesh();gargoyle(b,0,0,0,0,1,0x85877f,true,i);let eyes=0,out=0;for(let k=0;k<b.n;k+=STRIDE){if(Math.floor(b.raw[k+3]/256)===MAT.glow)eyes++;out=Math.max(out,b.raw[k])}assert.equal(eyes,60,beastKinds[i].name+' has no two eyes');assert(out>1&&out<1.9,beastKinds[i].name+' reaches '+out)}
  }`);
  console.log('PASS variety: many types, every one fits, no two alike, and none changes by itself');
  // App clips and widgets have an island, and other targets stay with the app, with or without a server, and keeps it as files come.
  run(`{
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t)),kinds={App:'application',Clip:'application.on-demand-install-capable',Widget:'app-extension',Kit:'framework',AppTests:'bundle.unit-test',AppUITests:'bundle.ui-testing'},apart=['Clip','Widget'];
    for(const t of Object.keys(kinds))for(let i=0;i<(t==='Widget'?1:7);i++)put(t+'/'+t+i+'.swift','struct '+t+i+' { let k = Kit0() }\\n'.repeat(1)+'let x = 1\\n'.repeat(20+i*90));
    const lists=[['App.xcodeproj/project.pbxproj',JSON.stringify(Object.keys(kinds).map(name=>({name,kind:kinds[name],files:name==='AppTests'?['App/App1.swift']:[],folders:[[name,[]]]})))]];
    for(const served of [false,true]){
      if(served)for(let i=0;i<3;i++)put('server/s'+i+'.js',"const app=require('express')();\\napp.get('/api/v1/part"+i+"',(q,r)=>r.json([]));\\n");
      const web=connect(files,undefined,lists),world=cityPlan([...files.keys()],files,web),names=world.islands.map(i=>i.name);
      assert.deepEqual([...names],served?['server','App','Clip','Widget']:['App','Clip','Widget']);assert(!world.solo);
      for(const [i,a] of world.islands.entries())for(const b of world.islands.slice(i+1))assert(a.box[1]<b.box[0]||b.box[1]<a.box[0]||a.box[3]<b.box[2]||b.box[3]<a.box[2],a.name+' overlaps '+b.name);
      const on=p=>world.islands.filter(i=>i.plan.address.has(p)&&!i.copies.has(p)).map(i=>i.name).join();
      for(const t of Object.keys(kinds))assert.equal(on(t+'/'+t+'0.swift'),apart.includes(t)?t:'App');
      const more=new Map(files);more.set('Widget/New.swift',sourceFile('Widget/New.swift','struct New {}\\n'));growCity(world,[...more.keys()],connect(more,world.apps,lists));assert.equal(on('Widget/New.swift'),'Widget');
      const lots=buildLots(world,[{files:more}],0,web),fix=fixtures(world,web);placePorts(world,outside(web,[]));
      // An island without calls to the main one is joined by land.
      for(const i of world.islands.slice(1))assert.equal(fix.necks.some(n=>n.app===i.app),!fix.spans.some(s=>s.app===i.app),i.name+' is joined by land or by calls');
      assert(sceneMesh(lots,world,{fixtures:fix,ports:portsFor(world,outside(web,[])),names:true}).buffer.every(Number.isFinite));trafficMesh(routesFor(world,lots,fix,{}),2);
    }
    // With a server inside the app, docs part from it but its tests do not.
    const own=new Map([...files].filter(([p])=>!p.startsWith('server/')));own.set('App/routes.swift',sourceFile('App/routes.swift','import Vapor\\nfunc routes(_ app: Application) throws {\\n  app.get("api", "v1", "orders") { req in "a" }\\n}\\n'));
    for(let i=0;i<7;i++)own.set('docs/d'+i+'.js',sourceFile('docs/d'+i+'.js','let a=1;\\n'));
    const hosted=cityPlan([...own.keys()],own,connect(own,undefined,lists));assert.deepEqual([...hosted.islands.map(i=>i.name)],['App','Clip','Widget','docs and tools']);
    for(const t of ['AppTests','AppUITests','Kit'])assert(hosted.islands[0].plan.address.has(t+'/'+t+'0.swift'),t+' left the app');
    // In the whole page, with a file that changes target.
    for(const p of [...files.keys()])if(p.startsWith('server/'))files.delete(p);
    applyBatch({files,title:'a',skipped:0,manifests:lists},false);assert.equal(grid.islands.length,3);assert.equal(grid.solo,false);
    const moved=JSON.parse(lists[0][1]);moved[0].folders[0][1].push('App/App3.swift');moved[2].files.push('App/App3.swift');grid.since=-1e9;
    applyBatch({files:new Map(files),title:'b',skipped:0,manifests:[[lists[0][0],JSON.stringify(moved)]]},true);assert.equal(grid.islands.find(i=>i.plan.address.has('App/App3.swift')&&!i.copies.has('App/App3.swift')).name,'Widget');
  }`);
  console.log('PASS Xcode app clips and widgets: an island each, apart, steady, and with a server');
  // Panning: left shows what is to the left, in steps, and both ways end where they began.
  run(`{
    openTest();transition=null;const spot=[...cam.target],where=()=>{view.camera(cam,0,0);return view.project(spot)[0]},settle=()=>{for(const k of ['az','el','dist'])cam[k]=transition.to[k];cam.target=transition.to.target;transition=null};
    const start=where();slide(1);assert.deepEqual([...cam.target],spot);settle();const left=where();assert(Math.abs(left-start-view.w/8)<view.w*.03,'a step is '+(left-start));
    slide(-1);slide(-1);settle();assert(where()<start);slide(1);settle();assert(Math.abs(where()-start)<1);
    const wheel=e=>{const was=[cam.dist,where()];canvasWheel({preventDefault(){},deltaMode:0,deltaX:0,deltaY:0,...e});return [!!transition,where()-was[1]]};
    assert(wheel({deltaX:60,deltaY:9})[1]<-20);assert(wheel({deltaX:-60})[1]>20);assert(wheel({deltaY:50,shiftKey:true})[1]<-10);assert.equal(transition,null);assert.equal(wheel({deltaX:3,deltaY:40})[0],true);openTest()
  }`);
  console.log('PASS panning: steps, sideways scrolling, and zoom as before');
  // The helicopter flies a closed loop around and over the city, above every roof.
  run(`{
    openTest();closePanel();endFlight();
    // Only the camera matters here, so nothing is drawn.
    const draw=render;render=()=>view.camera(cam,...lensShift());
    const check=()=>{
      const path=flightPath(),n=path.eye.length,box=flightGround();let inside=0,outside=0;
      for(let i=0;i<2400;i++){
        const a=flightAt(path,i/2400),b=flightAt(path,(i+1)/2400),far=Math.hypot(...sub(a.eye,b.eye));assert([...a.eye,...a.look].every(Number.isFinite));
        assert(far<path.miles[n]/2400*1.6,'a jump of '+far);assert(Math.hypot(...sub(a.look,b.look))<12,'the view jumps');
        for(const l of lots)if(l.file&&Math.abs(l.x-a.eye[0])<9&&Math.abs(l.z-a.eye[2])<9)assert(a.eye[1]>l.height+6,'too low over '+l.path);
        const r=Math.hypot((a.eye[0]-box.x)/box.rx,(a.eye[2]-box.z)/box.rz);if(r<.6)inside++;if(r>1)outside++
      }
      assert(inside>200&&outside>600,'inside '+inside+', outside '+outside);assert(path.seconds>=70&&path.seconds<=180)
    };
    check();
    let now=performance.now()+1000;const go=seconds=>{for(let i=0;i<seconds*30;i++)tick(now+=1000/30)},eye=()=>cameraEye(),was=eye();
    takeOff();assert(flight);flight.at=now;tick(now+=33);assert(Math.hypot(...sub(eye(),was))<3,'the start jumps');
    let last=eye(),most=0;for(let i=0;i<400;i++){tick(now+=33);const at=eye();most=Math.max(most,Math.hypot(...sub(at,last)));last=at}assert(most<12,'a step of '+most);
    const spot=flightAt(flight.path,flight.part);assert(Math.hypot(...sub(eye(),spot.eye))<4,'it joined the loop');
    // The same round again, and a city that grows on the way.
    const mark=flight.part;go(flight.path.seconds);assert(Math.abs(flight.part-mark)<.01);
    const before=eye();updateScene();home(true);assert(flight);tick(now+=33);assert(Math.hypot(...sub(eye(),before))<3);
    // A timelapse starts from nothing, and the helicopter stays in the air.
    const full=lots,still=eye();lots=[];tick(now+=33);assert(flight);tick(now+=33);assert(Math.hypot(...sub(eye(),still))<3);lots=full;tick(now+=33);assert(flight&&Math.hypot(...sub(eye(),still))<4);
    // It waits behind a dialog.
    $('dialog').open=true;const held=flight.part;go(1);assert.equal(flight.part,held);$('dialog').open=false;tick(now+=33);assert(flight.part-held<.01);
    // Any other move of the camera ends it where it is.
    const stop=(name,act)=>{if(!flight)takeOff();assert(flight);go(1);const at=eye();act();assert.equal(flight,null,name);return at};
    const at=stop('button',()=>takeOff());assert(Math.hypot(...sub(eye(),at))<1e-9);
    stop('zoom',()=>zoom(.8));stop('pan',()=>pan(5,5));stop('home',()=>home());stop('file',()=>openFile(lots.find(l=>l.file).path));closePanel();
    stop('no project',()=>noProject());takeOff();assert.equal(flight,null);openTest();
    // Islands apart from each other.
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t));
    for(let i=0;i<60;i++)put('web/src/p'+i+'.jsx','export const a=1;\\n'.repeat(30+i*9));put('web/src/api.jsx',"fetch('/api/part1');\\n");put('web/package.json','{}');
    for(let i=0;i<90;i++)put('server/s'+i+'.js',"const app=require('express')();\\napp.get('/api/part"+i+"',(q,r)=>r.json([]));\\n".repeat(1+i%30));
    applyBatch({files,title:'a',skipped:0},false);check();render=draw;openTest()
  }`);
  console.log('PASS helicopter: a closed loop above every roof, a smooth start, and it ends when the camera is moved');
  // The camera rides right behind the car of the city, and never through a wall.
  run(`{
    openTest();closePanel();endFlight();carsShown=()=>true;
    {
      const draw=render;render=()=>view.camera(cam,...lensShift());luck=.5;grid.beats=null;updateScene();const p=ownCar(),L=p.way.length,round=L/p.pace,steps=Math.ceil(L*3);let was=null,most=0;assert(p.over.length,'no bridge on the way');
      for(let i=0;i<=steps;i++){
        const clock=i/steps*round,at=rideView(p,clock),[x,z,,up]=pointOn(p.way,gone(p,0,clock));view.camera(at,0,0);
        const [u,v,d]=view.project([x,up+1.5,z]),e=view.eye;most=Math.max(most,Math.abs(u-view.cx)/view.f);assert(d>5&&d<18&&Math.abs(v-view.cy)<view.h*.3,'the car is at '+[u,v,d].map(Math.round));
        for(const l of lots)if(l.file&&l.flat)assert(Math.abs(l.x-e[0])>5.9*l.sx||Math.abs(l.z-e[2])>5.5*l.sz,'in the wall of '+l.path);
        if(was)assert(Math.hypot(...sub(e,was))<1,'the ride jumps');was=e
      }
      assert(most<.19,'the car leaves a narrow picture: '+most.toFixed(2));
      let now=performance.now()+1000;const go=seconds=>{for(let i=0;i<seconds*30;i++)tick(now+=1000/30)},near=()=>{const at=rideView(ownCar(),now/1000);return Math.hypot(...sub(cameraEye(),add(at.target,[Math.sin(at.az)*Math.cos(at.el)*at.dist,Math.sin(at.el)*at.dist,Math.cos(at.az)*Math.cos(at.el)*at.dist])))};
      const before=cameraEye();ride();assert(flight.car);flight.start=now;tick(now+=33);assert(Math.hypot(...sub(cameraEye(),before))<4,'the start jumps');go(4);assert(near()<.01);go(Math.min(round,90));assert(near()<.01);
      // From the car to the helicopter and back, and a click or a key to get out.
      takeOff();assert(flight&&!flight.car);ride();assert(flight.car);go(1);
      // The button and Esc zoom back out to the whole city.
      ride();assert.equal(flight,null);const all=openingView();assert(transition&&Math.abs(transition.to.dist-all.dist)<1);go(1);assert(Math.abs(cam.dist-all.dist)<1);
      for(const act of [()=>zoom(.8),()=>pan(5,5),()=>home(),()=>openFile(lots.find(l=>l.file).path)]){ride();go(.2);assert(flight.car);act();assert.equal(flight,null)}
      closePanel();
      // A timelapse lays new streets, so the ride waits until it is paused or done.
      building={held:false,back:false,over:false,empty:false};ride();assert.equal(flight,null);showFilm();assert($('along').disabled);building.held=true;showFilm();assert(!$('along').disabled);ride();assert(flight.car);go(.1);assert(flight);building.held=false;go(.1);assert.equal(flight,null);building=null;
      // While the city grows, the car someone rides with keeps to its round.
      const names=[...active().files.keys()],more=new Map([...active().files,...Array.from({length:30},(_,i)=>['src/more/n'+i+'.js',sourceFile('n.js','x = 1\\n'.repeat(40+i*5))])]);
      ride();go(4);const way=flight.way,grown=grid.beats,old=grown.get('own car');applyBatch({files:more,title:'more',skipped:0},true);go(.1);assert(flight?.car);
      if(grid.beats===grown&&stillOpen(old,app=>cornersOf(grid.islands[app+1].plan,[]),bridgesOf(grid,fix.spans,fix.necks)))assert(flight.way===way||flight.way.length>way.length*2);
      // A change that closes nothing leaves the car where it is.
      const now2=flight.way;grid.beats.get('own car').sign='';updateScene();go(.1);assert.equal(flight.way,now2);
      const open=cornersOf(grid.islands[0].plan,[]),trip=grid.beats.get('own car'),all2=bridgesOf(grid,fix.spans,fix.necks);assert(stillOpen(trip,()=>open,all2)&&!stillOpen(trip,()=>open.filter(c=>c.id!==trip.beats[0].past[1].id),all2)&&!stillOpen(trip,()=>open,[]));endFlight();openTest();
      // Data takes the cars off the streets.
      $('flow').checked=true;$('flow').onchange();ride();assert(flight&&!$('flow').checked);$('flow').checked=true;go(.1);assert.equal(flight,null);$('flow').checked=false;$('flow').onchange();
      // Every city puts its own car in the same place, and a ride goes on behind it.
      const own=Object.keys(cities).find(k=>cities[k]===city),looks=new Set();ride();go(4);const spot=cameraEye();
      for(const key of Object.keys(cities)){
        setCity(key);tick(now);assert(flight.car);assert(Math.hypot(...sub(cameraEye(),spot))<.01,'the ride jumps in '+key);assert(icons[city.ownCar.icon]&&rides[city.ownCar.ride]);
        for(const lit of [false,true])for(const far of [false,true]){const raw=shapeOf(city.ownCar.ride,city.ownCar.tint,lit,far);let long=0,wide=0,low=9,high=0;for(let k=0;k<raw.length;k+=STRIDE){assert(Number.isFinite(raw[k]+raw[k+1]+raw[k+2]+raw[k+3]));long=Math.max(long,Math.abs(raw[k]));wide=Math.max(wide,Math.abs(raw[k+2]));low=Math.min(low,raw[k+1]);high=Math.max(high,raw[k+1])}assert(long<3&&wide<1.15&&low>-.03&&high<3.1,key+' car '+[long,wide,low,high].map(v=>v.toFixed(2)))}
        looks.add(shapeOf(city.ownCar.ride,city.ownCar.tint,false).length);
        for(let c=0;c<9;c+=.13){const m=new Mesh();drivePatrols(m,fix.patrols,c,false,null);assert(m.raw.slice(0,m.n).every(Number.isFinite))}
      }
      assert.equal(looks.size,Object.keys(cities).length);setCity(own);endFlight();
      render=draw
    }
    openTest()
  }`);
  console.log('PASS ride along: right behind the car of every city, out of the walls, and back out to the whole city');
  // Every building has the name of its file at street level, on a wall that is there.
  const plates = JSON.parse(run(`(()=>{
    openTest();closePanel();endFlight();const many=new Map([...active().files,...['src/a_very_long_file_name_for_a_sign.py','src/useClassificationModelDetails.tsx','pkg/index.js','Makefile'].map(p=>[p,sourceFile(p,'x = 1\\n'.repeat(90))])]);applyBatch({files:many,title:'signs',skipped:0},false);
    assert.deepEqual(plateLines('a/b/plan.js'),['PLAN.JS']);assert.deepEqual(plateLines('pkg/index.js'),['PKG/INDEX.JS']);
    for(const p of many.keys()){const l=plateLines(p),all=l.join('');assert(l.length<3&&all.length>1);for(const c of all)assert(c===' '||glyphs[c],p+' has no letter '+c);if(p.length<50&&!/[^\\w.\\/#+-]/.test(p))assert(p.toUpperCase().endsWith(all.replace(/^.*\\//,'')),all)}
    const scene=cityPieces(null,lots,grid,{...layerOptions(),fixtures:fix,...sites});let signs=0,posts=0,hidden=0,covered=0;
    const mine=lots.filter(l=>l.file&&!l.file.retired&&!(l.stack&&l.order));
    for(const l of mine){
      const piece=scene.pieces.get('lot '+l.isle.app+' '+l.path),made=plateMesh(piece,l);assert.equal(made.length,4);
      for(const {raw,spot} of made){signs++;posts+=!!spot.posts;hidden+=spot.hidden>1;covered+=!!spot.covers;assert(raw.length>500&&raw.every(Number.isFinite));let low=99,high=0,far=0;for(let i=0;i<raw.length;i+=STRIDE){low=Math.min(low,raw[i+1]);high=Math.max(high,raw[i+1]);far=Math.max(far,Math.hypot(raw[i],raw[i+2]))}assert(low>=.1&&high<7&&far<12.5,l.path+' '+[low,high,far])}
    }
    // Only from close by, only the sides in view, and the same picture is not made twice.
    const shown=view.seen,was={...cam},l=mine[0];view.seen=()=>2;view.camera({az:.6,el:.3,dist:30,target:[l.x,3,l.z]},0,0);
    let near=addressMesh(scene,lots,view);for(let i=0;i<60;i++)near=addressMesh(scene,lots,view);assert(near.buffer.length>0&&near===addressMesh(scene,lots,view));assert([...scene.pieces.values()].filter(p=>p.plates).length<=mine.length);
    const o=near.buffer;for(let i=0;i<o.length;i+=STRIDE)assert(Math.hypot(o[i]-view.eye[0],o[i+2]-view.eye[2])<plateReach+14);
    scene.moves.set('lot '+l.isle.app+' '+l.path,{});assert(addressMesh(scene,lots,view)!==near);scene.moves.clear();
    view.camera({az:.6,el:.6,dist:400,target:[l.x,3,l.z]},0,0);assert.equal(addressMesh(scene,lots,view),null);
    view.seen=shown;view.camera(was,0,0);openTest();return JSON.stringify({signs,posts,hidden,covered})
  })()`));
  assert(plates.posts < plates.signs * .1 && plates.hidden < plates.signs * .1 && plates.covered < plates.signs * .03, JSON.stringify(plates));
  console.log(`PASS address signs: ${plates.signs - plates.posts} of ${plates.signs} on a wall, all readable, and only drawn from close by`);
  // From time to time that car takes a bridge, looks around on the other side and comes back.
  const trips = JSON.parse(run(`(()=>{
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t)),out={};
    put('web/package.json','{}');for(let i=0;i<50;i++)put('web/src/p'+i+'.jsx',"fetch('/api/part"+i%6+"/x"+i+"');\\n"+'export const a=1;\\n'.repeat(30+i*9));
    for(let i=0;i<70;i++)put('server/s'+i+'.js',"const app=require('express')();\\napp.get('/api/part"+i%6+"/x"+i+"',(q,r)=>r.json([]));\\n".repeat(1+i%30));for(let i=0;i<30;i++)put('docs/d'+i+'.md','# a\\n'.repeat(9+i));
    const pen=stamp,was=luck,cases=[['alone',openTest],['islands',()=>applyBatch({files,title:'islands',skipped:0},false)]];
    for(const [name,open] of cases){
      open();if(fix.spans.length)fix.spans[0].style='double';let high=0;const taken=new Set(),all=bridgesOf(grid,fix.spans,fix.necks);let met=0,kept=0,most=0;
      for(let n=0;n<6;n++){
        luck=n/6+.01;grid.beats=null;const [p]=patrolsFor(grid,lots,fix.spans,fix.necks).filter(p=>p.key==='own car'),L=p.way.length,at=d=>pointOn(p.way,(d%L+L)%L);assert(p.over.length,name+' has no bridge');
        for(const o of p.over){taken.add(o.key);assert(all.some(s=>s.key===o.key));assert(o.go[1]-o.go[0]>20&&Math.abs(o.go[1]-o.go[0]-(o.home[1]-o.home[0]))<4)}
        if(name==='islands')assert(new Set(p.over.map(o=>o.app)).size>1,'always the same island');
        // One closed way without a jump, a step or a kink, and never through a building.
        let last=at(-.5);for(let d=0;d<=L;d+=.5){const q=at(d);assert(Math.hypot(q[0]-last[0],q[1]-last[1])<=.51&&Math.abs(q[3]-last[3])<.3,'a jump at '+d);last=q;
          for(const l of lots){const u=q[0]-l.x,v=q[1]-l.z,a=Math.cos(l.turn),b=Math.sin(l.turn);assert(Math.abs(u*a+v*b)>5.4*l.sx||Math.abs(v*a-u*b)>5.2*l.sz,'through '+l.path)}}
        // On a bridge it keeps to the road, and to the right of the middle.
        for(const o of p.over){const s=all.find(s=>s.key===o.key),way=overWay(grid,s);
          for(const [[from,to],[a,b]] of [[o.go,o.ways],[o.home,[o.ways[1],o.ways[0]]]])for(let k=.02;k<1;k+=.04){
            const q=at(from+(to-from)*k),c=pointOn(way,a+(b-a)*k),f=pointOn(way,a+(b-a)*k+Math.sign(b-a)),l=Math.hypot(f[0]-c[0],f[1]-c[1]),side=((f[0]-c[0])*(q[1]-c[1])-(f[1]-c[1])*(q[0]-c[0]))/l;
            assert(side>.2&&side<Math.max(1.3,c[4]-.7)&&q[3]-c[3]>-.5&&q[3]-c[3]<(s.style==='double'?2.9:.5),o.key+' off the road: '+[side,c[4],q[3]-c[3]].map(v=>v.toFixed(2)));if(s.style==='double')high=Math.max(high,q[3]-c[3])}}
        // Nothing on a bridge is in its way, and nothing vanishes in the road.
        if(n%2)continue;
        fix.patrols=[p];let before=null;
        for(const o of p.over)for(const [from,to] of [o.go,o.home])for(let d=from,first=true;d<to;d+=2,first=false){
          const clock=d/p.pace+2*L/p.pace,seen=[];let me=null;stamp=(m,raw,x,y,z,turn,k)=>{let long=0;for(let i=0;i<raw.length;i+=STRIDE)long=Math.max(long,raw[i]);raw===shapeOf(city.ownCar.ride,city.ownCar.tint,false,false)?me={x,z,turn}:seen.push({x,z,turn,half:long*k,k})};
          carsMesh({grid,moves:new Map()},fix,clock,false);assert(me);
          for(const c of seen){const u=c.x-me.x,v=c.z-me.z,along=u*Math.cos(me.turn)+v*Math.sin(me.turn),off=Math.abs(v*Math.cos(me.turn)-u*Math.sin(me.turn));
            if(Math.cos(c.turn-me.turn)>.9&&c.k>1){met++;assert(Math.abs(along)>c.half+3||off>1.3,o.key+' meets a car: '+[along,off,c.half,d-from].map(v=>v.toFixed(1)))}}
          kept=Math.max(kept,seen.length);
          if(!first)for(const c of before)if(c.k>1.05)assert(seen.some(e=>Math.hypot(e.x-c.x,e.z-c.z)<4),'a car vanishes');
          before=seen
        }
        stamp=pen;most=Math.max(most,L/p.pace)
      }
      if(taken.has(fix.spans[0]?.key))assert(high>2.4,'not on the upper deck');
      out[name]={high,bridges:all.length,taken:taken.size,met,kept,seconds:Math.round(most)}
    }
    // No tree stands in the way where a land bridge meets the avenue.
    const plant=tree,ground=groundMesh,land=landMesh;let spot=null,trees=0;tree=(m,x,z,k,...more)=>{if(spot){trees++;const [X,Z]=spot(x,z);for(const n of fix.necks)for(const way of n.lead||[])for(let i=1;i<way.length;i++)assert(toLine([X,Z],way[i-1],way[i])>1.72+k*.9,'a tree in the road to '+n.key)}plant(m,x,z,k,...more)};
    groundMesh=(m,isle,...more)=>{spot=(x,z)=>isle.at(x,z);ground(m,isle,...more);spot=null};landMesh=(...more)=>{spot=(x,z)=>[x,z];land(...more);spot=null};
    cases[1][1]();assert(fix.necks.some(n=>n.lead),'no land bridge');sceneMesh(lots,grid,{fixtures:fix,...sites});assert(trees>50);tree=plant;groundMesh=ground;landMesh=land;
    luck=was;openTest();return JSON.stringify(out)
  })()`));
  assert(trips.islands.taken > 2 && trips.islands.met > 100, JSON.stringify(trips));
  console.log(`PASS bridge trips: ${trips.islands.taken} of ${trips.islands.bridges} bridges over six visits, back to the start, and no slower car in the way`);
  // A photo centers the city, then leaves the screen as it was.
  let shots = 0; const pen = ctx.drawImage; ctx.drawImage = () => shots++;
  run(`{
    openTest();markers=[];$('panel').hidden=true;tick(performance.now()+500);const was=[view.w,view.h,view.W,view.H,view.cx,view.cy];assert.notEqual(view.cx,view.w/2);
    const cams=[],old=view.camera;view.camera=function(...a){cams.push(a.slice(1));old.apply(this,a)};
    const shot=takePhoto();view.camera=old;
    assert(cams.some(([x,y])=>x===0&&y===0));assert.deepEqual([view.w,view.h,view.W,view.H,view.cx,view.cy],was);assert(shot.plain.width>=view.w*shot.size-1);assert.equal(shot.tags.length,0);
    assert.equal(photoName('My app/é','Gotham',new Date(2027,0,2,3,4,5)),'my-app-é-gotham-2027-01-02-030405.png');assert.equal(photoName('','New York',new Date(2027,0,2,3,4,5)),'city-new-york-2027-01-02-030405.png');
    noProject();photoDialog();assert.equal($('notice').textContent,'Open a project first, then take its photo.');assert.equal(photo,null);openTest()
  }`);
  assert.equal(shots, 1); ctx.drawImage = pen;
  // An island left out takes its bridges, buildings and names along, and comes back.
  run(`{
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t));
    for(const [n,kind] of [['App','application'],['Widget','app-extension']])for(let i=0;i<6;i++)put(n+'/'+n+i+'.swift','struct '+n+i+' {}\\n'+'let x = 1\\n'.repeat(30));
    for(let i=0;i<4;i++)put('server/s'+i+'.js',"const app=require('express')();\\napp.get('/api/v1/part"+i+"',(q,r)=>r.json([]));\\n");
    put('App/Api.swift','let u = URL(string: "https://x.example/api/v1/part1")!\\n');
    applyBatch({files,title:'a',skipped:0,manifests:[['App.xcodeproj/project.pbxproj',JSON.stringify([['App','application'],['Widget','app-extension']].map(([name,kind])=>({name,kind,files:[],folders:[[name,[]]]})))]]},false);
    assert.deepEqual([...grid.islands.map(i=>i.name)],['server','App','Widget']);assert.equal(photoIslands().length,0,'one mesh cannot be parted');
    const flat=mesh;mesh=cityPieces(null,lots,grid,layerOptions());const all=photoIslands(),has=(veil,k)=>[...mesh.pieces.keys()].filter(key=>veil.piece(key)&&key.startsWith(k)).length,total=k=>[...mesh.pieces.keys()].filter(key=>key.startsWith(k)).length;
    assert.deepEqual([...all.map(i=>i.name)],['server','App','Widget']);
    const app=veilOf([all[1]]),widget=veilOf([all[2]]),main=veilOf([all[0]]);
    assert(total('span ')===1&&total('land:')===1);assert.equal(has(app,'span '),1);assert.equal(has(app,'land:'),0);assert.equal(has(widget,'span '),0);assert.equal(has(widget,'land:'),1);assert.equal(has(main,'span ')+has(main,'land:'),2);
    for(const [veil,isle] of [[main,grid.islands[0]],[app,grid.islands[1]],[widget,grid.islands[2]]])for(const k of ['ground ','free ','lot ']){assert.equal(has(veil,k),total(k+isle.app+(k==='ground '?'':' ')));assert(!veil.piece('sea')&&!veil.piece('far shore'))}
    assert.equal(app.kept.spans.length,0);assert.equal(app.kept.necks.length,1);assert(app.pin({isle:grid.islands[1]})&&!app.pin({isle:grid.islands[2]})&&app.pin({at:placeAt(fix.spans[0])})&&!app.pin({at:placeAt(fix.necks[0])}));
    const was=[fix,routes,weather,highlight,mesh.fleet];let seen=0;
    try{behindVeil(app,()=>{seen=[...mesh.pieces.values()].filter(p=>p.hidden).length;assert.equal(fix.spans.length,0);throw Error('stop')})}catch(err){assert.equal(err.message,'stop')}
    assert(seen>10);assert(![...mesh.pieces.values()].some(p=>p.hidden)&&!veiled);[fix,routes,weather,highlight,mesh.fleet].forEach((v,i)=>assert.equal(v,was[i]));mesh=flat;openTest()
  }`);
  // Sounds follow what changed, play only once the page was used, and stop when muted.
  run(`{
    const quiet={shift:0,edit:0,up:0,island:0,bridge:0},was=cityNow(),step=(change,more={})=>{const files=new Map(was.files);change(files);return soundsFor(was,{...was,files,...more})},[one,two]=[...was.files.keys()];
    assert(was.files.size&&was.at.size);assert.deepEqual({...soundsFor(was,cityNow())},quiet);assert.deepEqual({...soundsFor(was,was,true)},{...quiet,shift:1});
    assert.deepEqual({...step(f=>f.set(one,sourceFile(one,'let changed=1')))},{...quiet,edit:1});assert.deepEqual({...step(f=>f.set('new/a.js',sourceFile('new/a.js','1')))},{...quiet,up:1});assert.deepEqual({...step(f=>f.delete(two))},{...quiet,shift:1});
    assert.deepEqual({...step(()=>{},{at:new Map([...was.at].map(([k,[x,z]])=>[k,[x+9,z]]))})},{...quiet,shift:1});
    assert.deepEqual({...step(()=>{},{islands:new Set(['ios']),bridges:new Set(['orders to ios','land to ios'])})},{...quiet,island:1,bridge:2});
    // In the whole page: saves are heard, and the timeline and another city are not.
    const plans=[],play=playSounds;playSounds=p=>plans.push({...p});openTest();applyBatch({files:new Map(frames.at(-1).files),title:'a',skipped:0,manifests:[]},false);assert.equal(plans.length,0,'opening a project is silent');
    const save=change=>{const files=new Map(frames.at(-1).files);change(files);plans.length=0;applyBatch({files,skipped:0,manifests:frames.at(-1).manifests},true);assert.equal(plans.length,1);return plans[0]};
    assert.deepEqual(save(f=>f.set(one,sourceFile(one,'let changed=1'))),{...quiet,edit:1});assert.equal(save(f=>f.set('orders/extra.js',sourceFile('orders/extra.js','let a=1'))).up,1);
    for(let i=0;i<3;i++)save(f=>f.set('server/s'+i+'.js',sourceFile('server/s'+i+'.js',"const app=require('express')();\\napp.get('/api/v1/part"+i+"',(q,r)=>r.json([]));\\n")));
    grid.since=-1e9;const big=save(f=>{f.set('ios/Main.tsx',sourceFile('ios/Main.tsx',"import {createRoot} from 'react-dom/client';\\ncreateRoot(a).render(1);fetch('/api/v1/part1')"));f.set('ios/index.html',sourceFile('ios/index.html','<div id=root></div><script type="module" src="Main.tsx"></script>'))});
    assert(grid.islands.length>1&&fix.spans.length,'the test project got no island');assert(big.island>=1&&big.bridge>=1&&big.shift===1&&big.up===2,JSON.stringify(big));
    plans.length=0;const home=Object.keys(cities).find(k=>cities[k]===city);gotoFrame(frames.length-2);setCity(Object.keys(cities).find(k=>k!==home));setCity(home);assert.equal(plans.length,0);
    const files=new Map(frames.at(-1).files);files.delete(one);applyBatch({files,skipped:0,manifests:[]},true);assert.equal(plans.length,0,'an older moment is on screen');
    playSounds=play;openTest();
    assert.equal(soundOn,false,'muted until it is turned on');playSounds({...quiet,up:1});switchSound();assert.equal(soundOn,true);playSounds({...quiet,up:1});switchSound();assert.equal(soundOn,false)
  }`);
  console.log('PASS sounds: one for each kind of change, and none for the timeline');
  console.log('PASS photo: centered, islands can be left out, and the screen stays as it was');
  // An older language stands in an older style, whatever borough it is in. A shell script is a command, in that style.
  run(`{
    for(const e of 'js mjs cjs jsx ts tsx mts py rs go java c h cc cpp hpp cs rb php kt kts swift scala lua ex exs dart css scss vue svelte sql sh r pl gd m mm clj fs zig astro'.split(' ')){
      assert(allowedSource('a.'+e)&&languageOf('src/a.'+e),'no language for .'+e);assert.equal(languages.filter(l=>l.ends.test('a.'+e)).length,1,'two languages for .'+e)
    }
    assert(!languageOf('a.html'));for(const l of languages){assert(eraOf(l));
      // Its logo is whole triangles on its square, and big enough to see.
      const m=new Mesh();logoOn(m,l.key,0,0,0,2);assert(m.n>0&&m.n/STRIDE/3<200,l.key+' has no logo');let size=0;
      for(let i=0;i<m.n;i+=STRIDE*3){const [a,b,c]=[0,1,2].map(k=>[m.raw[i+k*STRIDE],m.raw[i+k*STRIDE+1]]);for(const p of [a,b,c])assert(Math.abs(p[0])<=1.001&&Math.abs(p[1])<=1.001);size+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2}
      assert(size>.3&&size<4.01,l.key+' logo '+size)}
    assert.deepEqual(Object.keys(logos).sort(),languages.map(l=>l.key).sort());
    const names=l=>eraOf(languageOf(l)).name;assert.deepEqual(['a.sh','a.cpp','a.py','a.js','a.ts','a.rs'].map(names),city.eras.map(e=>e.name));
    const files=new Map(),kinds=new Map();
    for(const [i,e] of ['sh','cpp','py','js','ts','rs'].entries())for(let k=0;k<30;k++)files.set('src/part'+k%5+'/f'+k+'.'+e,sourceFile('f.'+e,'x = 1\\n'.repeat(12+k*k)));
    const lots=buildLots(cityPlan([...files.keys()],files),[{files}],0);
    for(const l of lots){
      const era=eraOf(l.lang),fits=new Set([...era.tall,...era.middle,...era.low,era.grand].map(t=>city.spare[t[0]]||t[0]).concat(l.lang.ends.test('a.sh')?city.forms.commands:[]));assert(fits.has(l.design.type),l.path+' is a '+l.design.type);
      if(!kinds.has(era))kinds.set(era,new Set());kinds.get(era).add(l.design.type);
      // Nothing leans over the street, turned floors included.
      const m=new Mesh();addBuilding(m,l,false,false,true);const wall=[];for(let i=0;i<m.n;i+=STRIDE){assert(Number.isFinite(m.raw[i]+m.raw[i+1]+m.raw[i+2]));wall.push(Math.abs(m.raw[i]))}
      assert(Math.max(...wall)<6.9,l.path+' '+l.design.type+' is '+Math.max(...wall)+' wide')
    }
    for(const [e,k] of kinds)assert(k.size>=2,e.name+' has one shape');
    const use=usageOf(files);assert.equal(use.length,6);assert.equal(use.reduce((n,u)=>n+u.files.length,0),180);assert(use.every((u,i)=>!i||u.lines<=use[i-1].lines));
  }`);
  console.log('PASS languages, eras and banners');
  // Stores, their warehouses, the trucks that serve them and the shops.
  run(`{
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t));
    for(let i=0;i<24;i++)put('server/part'+i%3+'/f'+i+'.js',"const {Pool}=require('pg');\\nconst fs=require('fs');\\nmodule.exports=()=>new Pool();\\nfs.writeFileSync('out','x');\\n"+'const y = 2;\\n'.repeat(60+i*9));
    put('server/mail/messages.js','exports.a=1;\\n'.repeat(90));put('server/library/documents.js','exports.a=1;\\n'.repeat(90));
    for(let i=0;i<9;i++)put('web/src/View'+i+'.jsx',"export const a=()=>localStorage.getItem('k');\\n"+'const y = 2;\\n'.repeat(80));put('web/package.json','{}');put('web/index.html','<div id=root></div>');
    const web=connect(files),world=cityPlan([...files.keys()],files,web),list=outside(web,[{name:'api',image:'',size:20,file:'compose.yaml'}]);
    placePorts(world,list);placeSheds(world,list);
    const spot=()=>JSON.stringify([...world.sheds.values()].map(s=>[s.key,s.lot.x,s.lot.z])),was=spot();placeSheds(world,list);assert.equal(spot(),was);
    const sheds=shedsFor(world,list),ports=portsFor(world,list);
    assert(sheds.some(s=>s.here[0].key==='disk')&&sheds.some(s=>s.here[0].key==='browser'),'warehouses '+was);
    for(const s of world.sheds.values())assert(!s.lot.path&&s.lot.shed===s.key);
    // A new file does not take a warehouse's lot.
    for(let i=0;i<30;i++)put('server/part0/new'+i+'.js','const z = 3;\\n'.repeat(70));
    growCity(world,[...files.keys()],connect(files));assert.equal(spot(),was);for(const s of world.sheds.values())assert(!s.lot.path,'lot taken');
    const lots=buildLots(world,[{files}],0);giveShops(lots,web);
    assert.deepEqual(['server/mail/messages.js','server/library/documents.js'].map(p=>lots.find(l=>l.path===p).shop?.key).join(),'post,books');
    const fix=fixtures(world,web),mesh=sceneMesh(lots,world,{fixtures:fix,ports,sheds,rich:true,night:true});assert(mesh.buffer.every(Number.isFinite));
    const stores=[...ports.filter(p=>p.here.some(s=>holds.has(s.key))),...sheds],routes=routesFor(world,lots,fix,{stores}),trucks=routes.filter(r=>r.truck);
    assert(trucks.length>=3&&trucks.every(r=>r.length>0));assert(new Set(trucks.map(r=>r.truck)).size>=2);
    for(const t of [0,3,11])assert(trafficMesh(routes,t).buffer.every(Number.isFinite));
    assert.equal(routesFor(world,lots,fix,{}).filter(r=>r.truck).length,0);
  }`);
  console.log('PASS container port, warehouses, trucks and shops');
  // Every HTML file is a floor in one of two buildings, wherever it came from.
  run(`{
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t));
    for(let i=0;i<40;i++)put('docs/api/mod'+i+'.html','<html><head><meta name="generator" content="pdoc3 0.11">'+'\\n<p>x</p>'.repeat(900)+'</html>');
    put('web/index.html','<div id=root></div>');put('reports/a.html','<p>a</p>');for(let i=0;i<30;i++)put('src/part'+i%4+'/f'+i+'.js','export const a=1;\\n'.repeat(240+i));
    const world=cityPlan([...files.keys()],files),plan=world.islands[0].plan,frames=[{files}];checkAreas(plan,'pages');
    assert.deepEqual(world.stacks.map(s=>[s.name,s.files.length]),[['Python docs',40],['Other pages',2]]);
    let lots=buildLots(world,frames,0);const floors=lots.filter(l=>l.stack);
    assert.equal(lots.length,files.size);assert.equal(floors.length,42);assert(lots.every(l=>isPage(l.path)===!!l.stack));
    // A click finds the right page, and pages do not overlap.
    const docs=floors.filter(l=>l.stack.name==='Python docs');
    for(let i=0;i<docs.length;i++)for(let j=0;j<i;j++){const a=docs[i],b=docs[j];assert(a.floor!==b.floor||a.room[0]>=b.room[1]-.01||b.room[0]>=a.room[1]-.01||a.room[2]>=b.room[3]||b.room[2]>=a.room[3])}
    const l=docs.find(l=>l.floor&&l.room[2]>0),face=[(l.room[0]+l.room[1])/2*l.sx,l.room[3]*l.sz],c=Math.cos(l.turn),q=Math.sin(l.turn);
    const spots=[1,-1].map(k=>[l.x+face[0]*c-k*face[1]*q,(l.base+l.body)/2,l.z+k*face[0]*q+face[1]*c]);
    assert(spots.some(mid=>{view.camera({az:-l.turn,el:0,dist:40,target:mid},0,0);const [u,v]=view.project(mid);return view.pick(u,v,docs)?.path===l.path}));
    // One page changes, one goes and one arrives.
    const next=new Map(files);next.delete('docs/api/mod3.html');next.set('docs/api/mod4.html',sourceFile('docs/api/mod4.html','new'));next.set('docs/api/zz.html',sourceFile('docs/api/zz.html','x'));
    const spot=plan.address.get('html:Python docs');growCity(world,[...files.keys(),'docs/api/zz.html'],null);frames.push({files:next});
    lots=buildLots(world,frames,1);const by=p=>lots.find(l=>l.path===p);
    assert.equal(plan.address.get('html:Python docs'),spot);assert.equal(by('docs/api/zz.html').order,40);
    assert.deepEqual(['docs/api/mod3.html','docs/api/mod4.html','docs/api/mod5.html','docs/api/zz.html'].map(p=>by(p).status),['deleted','changed','same','added']);
    giveTitles(lots);assert(sceneMesh(lots,world,{changes:true}).buffer.every(Number.isFinite));
    assert.deepEqual(lots.filter(l=>l.stack&&l.title).map(l=>l.title.join(' ')).sort(),['OTHER PAGES','PYTHON DOCS']);
  }`);
  assert.deepEqual(run("[titleOf('src/query/service.py'),titleOf('src/notes/index.ts'),titleOf('src/a/binderExport.ts'),titleOf('src/ingest/pipeline.py',true)].map(l=>l.join(' '))").join(), 'QUERY SERVICE,NOTES INDEX,BINDER EXPORT,INGEST PIPELINE');
  // Code is always the tallest. Nothing else reaches the typical code building.
  run(`{
    const files=new Map(),put=(p,n,t='x')=>files.set(p,sourceFile(p,Array(n).fill(t).join('\\n')));
    for(const [p,t] of Object.entries(shop))files.set(p,sourceFile(p,t));
    for(let i=0;i<24;i++){put('server/lib/a'+i+'.js',60+i*30);put('web/src/b'+i+'.jsx',40+i*20)}
    put('web/src/huge.css',9000);put('server/huge.html',9000);put('server/gen.py',9000,'# Code generated by protoc. DO NOT EDIT.');put('docs/tiny.py',3);
    const links=connect(files),world=cityPlan([...files.keys()],files,links),lots=buildLots(world,[{files}],0,links),fix=fixtures(world,links);giveTitles(lots);
    for(const isle of world.islands){
      const own=lots.filter(l=>l.isle===isle),code=own.filter(l=>l.code).map(l=>l.body).sort((a,b)=>a-b),mid=code[Math.floor((code.length-1)/2)];
      if(code.length>3)for(const l of own)if(!l.code)assert((l.stack?l.roof+(l.title?3.4:0):l.height)<=Math.max(4,mid*.81),l.path+' is above the code')
    }
    assert(lots.filter(l=>!l.code).length>=3&&lots.every(l=>l.code||l.stack||!l.title));
    assert(fix.models.length&&fix.models.every(m=>m.height<=world.low+.01));
    // Everything drawn without the files: streets, landmarks, port and far shore.
    const list=outside(links,[{name:'db',image:'postgres:16',size:30,file:'compose.yaml'}]);placePorts(world,list);placeSheds(world,list);
    const bare=sceneMesh([],world,{fixtures:{...fix,spans:[],docks:[],trunks:fix.trunks.map(t=>({...t,rise:4}))},ports:portsFor(world,list),sheds:shedsFor(world,list)});
    let top=0;for(let i=1;i<bare.buffer.length;i+=STRIDE)top=Math.max(top,bare.buffer[i]);
    const tall=Math.max(...lots.filter(l=>l.code).map(l=>l.body));assert(top<=world.low*1.35,'scenery at '+top+' over '+world.low);assert(top<tall)
  }`);
  // Length and what depends on a file both count, and neither moves its lot.
  run(`{
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t)),lines=n=>'const x = 1;\\n'.repeat(n);
    put('src/base/contracts.js',lines(60)+'export const a=1');put('src/base/plain.js',lines(61));put('src/base/long.js',lines(1900));put('src/base/hub.js',lines(900)+'export const b=1');
    for(let i=0;i<40;i++)put('src/use'+i%5+'/f'+i+'.js',"import {a} from '../base/contracts.js';\\nimport {b} from '../base/hub.js';\\n"+lines(80));
    for(let i=0;i<9;i++)put('tests/t'+i+'.test.js',"import '../src/base/plain.js';\\n");
    const world=cityPlan([...files.keys()],files),lots=buildLots(world,[{files}],0),by=p=>lots.find(l=>l.path==='src/base/'+p+'.js');
    assert.equal(by('contracts').weight.users,40);assert(!by('plain').weight?.users);
    assert(by('contracts').body>by('plain').body*1.6&&by('contracts').body<by('hub').body);
    assert(by('long').body>by('contracts').body);assert(by('long').sx/by('long').flat.sx<.85&&by('contracts').sx===by('contracts').flat.sx);
    assert(by('contracts').grand&&!by('long').grand);
    giveTitles(lots);assert(by('hub').title);
    // The users go away. The building shrinks where it stands.
    const alone=new Map([...files].filter(([p])=>!/use/.test(p)));weigh(world,alone,connect(alone));
    const after=buildLots(world,[{files},{files:alone}],1).find(l=>l.path==='src/base/contracts.js');
    assert(after.body<by('contracts').body&&after.x===by('contracts').x&&after.z===by('contracts').z);
    assert(sceneMesh(lots,world,{}).buffer.every(Number.isFinite))
  }`);
  console.log('PASS HTML pages stacked, roof titles, size from length and use, code above everything else');
  // Every bridge design draws cleanly at every size.
  run(`{
    const kinds=Object.entries(city.bridges).filter(([k])=>['read','write','stream'].includes(k)).flatMap(([,list])=>list);
    assert.equal(new Set(kinds).size,kinds.length);
    for(const style of kinds)for(const [far,width,rise] of [[60,3.4,9],[104,6,20],[190,9.6,31]]){
      const m=new Mesh();spanMesh(m,{a:[0,0],b:[20,far],width,rise,style,lift:4,curve:5,api:{llm:true}});
      assert(m.n>2000&&m.raw.subarray(0,m.n).every(Number.isFinite),style);
      assert(city.bridges.paint[style].length>1,style);
      for(let i=0;i<m.n;i+=STRIDE)assert(m.raw[i+1]>-4&&m.raw[i+1]<rise*1.5+12,style+' height');
    }
  }`);
  console.log('PASS islands, bridges, landings, port, model island and growth');
  // Every city follows the same rules, and switching moves nothing.
  run(`{
    const first=city,home=cities['new-york'],near=(a,b)=>Math.abs(a-b)<1e-9;
    assert.equal(Object.keys(cities)[0],'new-york');assert.equal(home.landmark,'liberty');
    for(const [key,c] of Object.entries(cities)){
      for(const k of Object.keys(home))assert(c[k]!==undefined,key+' has no '+k);
      for(const k of ['ground','looks','titles','bridges'])for(const part of Object.keys(home[k]))assert(c[k][part]!==undefined,key+' has no '+k+'.'+part);
      for(const k of Object.keys(home.bridges.paint))assert.equal(c.bridges.paint[k].length,home.bridges.paint[k].length,key+' paint '+k);
      for(const k of ['streets','coast','heights'])assert.equal(c[k],home[k]);
      assert.deepEqual(c.quarters.map(q=>q.suits.join()),home.quarters.map(q=>q.suits.join()));assert.deepEqual(c.eras.map(e=>e.until),home.eras.map(e=>e.until));
      assert.equal(new Set(c.quarters.map(q=>q.color)).size,c.quarters.length);assert(landmarks[c.landmark]);
      const simple=['pyramid','dome','ziggurat','mansard','spire','tank','garden','flat'];
      for(const e of [...c.eras,c.plain]){
        assert(e===c.plain||e.about&&e.name);
        for(const [type,,look] of [...e.tall,...e.middle,...e.low,e.grand])assert(shapes[type]&&c.looks[type]&&c.looks[look||type],key+' '+e.name+' '+type);
        for(const top of Object.keys(e.crowns||c.crowns))assert(crowns[top]||simple.includes(top),key+' crown '+top)
      }
    }
    // A whole project, in each city and back again.
    const files=new Map(),put=(p,t)=>files.set(p,sourceFile(p,t)),ends=['sh','cpp','py','js','ts','rs'];
    for(let i=0;i<150;i++)put('server/part'+i%5+'/f'+i+'.'+ends[i%6],'x = 1\\n'.repeat(20+(i*37)%600));
    const now=new Map(files);for(const i of [1,6,11,16,2])now.set('server/part'+i%5+'/f'+i+'.'+ends[i%6],sourceFile('f','y = 2\\n'.repeat(90)));
    setCity('new-york');frames=[{files,title:'a'},{files:now,title:'b'}];index=1;grid=cityPlan([...files.keys()],files);updateScene();
    const plain=()=>JSON.stringify(lots.map(l=>[l.path,l.x,l.z,l.turn,l.sx,l.sz,l.body,l.status])),was=plain(),bytes=Buffer.from(mesh.buffer.buffer).toString('latin1'),colors=grid.islands[0].plan.boroughs.map(b=>city.quarters.indexOf(b.quarter));
    assert.equal(weather,null);
    for(const key of Object.keys(cities)){
      setCity(key);assert.equal(plain(),was,key+' moved something');assert.deepEqual(grid.islands[0].plan.boroughs.map(b=>city.quarters.indexOf(b.quarter)),colors);
      assert(mesh.buffer.every(Number.isFinite));
      for(const l of lots){
        const m=new Mesh();addBuilding(m,l,false,false,true);let top=0,out=0;
        for(let i=0;i<m.n;i+=STRIDE){assert(Number.isFinite(m.raw[i]+m.raw[i+1]+m.raw[i+2]));top=Math.max(top,m.raw[i+1]);out=Math.max(out,Math.abs(m.raw[i]))}
        // In Gotham every building of some height has gargoyles, known by their eyes.
        if(key==='gotham'&&l.body>=11&&l.file&&!l.file.retired){let eyes=0;for(let i=0;i<m.n;i+=STRIDE)if(Math.floor(m.raw[i+3]/256)===MAT.glow)eyes++;assert(eyes>=100,l.design.type+' '+l.file.style+' has no gargoyles')}
        assert(top<=l.height+2.5,key+' '+l.design.type+' '+l.design.top+' rises '+(top-l.height)+' past its height');assert(out<6.9,key+' '+l.design.type+' is '+out+' wide')
      }
      // One great display in the whole city, clear of the stairs, and it stays put.
      {
        const spots=b=>{const at=[];for(let i=0;i<b.length;i+=3*STRIDE)if(Math.floor(b[i+3]/256)===MAT.screen)at.push(b[i]);return at};
        const on=spots(mesh.buffer);assert.equal(on.length,key==='cyberpunk'?2:0,key+' displays');
        if(on.length){const again=sceneMesh(lots,grid,{night:true,coverage:true});assert.deepEqual(spots(again.buffer),on);const held=lots.filter(l=>l.display);assert.equal(held.length,1);const [l]=held;assert(l.display.y>2&&l.display.y+l.display.tall<l.body+.3&&l.display.wide<=10.01&&!l.file.retired)}
      }
      // Wheels turn and craft fly, over water and under the code, and never jump.
      assert.equal(!!mesh.spin,key==='steampunk');assert.equal(!!mesh.fleet,['steampunk','cyberpunk'].includes(key));
      if(mesh.spin){const {buffer,hubs}=mesh.spin;assert.equal(hubs.length/7,buffer.length/STRIDE);assert(hubs.every(Number.isFinite)&&buffer.every(Number.isFinite));for(let i=0;i<hubs.length;i+=7){const v=i/7*STRIDE;assert(hubs[i+3]&&hubs[i+4]**2+hubs[i+5]**2>.1&&hubs[i+6]>0);assert(Math.hypot(buffer[v]-hubs[i],buffer[v+1]-hubs[i+1],buffer[v+2]-hubs[i+2])<6,'a wheel left its hub')}}
      if(mesh.fleet){
        const [x1,x2,z1,z2]=grid.islands[0].box;let moved=0;
        for(const c of mesh.fleet)for(let t=0;t<400;t+=3.7){
          const p=c.path(t),q=c.path(t+.03),gone=p[4]<.1||q[4]<.1;assert(p.every(Number.isFinite));
          assert(gone||Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<1,key+' craft jumps');if(Math.abs(q[0]-p[0])>.01)moved++;
          assert(p[1]*c.high<lowOf(grid),key+' craft over the code');assert(p[0]<x1||p[0]>x2||p[2]<z1-50,key+' craft over the island or a port');
          assert(p[2]>shoreline(grid.far,p[0]),key+' craft over the far bank')
        }
        assert(moved>100);assert(mesh.fleet.every(c=>c.body.length>20*3*STRIDE),key+' has an empty craft');const a=fleetMesh(mesh,0).buffer.slice(),b=fleetMesh(mesh,5).buffer;assert.equal(a.length,b.length);assert(b.every(Number.isFinite)&&a.some((v,i)=>v!==b[i]))
      }
      if(city.air){
        assert(weather&&!weather.signal);view.resize(900,700);view.camera(openingView(),0,0);
        const air=airMesh(view,weather);assert(air.blend&&air.buffer.length&&air.buffer.every(Number.isFinite),key+' air')
      }
      // The harbor landmark stays under the typical code building.
      if(city.signal){
        assert.equal(weather.signal.borough.key,lots.find(l=>l.path==='server/part1/f1.cpp').borough.key);assert.equal(weather.signal.files,4);assert.equal(weather.signal.lot.borough,weather.signal.borough);
        gotoFrame(0);assert.equal(weather.signal.borough,null);assert.equal(weather.signal.files,0);gotoFrame(1);
        view.resize(900,700);view.camera(openingView(),0,0);const air=airMesh(view,weather);assert(air.blend&&air.buffer.length&&air.buffer.every(Number.isFinite));
        const [x,y,z]=view.project(weather.at.p);assert(z>0&&x>0&&x<900&&y>0&&y<350,'the signal is outside the opening view')
      }
    }
    // In pieces, every building takes its own wheels along, and none are lost.
    for(const key of ['steampunk','cyberpunk']){
      setCity(key);const flat=sceneMesh(lots,grid,layerOptions()),parts=cityPieces(null,lots,grid,layerOptions()),spun=[...parts.pieces.values()].filter(p=>p.spin);
      assert.equal(spun.reduce((n,p)=>n+p.spin.buffer.length,0),flat.spin?.buffer.length||0);assert.equal(parts.fleet.length,flat.fleet.length);
      assert.deepEqual(parts.smoke,flat.smoke);assert.equal(!!parts.beacon,key==='cyberpunk');assert.equal(cityPieces(parts,lots,grid,layerOptions()).drawn,0,key+' draws again for nothing')
    }
    setCity('new-york');assert.equal(Buffer.from(mesh.buffer.buffer).toString('latin1'),bytes,'New York changed');
    setCity('nowhere');setCity('constructor');assert.equal(city,home);setCity(Object.keys(cities).find(k=>cities[k]===first))
  }`);
  console.log('PASS cities: same rules, same plan, and New York unchanged after a switch');
  // The live city: the same picture in pieces, drawn again only where it changed.
  run(`{
    const words=m=>{const n=m.length/24,out=new Array(n);for(let i=0;i<n;i++)out[i]=Buffer.from(m.buffer,m.byteOffset+i*96,96).toString('latin1');return out.sort().join('')};
    const whole=m=>{const all=[...m.pieces.values()],out=new Float32Array(all.reduce((n,p)=>n+p.buffer.length,0));let i=0;for(const p of all){out.set(p.buffer,i);i+=p.buffer.length}return out};
    const keep=Mesh.baked;Mesh.baked=false;openTest();gotoFrame(4);
    const first=cityPieces(null,lots,grid,layerOptions());assert.equal(words(whole(first)),words(sceneMesh(lots,grid,layerOptions()).buffer));settleDown(first);
    const same=cityPieces(first,lots,grid,layerOptions());assert.equal(same.drawn,0);
    // A draft stops when its time is up, and goes on where it was.
    const draft=new Map();let parts=0,done=null;while(!done){parts++;try{done=cityPieces(null,lots,grid,layerOptions(),draft,0)}catch(err){if(err!==later)throw err}}
    assert(parts>5);assert.equal(words(whole(done)),words(whole(first)));
    // One edit: its building shakes, nothing else does, and it comes to rest.
    const path=lots.find(l=>l.file&&!l.stack&&l.code).path,files=new Map(active().files),f=files.get(path);
    files.set(path,sourceFile(path,f.text+'\\n'+f.text));files.delete(lots.find(l=>l.file&&!l.stack&&l.code&&l.path!==path).path);
    frames.push({...active(),files,web:undefined});index=frames.length-1;makeLots();
    const next=cityPieces(first,lots,grid,layerOptions());assert(next.drawn>0&&next.drawn<next.pieces.size/3);
    const now=performance.now();stir(first,next,now);
    assert.deepEqual([...next.moves].filter(([,m])=>m.shake).map(([k])=>k.endsWith(path)),[true]);assert.equal([...next.moves].filter(([,m])=>m.wreck).length,1);assert.equal(next.rubble.size,1);
    assert(moveOn(next,now+300));assert(siteMesh(next,now+300).buffer.every(Number.isFinite));
    for(const t of [900,1700,2600,4000]){moveOn(next,now+t);assert(siteMesh(next,now+t).buffer.every(Number.isFinite))}
    for(let t=0;t<6000;t+=100)moveOn(next,now+t);assert.equal(next.moves.size+next.ghosts.size,0);assert(!moveOn(next,now+6000));siteMesh(next,now+20000);assert.equal(next.rubble.size,0);
    for(const height of [4,16,18,90])for(const t of [0,.1,.3,.5,.9,1]){const lot={...lots[0],height};assert(wreckFallen(lot,t)<=1&&wreckFallen(lot,t)>=wreckFallen(lot,t-.1));assert(Number.isFinite(wreckPose({sway:[0,0]},lot,t,t*900).dy))}
    // Boats sail from place to place over water, and cars keep to the bridge.
    const shores=grid.islands.map(i=>[...coasts(i.plan,-1),...coasts(i.plan,1).reverse()].map(p=>i.at(...p))),from=new Map([...next.harbor.fleet].map(([k,b])=>[k,[b.x,b.z]])),far=new Map();
    for(let t=0;t<400;t+=.1){sailOn(next,t);for(const [k,b] of next.harbor.fleet){if(t%1<.1)assert(!shores.some(q=>inside([b.x,b.z],q)),k+' is on land');if(t%1<.1)assert([...grid.beds.values()].every(q=>bedGap(q,[b.x,b.z])>0),k+' is on a provider\u2019s island');far.set(k,Math.max(far.get(k)||0,Math.hypot(b.x-from.get(k)[0],b.z-from.get(k)[1])))}}
    assert([...far.values()].every(d=>d>40),'a boat stays where it is');
    const s={...grid.islands[0].plan.bridge,key:'x',app:-1,width:6,callers:[['a',[1,2,3]]],ax:0,...gate(grid),lift:2,curve:3};
    const cars=carsMesh(next,{spans:[s]},12,true);assert(cars.buffer.length>0&&cars.buffer.every(Number.isFinite));
    // Nobody drives into anybody, and trucks hold up the cars behind them.
    for(const load of [{car:9,truck:2},{trailer:3,bus:2,van:4,car:20},{car:4}])for(const width of [3.5,8.4]){
      const way=carWay(next.grid,s),lanes=lanesOf([way],width,load,1.4,'a@0');assert(lanes.length&&lanes.every(l=>l.list.length));
      for(const lane of lanes)for(const t of [0,31.7,400]){
        const at=lane.list.map(v=>[((t*lane.pace+v.at)%way.length+way.length)%way.length,rides[v.name].long*v.size]).sort((a,b)=>a[0]-b[0]);
        for(let i=1;i<at.length;i++)assert(at[i][0]-at[i-1][0]>(at[i][1]+at[i-1][1])/2,'two vehicles touch')
      }
      if(load.trailer&&width<6)assert(lanes.some(l=>l.pace<4),'no slow lane');if(width>6&&load.trailer)assert(Math.max(...lanes.map(l=>l.pace))>7,'the fast lane is slow')
    }
    // Trains on one line keep apart, stay on the track and never share one.
    {
      const line={...s,key:'news@0',style:'harp',api:{key:'news'}},way=carWay(next.grid,line),load={train:4},spots=[];
      for(let t=0;t<120;t+=.5){const list=[];trainMesh(new Mesh(),line,load,way,t,false,(x,z)=>{list.push([x,z]);return false});spots.push(list)}
      const n=coachesOf(load),count=spots[0].length/n;assert(Number.isInteger(count)&&count>=1);assert(spots.every(l=>l.every(p=>p.every(Number.isFinite))));
      const m=new Mesh();railMesh(m,line,load,way);trainMesh(m,line,load,way,8,true);assert(m.done().buffer.every(Number.isFinite))
    }
    Mesh.baked=keep;openTest()
  }`);
  console.log('PASS live city: pieces, shaking, sinking, drafts, boats and cars');
}
// Shapes and parts that stand for what the code is built from.
function forms() {
  run(`{
    const keep=Mesh.baked;Mesh.baked=false;const solid=(text,n)=>Array.from({length:n},(_,i)=>text.replaceAll('#',i)).join('\\n'),empty=solid('x# = 1',40);
    const shape=key=>({main:key,parts:[],found:[],pattern:[],units:4,deep:0}),file=sourceFile('src/a.py',empty);
    const lotOf=(made,lines=200,style='',era=eraOf(languageOf('a.py')),id=7)=>{
      const f=sourceFile('src/a.py',solid('x# = 1',lines));f.style=style;const h=bodyOf(f,null),design=designOf(id,h,style,city.quarters[id%city.quarters.length],false,era,made);
      return {path:'src/a.py',file:f,body:h,height:h+design.crown,design,lang:languageOf('a.py'),sx:1,sz:1,x:0,z:0}
    };
    const draw=l=>{const m=new Mesh();addBuilding(m,l,false,false,true);return m};
    const check=(l,name)=>{
      const m=draw(l);let wide=0,top=0;
      for(let i=0;i<m.n;i+=STRIDE){assert(Number.isFinite(m.raw[i]+m.raw[i+1]+m.raw[i+2]),name+' has a bad point');wide=Math.max(wide,Math.abs(m.raw[i]));top=Math.max(top,m.raw[i+1])}
      assert(wide<6.95,name+' leans '+wide+' over the street');assert(top<=l.height+5.5,name+' is '+(top-l.height)+' over its height');return m
    };
    // Every construct, and everything a file can be for, has a body of its own, in every size and for every age of language.
    const bodies=[...constructs.filter(c=>!c.extra),...roles];assert.equal(new Set(bodies.flatMap(c=>city.forms[c.key])).size,bodies.flatMap(c=>city.forms[c.key]).length,'two constructs share a body');
    const plain=new Set(city.eras.flatMap(e=>[...e.tall,...e.middle,...e.low,e.grand]).map(t=>city.spare[t[0]]||t[0]));
    for(const c of bodies){assert(c.body&&(c.part||roles.includes(c)));for(const t of city.forms[c.key]){assert(shapes[t],'no body '+t);assert(!plain.has(t),t+' also stands for nothing')}}
    for(const c of bodies)for(const lines of [3,30,120,500,2500])for(const era of city.eras)for(const id of [1,2,3]){
      const l=lotOf(shape(c.key),lines,'',era,id);assert(city.forms[c.key].includes(l.design.type));check(l,c.key+' '+lines)
    }
    // Every part and pattern shows, on every body, and a plain file has none.
    const more=(a,b)=>a.n-b.n,ways=[...bodies.map(c=>c.key),'plain'];
    for(const main of ways)for(const lines of [60,700]){
      const bare=draw(lotOf(shape(main),lines)).n;
      for(const c of constructs)if(c.key!==main){assert(c.part);const l=lotOf({...shape(main),parts:[c.key]},lines);if(check(l,main+' with '+c.key).n<bare&&!roofParts[c.key])assert.fail(main+' hides '+c.key);if(roofParts[c.key]){const m=draw(l);assert.equal(m.spots.length,1,main+' has no roof for '+c.key)}}
      for(const p of patterns){assert(p.part&&(roofParts[p.key]||signsOfPattern[p.key]),'no sign for '+p.key);check(lotOf({...shape(main),pattern:[[p.key,1]]},lines),main+' with '+p.key)}
      const all=lotOf({...shape(main),parts:constructs.map(c=>c.key).filter(k=>k!==main&&roofParts[k]).slice(0,4)},lines);assert(draw(all).spots.length>=all.design.onRoof.length,main+' has no room');check(all,main+' with four')
    }
    for(const style of ['Observer','Factory','Strategy'])check(lotOf({...shape('queries'),parts:['cache','list','objects']},200,style),style);
    // Only what the code uses is listed, and the panel says what it is.
    const files=new Map([['src/a.py',file],['src/b.py',sourceFile('src/b.py',solid('@lru_cache\\ndef price#(key):\\n    return cache.get(key)',9))],['page.html',sourceFile('page.html','<p>cache</p>')]]),now=active(),had=[now.files,now.forms];
    now.files=files;now.forms=null;
    try{assert.deepEqual(formPlaces().map(p=>[p.key,p.main.length,p.also.length]),[['form:cache',1,0],['form:plain',1,0]]);assert.equal(madeOf('src/b.py',files.get('src/b.py')),'mostly a cache');assert.equal(madeOf('src/a.py',file),'')}
    finally{[now.files,now.forms]=had}
    // Walkways join close files that use each other a lot, and pass no other building.
    const names=['a','b','c','d','e','f','g','h'].map(n=>'src/'+n+'.py'),near=new Map(names.map((p,i)=>[p,sourceFile(p,(i?'from .'+p.replace(names[i],names[i-1]).slice(4,5)+' import go\\n'+'go()\\n'.repeat(5+i*8):'')+solid('x# = 1',150)+'\\ndef go():\\n    return 1\\n')]));
    const web=connect(near),world=cityPlan(names,near,web),lots=buildLots(world,[{files:near}],0,web),walks=walksOf(lots,web);
    assert.equal(web.talk.length,7);assert(walks.length>=2,'no walkways');assert.deepEqual(walksOf(lots,null),[]);
    for(const w of walks){
      const [p,q]=[w.a,w.b].map(k=>lots.find(l=>l.path===k));assert(w.n>=walkFrom&&w.y+w.floors*2<=Math.min(p.body,q.body)+.01&&w.y>3);
      for(const l of lots)if(l!==p&&l!==q&&l.height>w.y)assert(toLine([l.x,l.z],w.one,w.two)>6,'a walkway runs through '+l.path);
      const m=new Mesh();walkMesh(m,w);for(let i=0;i<m.n;i+=STRIDE)assert(toLine([m.raw[i],m.raw[i+2]],w.one,w.two)<1.6,'a walkway points the wrong way')
    }
    const scene=cityPieces(null,lots,world,{walks});assert.equal([...scene.pieces.keys()].filter(k=>k.startsWith('walk ')).length,walks.length);
    Mesh.baked=keep
  }`);
  console.log('PASS constructs: bodies, parts, patterns, walkways and the list');
}
// One building holds the outside libraries, in the park, and only when there are some.
function library() {
  run(`{
    const keep=Mesh.baked;Mesh.baked=false;openTest();
    assert.deepEqual(shelfOf(active()).list.map(b=>b.name+' '+b.users.length),['dayjs 3','jsonwebtoken 1','lodash 1']);assert.equal(shelfOf(active()).list[0].version,'1.11.13');
    const site=sites.library,plan=grid.islands[0].plan;assert(site&&site.count===3&&plan.shelf,'there is no library');
    assert.deepEqual(booksOf('identity/access.js').map(b=>b.name),['jsonwebtoken']);assert.equal(libraryPlaces().length,4);
    // It stays on its own ground, whatever it holds, and a bigger shelf is a bigger building.
    let was=0,parts=-1;const widths=[];
    for(const n of [1,3,12,25,45,65,85,400]){
      const list=Array.from({length:n},(_,i)=>({key:'js:lib'+i,name:'lib'+i,kind:['js','py','go'][i%3],users:Array(1+i%40).fill(['a.js',1])})),p={...placeLibrary(grid,{list}),x:0,z:0,turn:0},m=new Mesh();libraryMesh(m,p);
      let wide=0,deep=0,top=0;for(let i=0;i<m.n;i+=STRIDE){for(let k=0;k<STRIDE;k++)assert(Number.isFinite(m.raw[i+k]),'a bad point');const [l,r,b,f]=p.room,x=m.raw[i]/p.sx,z=m.raw[i+2]/p.sz;wide=Math.max(wide,l-x,x-r);deep=Math.max(deep,b-z,z-f);top=Math.max(top,m.raw[i+1])}
      assert(wide<=.3&&deep<=.3,n+' books reach '+[wide,deep]);assert(top<=p.height+3*p.sx&&(n>12||top>was),n+' books are '+top+' high');was=top;assert(m.n/STRIDE/3<12000);
      // One more part at every 20: right, left, back and top.
      assert.equal(p.tier,Math.min(4,Math.floor(Math.min(100,n)/20)));if(p.tier>parts)widths.push([p.room[1]-p.room[0],p.room[3]-p.room[2],p.top]);parts=p.tier;
      const inside=new Mesh(),real=tree;let under=0;tree=(m,x,z)=>{if(onShelf(plan,x,z))under++};try{park(inside,plan,randomStream(n))}finally{tree=real}assert.equal(under,0,n+' books stand on a tree')
    }
    assert(widths[1][0]>widths[0][0]&&widths[2][0]>widths[1][0]&&widths[3][1]>widths[2][1]&&widths[4][2]>0&&!widths[3][2],'parts '+JSON.stringify(widths));placeLibrary(grid,shelfOf(active()));
    // No tree, car or later building stands on it.
    for(const c of plan.shelf.cells)assert(c.area===plan.park&&!c.lot);
    const trees=new Mesh(),real=tree;let inside=0;tree=(m,x,z)=>{if(onShelf(plan,x,z))inside++};try{park(trees,plan,randomStream(5))}finally{tree=real}assert.equal(inside,0);
    const scene=cityPieces(null,lots,grid,layerOptions());assert(scene.pieces.has('library'));
    // Without libraries the place is a park again.
    const grown=plan.grown;assert.equal(placeLibrary(grid,{list:[]}),null);assert(!plan.shelf&&plan.grown===grown+1&&!grid.library);assert(!cityPieces(null,lots,grid,{...layerOptions(),library:null}).pieces.has('library'));
    Mesh.baked=keep;openTest()
  }`);
  console.log('PASS library: the building, its place in the park and its books');
}
// Bridges without an island of their own are shared between the shores, and
// every car has a road under it.
function roads() {
  run(`{
    const files=new Map();for(let i=0;i<9;i++)files.set('api/r'+i+'.py',sourceFile('api/r'+i+'.py',"from fastapi import APIRouter\\nrouter=APIRouter(prefix='/api/v1/thing"+i+"')\\n@router.get('/a')\\ndef a():\\n  return 1\\n"+'x=1\\n'.repeat(20+i*9)));
    for(let i=0;i<50;i++)files.set('lib/f'+i+'.py',sourceFile('lib/f'+i+'.py','y=2\\n'.repeat(10+i*3)));
    const links=connect(files),world=cityPlan([...files.keys()],files,links),fix=fixtures(world,links),on=s=>fix.spans.filter(p=>p.side===s).sort((a,b)=>a.a[0]-b.a[0]);
    assert.equal(fix.spans.length,9);assert.equal(Math.abs(on(1).length-on(-1).length),1,'bridges are not shared out');
    const main=world.islands[0],far=farLine(world);
    for(const s of on(1))assert(s.b[1]>main.box[3]);for(const s of on(-1)){assert(s.b[1]<main.box[2]);assert(Math.abs(s.b[1]-shoreline(far,s.b[0]))<.01,'a bridge misses the mainland')}
    // Evenly: no gap is much wider than the rest.
    for(const side of [1,-1]){const at=on(side).map(s=>s.a[0]),gaps=at.slice(1).map((x,i)=>x-at[i]);assert(Math.max(...gaps)<Math.min(...gaps)*2.6,'gaps '+gaps.map(Math.round))}
    for(const s of fix.spans)for(const w of carWays(world,s))for(let d=0;d<w.length;d+=.9){
      const [,,,,half]=pointOn(w,d);for(const lane of s.width>6.4?[s.width*.35,s.width*.14]:[Math.min(s.width*.24,1.3)])assert(laneAt(lane,half,s.width/2)+.7<=Math.max(half,streetHalf)+.05,'a car leaves the road')
    }
    // Parked cars: in a street, on the avenue, the waterfront or the diagonal.
    const real=car;let cars=[];car=(m,x,z,t)=>{if(x)cars.push([x,z]);real(m,x,z,t)};
    try{for(const isle of world.islands){
      const plan=isle.plan,ways=roadsOf(isle,fix.spans);cars=[];groundMesh(new Mesh(),isle,randomStream(4),true,{ui:false,quiet:[],streets:[],roads:ways,clear:()=>true});assert(cars.length>5);
      for(const [x,z] of cars){const b=plan.blocks.find(b=>x>=b.left&&x<=b.right),j=Array.from({length:b.north+b.south+1},(_,k)=>k-b.north).find(j=>Math.abs(z-rowLine(j))<(j?1:1.9));assert(j!==undefined,'a car off the street');if(j)assert(!(cellAt(plan,b.i,j)?.area===plan.park&&cellAt(plan,b.i,j-1)?.area===plan.park),'a car in the park')}
    }}finally{car=real}
    // With no API at all there is one on each shore.
    const a=gate(grid),b=gate(grid,-1);assert(a.b[1]>a.a[1]&&b.b[1]<b.a[1]);assert(cityPieces(null,lots,grid,layerOptions()).pieces.has('gate north'))
  }`);
  console.log('PASS roads: shared bridges, and every car on a street');
}
check().then(forms).then(library).then(roads).catch(error => { console.error(error); process.exitCode = 1; });
