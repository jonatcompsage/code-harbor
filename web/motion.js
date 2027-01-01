'use strict';
// Scenery that moves. Wheels turn in place, on the graphics card, and craft follow
// a path. Neither says anything about the code. Without WebGL, or when the system
// asks for less motion, everything is drawn standing still.

// Draws a wheel around `c` that turns by `rate` radians a second. `a` and `b` are
// its two directions, `a` level and `b` upright. The mark drawn first follows every
// later turn and stretch of the building, and `parkWheels` reads it back.
function wheel(m,c,a,b,rate,make){
  if(!m.wheels){make();return}
  const from=m.n;m.tri(c,add(c,a),add(c,b),0);make();m.wheels.push({from,to:m.n,rate})
}
// A craft is drawn once around its own origin, heading along +X. `path` gives its
// place at a time: x, y, z, heading and size.
function craft(m,body,path){const c={body,path,high:1};(m.fleet??=[]).push(c);return c}
const bodyOfCraft=make=>{const m=new Mesh();make(m);return m.done().buffer};
// Takes the wheels out of a finished mesh into one of their own. In live.js every
// piece has its own, so a building that moves takes its wheels along.
function parkWheels(m){
  const list=m.wheels;m.wheels=null;if(!list?.length)return;
  const mark=3*STRIDE,size=list.reduce((n,w)=>n+w.to-w.from-mark,0),buffer=new Float32Array(size),hubs=new Float32Array(size/STRIDE*7);
  let to=0,hub=0,keep=list[0].from;
  list.forEach((w,i)=>{
    const o=m.raw,f=w.from,[x,y,z]=[o[f],o[f+1],o[f+2]],spec=[x,y,z,w.rate,o[f+STRIDE]-x,o[f+STRIDE+2]-z,o[f+2*STRIDE+1]-y];
    buffer.set(o.subarray(f+mark,w.to),to);to+=w.to-f-mark;
    for(let k=(w.to-f-mark)/STRIDE;k>0;k--){hubs.set(spec,hub);hub+=7}
    // Close the gap up to the next wheel.
    const next=list[i+1]?.from??m.n;o.copyWithin(keep,w.to,next);keep+=next-w.to
  });
  m.n=keep;m.spin={buffer,hubs}
}
// Every craft where it is at time `t`.
function fleetMesh(mesh,t){
  const {fleet}=mesh;if(!fleet?.length)return null;
  const live=mesh.live??={dynamic:true,buffer:new Float32Array(fleet.reduce((n,c)=>n+c.body.length,0))},o=live.buffer;let at=0;
  for(const {body,path,high} of fleet){
    const [x,y,z,turn,k]=path(t),c=Math.cos(turn)*k,s=Math.sin(turn)*k;
    o.set(body,at);
    for(let i=0;i<body.length;i+=STRIDE){const u=body[i],v=body[i+2];o[at+i]=x+u*c-v*s;o[at+i+1]=(y+body[i+1]*k)*high;o[at+i+2]=z+u*s+v*c}
    at+=body.length
  }
  return live
}
// The open water between the island and the far shore, clear of other islands. The
// shore weaves, so `at` gives a point by its share of the way across: 0 is just
// beyond the reach of the ports, 1 is the far bank. `turn` is the heading there.
function skyway(world){
  const [a1,,b1]=world.islands[0].box,near=b1-51,at=(x,share)=>near+(shoreline(world.far,x)+1-near)*share;
  return {from:a1-(world.islands.some(i=>i.side)?18:58),to:world.maxX+(world.beds?.size?8:76),at,
    turn:(x,share,go)=>Math.atan2(go*(at(x+3,share)-at(x-3,share))/6,go)}
}
