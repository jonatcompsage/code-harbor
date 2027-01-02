'use strict';
// Life in the harbor. Boats sail from one landing to another and wait there a
// while, and cars cross every bridge. Both are scenery with one meaning: a
// bridge has more cars the more often its API is called in the code.

// Where a boat may sail, as a grid of squares. 0 is land, a pier or a bridge,
// 1 is open water, and 6 is close to a shore, which is used only to get away.
const square=12;
function seaMap(world){
  const home=world.islands[0],x1=world.minX-60,x2=world.maxX+190,z1=home.box[2]-90,z2=world.maxZ+(world.solo?70:130);
  const w=Math.ceil((x2-x1)/square),h=Math.ceil((z2-z1)/square),cost=new Uint8Array(w*h).fill(1);
  const near=(x,z,r,v)=>{
    for(let j=Math.max(0,Math.floor((z-r-z1)/square));j<=Math.min(h-1,(z+r-z1)/square);j++)for(let i=Math.max(0,Math.floor((x-r-x1)/square));i<=Math.min(w-1,(x+r-x1)/square);i++){
      const k=j*w+i;if(cost[k]&&Math.hypot(x1+(i+.5)*square-x,z1+(j+.5)*square-z)<r)cost[k]=v
    }
  };
  const along=(points,r,v)=>{for(const p of dense(points,9))near(p[0],p[1],r,v)};
  const coast=isle=>[...coasts(isle.plan,-1),...coasts(isle.plan,1).reverse()].map(p=>isle.at(...p)),rings=world.islands.map(coast);
  for(const ring of rings)along(ring,36,6);
  for(const line of [world.far,world.near])if(line)along(line,40,0);
  for(const ring of rings){
    along(ring,17,0);
    for(let j=0;j<h;j++){
      const z=z1+(j+.5)*square,cuts=[];
      ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];if((b>z)!==(d>z))cuts.push(a+(z-b)/(d-b)*(c-a))});
      cuts.sort((a,b)=>a-b);
      for(let n=0;n+1<cuts.length;n+=2)for(let i=Math.max(0,Math.ceil((cuts[n]-x1)/square-.5));i<w&&x1+(i+.5)*square<cuts[n+1];i++)cost[j*w+i]=0
    }
  }
  // Nothing sails through a bridge, a landing, a terminal or the models' island.
  for(const s of world.spans.values())if(s.a&&s.b)along([s.a,s.b],11,0);
  for(const d of world.docks.values())if(d.a)along([d.a,[d.a[0]+d.out[0]*30,d.a[1]+d.out[1]*30]],11,0);
  for(const g of gatesOf(world))along([g.a,g.b],11,0);
  for(const n of world.necks.values())along(Array.from({length:9},(_,i)=>landPoint(n,i/8).slice(0,2)),n.wide/2+9,0);
  const beds=[...world.beds?.values()||[]],used=beds.filter(b=>b.bridged),[tx,tz]=home.at(home.plan.maxX,0),isle=used.length?[tx+44,tz-62]:[tx+30,tz+46];
  for(const b of used)along([b.a,[b.x,b.z]],14,0);
  for(const b of beds)along([bedSpot(b,b.length*.28,0),bedSpot(b,b.length*.72,0)],Math.max(b.deep,b.length*.3)*1.12+7,0);
  near(...isle,18,0);
  const ports=[...(world.ports||new Map()).values()];
  for(const p of ports){near(p.x,p.z,p.R+8,0);along([p.shore,[p.x,p.z]],11,0);for(const a of p.anchors||[])near(a.x,a.z,a.l*.55+8,0)}
  // The largest stretch of connected water.
  const part=new Int32Array(w*h);let parts=0,main=0,most=0;
  for(let k=0;k<cost.length;k++)if(cost[k]&&!part[k]){
    const list=[k];part[k]=++parts;
    for(let n=0;n<list.length;n++){const c=list[n],i=c%w;for(const q of [i?c-1:-1,i<w-1?c+1:-1,c-w,c+w])if(q>=0&&q<cost.length&&cost[q]&&!part[q]){part[q]=parts;list.push(q)}}
    if(list.length>most){most=list.length;main=parts}
  }
  const map={x1,z1,w,h,cost,part,main,stops:[]};
  // Landings: each terminal, the monument, the models, every stretch of shore
  // and the open sea at both ends.
  const stop=(x,z,kind)=>{const k=openAt(map,x,z,70);if(k>=0&&!map.stops.some(s=>s.k===k))map.stops.push({k,kind})};
  for(const p of ports)for(const a of [.9,-.9])stop(p.x+Math.cos(p.turn+a)*(p.R+22),p.z+Math.sin(p.turn+a)*(p.R+22),'terminal');
  stop(isle[0]+26,isle[1]-14,'monument');for(const b of used)stop(...bedSpot(b,b.length+26,0),'models');
  world.islands.forEach((i,n)=>{const ring=rings[n],[a,b,c,d]=i.box,x=(a+b)/2,z=(c+d)/2;for(const t of [.06,.2,.36,.52,.68,.84]){const p=ring[Math.floor(ring.length*t)],l=Math.hypot(p[0]-x,p[1]-z)||1;stop(p[0]+(p[0]-x)/l*30,p[1]+(p[1]-z)/l*42,'shore')}});
  stop(x2-16,(home.box[2]+home.box[3])/2+30,'sea');stop(x2-30,z2-40,'sea');stop(x1+20,z2-30,'sea');
  return map
}
const spotAt=(map,k)=>[map.x1+(k%map.w+.5)*square,map.z1+(Math.floor(k/map.w)+.5)*square];
// The nearest square of the main water, or -1.
function openAt(map,x,z,reach=Infinity){
  let best=-1,least=reach;
  const {w,h,x1,z1}=map,a=clamp(Math.floor((x-x1)/square),0,w-1),b=clamp(Math.floor((z-z1)/square),0,h-1);
  for(let r=0;r<Math.max(w,h)&&(best<0?(r-1)*square<least:r*square<least+square);r++)for(let j=b-r;j<=b+r;j++)for(let i=a-r;i<=a+r;i+=Math.abs(j-b)===r?1:2*r||1){
    if(i<0||j<0||i>=w||j>=h||map.part[j*w+i]!==map.main||map.cost[j*w+i]!==1)continue;
    const [u,v]=spotAt(map,j*w+i),d=Math.hypot(u-x,v-z);if(d<least){least=d;best=j*w+i}
  }
  return best
}
// The shortest way over water, then pulled straight and rounded at its corners.
function course(map,from,to){
  const {w,h,cost}=map,[gx,gz]=spotAt(map,to),start=openAt(map,...from);if(start<0)return null;
  const so=new Float32Array(w*h).fill(Infinity),by=new Int32Array(w*h).fill(-1),heap=[],guess=k=>{const i=k%w,j=Math.floor(k/w),a=Math.abs(i-to%w),b=Math.abs(j-Math.floor(to/w));return Math.max(a,b)+.414*Math.min(a,b)};
  const add=(k,f)=>{let n=heap.push([f,k])-1;while(n){const u=n-1>>1;if(heap[u][0]<=heap[n][0])break;[heap[u],heap[n]]=[heap[n],heap[u]];n=u}};
  const take=()=>{const top=heap[0],end=heap.pop();if(heap.length){heap[0]=end;for(let n=0;;){let c=2*n+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[n][0]<=heap[c][0])break;[heap[n],heap[c]]=[heap[c],heap[n]];n=c}}return top[1]};
  so[start]=0;add(start,0);
  while(heap.length){
    const k=take();if(k===to)break;const i=k%w,j=Math.floor(k/w);
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
      if(!a&&!b||i+a<0||i+a>=w||j+b<0||j+b>=h)continue;
      const q=k+a+b*w;if(!cost[q]||a&&b&&(!cost[k+a]||!cost[k+b*w]))continue;
      const g=so[k]+(a&&b?1.414:1)*cost[q];if(g<so[q]-1e-4){so[q]=g;by[q]=k;add(q,g+guess(q))}
    }
  }
  if(so[to]===Infinity)return null;
  const cells=[];for(let k=to;k>=0;k=by[k])cells.push(spotAt(map,k));cells.reverse();cells[0]=from;cells[cells.length-1]=[gx,gz];
  const clear=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/5);for(let t=0;t<=n;t++){const i=Math.floor((p[0]+(q[0]-p[0])*t/n-map.x1)/square),j=Math.floor((p[1]+(q[1]-p[1])*t/n-map.z1)/square);if(cost[j*w+i]!==1)return false}return true};
  let line=[cells[0]];
  for(let i=0;i<cells.length-1;){let j=Math.min(cells.length-1,i+40);while(j>i+1&&!clear(cells[i],cells[j]))j--;line.push(cells[j]);i=j}
  line=dense(line,30);
  for(let n=0;n<3;n++)line=[line[0],...line.slice(1).flatMap((q,i)=>{const p=line[i];return [[p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75]]}),line.at(-1)];
  return walk(line)
}
function pointOn(way,d){
  const {edges,length}=way;d=clamp(d,0,length);let a=0,b=edges.length-1;
  while(a<b){const c=a+b>>1;if(d<=edges[c].from+edges[c].size)b=c;else a=c+1}
  const e=edges[a],f=(d-e.from)/e.size;
  return [e.a[0]+(e.b[0]-e.a[0])*f,e.a[1]+(e.b[1]-e.a[1])*f,Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0]),(e.a[2]||0)*(1-f)+(e.b[2]||0)*f,(e.a[3]??99)*(1-f)+(e.b[3]??99)*f]
}

