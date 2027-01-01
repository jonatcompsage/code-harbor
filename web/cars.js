'use strict';
// The car each city is known for. One of them goes round the main island at all
// hours, whatever the code does, and the page can ride behind it. Which one it is
// stands in the table of the city, as `ownCar`. They all take the same round at the
// same pace, so another city puts another car in the same place.
const ownCar=()=>fix.patrols?.find(p=>p.key==='own car');
// A side view, cut out as wide as the car. The points go round an outline without dents.
function slab(m,points,half,col,edge=col){
  for(const s of [-1,1])for(let i=1;i<points.length-1;i++)m.tri(...[points[0],points[i],points[i+1]].map(([x,y])=>[x,y,s*half]),col,.85);
  points.forEach((a,i)=>{const b=points[(i+1)%points.length];m.quad([a[0],a[1],-half],[b[0],b[1],-half],[b[0],b[1],half],[a[0],a[1],half],edge,1)})
}
// A round barrel that lies along the car, and a wheel that stands beside it.
function tubeAlong(m,x1,x2,y,z,r,col,end=col,n=8){
  const at=(x,i)=>{const a=(i+.5)/n*Math.PI*2;return [x,y+Math.cos(a)*r,z+Math.sin(a)*r]};
  for(let i=0;i<n;i++){m.quad(at(x1,i),at(x2,i),at(x2,i+1),at(x1,i+1),col,.9);for(const x of [x1,x2])m.tri([x,y,z],at(x,i),at(x,i+1),end,.8)}
}
function spokes(m,x,z,r,col,tire){
  const n=10,at=(a,k)=>[x+Math.cos(a)*k,r+Math.sin(a)*k];
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,[p,q,u,v]=[at(a,r),at(b,r),at(b,r*.8),at(a,r*.8)];
    for(const s of [-.07,.07])m.quad([...p,z+s],[...q,z+s],[...u,z+s],[...v,z+s],tire,1);
    m.quad([...p,z-.07],[...q,z-.07],[...q,z+.07],[...p,z+.07],tire,1);
    if(i%2===0)m.beam([x,r,z],[...at(a,r*.85),z],.07,col)
  }
  m.box(x,r-.1,z,.2,.2,.24,col)
}
Object.assign(rides,{
  // New York: a round old cab, with checkers down its sides and a light on the roof.
  cab:{kind:'own',lights:0,long:3.9,wide:1.5,tall:1.4,draw(m,t){
    const dark=0x1b1d1f,pale=0xf4f1e6,chrome=0xb9c0c4,glass=0x25323b;
    slab(m,[[-1.92,.3],[1.9,.3],[1.95,.72],[1.75,.9],[-1.8,.95],[-1.95,.78]],.74,t,blend(t,0xffffff,.12));
    slab(m,[[-1.25,.92],[1,.9],[.55,1.52],[-.9,1.54]],.63,glass);slab(m,[[-.98,1.5],[.62,1.48],[.5,1.62],[-.85,1.64]],.66,t);
    for(const s of [-1,1]){
      for(const [a,b] of [[[-1.27,.92],[-.92,1.54]],[[-.1,.92],[-.1,1.54]],[[1.02,.9],[.57,1.52]]])m.beam([...a,s*.63],[...b,s*.63],.1,t);
      for(let i=0;i<14;i++)for(let k=0;k<2;k++)m.box(-1.62+i*.25,.62+k*.11,s*.745,.25,.11,.02,(i+k)%2?dark:pale);
      for(const x of [-1.2,1.2]){m.box(x,.02,s*.64,.66,.6,.24,dark);m.box(x,.2,s*.77,.24,.24,.03,chrome)}
      m.as(MAT.glow,()=>{m.box(-1.95,.6,s*.56,.06,.2,.22,0xff3a22);m.box(1.95,.56,s*.52,.06,.22,.26,0xfff0c0)})
    }
    for(const x of [-2,2])m.box(x,.3,0,.14,.16,1.5,chrome);m.box(-1.98,.55,0,.05,.18,.5,pale);m.box(-1.84,.94,0,.1,.03,.9,chrome);
    m.box(-.1,1.62,0,.34,.06,.84,dark);m.as(MAT.glow,()=>m.box(-.1,1.68,0,.26,.24,.76,0xfff3c4))
  }},
  // Gotham: the Batmobile.
  night:{kind:'own',long:4.4,wide:1.5,tall:1,draw(m,t){
    const edge=blend(t,0x8fa0b5,.24),rim=blend(t,0x9fb2c8,.55),deep=0x0b0d10;
    // A long nose, a low cabin, and two scalloped fins at the back.
    m.box(.15,.16,0,3.9,.34,1.5,t,edge);m.box(1.2,.5,0,1.7,.14,1,edge,t);m.box(-1.35,.5,0,1.5,.26,1.3,t,edge);m.box(-.25,.5,0,1.25,.46,.86,0x2c3a48,t);m.box(2.12,.2,0,.3,.22,.9,deep);
    for(const s of [-1,1]){
      // Each fin is a wing: one long edge up to the tip, then two bites out of the back.
      const z=s*.62,wing=[[-.55,.6],[-1.5,1.15],[-2.75,2.1],[-2.3,1.4],[-2.75,1.25],[-2.25,.9],[-2.4,.6]],lean=y=>z+s*(y-.6)*.16;
      for(const k of [-.07,.07])for(let i=1;i<wing.length-1;i++){const [a,b,c]=[wing[0],wing[i],wing[i+1]];m.tri([a[0],a[1],lean(a[1])+k],[b[0],b[1],lean(b[1])+k],[c[0],c[1],lean(c[1])+k],edge,1)}
      for(let i=1;i<wing.length;i++){const [a,b]=[wing[i-1],wing[i]];m.quad([a[0],a[1],lean(a[1])-.07],[b[0],b[1],lean(b[1])-.07],[b[0],b[1],lean(b[1])+.07],[a[0],a[1],lean(a[1])+.07],rim,1)}
      for(const x of [-1.25,1.3])m.box(x,.03,s*.7,.72,.46,.2,deep);
      m.as(MAT.glow,()=>{m.box(2.1,.38,s*.52,.12,.1,.34,0xfff0c0);m.box(-2.02,.4,s*.45,.1,.1,.3,0xff3a22)})
    }
    m.as(MAT.glow,()=>m.drum(-2.08,.34,0,.16,.16,0xffa13a,.16,7));
    m.drum(-1.95,.28,0,.26,.26,0x3a4048,.26,8)
  }},
  // Steampunk: a boiler in front, a cabin behind it, and wheels like a wagon's.
  steamer:{kind:'own',lights:0,long:4.3,wide:1.6,tall:1.7,draw(m,t){
    const brass=0xc08a3c,bright=0xe0b25e,iron=0x33302e,wood=0x5a3423,glass=0x2f5a58;
    m.box(0,.56,0,4,.16,1,iron);tubeAlong(m,.25,1.95,1.12,0,.5,t,brass);
    for(const x of [.4,1.1,1.8])tubeAlong(m,x-.06,x+.06,1.12,0,.55,bright);
    m.drum(1.5,1.55,0,.17,.95,iron,.15,8);m.drum(1.5,2.45,0,.16,.3,brass,.32,8);m.drum(.75,1.58,0,.2,.26,bright,.08,8);
    // The cabin: red wood, brass corners, a round window and a low roof.
    m.box(-1.05,.72,0,1.9,1.2,1.36,wood);m.box(-1.05,1.28,0,1.96,.42,1.1,glass);m.box(-1.05,1.32,0,1.3,.36,1.42,glass);
    slab(m,[[-2.14,1.9],[.06,1.9],[-.14,2.08],[-1.94,2.08]],.8,brass,bright);
    for(const s of [-1,1]){
      for(const x of [-1.98,-.12])m.box(x,.72,s*.66,.12,1.2,.12,brass);
      spokes(m,-1.15,s*.86,.74,bright,iron);spokes(m,1.35,s*.72,.5,bright,iron);
      m.beam([-1.15,.74,s*.97],[1.35,.5,s*.84],.08,brass);
      m.as(MAT.lamp,()=>m.box(-2.05,1.5,s*.52,.14,.24,.2,0xffb45c));m.as(MAT.glow,()=>{m.box(2.05,.94,s*.34,.14,.24,.24,0xffdf9a);m.box(-2.06,.78,s*.48,.08,.14,.2,0xff3a22)})
    }
    tubeAlong(m,-2.1,-2,1.3,0,.34,brass,bright,10);m.as(MAT.glow,()=>tubeAlong(m,-2.13,-2.08,1.3,0,.23,0xff8a34,0xffa650,10));
    m.box(-2.12,.5,0,.16,.12,1.3,brass)
  },
  // Its smoke stays behind where it came out, and goes up over whoever follows.
  trail(m,p,d,clock){for(let i=0;i<4;i++){
    const age=((clock*2+i/4)%1)*.55,L=p.way.length,[x,z,,up]=pointOn(p.way,((d+2.2-age*p.pace)%L+L)%L),r=.3+age*1.1;
    m.drum(x,up+4.2+age*5.5,z,r*.7,r,blend(0xe6dfd2,0x9b9186,age*1.6),r,6);m.drum(x,up+4.2+age*5.5+r,z,r,r*.6,0xe6dfd2,r*.4,6)
  }}},
  // Cyberpunk: no wheels, a wedge over its own light.
  hover:{kind:'own',lights:0,long:4.4,wide:1.6,tall:1,draw(m,t){
    const edge=blend(t,0x9fb0e0,.3),cyan=0x22d8ff,pink=0xff2e9a;
    slab(m,[[-2.05,.62],[-1.7,.42],[1.6,.42],[2.25,.6],[1.1,.86],[-1.2,1.12],[-2.05,1.06]],.66,t,edge);
    slab(m,[[-1.35,1.08],[1,.86],[.1,1.4],[-.85,1.44]],.5,0x141a2e,0x2a3a66);
    for(const s of [-1,1]){
      // Pods at the four corners hold it up.
      for(const x of [-1.35,1.25]){hoverPod(m,x,s);m.as(MAT.glow,()=>m.box(x,.2,s*.84,.86,.06,.3,cyan))}
      m.as(MAT.glow,()=>{m.box(-.05,.7,s*.675,2,.06,.03,pink);m.box(2.02,.6,s*.4,.16,.07,.5,0xd8f6ff)});
      // Two fins, and an engine under each.
      m.quad([-1.1,1.1,s*.58],[-2.05,1.06,s*.58],[-2.45,1.78,s*.74],[-2,1.72,s*.72],edge,1);m.beam([-2.05,1.06,s*.6],[-2.45,1.78,s*.74],.07,t);
      tubeAlong(m,-2.3,-1.8,.82,s*.36,.24,0x2a3048,0x11141f);m.as(MAT.glow,()=>tubeAlong(m,-2.34,-2.3,.82,s*.36,.17,cyan,0xb8f4ff))
    }
    m.as(MAT.glow,()=>{m.box(-2.09,1.02,0,.05,.07,1.3,pink);m.box(0,.34,0,2.6,.04,.8,cyan)})
  },
  rise:clock=>.5+Math.sin(clock*2.2)*.09}
});
// A pod of the hover car.
function hoverPod(m,x,s){m.box(x,.26,s*.84,1,.34,.38,0x2a3048,0x4a5274);m.box(x,.42,s*.68,.5,.14,.3,0x1a1f33)}
