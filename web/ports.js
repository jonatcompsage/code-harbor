'use strict';
// The port. Containers are ships along a quay, as long as their configuration.
// Amazon services have a quay of their own. Data is kept in warehouses.
const amazon=new Set(['s3','sqs','dynamo']);
// Everything outside the code that this snapshot works with. Compose files add
// containers, and can add a service that no mapped code calls.
function outside(web,compose=[]){
  const ships=new Map();
  for(const c of compose||[]){
    const s=ships.get(c.name);
    if(s){s.size+=c.size;s.image||=c.image;if(!s.files.includes(c.file))s.files.push(c.file)}
    else ships.set(c.name,{...c,files:[c.file]})
  }
  const fleet=[...ships.values()],list=web.services.list.map(s=>({...s,runs:[]}));
  const ensure=key=>{let s=list.find(s=>s.key===key);if(!s)list.push(s={...services.find(s=>s.key===key),opens:new Map(),uses:new Map(),runs:[]});return s};
  if(fleet.length)ensure('docker').runs=fleet;
  for(const row of services)if(row.image)for(const c of fleet)if(row.image.test(c.image)){const s=ensure(row.key);if(!s.runs.includes(c))s.runs.push(c)}
  return list
}
const shipLength=n=>7.5+2.7*Math.sqrt(Math.min(n,130));
const cargoOf=s=>Math.max(3,s.config?.size||0);

