'use strict';
// Warehouses hold data, one for each store the code uses, where that store
// belongs. Databases and Amazon stores have theirs on the water. Browser storage
// and local files have theirs on the island whose code uses them.
const holds=new Set(['database','s3','dynamo','mongo','redis','search','browser','disk']);
const dockedAt=s=>s.home!=='island'&&s.key!=='docker'&&s.key!=='llm';
// Words painted on a wall or a hull. `face` is the side it reads from, 1 for +Z.
function lettering(m,text,x,y,z,s,tint,face=1,mat=MAT.sign){
  const left=-(text.length*6-1)*s/2;
  m.as(mat,()=>[...text].forEach((ch,k)=>{for(const [a,b,c,d] of strokesOf(ch)){
    const l=x+face*(left+(k*6+a)*s),r=l+face*c*s,t=y-b*s;m.quad([l,t-d*s,z],[r,t-d*s,z],[r,t,z],[l,t,z],tint)
  }}))
}
const plainName=text=>text.toUpperCase().replace(/[^A-Z0-9.]+/g,' ').trim();
// A tractor trailer heading along +X.
function truck(m,tint,k=1,cab=0xf1efe8){
  const b=(x,y,z,w,h,d,c,top)=>m.box(x*k,y*k,z*k,w*k,h*k,d*k,c,top);
  b(-.75,.62,0,3.7,1.5,1.3,tint,blend(tint,0xffffff,.35));b(-.75,.46,0,3.6,.16,1.1,0x33383c);
  b(1.86,.36,0,1.15,1.25,1.24,cab);b(2.3,1.02,0,.32,.46,1.12,0x26343d);b(1.6,1.6,0,.7,.35,1.1,cab);
  for(const x of [-2.1,-1.5,1.35,2.15])b(x,.05,0,.46,.46,1.34,0x1b1d1f);
  m.as(MAT.lamp,()=>{for(const z of [-.42,.42])b(2.45,.55,z,.08,.2,.24,0xfff3cf)})
}
// Long brick shed: arched doors with iron shutters, a low gable in the store's
// color, its name on both walls and trailers backed up to the docks.
function warehouse(m,{x=0,z=0,w,d,h,tint,name,docks=3,seed=1}){
  const brick=0x73402f,trim=0xc9b594,start=m.n,n=Math.max(2,Math.round(w/3.6)),bay=w/n;
  block(m,0,0,0,w,h,d,{...city.looks.brick,mat:MAT.plain,wall:brick,roof:0x5b5f61},{ground:true});
  for(const s of [-1,1]){
    const f=s*d/2;
    for(let i=0;i<=n;i++)m.box(-w/2+i*bay,0,f,.42,h,.3,blend(brick,0x2b1a14,.22));
    m.box(0,h-.4,f,w+.3,.4,.44,trim);m.box(0,h*.52,f,w,.16,.36,trim);
    for(let i=0;i<n;i++){
      const a=-w/2+(i+.5)*bay,q=f+s*.17,r=bay*.29,open=s>0&&i%Math.ceil(n/docks)===0;
      m.box(a,.05,f+s*.04,r*2,h*.3,.2,open?0x20262a:0x3f5a55);
      for(let k=0;k<5;k++){const u=k*Math.PI/5,v=(k+1)*Math.PI/5,y=h*.3+.05,c=[Math.cos(u)*r,Math.sin(u)*r*.62],e=[Math.cos(v)*r,Math.sin(v)*r*.62];m.tri([a,y,q],[a+s*c[0],y+c[1],q],[a+s*e[0],y+e[1],q],open?0x20262a:0x3f5a55,.9)}
      if(!open)for(let k=1;k<4;k++)m.box(a,.05+h*.3*k/4,q,r*2,.07,.05,0x2b403c)
    }
    const text=plainName(name),size=Math.min(h*.36/7,w*.86/(text.length*6));lettering(m,text,0,h*.56+size*7+.1,f+s*.24,size,0xf3ead6,s)
  }
  // Gable roof with a raised ridge light.
  const up=d*.16,o=.35,A=w/2+o,B=d/2+o;
  m.as(MAT.sign,()=>{m.quad([-A,h,B],[A,h,B],[A,h+up,0],[-A,h+up,0],tint,1.02);m.quad([A,h,-B],[-A,h,-B],[-A,h+up,0],[A,h+up,0],tint,.84)});
  for(const s of [-1,1])m.tri([s*w/2,h,-s*-d/2],[s*w/2,h,s*-d/2],[s*w/2,h+up,0],brick,.8);
  m.box(0,h+up-.25,0,w*.7,.75,1.5,0xd9d6cc,blend(tint,0x24303a,.3));
  // Trailers at the open doors, nose out.
  for(let i=0;i<n;i+=Math.ceil(n/docks)){const at=m.n;truck(m,tint,.92);m.turn(at,-w/2+(i+.5)*bay,d/2+2.9,Math.PI/2)}
  m.turn(start,x,z,0)
}
const shedSize=s=>s.opens.size+s.uses.size;
// Keep a free lot near the code that uses the store. It stays for the session.
function placeSheds(world,list){
  world.sheds??=new Map();
  for(const s of list){
    if(s.home!=='island')continue;
    const files=[...s.opens.keys()],own=world.islands.map(isle=>[isle,files.filter(p=>isle.plan.address.has(p)&&!isle.copies.has(p))]).filter(o=>o[1].length).sort((a,b)=>b[1].length-a[1].length);
    // Browser storage is kept by each interface. Local files need a few writers.
    for(const [isle,mine] of own.filter((o,i)=>!i||s.key==='browser'||o[1].length>2)){
      const key=s.key+'@'+isle.app;if(world.sheds.has(key))continue;
      const at=mine.map(p=>isle.plan.address.get(p)),x=at.reduce((n,p)=>n+p.x,0)/at.length,z=at.reduce((n,p)=>n+p.z,0)/at.length;
      const free=isle.plan.parcels.filter(p=>!p.path&&!p.shed&&p.cell.area!==isle.plan.park);if(!free.length)continue;
      const lot=free.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)-b.sx*6<Math.hypot(a.x-x,a.z-z)-a.sx*6?b:a);
      lot.shed=key;world.sheds.set(key,{key,service:s.key,isle,lot})
    }
  }
}
function shedsFor(world,list){
  const out=[];
  for(const o of (world.sheds||new Map()).values()){
    const service=list.find(s=>s.key===o.service);if(!service)continue;
    const {lot,isle}=o,[x,z]=isle.at(lot.x,lot.z);
    out.push({...lot,flat:lot,shed:o,here:[service],isle,x,z,turn:heading(isle.plan,lot.x,lot.z),height:Math.min(7.4,isle.low),path:'',key:'service:'+service.key})
  }
  return out
}
function shedMesh(m,p){
  const s=p.here[0],k=Math.min(1,p.height/7.4);
  onLot(m,p,()=>{m.as(MAT.paving,()=>m.rect(0,.27,0,11.6,11.4,0x8d8a82));warehouse(m,{z:-2.4,w:clamp(8+Math.sqrt(shedSize(s))*.8,8.6,11),d:5.6,h:5.2*k,tint:s.color,name:s.name.replace(/ storage$/,''),docks:2})},p.sx,p.sz)
}
// The way from a building to a warehouse: its street, the avenue, then the
// causeway or the street the warehouse is on.
// From the nearest street along the waterfront to a causeway, not over the park.
function driveTo(plan,port){
  const [sx,sz]=port.land,side=sz<0?-1:1,coast=coasts(plan,side),street=plan.blocks.reduce((b,q)=>Math.abs(q.right-sx)<Math.abs(b.right-sx)?q:b).right,n=Math.max(1,Math.ceil(Math.abs(sx-street)/4)),out=[];
  for(let k=0;k<=n;k++){const x=street+(sx-street)*k/n;out.push([x,shoreline(coast,x)-side*5.4])}
  return [...out,[sx,sz]]
}
function toStore(world,from,store){
  if(from.isle!==store.isle)return null;
  if(store.shed)return walk(onStreets(from.isle,[...toAvenue(from),...toAvenue(store).reverse()]),0,{truck:store.here[0].color});
  const {port}=store,c=Math.cos(port.turn),s=Math.sin(port.turn),at=(a,b)=>[port.x+a*c-b*s,port.z+a*s+b*c],way=driveTo(from.isle.plan,port);
  return walk([...onStreets(from.isle,[...toAvenue(from),[way[0][0],0],...way]),port.shore,at(-port.long/2+2,0),at(port.long*.12,port.lane||0)],0,{truck:store.here[0].color})
}