// The boats of a city. They keep their place and heading when it is redrawn, and
// look for a new way when the water around them has changed.
function launch(scene){
  const {harbor,grid:world}=scene,fleet=harbor.fleet??=new Map();
  const sign=JSON.stringify([world.islands.map(i=>[i.plan.mark,i.plan.blocks.length,i.dx,i.dz]),[...world.spans.values(),...world.necks.values()].map(s=>[s.a,s.b]),[...(world.ports||new Map()).values()].map(p=>[p.x,p.z,p.anchors?.length]),world.docks.size,[...world.beds?.values()||[]].map(b=>[b.x,b.z,b.length,b.bridged])]);
  if(harbor.sign!==sign){harbor.sign=sign;harbor.map=null;for(const b of fleet.values())b.way=null}
  for(const key of fleet.keys())if(!scene.pieces.has(key))fleet.delete(key);
  if(!fleet.size)harbor.map=seaMap(world);
  for(const [key,piece] of scene.pieces){
    const sail=scene.spots.get(key)?.sail;if(!sail)continue;
    piece.sail=sail;
    if(!fleet.has(key)){
      const k=harbor.map?openAt(harbor.map,sail.x,sail.z):-1,[x,z]=k>=0?spotAt(harbor.map,k):[sail.x,sail.z];
      fleet.set(key,{x,z,turn:sail.turn,k:sail.k,speed:0,wait:0,trips:0,way:null})
    }
    afloat(piece,fleet.get(key),0)
  }
}
function afloat(piece,b,clock){
  const a=piece.home;
  piece.pose={x:a.x,z:a.z,dx:b.x-a.x,dz:b.z-a.z,turn:b.turn-a.turn,up:1,dy:.09*b.k*Math.sin(clock*1.1+b.k*40),sway:[0,0],wash:clamp(b.speed/3,0,1)}
}
const nextStop=(map,fleet,b,key)=>{
  const taken=new Set([...fleet.values()].filter(o=>o!==b).map(o=>o.to)),far=map.stops.filter(s=>{const [x,z]=spotAt(map,s.k);return !taken.has(s.k)&&Math.hypot(x-b.x,z-b.z)>110});
  const list=far.length?far:map.stops;return list[Math.floor(chance(key+'trip'+b.trips++)*list.length)]
};
function sailOn(scene,clock){
  const {harbor}=scene,{fleet}=harbor;if(!fleet)return;
  const dt=clamp(clock-(harbor.clock??clock),0,.1);harbor.clock=clock;
  // One new map or one new course in a picture is enough.
  let free=!scene.stirring||!harbor.map;
  if(free&&!harbor.map){harbor.map=seaMap(scene.grid);free=false}
  const all=[...fleet];
  all.forEach(([key,b],n)=>{
    const piece=scene.pieces.get(key);if(!piece?.sail)return;
    if(!b.way&&free){
      free=false;const map=harbor.map,k=openAt(map,b.x,b.z);
      // Land may have grown where the boat was.
      if(k>=0){const [x,z]=spotAt(map,k);if(Math.hypot(x-b.x,z-b.z)>square*1.5){b.x=x;b.z=z}}
      const stop=nextStop(map,fleet,b,key);b.way=stop&&course(map,[b.x,b.z],stop.k);b.at=0;b.to=stop?.k;b.stay=stop?.kind==='sea'?2:7+chance(key+b.trips)*8
    }
    if(b.wait>0){b.wait-=dt;b.speed*=Math.exp(-dt*1.5)}
    else if(b.way?.length){
      const top=4.6/(.8+.25*b.k),ahead=pointOn(b.way,b.at+7*b.k),want=Math.atan2(ahead[1]-b.z,ahead[0]-b.x),left=b.way.length-b.at;
      const off=Math.atan2(Math.sin(want-b.turn),Math.cos(want-b.turn));
      // A boat later in the list gives way to an earlier one in front of it.
      const held=all.some(([,o],i)=>i<n&&Math.hypot(o.x-b.x,o.z-b.z)<11*(b.k+o.k)&&Math.cos(b.turn)*(o.x-b.x)+Math.sin(b.turn)*(o.z-b.z)>0);
      const aim=top*Math.max(.12,Math.cos(off))*Math.min(1,.08+left/24)*(held?.15:1);
      b.speed+=(aim-b.speed)*(1-Math.exp(-dt*.9));b.at+=b.speed*dt;
      b.turn+=clamp(off,-1,1)*(1-Math.exp(-dt*.8));
      const [x,z]=pointOn(b.way,b.at);b.x=x;b.z=z;
      if(left<1.2){b.way=null;b.wait=b.stay}
    }
    afloat(piece,b,clock)
  })
}

