'use strict';
// The city in pieces. A saved file redraws its own building and nothing else,
// and every piece can move: a new building rises, an edited one shakes and takes
// its new size, a deleted one sinks, and all of them glide when a city that has
// outgrown its streets is laid out again.

// What a piece looks like follows from plain values. Links to the rest of the
// city are left out, and a set counts by its size.
const aside=new Set(['isle','hood','borough','cell','slab','flat','slot','text','facts','meta','weight','path','lot','model','place']);
function signOf(about){
  return JSON.stringify(about,(key,v)=>{
    if(v===undefined||v===null||typeof v!=='object')return v;
    if(aside.has(key))return v.key;
    if(v instanceof Map||v instanceof Set)return v.size;
    if(key==='b'&&!Array.isArray(v))return undefined;
    if(key==='api')return [v.key,v.kind,v.llm,v.depth,v.endpoints?.length];
    if(Array.isArray(v)&&typeof v[0]==='string'&&['files','callers','gateways','uses'].includes(key))return v.length;
    return v
  })
}
let pool=null;
// Builds the scene from `old`, drawing only the pieces that differ.
function cityPieces(old,lots,world,settings){
  const pieces=new Map(),common=[city.name,settings.detail??lots.length<=170,Mesh.baked].join();
  let drawn=0;
  const scene=sceneMesh(lots,world,settings,(key,about,draw,{rand,lot,built,sail}={})=>{
    const sign=common+(rand?rand.seed:'')+signOf(about);
    let piece=old?.pieces?.get(key);
    if(piece?.sign===sign){if(rand)rand.seed=piece.after}
    else{
      piece=new Mesh(pool);piece.out=draw(piece);pool=piece.raw;piece.done();
      Object.assign(piece,{key,sign,after:rand?.seed});drawn++
    }
    if(lot)Object.assign(piece,{lot:{path:lot.path,x:lot.x,z:lot.z,turn:lot.turn||0,body:lot.body,height:lot.height,sx:lot.sx,sz:lot.sz,text:lot.file?.text,stack:!!lot.stack}});
    else if(built)piece.built=true;
    if(sail){piece.sail=sail;piece.pose||=sailing(sail,0)}
    pieces.set(key,piece);
    return piece.out
  });
  return Object.assign(scene,{pieces,drawn,moves:old?.moves||new Map(),ghosts:old?.ghosts||new Map()})
}

// A boat goes slowly round a long loop that starts where it was drawn, and bobs.
const loop={long:17,wide:6,rate:.085};
function sailing({x,z,turn,k,side},clock){
  const t=clock*loop.rate/(.8+.3*k),c=Math.cos(turn),s=Math.sin(turn),u=Math.sin(t)*loop.long,v=(1-Math.cos(t))*loop.wide*side;
  return {x,z,dx:u*c-v*s,dz:u*s+v*c,turn:Math.atan2(Math.sin(t)*loop.wide*side,Math.cos(t)*loop.long),up:1,dy:.09*k*Math.sin(clock*1.1+x),sway:[0,0]}
}
function sailOn(scene,clock){for(const piece of scene.pieces.values())if(piece.sail)piece.pose=sailing(piece.sail,clock)}

