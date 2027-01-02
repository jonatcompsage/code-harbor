'use strict';
// The realistic city: each of its buildings, vehicles and landmarks, and the order in
// which its pictures are drawn. Here the graphics card only counts.
const assert = require('node:assert/strict');
const { run, env } = require('./test-scene.cjs')();
run('var testProject=' + require('./test-project.cjs'));

function buildings() {
  run(`{
    setCity('realistic');Mesh.detailed=true;
    const Q=city.quarters,sizes={low:[3.7,7,10.5],middle:[11.5,17,24],tall:[25.5,40,66,90]},used=new Set(),tops=new Set(),trouble=[];
    assert.deepEqual(Q.map(q=>q.name),['Manhattan','Brooklyn','Queens','The Bronx','Staten Island']);assert(Object.keys(bodyKinds).length>=20);
    assert.deepEqual(new Set(Q.flatMap(q=>q.suits)),new Set(cities['new-york'].quarters.flatMap(q=>q.suits)),'a purpose that no district suits');
    for(const q of Q)for(const size of Object.keys(sizes))for(const [k] of q[size])assert(bodies[k]&&bodyKinds[k],q.name+' wants '+k);
    const key=v=>v.toFixed(2),boxOf=m=>{let high=0,wide=0,deep=0,front=0,sound=true;for(let k=0;k<m.n;k+=STRIDE){const [x,y,z,a,b,c]=m.raw.subarray(k,k+6);sound&&=Number.isFinite(x+y+z+a+b+c)&&a>=0&&b>=0&&c>=0&&b/256<recipes.count;high=Math.max(high,y);wide=Math.max(wide,Math.abs(x));deep=Math.max(deep,-z);front=Math.max(front,z)}return {high,wide,deep,front,sound}};
    let id=1,most=0;
    for(const type of Object.keys(bodyKinds)){
      const wanted=Object.keys(sizes).filter(s=>Q.some(q=>q[s].some(([k])=>k===type)));assert(wanted.length,type+' is never built');
      for(const size of wanted)for(const h of sizes[size])for(let n=0;n<14;n++)for(const rich of [true,false]){
        const q=Q.find(q=>q[size].some(([k])=>k===type)),era=city.eras[n%city.eras.length];let d,tries=0;
        do d=realDesign(id++,h,'',{...q,[size]:q[size].filter(([k])=>k===type)},n%5===0,era,{main:'plain',parts:[],pattern:[],units:n});while(d.type!==type&&tries++<200);
        if(d.type!==type)continue;used.add(type);tops.add(d.top);
        for(const cover of rich?[null,true,false]:[null]){
          const m=new Mesh();addBuilding(m,{file:sourceFile('a.js','if(a){}\\n'.repeat(n*3)),body:h,height:h+d.crown,cover:!!cover,design:d,path:'a.js',lang:languageOf('a.js'),sx:1,sz:1},cover!==null,false,rich);
          const b=boxOf(m),tri=m.n/STRIDE/3;most=Math.max(most,tri);
          if(!b.sound||b.wide>=6.95||b.deep>=6.8||b.front>=7.3||b.high>h+d.crown+2.5||!m.deck||m.seed||m.own||tri>6000)trouble.push([type,d.top,h,rich,b.sound,'wide '+key(b.wide),'deep '+key(b.deep),'front '+key(b.front),'over '+key(b.high-h-d.crown),Math.round(tri)+' triangles'].join(' '))
        }
      }
    }
    assert(!trouble.length,trouble.length+' do not fit:\\n'+trouble.slice(0,30).join('\\n'));
    assert.deepEqual([...used].sort(),Object.keys(bodyKinds).sort());assert(tops.size>=8,[...tops].join());globalThis.told=[used.size,tops.size,Math.round(most)];
  }`);
  const [bodies, tops, most] = env.told;
  console.log(`PASS realistic buildings: ${bodies} bodies and ${tops} tops, all inside their lots, at most ${most} triangles`);
}