// Cars on the bridges. They come out of the streets of one island, cross, and go
// into the streets of the other. Two ways share each bridge: the outer lanes
// take the cross street, the inner ones turn off along the waterfront.
function carWays(world,s){
  if(s.roads)return s.roads;if(s.land)return s.roads=landWays(world,s);
  const main=world.islands[0],isle=s.app>=0?world.islands[s.app+1]:null,half=s.width/2,line=spanLine(s,20).map(p=>[...p,half]);
  const ends=[main,isle].map(i=>{if(!i)return null;const l=landOf(s,i);return landRoad(i.plan,l.x,l.s,s.width,s.gap)});
  // How far along each way the shore is.
  s.shores=['slow','fast'].map(k=>walk(onRoad(main,ends[0][k])).length);
  return s.roads=['slow','fast'].map(k=>walk([...onRoad(main,ends[0][k]).reverse(),...line.slice(1,isle?-1:undefined),...(isle?onRoad(isle,ends[1][k]):[])]))
}
// The train follows the outer way where that is a street. Elsewhere its line
// ends at the shore.
function carWay(world,s){
  if(s.road)return s.road;
  const main=world.islands[0],isle=s.app>=0?world.islands[s.app+1]:null,half=s.width/2,end=i=>{const l=landOf(s,i),r=landRoad(i.plan,l.x,l.s,s.width,s.gap);return r.street?onRoad(i,r.slow):[]};
  const line=spanLine(s,20).map(p=>[...p,half]);
  return s.road=walk([...end(main).reverse(),...line,...(isle?end(isle):[])])
}
function trunkWay(world,t){
  if(t.road)return t.road;
  const [a,b]=[t.a,t.b];return t.road=walk([[...a,.1],[...b,.1]])
}
// How far from the middle a lane runs where the road is `half` as wide.
const laneAt=(off,half,full)=>half>=full?off:.85+(off-.85)*clamp((half-streetHalf)/(full-streetHalf||1),0,1);
// What drives, heading along +X with the road at height 0. The mix on a bridge
// says what its API is like: see calls.js.
const rides={
  sedan:{kind:'car',long:2.4,wide:1.05,draw:(m,t)=>car(m,0,0,t)},
  hatch:{kind:'car',long:2,wide:1,draw(m,t){m.box(0,.2,0,1.95,.5,1,t);m.box(-.22,.7,0,1.3,.44,.9,C.ink,t)}},
  suv:{kind:'car',long:2.5,wide:1.1,draw(m,t){m.box(0,.22,0,2.45,.62,1.08,t);m.box(-.25,.84,0,1.75,.44,.98,C.ink,t);for(const z of [-.4,.4])m.box(-.25,1.28,z,1.5,.07,.06,0x4b5054)}},
  roadster:{kind:'car',long:2.2,wide:1,draw(m,t){m.box(0,.16,0,2.2,.4,1,t);m.box(-.25,.5,0,.9,.1,.8,0x3a2a22);m.box(.3,.56,0,.08,.3,.86,C.ink);for(const z of [-.22,.22])m.box(-.3,.55,z,.26,.4,.26,pickOf([0xe8b48c,0x8a5a3c,0xf0d2b6],chance(t+'z'+z)))}},
  scooter:{kind:'car',long:1.3,wide:.5,draw(m,t){m.box(0,.12,0,1.2,.34,.2,0x23272a);m.box(.1,.34,0,.6,.24,.3,t);m.box(-.12,.58,0,.3,.56,.42,blend(t,0x20262c,.5));m.box(-.1,1.14,0,.28,.28,.28,t)}},
  pickup:{kind:'van',long:2.7,wide:1.08,draw(m,t){m.box(0,.22,0,2.65,.5,1.06,t);m.box(.3,.72,0,.95,.5,.96,C.ink,t);for(const z of [-.48,.48])m.box(-.78,.72,z,1.05,.2,.08,t);m.box(-.75,.72,0,.8,.36,.7,pickOf([0xa9835a,0x7d8a90,0x5f7f4c],chance('load'+t)))}},
  van:{kind:'van',long:2.8,wide:1.1,draw(m,t){m.box(-.25,.2,0,2.2,1.25,1.1,t,blend(t,0xffffff,.3));m.box(1.1,.2,0,.5,.62,1.06,t);m.box(.95,.8,0,.34,.5,1,C.ink);m.box(-.3,.72,0,1.9,.16,1.12,blend(t,0xffffff,.6))}},
  bus:{kind:'bus',long:4.5,wide:1.25,lights:2.2,draw(m,t,lit){m.box(0,.24,0,4.4,1.35,1.22,0xe9ebea,0xd5d9da);m.box(0,.5,0,4.42,.22,1.25,t);const w=()=>{m.box(-.1,.86,0,3.9,.46,1.26,lit?0xffe2a0:0x2b3a44);m.box(2.17,.82,0,.08,.6,1.06,lit?0xffe2a0:0x2b3a44)};lit?m.as(MAT.glow,w):w();m.box(-.9,1.59,0,1.2,.16,.8,0xb9bfc2);for(const x of [-1.4,1.45])m.box(x,.04,0,.5,.44,1.26,0x1b1d1f)}},
  box:{kind:'truck',long:4.1,wide:1.3,draw(m,t){m.box(-.55,.5,0,2.8,1.6,1.3,t,blend(t,0xffffff,.35));m.box(-.1,.3,0,3.7,.2,1.1,0x33383c);m.box(1.45,.34,0,1,1.05,1.2,0xe9e6dd);m.box(1.82,.86,0,.3,.42,1.1,0x26343d);for(const x of [-1.3,1.35])m.box(x,.04,0,.5,.48,1.32,0x1b1d1f)}},
  tipper:{kind:'truck',long:3.9,wide:1.3,draw(m,t){m.box(-.6,.55,0,2.5,.85,1.28,t,0x6d5b45);m.box(-.6,1.38,0,1.9,.26,.9,0x8b745a);m.box(.72,1.3,0,.5,.34,1.28,t);m.box(0,.3,0,3.5,.24,1.05,0x33383c);m.box(1.35,.34,0,1,1.1,1.2,t);m.box(1.72,.9,0,.3,.42,1.1,0x26343d);for(const x of [-1.35,-.75,1.25])m.box(x,.04,0,.48,.5,1.32,0x1b1d1f)}},
  tanker:{kind:'truck',long:4.3,wide:1.25,draw(m,t){for(const [h,d,y] of [[1.15,.8,.6],[.8,1.22,.78]])m.box(-.6,y,0,2.9,h,d,0xcfd4d6,0xe3e7e8);m.box(-.6,1.1,0,2.92,.2,1.24,t);m.box(0,.3,0,3.9,.24,1,0x33383c);m.box(1.55,.34,0,1,1.05,1.18,t);m.box(1.92,.86,0,.3,.42,1.08,0x26343d);for(const x of [-1.5,-.9,1.45])m.box(x,.04,0,.48,.5,1.28,0x1b1d1f)}},
  trailer:{kind:'trailer',long:5.2,wide:1.35,draw:(m,t)=>truck(m,t,1,0x9f3a30)},
  container:{kind:'trailer',long:5.2,wide:1.35,draw(m,t){truck(m,t,1,0x2f5f8a);for(let x=-2.4;x<1;x+=.45)m.box(x,.66,0,.1,1.42,1.36,blend(t,0x1c2126,.25))}}
};
// Room on the road, in cars, and top speed.
const habits={car:{room:1,pace:9.6},van:{room:1.15,pace:8.6},bus:{room:2,pace:6},truck:{room:1.9,pace:4.6},trailer:{room:2.6,pace:3}};
const freight=()=>city.freight||[0x2f6f9f,0xb5482f,0x3f7f5b,0xd9952b,0x8a8f93,0x6b4a7d],models=new Map();
function rideOf(kind,seed){
  const names=Object.keys(rides).filter(n=>rides[n].kind===kind),name=pickOf(names,chance(seed+'model'));
  const tint=kind==='car'?pickOf(chance(seed+'cab')<.45||name==='sedan'?city.cabs:[...city.cabs,0x35608c,0x7a2f2b,0x3f6b52],chance(seed+'tint')):kind==='van'?pickOf([0xe9e6dd,0x6b4425,0xd8dcde,0x35608c],chance(seed+'tint')):kind==='bus'?0x2160ad:pickOf(freight(),chance(seed+'tint'));
  return {name,tint,size:city.real?kind==='car'||kind==='van'?.92:.85:kind==='car'||kind==='van'?1.3:1.1}
}
// Each shape is built once, then copied to where it is needed.
function shapeOf(name,tint,lit,far=false){
  const coach=city.carriage&&rides[name].kind==='car'&&name!=='scooter',id=(city.real?'r':'')+(coach?'coach':name)+tint+(lit?'n':'d')+(far?'f':'')+(Mesh.baked?'b':'');let raw=models.get(id);if(raw)return raw;
  const m=new Mesh(new Float32Array(1<<13)),{long,lights,draw,wide}=rides[name],tall=rides[name].tall??{car:.95,van:1.3,bus:1.5,truck:1.9,trailer:2,police:1.2}[rides[name].kind];
  if(far)m.box(0,.2,0,long,tall,wide,name==='bus'?0xe9ebea:tint);else if(coach)city.carriage(m,0,0,tint);else if(city.real&&realRides[name])realRides[name](m,tint,lit);else draw(m,tint,lit);
  // A car with `lights:0` has its own.
  if(lit&&lights!==0)m.as(MAT.glow,()=>{for(const k of [-.32,.32]){m.box(lights??long/2,.34,k*wide,.16,.3,.28,0xffe9b0);m.box(-(lights??long/2),.38,k*wide,.1,.24,.26,0xff4a30)}});
  raw=m.raw.slice(0,m.n);if(models.size>400)models.clear();models.set(id,raw);return raw
}
// `slope` is how much the road climbs, ahead of the car.
function stamp(m,raw,x,y,z,turn,k,slope=0){
  while(m.n+raw.length>m.raw.length){const more=new Float32Array(m.raw.length*2);more.set(m.raw);m.raw=more}
  const c=Math.cos(turn)*k,s=Math.sin(turn)*k,o=m.raw;o.set(raw,m.n);
  for(let i=m.n,end=m.n+raw.length;i<end;i+=STRIDE){const u=o[i],v=o[i+2];o[i]=x+u*c-v*s;o[i+1]=y+(o[i+1]+u*slope)*k;o[i+2]=z+u*s+v*c}
  m.n+=raw.length
}
// Who drives where. Slow traffic keeps to the outer lane. Where there is only
// one, everybody queues behind it.
function lanesOf(ways,width,load,busy,key){
  const kinds=Object.keys(habits),sum=kinds.reduce((n,k)=>n+(load[k]||0),0);if(!sum)return [];
  const [outer,inner=outer]=ways,room=outer.length*2/17*busy,wide=width>6.4,lanes=[];
  for(const side of [1,-1])for(const slow of wide?[true,false]:[null])lanes.push({side,slow,way:slow===false?inner:outer,off:wide?width*(slow?.35:.14):Math.min(width*.24,1.3),list:[]});
  let turn=Math.floor(chance(key+'side')*2);
  for(const kind of ['trailer','truck','bus','van','car']){
    const share=(load[kind]||0)/sum;if(!share)continue;
    const n=Math.max(1,Math.round(share*room/habits[kind].room)),slow=kind!=='car'&&kind!=='van';
    for(let i=0;i<n;i++){const open=lanes.filter(l=>l.side===(turn%2?1:-1)&&(l.slow==null||l.slow===slow||!slow&&i%5===4));open[i%open.length].list.push({kind,seed:key+kind+i});turn++}
  }
  for(const lane of lanes){
    const {way}=lane,long=r=>rides[r.name].long*r.size+1.1;
    for(const v of lane.list)Object.assign(v,rideOf(v.kind,v.seed));
    let used=lane.list.reduce((n,v)=>n+long(v),0);
    while(used>way.length*.82&&lane.list.length>1)used-=long(lane.list.pop());
    const lead=lane.list.filter(v=>habits[v.kind].room>=1.9),rest=lane.list.filter(v=>habits[v.kind].room<1.9),free=way.length-used;
    const rows=lead.length?lead.map(v=>[v]):rest.map(v=>[v]);if(lead.length)rest.forEach((v,i)=>rows[Math.floor(chance(v.seed+'row')*rows.length)].push(v));
    const gaps=rows.map((r,i)=>.35+chance(key+lane.side+lane.slow+'gap'+i)),all=gaps.reduce((a,b)=>a+b,0)||1;let at=chance(key+'start'+lane.side)*way.length;
    rows.forEach((row,i)=>{for(const v of row){at-=long(v)/2;v.at=at;at-=long(v)/2}at-=free*gaps[i]/all});
    lane.pace=Math.min(...lane.list.map(v=>habits[v.kind].pace))*(.9+chance(key+'pace'+lane.side)*.2)
  }
  return lanes.filter(l=>l.list.length)
}
// `seen` says whether a spot is in the picture, and close enough for detail.
function carsMesh(scene,fix,clock,lit,seen=null){
  const world=scene.grid,roads=[],patrols=fix?.patrols||[];if(!world.islands?.length)return null;
  const calls=s=>s.callers.reduce((n,c)=>n+c[1].length,0);
  for(const s of fix?.spans||[])if(!scene.moves.has('span '+s.key))roads.push([s,carWays(world,s),s.width,s.api?.load||{car:1},clamp(calls(s)/6,.45,1.7),s.key]);
  for(const n of fix?.necks||[])if(n.shared.length&&!scene.moves.has(n.key))roads.push([n,carWays(world,n),n.width,n.load,clamp(n.shared.length/14,.35,1.2),n.key]);
  for(const t of fix?.trunks||[])if(!scene.moves.has(t.key))roads.push([t,[trunkWay(world,t)],t.width*.8,t.llm.load||{trailer:1,bus:1},clamp(.5+t.llm.callers.length/25,.6,1.4),t.key]);
  if(!roads.length&&!patrols.length)return null;
  const want=roads.reduce((n,[,[way],,,busy])=>n+way.length*2/17*busy,0),thin=Math.max(.1,Math.min(10,Math.floor(9000/want))/10);
  const m=new Mesh(),star=patrols.find(p=>p.key==='own car');m.dynamic=true;
  for(const [s,ways,width,load,busy,key] of roads){
    if(s.lanes?.thin!==thin||s.lanes.city!==city)s.lanes={thin,city,list:lanesOf(ways,width,load,busy*thin,key)};
    const met=star?.over.some(o=>o.key===s.key),[slow=0,fast=slow]=s.shores||[];
    for(const {side,way,off:lane,pace,list} of s.lanes.list)for(const v of list){
      const d=((clock*pace+v.at)%way.length+way.length)%way.length,size=clamp(Math.min(d,way.length-d)/3,0,1)*v.size;if(size<.05)continue;
      if(met&&inTheWay(star,s.key,clock,(side>0?d:way.length-d)+(way===ways[0]?0:slow-fast),pace*side,d/pace,(way.length-d)/pace))continue;
      const [x,z,turn,up,half]=pointOn(way,side>0?d:way.length-d),off=laneAt(lane,half,s.width/2);
      const near=seen?seen(x,z):2;if(!near)continue;
      stamp(m,shapeOf(v.name,v.tint,lit,near<2),x-Math.sin(turn)*off*side,up+.27,z+Math.cos(turn)*off*side,turn+(side>0?0:Math.PI),size)
    }
    if(load.train)trainMesh(m,s,load,s.llm?ways[0]:carWay(world,s),clock,lit,seen)
  }
  drivePatrols(m,patrols,clock,lit,seen);
  return m.done()
}