function inside([x,z],ring){
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit}
  return hit
}
function toLine([x,z],[a,b],[c,d]){
  const u=c-a,v=d-b,k=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return Math.hypot(x-a-u*k,z-b-v*k)
}
// Ships lie along both sides of a quay, longest first. The rest wait at anchor.
const quay=26,berthGap=4.5;
function berthsOn(lengths,long){
  const used=[0,0],room=long-13;
  return lengths.map(l=>{const k=used[0]<=used[1]?0:1,at=[k,1-k].find(k=>used[k]+l<=room);if(at===undefined)return null;const x=-long/2+10+used[at];used[at]+=l+berthGap;return {side:at?-1:1,x}})
}
const lengthsOf=(key,s)=>key==='docker'?fleetOf(s).map(c=>shipLength(c.size)):s.map(s=>Math.max(19,shipLength(cargoOf(s)*2)));
const fleetOf=s=>[...s.runs].sort((a,b)=>b.size-a.size||(a.name<b.name?-1:1));
const quayFor=lengths=>{const sides=[0,0];for(const l of lengths.slice(0,6)){const k=sides[0]<=sides[1]?0:1;sides[k]+=l+berthGap}return Math.max(46,Math.max(...sides)+13)};
// Find open water near the harbor end for each terminal, clear of bridges,
// landings and boats. A terminal keeps its place for the session.
function placePorts(world,list){
  world.ports??=new Map();
  const wants=[],main=world.islands[0],docker=list.find(s=>s.key==='docker'),aws=list.filter(s=>amazon.has(s.key));
  if(docker){const l=lengthsOf('docker',docker);wants.push({key:'docker',long:quayFor(l),reach:quay/2+Math.max(9,...l.map(x=>x*.26+3.4))})}
  if(aws.length)wants.push({key:'aws',long:quayFor(lengthsOf('aws',aws)),reach:quay/2+10});
  for(const s of list)if(!amazon.has(s.key)&&dockedAt(s))wants.push({key:s.key,long:34,reach:15});
  const fresh=wants.filter(w=>!world.ports.has(w.key)),dock=()=>world.ports.get('docker');
  const waiting=()=>{if(!docker||!dock())return [];const l=lengthsOf('docker',docker),at=berthsOn(l,dock().long);return l.filter((_,i)=>!at[i])};
  if(!fresh.length&&waiting().length<=(dock()?.anchors?.length||0))return;
  // Points on the coast, on the map and on the straight plan.
  const ring=isle=>dense([...coasts(isle.plan,-1),...coasts(isle.plan,1).reverse()],9).map(p=>Object.assign([...isle.at(...p)],{land:p}));
  const rings=world.islands.map(ring),shore=rings[0],[tx,tz]=main.at(main.plan.maxX,0);
  const lines=[...world.spans.values()].map(s=>[s.a,s.b,8]);
  for(const d of world.docks.values())lines.push([d.a,[d.a[0]+d.out[0]*28,d.a[1]+d.out[1]*28],5]);
  const beds=[...world.beds?.values()||[]],joined=beds.some(b=>b.bridged);
  for(const b of beds)if(b.bridged)lines.push([b.a,[b.x,b.z],16]);
  for(const g of gatesOf(world))lines.push([g.a,g.b,8]);
  for(const n of world.necks.values())lines.push([n.a,n.b,n.wide/2+5]);
  const spots=[[tx+(joined?44:30),tz+(joined?-62:46),13],[tx+16,tz+(joined?58:26),7],[tx+(joined?70:62),tz+(joined?92:-22),7],...[...world.ports.values()].flatMap(p=>[[p.x,p.z,p.R],...(p.anchors||[]).map(a=>[a.x,a.z,a.l*.6+3])])];
  const [x1,x2,z1,z2]=main.box,low=z1-46,high=world.apps.length?z2+channel*2.6:z2+30;
  const clearAt=(p,R)=>{
    if(rings.some(r=>inside(p,r)||r.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<R+7)))return false;
    if(beds.some(b=>bedGap(b,p)<R+10))return false;
    return !lines.some(([a,b,k])=>toLine(p,a,b)<R+k)&&!spots.some(([a,b,k])=>Math.hypot(a-p[0],b-p[1])<R+k+6)
  };
  for(const w of fresh.sort((a,b)=>b.long*b.reach-a.long*a.reach)){
    const R=Math.hypot(w.long/2,w.reach)*.88;let best=null,cost=Infinity;
    for(let x=x1-R-50;x<x2+R+260;x+=9)for(let z=low+R;z<high-R;z+=9){
      const p=[x,z];let near=Infinity,at=null;
      for(const q of shore){const d=Math.hypot(q[0]-x,q[1]-z);if(d<near){near=d;at=q}}
      if(near<R+7||near>R+240)continue;
      const c=near+.32*Math.hypot(x-tx,z-tz)+(near>R+60?60:0);if(c>=cost||!clearAt(p,R))continue;
      // The causeway must not run under a bridge.
      let clear=true;for(let t=.1;t<1&&clear;t+=.1)clear=!lines.some(([a,b])=>toLine([x+(at[0]-x)*t,z+(at[1]-z)*t],a,b)<6);
      if(!clear)continue;
      best={x,z,shore:[at[0],at[1]],land:at.land};cost=c
    }
    if(!best)continue;
    const turn=Math.atan2(best.z-best.shore[1],best.x-best.shore[0]);
    world.ports.set(w.key,{...w,...best,turn,R});spots.push([best.x,best.z,R])
  }
  const d=dock();
  if(d){
    d.anchors??=[];
    for(const l of waiting().slice(d.anchors.length)){
      const r=l*.6+3;let best=null,cost=Infinity;
      for(let q=d.R+r+2;q<d.R+170;q+=8)for(let k=0;k<28;k++){const a=k*Math.PI/14,p=[d.x+Math.cos(a)*q,d.z+Math.sin(a)*q],c=q+14*(1-Math.cos(a-d.turn));if(c<cost&&p[1]>low&&clearAt(p,r)){best=p;cost=c}}
      if(!best)break;
      d.anchors.push({x:best[0],z:best[1],l,turn:d.turn+.5+chance('anchor'+d.anchors.length)*.5});spots.push([...best,r])
    }
  }
  settle(world)
}
// What stands at each place in this snapshot, ready to draw, pick and name.
function portsFor(world,list){
  const out=[];
  for(const port of (world.ports||new Map()).values()){
    const here=port.key==='aws'?list.filter(s=>amazon.has(s.key)):list.filter(s=>s.key===port.key);
    if(!here.length)continue;
    out.push({port,here,x:port.x,z:port.z,turn:port.turn,sx:port.long/12,sz:port.reach*2/11.8,height:Math.min(port.key==='docker'||port.key==='aws'?14:11,lowOf(world)),isle:world.islands[0],lane:port.key==='docker'||port.key==='aws'?0:10,key:'service:'+here[0].key})
  }
  return out
}

