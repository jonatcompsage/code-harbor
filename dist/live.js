'use strict';
// The city in pieces. A saved file redraws its own building and nothing else,
// and every piece can move: a new building rises, an edited one shakes and takes
// its new size, a deleted one sinks, and all of them glide when a city that has
// outgrown its streets is laid out again.

// What a piece looks like follows from plain values. Links to the rest of the
// city are left out, and a set counts by its size.
const aside=new Set(['isle','hood','borough','cell','slab','flat','slot','text','facts','meta','weight','path','lot','model','place','old']),spot=new Set(['x','z','turn']);
function signOf(about,all=false){
  return JSON.stringify(about,(key,v)=>{
    if(aside.has(key))return v?.key;
    if(!all&&spot.has(key))return undefined;
    if(v===undefined||v===null||typeof v!=='object')return v;
    if(v instanceof Map||v instanceof Set)return v.size;
    if(key==='services'&&Array.isArray(v)&&v[0]?.service)return v.map(s=>[s.service.key,s.service.color,s.open]);
    if(key==='b'&&!Array.isArray(v))return undefined;
    if(key==='api')return [v.key,v.kind,v.llm,v.depth,v.endpoints?.length];
    if(Array.isArray(v)&&typeof v[0]==='string'&&['files','callers','gateways','uses'].includes(key))return v.length;
    return v
  })
}
let pool=null;
// Builds the scene from `old`, drawing only the pieces that differ. A piece that
// stands somewhere else now keeps its shape and is moved there when it is drawn.
// With a `draft`, work stops at the time `until` by throwing `later`. The next
// call goes through the pieces again and finds those already drawn in the draft.
const later=Symbol('later');
function cityPieces(old,lots,world,settings,draft=null,until=Infinity){
  const pieces=new Map(),spots=new Map(),common=[city.name,settings.detail??lots.length<=170,Mesh.baked].join();
  let drawn=0,fresh=0;
  const scene=sceneMesh(lots,world,settings,(key,about,draw,{rand,lot,at=lot,built,sail}={})=>{
    const sign=common+(rand?rand.seed:'')+signOf(about,!at);
    let piece=old?.pieces?.get(key);
    if(piece?.sign!==sign){piece=draft?.get(key);drawn++}
    if(piece?.sign===sign){if(rand)rand.seed=piece.after}
    else{
      if(draft&&fresh++&&performance.now()>until)throw later;
      piece=new Mesh(pool);piece.out=draw(piece);pool=piece.raw;piece.done();
      Object.assign(piece,{key,sign,after:rand?.seed,home:at&&{x:at.x,z:at.z,turn:at.turn||0},built:!!built});draft?.set(key,piece)
    }
    if(at)spots.set(key,{x:at.x,z:at.z,turn:at.turn||0,...lot&&{lot:true,body:lot.body,height:lot.height,sx:lot.sx,sz:lot.sz,path:lot.path,text:lot.file?.text,stack:!!lot.stack}});
    if(sail)spots.set(key,{sail});
    pieces.set(key,piece);
    return piece.out
  });
  return Object.assign(scene,{pieces,spots,drawn,moves:old?.moves||new Map(),ghosts:old?.ghosts||new Map(),cranes:old?.cranes||new Map(),harbor:old?.harbor||{},grid:world})
}
// Where a piece stands at rest. Nothing to do where it was drawn in place.
function restOf(piece,spot){
  const a=piece.home;if(!a||!spot)return null;
  const dx=spot.x-a.x,dz=spot.z-a.z,turn=spot.turn-a.turn;
  return Math.abs(dx)+Math.abs(dz)+Math.abs(turn)<1e-9?null:{x:a.x,z:a.z,dx,dz,turn,up:1,sway:[0,0]}
}
function settleDown(scene){
  scene.moves.clear();scene.ghosts.clear();launch(null,scene);
  for(const [key,p] of scene.pieces)if(!p.sail)p.pose=restOf(p,scene.spots.get(key))
}