// Movements. Each starts now and ends on its own.
const pace={rise:1500,grow:900,shake:1000,sink:1100,glide:1700};
const ease=t=>t*t*(3-2*t),spring=t=>1-Math.exp(-6.2*t)*Math.cos(8.5*t)*(1-t);
// Compare a scene with the one before it and set its buildings in motion.
function stir(old,next,now){
  const {moves,ghosts}=next,start=(key,kind,more={})=>{const m=moves.get(key)||{};m[kind]={at:now,for:pace[kind],...more};moves.set(key,m);return m[kind]};
  const count={rise:0,shake:0,sink:0};
  for(const [key,piece] of next.pieces){
    const was=old.pieces.get(key),a=was?.lot,b=piece.lot;
    if(piece===was)continue;
    if(!was&&(b?.text!==undefined||piece.built)){start(key,'rise',{wait:Math.min(900,count.rise++*70)});continue}
    if(!a||!b)continue;
    if(a.text===undefined&&b.text!==undefined){start(key,'rise',{wait:Math.min(900,count.rise++*70)});continue}
    if(a.text!==undefined&&b.text===undefined){
      const ghost='gone '+key;ghosts.set(ghost,was);start(ghost,'sink');start(key,'rise',{wait:500});count.sink++;continue
    }
    if(Math.hypot(a.x-b.x,a.z-b.z)>.01||Math.abs(a.turn-b.turn)>.001)start(key,'glide',{x:a.x-b.x,z:a.z-b.z,turn:a.turn-b.turn});
    if(a.text!==b.text){start(key,'shake');count.shake++}
    if(Math.abs(a.height-b.height)>.05&&!b.stack)start(key,'grow',{from:clamp(a.height/b.height,.2,3)})
  }
  for(const [key,was] of old.pieces)if(!next.pieces.has(key)&&(was.lot?.text!==undefined||was.built)){ghosts.set('gone '+key,was);start('gone '+key,'sink');count.sink++}
  return count
}
// Where each moving piece is at this moment. Returns whether anything still moves.
function moveOn(scene,now){
  if(!scene?.moves?.size)return false;
  for(const [key,m] of scene.moves){
    const piece=scene.pieces.get(key)||scene.ghosts.get(key);
    if(!piece){scene.moves.delete(key);continue}
    const at=k=>m[k]&&clamp((now-m[k].at-(m[k].wait||0))/m[k].for,0,1),ended=k=>m[k]&&now-m[k].at-(m[k].wait||0)>=m[k].for;
    const pose={x:piece.lot?.x||0,z:piece.lot?.z||0,dx:0,dz:0,turn:0,up:1,sway:[0,0]};
    if(m.rise)pose.up=Math.max(.004,spring(at('rise')));
    if(m.grow)pose.up*=1+(m.grow.from-1)*(1-spring(at('grow')));
    if(m.sink)pose.up=Math.max(.004,1-ease(at('sink')));
    if(m.glide){const k=1-ease(at('glide'));pose.dx=m.glide.x*k;pose.dz=m.glide.z*k;pose.turn=m.glide.turn*k}
    const t=m.shake?at('shake'):m.sink?at('sink'):1;
    if(t<1){const k=.085*(1-t)**1.5,w=now*.052;pose.sway=[Math.sin(w)*k,Math.sin(w*1.31+1)*k*.7]}
    for(const k of Object.keys(m))if(ended(k)){delete m[k];if(k==='sink')scene.ghosts.delete(key)}
    if(Object.keys(m).length)piece.pose=pose;else{piece.pose=null;scene.moves.delete(key)}
  }
  return true
}
// Cranes and scaffolding at new buildings, and dust where the ground shakes.
function siteMesh(scene,now){
  if(!scene?.moves?.size)return null;
  const m=new Mesh();m.dynamic=true;let cranes=0,clouds=0;
  for(const [key,move] of scene.moves){
    const lot=(scene.pieces.get(key)||scene.ghosts.get(key))?.lot;if(!lot||lot.stack)continue;
    const since=k=>(now-move[k].at-(move[k].wait||0))/move[k].for,w=6*lot.sx,d=5.9*lot.sz;
    if(move.rise&&lot.text!==undefined&&since('rise')>=0&&cranes++<26)onLot(m,lot,()=>{
      const t=clamp(since('rise'),0,1),out=1-ease(clamp((t-.72)/.28,0,1)),h=(lot.height+5)*Math.min(1,t*5)*out,top=lot.body*spring(t),tint=0xf0b429,x=w+.9,z=-d-.5,turn=Math.sin(now*.0011+lot.x)*.9+2.4,c=Math.cos(turn),s=Math.sin(turn);
      if(h<1)return;
      m.box(x,.2,z,.5,h,.5,tint,0xd99a1c);m.beam([x-c*3,h,z-s*3],[x+c*9,h,z+s*9],.42,tint);m.beam([x,h+1.7,z],[x+c*8.4,h+.2,z+s*8.4],.14,0xc98d17);m.box(x-c*2.6,h-.9,z-s*2.6,1.1,.9,1.1,0x6c6f73);
      const reach=5+2*Math.sin(now*.0017+lot.z),low=Math.min(h-.6,top+1);m.beam([x+c*reach,h,z+s*reach],[x+c*reach,low,z+s*reach],.08,0x3a3d3f);m.box(x+c*reach,low-.6,z+s*reach,1.2,.5,.5,0xb8593c);
      if(out>.99)for(const a of [-1,1]){for(const b of [-1,1])m.box(a*(w+.15),.2,b*(d+.15),.16,Math.max(.4,top+1.2),.16,0xa9743f);m.box(0,Math.max(.3,top),a*(d+.15),w*2+.4,.14,.5,0xc08a4e);m.box(a*(w+.15),Math.max(.3,top),0,.5,.14,d*2+.4,0xc08a4e)}
    });
    const kind=move.shake?'shake':move.sink?'sink':null;
    if(kind&&clouds++<30)onLot(m,lot,()=>{
      const t=clamp(since(kind),0,1);if(t>=1)return;
      for(let i=0;i<9;i++){const a=i*.698+lot.x,r=1+t*(1.1+.5*Math.sin(i*2.4)),k=(.55+.35*Math.sin(i*1.7+1))*Math.sin(Math.PI*Math.min(1,t*1.15+.08));if(k>.05)m.drum(Math.cos(a)*w*r,.15+t*1.3,Math.sin(a)*d*r,k*.75,k,0xcfc3ae,k*.45,6)}
    })
  }
  return m.done()
}