function variety() {
  run(`{
    setCity('realistic');Mesh.detailed=true;
    const seen=new Map(),q=city.quarters,draw=(id,h)=>{const d=realDesign(id,h,'',q[id%5],false,city.eras[id%city.eras.length],null),m=new Mesh();addBuilding(m,{file:sourceFile('a.js','x\\n'),body:h,design:d,path:'a.js',lang:languageOf('a.js'),sx:1,sz:1},false,false,true);return m};
    // The number of the building itself is left out, or every one would differ by that alone.
    const print=m=>{let a=7,b=11;for(let k=0;k<m.n;k++){const v=k%STRIDE===5?m.raw[k]%256:m.raw[k];a=(Math.imul(a,31)+Math.round(v*100))|0;b=(Math.imul(b,37)+Math.round(v*100))|0}return m.n+' '+a+' '+b};
    let copies=0;for(let i=0;i<3000;i++){const id=streetSeed('src/part'+i%40+'/file'+i+'.js'),p=print(draw(id,3.6+i%61));if(seen.has(p))copies++;seen.set(p,i)}
    assert(copies<=3,copies+' copies among 3,000');assert(recipes.count<recipes.rows,'the table of walls is full');
    // Old languages lean to masonry, new ones to glass and steel, in every district.
    const first=city.eras[0],last_=city.eras.at(-1);for(const d of q)for(const h of [16,40]){const old=e=>{let n=0;for(let i=0;i<400;i++)n+=!!bodyKinds[realDesign(i*7919+h,h,'',d,false,e,null).type].old;return n/400},a=old(first),b=old(last_);if(a>0&&a<1)assert(a>b+.05,d.name+' at '+h+': '+[a,b])}
    for(let i=0;i<60;i++)assert.equal(print(draw(i*977,5+i)),print(draw(i*977,5+i)),'a building changes by itself');globalThis.told=[seen.size,recipes.count]
  }`);
  console.log(`PASS realistic variety: ${env.told[0]} different buildings among 3,000, from ${env.told[1]} kinds of wall`);
}

function things() {
  run(`{
    setCity('realistic');Mesh.detailed=true;
    const sound=(m,name,least)=>{assert(m.n/STRIDE/3>=least,name+' has '+m.n/STRIDE/3+' triangles');for(let k=0;k<m.n;k++)assert(Number.isFinite(m.raw[k]),name)};
    for(const name of Object.keys(realRides))for(const lit of [false,true]){const m=new Mesh();realRides[name](m,0x335577,lit);sound(m,name,60);for(let k=0;k<m.n;k+=STRIDE)assert(m.raw[k+1]>-.1&&Math.abs(m.raw[k+2])<1.6&&Math.abs(m.raw[k])<6,name+' is too large')}
    const taxi=new Mesh();rides[city.ownCar.ride].draw(taxi,city.ownCar.tint,true);sound(taxi,'taxi',60);
    for(let i=0;i<30;i++){const m=new Mesh();realCar(m,0,0,pickOf(city.cabs,i/30));sound(m,'parked car',20)}
    const boats=new Set();for(const [k,tint] of [[1,0xd8581c],[1.6,0xd8581c],[.7,0xe9e6dd],[.7,0xd06050],[.6,0x35608c]]){const m=new Mesh();realBoat(m,k,tint);sound(m,'boat',40);boats.add(m.n);let end=0,low=9;for(let i=0;i<m.n;i+=STRIDE){end=Math.max(end,Math.abs(m.raw[i]));low=Math.min(low,m.raw[i+1])}assert(end<8.2*k&&low<-1.9,'a boat is '+end+' long')}assert(boats.size>=3,'one kind of boat');
    const marks=new Set();for(const name of ['shop','bank','river','atlas','delta','otter','pixel','quill']){projectName=name;const a=new Mesh(),b=new Mesh();landmarks.keepsake(a,0,0);landmarks.keepsake(b,0,0);sound(a,'landmark',200);assert.equal(a.n,b.n);marks.add(a.n)}assert(marks.size>=3,'every project has the same landmark');
    // It opens first where it can be drawn, New York where it can't, and a pick is kept.
    {const real=view.real;view.real={};assert.equal(firstCity(null),'realistic');assert.equal(firstCity('new-york'),'new-york');assert.equal(firstCity('gone'),'realistic');view.real=null;assert.equal(firstCity(null),'new-york');assert.equal(firstCity('gotham'),'gotham');view.real=real}
    // The old cities never get any of this.
    for(const k of Object.keys(cities))if(k!=='realistic')assert(!cities[k].real,k)
  }`);
  console.log('PASS realistic vehicles, boats and a landmark for each project');
}