// A boat goes slowly round a long loop that starts where it was drawn, and bobs.
const loop={long:17,wide:6,rate:.085};
function sailing({x,z,turn,k,side,size=1},clock){
  const t=clock*loop.rate/(.8+.3*k),c=Math.cos(turn),s=Math.sin(turn),u=Math.sin(t)*loop.long*size,v=(1-Math.cos(t))*loop.wide*size*side;
  return {x,z,dx:u*c-v*s,dz:u*s+v*c,turn:Math.atan2(Math.sin(t)*loop.wide*side,Math.cos(t)*loop.long),up:1,dy:.09*k*Math.sin(clock*1.1+x),sway:[0,0]}
}
function sailOn(scene,clock){
  for(const piece of scene.pieces.values())if(piece.sail){
    const pose=piece.pose=sailing(piece.sail,clock),d=piece.drift,k=d?1-ease(clamp((clock-d.at)/4,0,1)):0;
    if(k){pose.dx+=d.x*k;pose.dz+=d.z*k}else piece.drift=null
  }
}
// The widest loop that stays off the land and the piers, on either side.
function clearLoop(sail,shores,piers){
  let best=null,most=-1;
  for(const size of [1,.7,.45,.25])for(const side of [sail.side,-sail.side]){
    const way={...sail,size,side};let near=Infinity;
    for(let i=0;i<14&&near>most;i++){
      const o=sailing(way,i/14*2*Math.PI/loop.rate*(.8+.3*sail.k)),p=[sail.x+o.dx,sail.z+o.dz];
      for(const q of shores){if(inside(p,q))near=0;for(let j=1;j<q.length;j++)near=Math.min(near,toLine(p,q[j-1],q[j]))}
      for(const a of piers)near=Math.min(near,Math.hypot(p[0]-a.x,p[1]-a.z)-a.R)
    }
    if(near>=10)return way;
    if(near>most){most=near;best=way}
  }
  return best
}
// Boats take up their new courses. One that is only a little off glides across.
function launch(old,scene,clock=0){
  const {grid:world,harbor}=scene,piers=[...(world.ports||new Map()).values()],sign=JSON.stringify([world.islands.map(i=>[i.plan.mark,i.plan.blocks.length,i.dx,i.dz]),piers.map(p=>[p.x,p.z])]);
  if(harbor.sign!==sign){harbor.sign=sign;harbor.ways=new Map();harbor.shores=world.islands.map(i=>[...coasts(i.plan,-1),...coasts(i.plan,1).reverse()].map(p=>i.at(...p)))}
  for(const [key,piece] of scene.pieces){
    const sail=scene.spots.get(key)?.sail;if(!sail)continue;
    const id=[sail.x,sail.z,sail.turn,sail.side].join(),was=old?.pieces.get(key)?.pose;
    if(!harbor.ways.has(id))harbor.ways.set(id,clearLoop(sail,harbor.shores,piers));
    piece.sail=harbor.ways.get(id);
    const now=sailing(piece.sail,clock),x=was?was.x+was.dx-now.x-now.dx:0,z=was?was.z+was.dz-now.z-now.dz:0;
    piece.drift=Math.hypot(x,z)>.05&&Math.hypot(x,z)<70?{x,z,at:clock}:null;
    piece.pose=was&&piece.drift?{...now,dx:now.dx+x,dz:now.dz+z}:now
  }
}

