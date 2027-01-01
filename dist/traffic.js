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
  if(!world.spans.size){const g=gate(world);along([g.a,g.b],11,0)}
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
  return [e.a[0]+(e.b[0]-e.a[0])*f,e.a[1]+(e.b[1]-e.a[1])*f,Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0]),(e.a[2]||0)*(1-f)+(e.b[2]||0)*f]
}

// The boats of a city. They keep their place and heading when it is redrawn, and
// look for a new way when the water around them has changed.
function launch(scene){
  const {harbor,grid:world}=scene,fleet=harbor.fleet??=new Map();
  const sign=JSON.stringify([world.islands.map(i=>[i.plan.mark,i.plan.blocks.length,i.dx,i.dz]),[...world.spans.values()].map(s=>[s.a,s.b]),[...(world.ports||new Map()).values()].map(p=>[p.x,p.z,p.anchors?.length]),world.docks.size,[...world.beds?.values()||[]].map(b=>[b.x,b.z,b.length,b.bridged])]);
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

// Cars on the bridges. They come off the avenue of one island, cross, and turn
// onto the avenue of the other.
function carWay(world,s){
  if(s.road)return s.road;
  const main=world.islands[0],isle=s.app>=0?world.islands[s.app+1]:null,street=(i,x)=>[[...i.at(x,0),0]];
  const line=spanLine(s,20);
  return s.road=walk([...street(main,s.ax),...line,...(isle?street(isle,s.bx):[])])
}
function trunkWay(world,t){
  if(t.road)return t.road;
  const [a,b]=[t.a,t.b];return t.road=walk([[...a,.1],[...b,.1]])
}
function carsMesh(scene,fix,clock,lit){
  const world=scene.grid,roads=[];if(!world.islands?.length)return null;
  for(const s of fix?.spans||[])if(!scene.moves.has('span '+s.key))roads.push([carWay(world,s),s.width,clamp(s.callers.reduce((n,c)=>n+c[1].length,0)/6,.45,1.7),s.key]);
  for(const t of fix?.trunks||[])if(!scene.moves.has(t.key))roads.push([trunkWay(world,t),t.width*.8,1.2,t.key]);
  if(!roads.length)return null;
  const m=new Mesh();m.dynamic=true;
  const want=roads.map(([way,,busy])=>way.length*2/17*busy),thin=Math.min(1,360/want.reduce((a,b)=>a+b,0));
  roads.forEach(([way,width,,key],r)=>{
    const n=Math.max(2,Math.round(want[r]*thin)),speed=8.5+chance(key)*2.5;
    for(let i=0;i<n;i++){
      const side=i%2?1:-1,per=Math.ceil(n/2),slot=(Math.floor(i/2)+.62*chance(key+i))/per,d=((clock*speed/way.length+slot)%1)*way.length,at=side>0?d:way.length-d;
      const [x,z,turn,up]=pointOn(way,at),size=clamp(Math.min(d,way.length-d)/3,0,1)*1.3;if(size<.05)continue;
      // Wide decks have two lanes each way.
      const lane=width>6.4?width*(Math.floor(i/2)%2?.35:.14):Math.min(width*.24,1.3);
      const start=m.n;car(m,0,0,pickOf(city.cabs,chance(key+'cab'+i)));
      if(lit)m.as(MAT.glow,()=>{for(const k of [-.34,.34]){m.box(1.2,.34,k,.16,.3,.3,0xffe9b0);m.box(-1.18,.38,k,.1,.24,.28,0xff4a30)}});
      const way2=turn+(side>0?0:Math.PI);m.turn(start,x-Math.sin(turn)*lane*side,z+Math.cos(turn)*lane*side,way2,size,size);
      for(let j=start;j<m.n;j+=STRIDE)m.raw[j+1]=m.raw[j+1]*size+up+.07
    }
  });
  return m.done()
}