// Masts, cell towers and small antennas: every kind sound, none too wide, and a city full of different ones.
function aerials() {
  run(`{
    setCity('realistic');Mesh.detailed=true;const box=m=>{let wide=0,high=0,low=Infinity;for(let k=0;k<m.n;k+=STRIDE){for(let j=0;j<8;j++)assert(Number.isFinite(m.raw[k+j]));wide=Math.max(wide,Math.abs(m.raw[k]),Math.abs(m.raw[k+2]));high=Math.max(high,m.raw[k+1]);low=Math.min(low,m.raw[k+1])}return {wide,high,low,tri:m.n/STRIDE/3}};
    const small=Object.keys(antennas.kinds),tall=Object.keys(antennas.towers);assert(small.length>=12&&tall.length>=7);
    for(const k of small)for(const h of [.5,1.4,3])for(const a of [0,2,4]){const m=new Mesh();antennas.kinds[k](m,[0,0,0],a,h,0xe4e4df);const b=box(m);assert(b.tri>=20&&b.tri<420&&b.wide<1.1&&b.high<h+.5&&b.low>-.25,k+' '+JSON.stringify([h,b]))}
    const kinds=new Set(),paints=new Set(),hues=new Set();for(let i=0;i<300;i++){const m=new Mesh();kinds.add(antennas.mast(m,i*977+5,0,0,4+i%5,20));const b=box(m);assert(b.wide<1.75&&b.high<20+11.5&&b.low>20&&b.tri<2600,JSON.stringify(b));let sum=0;for(let k=Math.floor(m.n*.3);k<m.n;k++)sum=(Math.imul(sum,31)+Math.round(m.raw[k]*50))|0;paints.add(sum);{const red=new Set();for(let k=0;k<m.n;k+=STRIDE)red.add(m.raw[k+3]%256*65536+m.raw[k+4]%256*256+m.raw[k+5]%256);for(const c of red)hues.add(c)}const g=new Mesh();antennas.onGround(g,i*31,0,0);const c=box(g);assert(c.wide<1.75&&c.high<14&&c.low>0,JSON.stringify(c))}
    assert.deepEqual([...kinds].sort(),tall.sort());assert(paints.size>290,'masts are alike');assert(hues.size>30,hues.size+' colors');
    // A file that publishes or subscribes always has a tall one, inside its lot. Other roofs stay lower.
    let dressed=0,most=0;for(let i=0;i<400;i++)for(const style of ['Observer','']){const h=4+i%60,id=streetSeed('a/b'+i+'.js'),d=realDesign(id,h,style,city.quarters[i%5],false,city.eras[i%city.eras.length],null),lot={file:{...sourceFile('a.js','x\\n'),style},body:h,design:d,path:'a.js',lang:languageOf('a.js'),sx:1,sz:1},m=new Mesh();addBuilding(m,lot,false,false,true);const b=box(m);most=Math.max(most,b.tri);
      assert(b.high<=h+d.crown+2.5,d.type+' '+d.top+' '+style+' '+[b.high,h,d.crown]);for(let k=0;k<m.n;k+=STRIDE)assert(Math.abs(m.raw[k])<6.95&&m.raw[k+2]>-6.8&&m.raw[k+2]<7.3,d.type+' leaves its lot');if(style)assert(b.high>h+8,'no mast on '+d.type);
      else{const plain=new Mesh();plain.deck=m.deck;antennas.dress(plain,lot,true,0);dressed+=plain.n>0;const busy=new Mesh();busy.deck=m.deck;antennas.dress(busy,{...lot,services:[{}]},true,0);assert.equal(busy.n,0,'an antenna stands on the color of a service')}}
    assert(dressed>100&&dressed<330,dressed+' of 400 roofs have antennas');assert(most<6000,most+' triangles');globalThis.told=[small.length,tall.length,dressed]
  }`);
  const [small, tall, roofs] = env.told;
  console.log(`PASS realistic antennas: ${small} small kinds on ${roofs} of 400 roofs, and ${tall} kinds of mast and cell tower`);
}

// The ride on the ferry: always on the open end of the deck, and never with a jump.
function deck() {
  run(`{
    const sample=testProject();source='snapshot';timeline.reset(sample.frames,4);grid=cityPlan(sample.paths,active().files);updateScene();
    const box=grid.islands[0].box,mid=[(box[0]+box[1])/2,(box[2]+box[3])/2],k=1.25,f={},piece={pose:{dy:0}};let was=null,ends=new Set();
    for(let i=0;i<6000;i++){
      const a=i/6000*Math.PI*6,b={k,x:mid[0]+Math.cos(a*.5)*200,z:mid[1]+Math.sin(a*.5)*200,turn:a*1.5+1},at=deckView({piece,b},f);if(f.place!==f.end)f.place=clamp(f.place+Math.sign(f.end-f.place)*.018,-1,1);ends.add(f.end);
      const eye=add(at.target,[Math.sin(at.az)*Math.cos(at.el)*at.dist,Math.sin(at.el)*at.dist,Math.cos(at.az)*Math.cos(at.el)*at.dist]),dx=eye[0]-b.x,dz=eye[2]-b.z,u=(dx*Math.cos(b.turn)+dz*Math.sin(b.turn))/k,v=(dz*Math.cos(b.turn)-dx*Math.sin(b.turn))/k;
      assert(Math.abs(u)<6.2&&Math.abs(v)<1.75,'off the deck at '+[u,v]);if(Math.abs(f.place)===1)assert(Math.abs(u)>5.16||Math.abs(v)>.86,'inside the pilot house at '+[u,v]);
      if(was)assert(Math.hypot(...sub(eye,was))<1.2,'the ride jumps');was=eye;
      view.camera(at,0,0);const [x,,d]=view.project([mid[0],5,mid[1]]);assert(d>0&&Math.abs(x-view.cx)<view.w*.1,'the city is out of view')
    }
    assert.equal(ends.size,2);setCity('new-york');assert($('deck').hidden);board();assert.equal(flight,null);setCity('realistic');assert(!$('deck').hidden)
  }`);
  console.log('PASS realistic ferry ride: on the open deck, the skyline in view, and no jumps');
}