// Movements. Each starts now and ends on its own.
const pace={rise:1500,grow:900,shake:1000,sink:1100,glide:1700};
const ease=t=>t*t*(3-2*t),spring=t=>1-Math.exp(-6.2*t)*Math.cos(8.5*t)*(1-t);
// Compare a scene with the one before it and set its buildings in motion.
function stir(old,next,now){
  launch(old,next,now/1000);
  const {moves,ghosts}=next,start=(key,kind,more={})=>{const m=moves.get(key)||{};m[kind]={at:now,for:pace[kind],...more};moves.set(key,m)};
  const count={rise:0,shake:0,sink:0},rise=key=>start(key,'rise',{wait:Math.min(900,count.rise++*70)}),leave=(key,piece,spot)=>{ghosts.set('gone '+key,{piece,spot});start('gone '+key,'sink');count.sink++};
  for(const [key,piece] of next.pieces){
    const was=old.pieces.get(key),a=old.spots.get(key),b=next.spots.get(key);
    if(!was){if(b?.text!==undefined||piece.built)rise(key);else if(!b?.sail)piece.pose=restOf(piece,b);continue}
    if(!a||!b||b.sail)continue;
    if(b.lot&&a.text===undefined&&b.text!==undefined){rise(key);continue}
    if(b.lot&&a.text!==undefined&&b.text===undefined){leave(key,was,a);start(key,'rise',{wait:500});continue}
    // Land that was drawn again has no old place to come from.
    if((b.lot||piece===was)&&(Math.hypot(a.x-b.x,a.z-b.z)>.01||Math.abs(a.turn-b.turn)>.001)){
      const m=moves.get(key)?.glide,k=m?1-ease(clamp((now-m.at)/m.for,0,1)):0;
      start(key,'glide',{x:a.x-b.x+(m?m.x*k:0),z:a.z-b.z+(m?m.z*k:0),turn:a.turn-b.turn+(m?m.turn*k:0)})
    }else if(!moves.has(key))piece.pose=restOf(piece,b);
    if(!b.lot)continue;
    if(a.text!==b.text){start(key,'shake');count.shake++}
    if(Math.abs(a.height-b.height)>.05&&!b.stack)start(key,'grow',{from:clamp(a.height/b.height,.2,3)})
  }
  for(const [key,was] of old.pieces)if(!next.pieces.has(key)&&(old.spots.get(key)?.text!==undefined||was.built))leave(key,was,old.spots.get(key));
  return count
}
// Where each moving piece is at this moment. Returns whether anything still moves.
function moveOn(scene,now){
  if(!scene?.moves?.size)return false;
  for(const [key,m] of scene.moves){
    const ghost=scene.ghosts.get(key),piece=ghost?ghost.piece:scene.pieces.get(key),spot=ghost?ghost.spot:scene.spots.get(key);
    if(!piece){scene.moves.delete(key);continue}
    const rest=restOf(piece,spot),at=k=>clamp((now-m[k].at-(m[k].wait||0))/m[k].for,0,1);
    const pose=rest||{x:piece.home?.x||0,z:piece.home?.z||0,dx:0,dz:0,turn:0,up:1,sway:[0,0]};
    if(m.rise)pose.up=Math.max(.004,spring(at('rise')));
    if(m.grow)pose.up*=1+(m.grow.from-1)*(1-spring(at('grow')));
    if(m.sink)pose.up=Math.max(.004,1-ease(at('sink')));
    if(m.glide){const k=1-ease(at('glide'));pose.dx+=m.glide.x*k;pose.dz+=m.glide.z*k;pose.turn+=m.glide.turn*k}
    const t=m.shake?at('shake'):m.sink?at('sink'):1;
    if(t<1){const k=.085*(1-t)**1.5,w=now*.052;pose.sway=[Math.sin(w)*k,Math.sin(w*1.31+1)*k*.7]}
    for(const k of Object.keys(m))if(at(k)>=1){if(k==='sink')scene.ghosts.delete(key);delete m[k]}
    if(Object.keys(m).length)piece.pose=pose;else{piece.pose=restOf(piece,spot);scene.moves.delete(key)}
  }
  return true
}
// Cranes and scaffolding stand at a building while it goes up and for as long as
// its file is still being written. Dust rises where the ground shakes.
function siteMesh(scene,now,sites=[]){
  const cranes=scene.cranes,dt=clamp((now-(cranes.seen||now))/1000,0,.1),busy=new Set();cranes.seen=now;
  for(const [key,move] of scene.moves)if(move.rise&&now>=move.rise.at+(move.rise.wait||0))busy.add(key);
  if(sites.length){
    scene.keys??=new Map([...scene.spots].filter(([,s])=>s.path).map(([key,s])=>[s.path,key]));
    for(const path of sites){const key=scene.keys.get(path);if(key)busy.add(key)}
  }
  for(const key of busy)if(!cranes.has(key)&&cranes.size<36){const s=scene.spots.get(key);if(s?.lot&&!s.stack&&s.text!==undefined)cranes.set(key,0)}
  if(!scene.moves.size&&!cranes.size)return null;
  const m=new Mesh();m.dynamic=true;let clouds=0;
  for(const [key,was] of cranes){
    const lot=scene.spots.get(key),up=clamp(was+(busy.has(key)?dt*3:-dt*2),0,1);
    if(!lot||!up&&!busy.has(key)){cranes.delete(key);continue}
    cranes.set(key,up);if(up)onLot(m,lot,()=>{
      const w=6*lot.sx,d=5.9*lot.sz,h=(lot.height+5)*ease(up),top=lot.body*(scene.pieces.get(key).pose?.up??1),tint=0xf0b429,x=w+.9,z=-d-.5,turn=Math.sin(now*.0006+lot.x)*.9+2.4,c=Math.cos(turn),s=Math.sin(turn);
      if(h<1)return;
      m.box(x,.2,z,.5,h,.5,tint,0xd99a1c);m.beam([x-c*3,h,z-s*3],[x+c*9,h,z+s*9],.42,tint);m.beam([x,h+1.7,z],[x+c*8.4,h+.2,z+s*8.4],.14,0xc98d17);m.box(x-c*2.6,h-.9,z-s*2.6,1.1,.9,1.1,0x6c6f73);
      const reach=5+2*Math.sin(now*.0011+lot.z),low=Math.min(h-.6,top+1);m.beam([x+c*reach,h,z+s*reach],[x+c*reach,low,z+s*reach],.08,0x3a3d3f);m.box(x+c*reach,low-.6,z+s*reach,1.2,.5,.5,0xb8593c);
      if(up===1)for(const a of [-1,1]){for(const b of [-1,1])m.box(a*(w+.15),.2,b*(d+.15),.16,Math.max(.4,top+1.2),.16,0xa9743f);m.box(0,Math.max(.3,top),a*(d+.15),w*2+.4,.14,.5,0xc08a4e);m.box(a*(w+.15),Math.max(.3,top),0,.5,.14,d*2+.4,0xc08a4e)}
    })
  }
  for(const [key,move] of scene.moves){
    const kind=move.shake?'shake':move.sink?'sink':null,lot=scene.ghosts.get(key)?.spot||scene.spots.get(key);
    if(!kind||!lot?.lot||lot.stack||clouds++>=30)continue;
    onLot(m,lot,()=>{
      const t=clamp((now-move[kind].at)/move[kind].for,0,1),w=6*lot.sx,d=5.9*lot.sz;if(t>=1)return;
      for(let i=0;i<9;i++){const a=i*.698+lot.x,r=1+t*(1.1+.5*Math.sin(i*2.4)),k=(.55+.35*Math.sin(i*1.7+1))*Math.sin(Math.PI*Math.min(1,t*1.15+.08));if(k>.05)m.drum(Math.cos(a)*w*r,.15+t*1.3,Math.sin(a)*d*r,k*.75,k,0xcfc3ae,k*.45,6)}
    })
  }
  return m.done()
}