// A small sign in three dimensions, so color is never the only clue.
function emblem(m,kind,x,y,z,s,tint=0xf8f6ef){
  const at=(dx,dy,dz,w,h,d,c=tint)=>m.box(x+dx*s,y+dy*s,z+dz*s,w*s,h*s,d*s,c);
  if(kind==='drum')for(let i=0;i<3;i++)m.drum(x,y+i*.62*s,z,.92*s,.48*s,tint,.92*s,12);
  else if(kind==='bucket'){m.drum(x,y,z,.66*s,1.5*s,tint,1.05*s,12);m.drum(x,y+1.5*s,z,1.16*s,.24*s,tint,1.16*s,12)}
  else if(kind==='crates'){for(const [a,b] of [[-.72,0],[0,0],[.72,0],[-.36,.62],[.36,.62]])at(a,b,0,.62,.52,1.1);at(0,1.24,0,.62,.52,1.1)}
  else if(kind==='gate'){at(-.7,0,0,.36,1.5,.5);at(.7,0,0,.36,1.5,.5);at(0,1.5,0,1.9,.36,.6)}
  else if(kind==='crystal'){m.drum(x,y,z,.25*s,1*s,tint,.85*s,6);m.drum(x,y+1*s,z,.85*s,1.1*s,tint,.06*s,6)}
  else{at(0,0,0,1.3,.6,1.3);at(0,.72,0,.95,.6,.95);at(0,1.44,0,.6,.6,.6)}
}
// A colored roof for a file that opens a connection. A colored edge for one
// that works through a connection opened elsewhere.
function serviceRoof(m,lot){
  const deck=m.deck,all=lot.services;if(!deck||!all?.length)return;
  const open=all.filter(s=>s.open),edge=all.filter(s=>!s.open);
  m.as(MAT.sign,()=>{
    const {x,y,z,w,d,pts}=deck;
    edge.slice(0,4).forEach((s,k)=>{
      const top=y-.04-k*.98,tint=s.service.color;
      if(pts)prism(m,pts.map(([a,b])=>[x+(a-x)*1.05,z+(b-z)*1.05]),top-.8,.8,{mat:MAT.sign,wall:tint,bay:3,floor:1,roof:tint},k?{roof:null}:{});
      else cornice(m,x,top-.18,z,w,d,tint,.8,.36)
    });
  });
  if(!open.length)return;
  // On a roof that is shared with other things, only the part left free.
  const {x,y,z,w,d}=m.paint||deck,long=w>=d,size=(long?w:d)/open.length;
  m.as(MAT.sign,()=>open.forEach((s,k)=>{
    const c=(k-(open.length-1)/2)*size,a=long?x+c:x,b=long?z:z+c;
    m.box(a,y+.02,b,(long?size:w)-.3,.6,(long?d:size)-.3,s.service.color)
  }));
  open.forEach((s,k)=>{const c=(k-(open.length-1)/2)*size;m.as(MAT.sign,()=>emblem(m,s.service.emblem,long?x+c:x,y+.6,long?z:z+c,clamp(Math.min(size,long?d:w)*.3,1,2.5)))})
}