// Every state of the camera, in every light, without a wrong name on the way to the card.
function pictures() {
  const calls = new Map(), made = new Map();
  const gl = new Proxy({}, { get(own, name) {
    if (name in own) return own[name];
    if (/^[A-Z]/.test(name)) return name === 'NO_ERROR' ? 0 : name.length * 131 + name.charCodeAt(0) + name.charCodeAt(name.length - 1) * 7;
    return (...a) => {
      calls.set(name, (calls.get(name) || 0) + 1);
      if (/^(create|delete)/.test(name)) { const kind = name.slice(6); made.set(kind, (made.get(kind) || 0) + (name[0] === 'c' ? 1 : -1)); }
      if (/^create|^getUniformLocation|^getExtension/.test(name)) return { name: a[1] || name };
      if (name === 'getParameter') return a[0] === undefined ? 0 : 4096; if (name === 'getProgramParameter') return a[1] === gl.ACTIVE_UNIFORMS || a[1] === gl.ACTIVE_ATTRIBUTES ? 0 : true; if (name === 'getShaderParameter') return true;
      if (name === 'getQueryParameter') return a[1] === gl.QUERY_RESULT_AVAILABLE ? true : 9e6; if (/^(check|getError)/.test(name)) return name === 'getError' ? 0 : gl.FRAMEBUFFER_COMPLETE;
      if (/InfoLog/.test(name)) return ''; if (/^uniform/.test(name)) assert(a.slice(1).every(v => v != null && (typeof v !== 'number' || Number.isFinite(v))), name + ' of ' + a[0]?.name);
      if (name === 'drawArrays') assert(a[1] >= 0 && a[2] >= 0 && Number.isInteger(a[1]) && a[2] % 3 === 0, 'drawArrays ' + a.slice(1));
    };
  } });
  env.fake = gl;
  const told = JSON.parse(run(`(()=>{
    const plain=Lighting.fits({getExtension:()=>null});assert.equal(plain,false);assert(Lighting.fits(fake));
    const v=view,was={gl:v.gl,real:v.real};const out={};
    const shown={gl:fake,W:960,H:600,w:960,h:600,clock:1,shadeSize:4096,shade:{},shadeTarget:{},caster:{p:{},at:{}},pages:[],spun:new Set(),range:120,eye:[0,60,160],right:[1,0,0],up:[0,.94,-.34],back:[0,.34,.94],f:700,cx:480,cy:300,link:()=>({p:{},at:new Proxy({},{get:(_,name)=>typeof name==='string'?{name}:undefined})}),bind(){},stock(){},stockedPieces:()=>[]};
    const real=new Lighting(shown),scene={bounds:[-90,90,-90,90,60],pieces:new Map(),buffer:new Float32Array(0)},light=city.light;
    const go=(name,night,survey,sharpest,times)=>{real.survey=survey;shown.sharpest=sharpest;for(let i=0;i<times;i++)real.draw([scene,,,,,,null].filter(x=>x!==undefined),night,light);out[name]={rest:real.rest,more:real.refining}};
    go('moving',false,false,false,3);real.since=-1e4;go('resting',false,false,false,70);go('night',true,false,false,2);go('survey',false,true,false,2);go('photo',false,false,true,1);shown.W=1200;go('sized',false,false,false,2);shown.W=800;go('again',false,false,false,2);{const H=shown.H;shown.W=shown.H=1;go('no size yet',false,false,false,2);shown.W=800;shown.H=H}
    out.sets=real.sets.size;out.stats=Object.keys(real.stats);assert(real.stats.card>0);return JSON.stringify(out)
  })()`));
  assert(told.moving.more && told.moving.rest === 0, 'it averages while the view moves'); assert(!told.resting.more && told.resting.rest >= 64, 'it never comes to rest ' + JSON.stringify(told));
  assert(told.night.more && told.survey.more); assert(told.sets <= 2, 'pictures of old sizes are kept'); assert((calls.get('drawArrays') || 0) > 500);
  console.log(`PASS realistic pictures: moving, resting, night, coverage and photo, ${calls.get('drawArrays')} passes`);
}

// Each part stands alone, so they can run at the same time: node tests/realistic-test.cjs variety
const parts = { buildings, variety, things, aerials, deck, pictures }, wanted = process.argv.slice(2);
for (const name of wanted.length ? wanted : Object.keys(parts)) parts[name]();