const crateTints=[0xb8452f,0x2f6f9c,0xd0a03c,0x4c8a5a,0x8d9499,0xc9c4b6,0x7a3f56,0xa8542f];
const hulls=[0x1f3a5f,0x23586f,0x2b3640,0x6e2c28,0x2c5747];
// A hull along +X with its stern at the origin, then what it carries.
function ship(m,l,tint,seed,load,name=''){
  const b=l*.13+.9,h=1.9+l*.06,bow=l*.84,start=-2.1,hull=[[0,-b],[0,b],[bow,b],[l,0],[bow,-b]],lower=hull.map(([x,z])=>[x*.97+l*.015,z*.88]),paint=hulls[seed%hulls.length];
  const side=(p,q,y,k,c)=>{for(let i=0;i<p.length;i++){const j=(i+1)%p.length;m.quad([p[i][0],y,p[i][1]],[p[j][0],y,p[j][1]],[q[j][0],y+k,q[j][1]],[q[i][0],y+k,q[i][1]],c,.72+.08*i)}};
  side(lower,hull,start,h*.42,0xb03226);side(hull,hull,start+h*.42,h*.86,paint);
  const y=start+h*1.28;for(let i=1;i<4;i++)m.tri([hull[0][0],y,hull[0][1]],[hull[i][0],y,hull[i][1]],[hull[i+1][0],y,hull[i+1][1]],0x3f6a52,1.1);
  m.as(MAT.sign,()=>{for(const s of [-1,1])m.box(bow*.5,y-.24,s*b,bow,.26,.14,tint)});
  if(name){const text=plainName(name),size=Math.min(h*.6/7,bow*.72/(text.length*6));for(const s of [-1,1])lettering(m,text,bow*.52,y-.42,s*(b+.05),size,0xf4f2ea,s)}
  // Bridge and funnel toward the stern, higher than the load.
  const up=3.4+l*.1;m.box(l*.13,y,0,l*.07,up,b*1.7,0xe9e6dc,0xf6f3ea);m.as(MAT.lamp,()=>m.box(l*.13,y+up-.9,0,l*.075,.5,b*1.9,0x5b6a70));m.box(l*.13,y+up,0,.2,1.5,.2,0xd9d2c0);
  m.as(MAT.sign,()=>m.drum(l*.045,y,0,.6+l*.014,up*.75,tint,.5+l*.012,8));m.box(l*.95,y,0,.18,2,.18,0xd9d2c0);
  m.as(MAT.lamp,()=>m.box(l*.13,y+up+1.5,0,.3,.3,.3,0xf4f7f8));
  load(y,b,randomStream(seed))
}
// Four containers for every line of configuration, the same for every ship.
function crates(m,l,size,y,b,r){
  const cw=1.7,from=l*.19,cols=Math.max(2,Math.floor(l*.68/cw)),rows=Math.max(3,Math.floor(b*2/1)),full=Math.min(size*4,cols*rows*5);let left=full;
  for(let k=0;k<5&&left>0;k++)for(let i=0;i<cols&&left>0;i++){const tight=i>cols-3?1:0;for(let j=tight;j<rows-tight&&left>0;j++,left--)m.box(from+(i+.5)*cw,y+.1+k*.9,(j-(rows-1)/2)*.98,cw-.12,.86,.9,pickOf(crateTints,r()))}
}
// A ship-to-shore crane: a portal on the quay and a long boom over the ship.
function crane(m,x,edge,side,tint,raised){
  const z=v=>side*(edge+v),dark=blend(tint,0x14202a,.45),b=(p,q,w,c=tint)=>m.beam([x+p[0],p[1],z(p[2])],[x+q[0],q[1],z(q[2])],w,c);
  for(const a of [-1.9,1.9]){for(const f of [-1.1,-6.4]){m.box(x+a,.1,z(f),.5,7.7,.5,tint);m.box(x+a,.1,z(f),1.1,.5,.8,dark)}b([a,7.6,-1.1],[a,7.6,-6.4],.45);b([a,1.4,-6.4],[a,7.4,-1.1],.22);b([a,7.6,-1.1],[a*.35,12.4,-2],.36);b([a,7.6,-6.4],[a*.35,12.4,-2],.24)}
  for(const f of [-1.1,-6.4])for(const y of [3.6,7.6])b([-1.9,y,f],[1.9,y,f],.4);
  m.box(x,7.9,z(-5.2),2.6,1.3,2.4,0xe8e6de);
  const tip=raised?[14.6,4.6]:[8.5,9.4];
  for(const a of [-.6,.6]){b([a,8.1,-9.4],[a,8.1,-.4],.36);b([a,8.1,-.4],[a,tip[0],tip[1]],.36);b([a*.5,12.4,-2],[a,8.1+(tip[0]-8.1)*.72,-.4+(tip[1]+.4)*.72],.1,dark);b([a*.5,12.4,-2],[a,8.2,-9.2],.1,dark)}
  for(let i=1;i<6;i++){const t=i/6;b([-.6,8.1+(tip[0]-8.1)*t,-.4+(tip[1]+.4)*t],[.6,8.1+(tip[0]-8.1)*t,-.4+(tip[1]+.4)*t],.16)}
  if(!raised){m.box(x,7.7,z(4.6),1.2,.5,1.1,dark);for(const a of [-.4,.4])m.box(x+a,5.4,z(4.6),.07,2.3,.07,0x2b3338);m.box(x,4.6,z(4.6),1.6,.8,.9,crateTints[Math.abs(Math.round(x))%7])}
  m.as(MAT.lamp,()=>{m.box(x,12.5,z(-2),.34,.34,.34,0xff2418);for(const a of [-1.9,1.9])m.box(x+a,7.2,z(-1.1),.34,.24,.34,0xfff1cf)})
}
// Work goes on at night, so floodlights keep the color of what they reach.
const lit=(m,fn)=>m.as(MAT.sign,fn);
// Light from a quay on the water around it.
function halo(m,L,W,far,light){
  const a=L/2,b=W/2,y=-1.72,near=[[-a,-b],[a,-b],[a,b],[-a,b]],wide=[[-a-far,-b-far],[a+far,-b-far],[a+far,b+far],[-a-far,b+far]];
  m.as(MAT.shimmer,()=>{for(let i=0;i<4;i++){
    const j=(i+1)%4,p=[near[i][0],y,near[i][1]],q=[near[j][0],y,near[j][1]],r=[wide[j][0],y,wide[j][1]],t=[wide[i][0],y,wide[i][1]];
    m.tri(p,q,r,light,1,[0,0,0,0,1,0]);m.tri(r,t,p,light,1,[1,0,1,0,0,0])
  }})
}
function portMesh(m,p){
  const {port,here}=p,G=city.ground,start=m.n,L=port.long,big=port.key==='docker'||port.key==='aws',W=big?quay:26,out=[];
  const floor=0x8f887b,deck=(x,z,w,d,cap=floor)=>{
    m.as(MAT.paving,()=>m.box(x,-1.5,z,w,1.6,d,0x6a655d,cap));if(cap===floor)lit(m,()=>m.rect(x,.105,z,w-1,d-1,floor));
    for(let a=-w/2+1.4;a<w/2;a+=5)for(const s of [-1,1])m.box(x+a,-2.4,z+s*(d/2-.5),.6,1.6,.6,0x46423c)
  };
  deck(0,0,L,W);halo(m,L,W,big?20:10,0xffd9a0);
  // A causeway back to the island.
  const run=Math.hypot(port.x-port.shore[0],port.z-port.shore[1])-L/2;
  deck(-L/2-run/2,0,run+3,4.4,G.road);for(let x=-L/2-run;x<-L/2;x+=3.4)m.rect(x+1,.115,0,1.4,.12,G.line);
  for(let x=-L/2+3;x<L/2;x+=9)for(const s of [-1,1]){m.box(x,.1,s*(W/2-.4),.14,2.7,.14,0x33393d);m.as(MAT.lamp,()=>m.box(x,2.8,s*(W/2-.4),.4,.3,.4,0xdfe9ea))}
  p.berths=[];
  if(big){
    const docker=port.key==='docker',fleet=docker?fleetOf(here[0]):here,lengths=lengthsOf(port.key,docker?here[0]:here),at=berthsOn(lengths,L);let wait=0;
    fleet.forEach((c,i)=>{
      const l=lengths[i],q=at[i],b=l*.13+.9,n=docker?c.size:cargoOf(c),from=m.n,rest=q?null:port.anchors?.[wait++];if(!q&&!rest)return;
      const load=docker?(y,b,r)=>lit(m,()=>crates(m,l,n,y,b,r)):(y,b)=>{for(let k=0;k<Math.min(3,Math.ceil(n/6));k++)m.as(MAT.sign,()=>emblem(m,c.emblem,l*(.38+.19*k),y,0,b*.62,k?0xf8f6ef:c.color))};
      ship(m,l,docker?here[0].color:c.color,streetSeed(c.name),load,c.name);
      const berth={name:c.name,size:n,l,key:docker?undefined:c.key};p.berths.push(berth);
      if(q){m.turn(from,q.x,q.side*(W/2+b+.7),0);berth.x=q.x+l/2;berth.z=q.side*(W/2+b+.7)}
      else{out.push([from,m.n]);m.turn(from,rest.x-Math.cos(rest.turn)*l/2,rest.z-Math.sin(rest.turn)*l/2,rest.turn);berth.at=[rest.x,rest.z]}
      if(q&&docker)for(let k=0;k<Math.max(1,Math.round(l/15));k++)lit(m,()=>crane(m,q.x+l*(.36+.34*k),W/2,q.side,0x3a87ab,chance(c.name+k+'boom')<.4))
    });
    // Lanes down the middle. At the container port, a yard on both sides of them.
    m.rect(0,.112,0,L-3,6.6,G.road);for(let x=-L/2+3;x<L/2-3;x+=4)m.rect(x,.118,0,1.7,.13,G.line);
    if(docker){
      const pick=randomStream(4471);
      for(let x=-L/2+9;x<L/2-6;x+=2)for(const s of [-1,1])for(let k=0;k<3;k++)if(Math.floor((x+L/2)/9)%4!==3)for(let y=0,n=1+Math.floor(pick()*3.6);y<n;y++)lit(m,()=>m.box(x,.12+y*.9,s*(3.9+k*1.02),1.8,.86,.92,pickOf(crateTints,pick())));
      for(const [x,k] of [[-L*.22,1],[L*.12,1],[L*.34,-1]]){const from=m.n;truck(m,pickOf(crateTints,pick()),1);m.turn(from,x,k*1.6,k>0?0:Math.PI)}
      m.box(-L/2+4,.1,-7.4,5,3.4,5.4,0xc9c4b8,0x7b7f80);m.as(MAT.sign,()=>{m.box(-L/2+4,3.5,-7.4,5.2,.5,5.6,here[0].color);emblem(m,'crates',-L/2+4,4,-7.4,1.6)})
    }else{
      const kept=here.filter(s=>['s3','dynamo'].includes(s.key));
      kept.forEach((s,i)=>{const w=Math.min((L-12)/kept.length-3,26);warehouse(m,{x:-L/2+9+w/2+i*(w+4),z:-7.2,w,d:7,h:5.6,tint:s.color,name:s.name,docks:2,seed:i})})
    }
  }else{
    const s=here[0],n=shedSize(s),store=['database','redis','mongo','search'].includes(s.key);
    if(store)warehouse(m,{x:.5,z:-3.6,w:clamp(17+Math.sqrt(n)*.9,18,29),d:12,h:6.6,tint:s.color,name:s.name,docks:4});
    else{
      m.as(MAT.paving,()=>m.rect(0,.12,0,L*.92,W*.88,0x8b9074));
      block(m,-3,.1,-3,13,7,11,{...city.looks.loft,mat:MAT.loft,wall:0x8f8f88,roof:0x5c5f60},{ground:true});
      m.as(MAT.sign,()=>{m.box(-3,7.1,-3,13.4,.6,11.4,s.color);emblem(m,s.emblem,-3,7.7,-3,2.2)});for(let i=0;i<4;i++)tree(m,9,-9+i*4,1,true,.1)
    }
    m.rect(0,.115,10,L-2,3.4,G.road)
  }
  // Ships at anchor are already where they belong.
  const place=(a,b)=>{const save=m.n;m.n=b;m.turn(a,port.x,port.z,port.turn);m.n=save};
  let from=start;for(const [a,b] of out){if(a>from)place(from,a);from=b}if(m.n>from)m.turn(from,port.x,port.z,port.turn);
  for(const b of p.berths)if(!b.at){const c=Math.cos(port.turn),s=Math.sin(port.turn);b.at=[port.x+b.x*c-b.z*s,port.z+b.x*s+b.z*c]}
}
