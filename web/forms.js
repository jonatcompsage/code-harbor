'use strict';
// Buildings shaped by what their code is built from. The main construct of a file
// gives its building a body, and up to four more add a part to it. The language
// still gives the material, the city the roofs and ornaments, and the size comes
// from the length and use of the file. See constructs.js for how they are found.

// What a city puts on a ledge, such as beasts of stone.
const perches={};
function ledge(m,{look},x,y,z,w,d,n=4){
  cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);if(city.perch&&y>6)perches[city.perch](m,x,y+.1,z,w,d,look,1,n)
}
// A smaller roof for a side tower, in the style of the main one.
const lesser=(design,k=.55)=>({...design,onRoof:null,scale:design.scale*k,top:design.top==='bare'||!city.crowned?'flat':design.top});
// The roof of a lower tower. It carries a part, if the file has one for it.
function sideRoof(m,design,x,y,z,w,d,r,rich,k){
  const free=m.spots.length<(design.onRoof?.length||0);
  roofTop(m,free?{...lesser(design,k),top:'bare'}:lesser(design,k),x,y,z,w,d,r,rich&&!free);
  if(free)m.spots.push({x,y,z,k:clamp(Math.min(w,d)/2.9,.5,1.5)})
}
// Half a roof for the crown, and the other half open for the parts.
function terrace(m,design,need,x,y,z,w,d,r){
  const {look}=design,s=design.seed%2?1:-1,small=Math.max(w,d)<4.4,wide=w>=d*.75,deck={x,y,z,w,d};
  const half=small?[x,z,w,d]:wide?[x+s*w*.24,z,w*.46,d*.86]:[x,z-d*.24,w*.9,d*.46],[a,b,u,v]=half;
  if(!small){
    parapet(m,x,y,z,w,d,look.trim,.5);
    const own=wide?[x-s*w*.23,z,w*.5,d*.8]:[x,z+d*.22,w*.84,d*.5];
    roofTop(m,{...design,onRoof:null,scale:design.scale*.85},own[0],y,own[1],own[2],own[3],r,false);m.paint=m.deck
  }else roofTop(m,{...design,onRoof:null,top:'bare'},x,y,z,w,d,r,false);
  m.deck=deck;
  const cols=need>2&&Math.min(u,v)/Math.max(u,v)>.42||need===2&&small?2:1,rows=Math.ceil(need/cols),long=v>=u,[across,along]=long?[u/cols,v/rows]:[v/cols,u/rows],k=clamp(Math.min(across,along)/2.6,.4,1.5);
  for(let i=0;i<need;i++){const p=(i%cols-(cols-1)/2)*across,q=(Math.floor(i/cols)-(rows-1)/2)*along;m.spots.push({x:a+(long?p:q),y,z:b+(long?q:p),k})}
}
const circle=(x,z,r,n=10)=>Array.from({length:n},(_,i)=>{const a=-i*2*Math.PI/n;return [x+Math.cos(a)*r,z+Math.sin(a)*r]});
Object.assign(shapes,{
  // Threads: shafts that rise side by side and meet at a few floors.
  strands(m,h,design,r,rich){
    const {look}=design,n=clamp(design.units,3,5),base=Math.min(h*.2,3.6),w=n>4?2.9:3.6,side=r()<.5?-1:1;
    const spots={3:[[0,-2.5],[-3.3,1.7],[3.3,1.3]],4:[[-2.9,-2.5],[2.9,-2.5],[-2.9,2.5],[2.9,2.5]],5:[[0,0],[-3.6,-3],[3.6,-3],[-3.6,3],[3.6,3]]}[n].map(([x,z])=>[x*side,z]);
    block(m,0,.3,.05,11,base,9.9,{...look,wall:blend(look.wall,look.trim,.4)},{ground:true});cornice(m,0,.4+base,.05,11,9.9,look.trim,.3,.16);
    const tops=spots.map((_,i)=>i?h*(.94-.1*i-.05*r()):h),low=Math.min(...tops);
    spots.forEach(([x,z],i)=>{
      const H=tops[i]-base;block(m,x,.3+base,z,w,H,w,look);
      for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*w/2,.3+base,z+b*w/2,.3,H,.3,look.trim)
    });
    // The floors where they wait for each other.
    for(const t of h>16?[.4,.74]:[.62]){const y=base+(low-base)*t;spots.forEach((a,i)=>{for(const b of spots.slice(i+1))if(Math.hypot(a[0]-b[0],a[1]-b[1])<7.4)m.beam([a[0],y,a[1]],[b[0],y,b[1]],1.05,look.trim)})}
    for(let i=n-1;i>=0;i--){const [x,z]=spots[i],y=.3+tops[i];if(i<2||rich)ledge(m,design,x,y,z,w,w,i?0:2);if(i)sideRoof(m,design,x,y,z,w,w,r);else roofTop(m,design,x,y,z,w,w,r,rich)}
    if(city.perch&&h>9)perches[city.perch](m,0,.4+base,.05,10.6,9.8,look,1,2);
    return {x:0,z:5,h:base}
  },
  // Classes: a house for each one, every one with a roof of its own.
  wings(m,h,design,r,rich){
    const {look}=design,n=clamp(design.units,2,4),side=r()<.5?-1:1;
    const list=[[[-2.7,0,5.5,10,1],[2.95,-.7,5.1,8.4,.68]],[[-2.7,0,5.5,10,1],[2.95,-2.4,5.1,5.2,.76],[2.95,2.7,4.7,4.5,.48]],[[-2.7,-1.7,5.5,6.6,1],[2.95,-2.4,5.1,5.2,.78],[2.95,2.7,4.7,4.5,.55],[-2.7,3.35,5,3.3,.36]]][n-2];
    list.forEach(([x,z,w,d,k],i)=>{
      const H=Math.max(1.6,h*(i?k*(.92+.16*r()):1));list[i].push(H);x*=side;
      const own=i%2?{...look,wall:blend(look.wall,look.trim,.45)}:look;
      block(m,x,.3,z,w,H,d,own,{ground:true});
      for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*(w/2-.1),.3,z+b*(d/2-.1),.5,H,.5,look.trim);
      if(i&&z+d/2>2)m.box(x,.3,z+d/2+.04,1.1,1.8,.12,0x1f2a31)
    });
    for(let i=n-1;i>=0;i--){const [x,z,w,d,,H]=list[i];ledge(m,design,x*side,.3+H,z,w,d,i?0:4);if(i)sideRoof(m,design,x*side,.4+H,z,w,d,r,rich,.7);else roofTop(m,design,x*side,.4+H,z,w,d,r,rich)}
    const f=list[n>3?3:0];return {x:f[0]*side,z:f[1]+f[3]/2,h:f[5]}
  },
  // Maps and sets: a rack of equal pigeonholes, some of them filled.
  rack(m,h,design,r,rich){
    const {look}=design,w=9.6,d=8.8,cell=clamp(h/5,1.5,2.7),rows=Math.max(2,Math.round(h/cell)),step=h/rows,cols=4,pale=blend(look.trim,0xffffff,city.crowned?.05:.18);
    block(m,0,.3,0,w-.9,h,d-.9,{...look,wall:blend(look.wall,0x14181c,.25)},{ground:true});
    for(let i=0;i<=rows;i++)m.box(0,.3+i*step-(i?.28:0),0,w,.28,d,pale);
    for(const s of [-1,1]){for(let i=0;i<=cols;i++)m.box(-w/2+.15+i*(w-.3)/cols,.3,s*(d/2-.23),.3,h,.46,pale);for(let i=1;i<cols;i++)m.box(s*(w/2-.23),.3,-d/2+i*d/cols,.46,h,.3,pale)}
    // Filled ones stand out a little.
    const taken=new Set();for(let i=Math.min(18,Math.round(rows*cols*.3));i>0;i--){const a=Math.floor(r()*cols),b=Math.floor(r()*(rows-1))+(rows>3?1:0),c=r(),place=[a,b,c<.7].join();if(taken.has(place))continue;taken.add(place);m.box(-w/2+.15+(a+.5)*(w-.3)/cols,.3+b*step+.08,c<.7?d/2-.12:-d/2+.12,(w-.3)/cols-.5,step*.72,.5,blend(look.trim,[look.wall,0xd9cdb4,0x6f8794][i%3],.6))}
    ledge(m,design,0,.3+h,0,w,d);roofTop(m,design,0,.4+h,0,w,d,r,rich);return {x:0,z:d/2,h}
  },
  // Lists, stacks and queues: equal boxes one on another, the next one pushed out.
  piles(m,h,design,r,rich){
    const {look}=design,n=clamp(Math.round(h/4.2),2,9),step=h/n,w=9,d=8.4,out=n>3?1+Math.floor(r()*(n-2)):-1,side=r()<.5?-1:1;
    for(let i=0;i<n;i++){
      const y=.3+i*step,gap=i===n-1?0:Math.min(.5,step*.14),x=i===out?side*1.15:0;
      block(m,x,y,0,w,step-gap,d,i%2?{...look,wall:blend(look.wall,look.trim,.4)}:look,{ground:!i});m.box(x,y+step-gap-.24,0,w+.3,.26,d+.3,look.trim);
      if(gap)m.box(0,y+step-gap,0,w-1.4,gap,d-1.4,0x24282c)
    }
    if(city.perch&&out>1)perches[city.perch](m,side*1.15,.3+(out+1)*step-.5,0,w-.4,d,look,.9,2);
    ledge(m,design,0,.3+h,0,w,d);roofTop(m,design,0,.4+h,0,w,d,r,rich);return {x:0,z:d/2,h:step}
  },
  // Trees and graphs: one trunk that parts in two, and in two again.
  forks(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,base=h*(h>9?.34:.55),mid=h*.66,tall=h>15;
    block(m,0,.3,.1,10,base,9.6,look,{ground:true});ledge(m,design,0,.3+base,.1,10,9.6,2);
    const limbs=[[-2.55,-.3,1],[2.55,.3,.9]].map(([x,z,k])=>[x*side,z,k]),ends=[];
    for(const [x,z,k] of limbs){
      const to=tall?mid*k:h*k;block(m,x,.3+base,z,4.3,to-base,6.6,look);
      m.beam([0,.3+base*.72,4.95],[x,.3+base+.6,z+3.35],.5,look.trim);
      if(!tall){ends.push([x,z,4.3,6.6,to]);continue}
      cornice(m,x,.4+to,z,4.3,6.6,look.trim,.3,.16);
      for(const s of [-1,1]){const H=h*(x===limbs[0][0]&&s<0?1:k*(.8+.14*r())),q=z+s*1.85;block(m,x,.3+to,q,3.4,Math.max(.8,H-to),2.7,look);ends.push([x,q,3.4,2.7,Math.max(to+.8,H)])}
    }
    ends.sort((a,b)=>a[4]-b[4]);ends.forEach(([x,z,w,d,H],i)=>{const last=i===ends.length-1;ledge(m,design,x,.3+H,z,w,d,last?2:0);if(last)roofTop(m,design,x,.4+H,z,w,d,r,rich);else sideRoof(m,design,x,.4+H,z,w,d,r,false,.6)});
    return {x:0,z:4.9,h:base}
  },
  // Data models: a cabinet, with a drawer for each kind of record.
  cabinet(m,h,design,r,rich){
    const {look}=design,w=9.8,d=8.4,z=-.35,rows=clamp(Math.round(h/3),2,9),step=h/rows,face=blend(look.trim,look.wall,.3),pale=blend(look.trim,0xffffff,.45),open=Math.floor(r()*rows*2);
    block(m,0,.3,z,w,h,d,look,{ground:true});
    for(let i=0;i<rows;i++)for(const s of [-1,1]){
      if(!i&&s<0)continue;
      const k=i*2+(s>0),out=k===open?1.05:.42+.2*((k*7+design.units)%3),y=.3+i*step+.16,x=s*w*.245;
      m.box(x,y,z+d/2+out/2,w*.455,step-.34,out,face,blend(face,0x14181c,.35));m.box(x,y+step*.5,z+d/2+out+.05,w*.2,step*.2,.1,pale);m.box(x,y+step*.2,z+d/2+out+.1,w*.13,.16,.22,0x2a2d30);
      if(i%2===(s>0?0:1)){m.box(s*(w/2+.2),y,z,.4,step-.34,d*.8,face);m.box(s*(w/2+.43),y+step*.5,z,.08,step*.2,d*.26,pale)}
    }
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:-w*.245,z:z+d/2+.05,h:Math.max(step,Math.min(h,3))}
  },
  // Queries: a gate that everything passes through, with bars that let some by.
  gate(m,h,design,r,rich){
    const {look}=design,two=design.units>7&&h>12,high=h*(.34+.2*r()),from=h>22&&r()<.45?h*.3:0,d=7.8,W=11,pier=two?2.3:3.3,gap=(W-pier*(two?3:2))/(two?2:1),dark={...look,wall:blend(look.wall,0x14181c,.3)};
    const open=two?[-(gap+pier)/2,(gap+pier)/2]:[0];
    if(from)block(m,0,.3,0,W,from,d,look,{ground:true});
    for(const x of two?[-W/2+pier/2,0,W/2-pier/2]:[-W/2+pier/2,W/2-pier/2])block(m,x,.3+from,0,pier,high,d,look,{ground:!from});
    block(m,0,.3+from+high,0,W,h-from-high,d,look);m.box(0,.3+from+high-.1,0,W+.2,.5,d+.2,look.trim);if(from)m.box(0,.3+from-.3,0,W+.2,.34,d+.2,look.trim);
    for(const x of open){
      m.quad([x-gap/2,.32+from,d/2],[x+gap/2,.32+from,d/2],[x+gap/2,.32+from,-d/2],[x-gap/2,.32+from,-d/2],0x8f8778);
      const bars=Math.round(gap/.95);for(let i=1;i<bars;i++)m.box(x-gap/2+i*gap/bars,.3+from,0,.2,high,.2,0x3a3e42);
      for(let y=.3+from+1.6;y<from+high-.6;y+=2.2)m.box(x,y,0,gap,.2,.26,0x3a3e42);
      if(city.arches)for(const s of [-1,1])archRib(m,x,.3+from+Math.max(.2,high-gap*.9),s*(d/2+.05),gap,Math.min(high,gap*.9),.5,look.trim)
    }
    ledge(m,design,0,.3+h,0,W-.6,d);roofTop(m,design,0,.4+h,0,W-.3,d,r,rich);return {x:-W/2+pier/2,z:d/2,h:from+high}
  },
  // Databases: banded cylinders around a pump house.
  silos(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,list=[[-2.75,-1.75,2.65,1],[2.9,-1.9,2.5,.78],[.2,1.9,2.2,.56]].slice(0,h>7?3:2),house=Math.min(3.2,h*.5),pale=blend(look.wall,look.trim,.5);
    block(m,0,.3,3.55,7.4,house,2.9,{...look,wall:pale},{ground:true});parapet(m,0,.3+house,3.55,7.4,2.9,look.trim,.3);
    for(let j=list.length-1;j>=0;j--){
      const [X,z,R,k]=list[j],x=X*side,H=h*k,n=clamp(Math.round(H/3),2,8),step=H/n;
      for(let i=0;i<n;i++){const y=.3+i*step,gap=Math.min(.42,step*.16);prism(m,circle(x,z,R),y,step-gap,i%2?{...look,wall:pale}:look,{ground:!i});m.drum(x,y+step-gap,z,i<n-1?R*.9:R+.14,gap,i<n-1?0x2b2f33:look.trim,undefined,10)}
      if(city.perch&&!j&&h>9)perches[city.perch](m,x,.3+h,z,R*1.6,R*1.6,look,.95,4);
      if(j)sideRoof(m,design,x,.3+H,z,R*1.45,R*1.45,r);else roofTop(m,design,x,.3+H,z,R*1.45,R*1.45,r,rich)
    }
    return {x:0,z:5,h:house}
  },
  // Caches: a great tank kept full on the roof.
  reservoir(m,h,design,r,rich){
    const {look}=design,w=10,d=9.6,tank=clamp(h*.36,2.4,9),body=h-tank,R=Math.min(3.1,tank*.7),z=-1.5,iron=city.crowned?0x4a4f54:0x7d5338;
    block(m,0,.3,.1,w,body,d,look,{ground:true});ledge(m,design,0,.3+body,.1,w,d);parapet(m,0,.4+body,.1,w,d,look.trim);
    for(const a of [-1,1])for(const b of [-1,1])m.beam([a*R*.75,.3+body,z+b*R*.75],[a*R*.6,.3+body+tank*.3,z+b*R*.6],.34,0x33373a);
    m.drum(0,.3+body+tank*.26,z,R,tank*.6,iron,R,14);for(const t of [.3,.52,.78])m.drum(0,.3+body+tank*t,z,R+.07,.16,0x2c2f32,R+.07,14);
    m.drum(0,.3+h-tank*.14,z,R+.25,tank*(city.crowned?.5:.24),0x45494c,.05,14);
    m.summit=[0,z,3];m.deck={x:0,y:.4+body,z:3.2,w:w*.8,d:2.6};
    const n=design.onRoof.length;for(let i=0;i<n;i++)m.spots.push({x:(i-(n-1)/2)*w*.9/n,y:.4+body,z:3.3,k:clamp(w*.9/n/2.6,.5,.95)});return {x:0,z:4.9,h:body}
  },
  // Screens: a front laid out like a page, with a bar on top, a side and cards.
  layout(m,h,design,r,rich){
    const {look}=design,w=10.4,d=9.2,line=blend(look.trim,0xffffff,city.crowned?.22:.5),t=.34,bar=Math.max(1,h*.12),side=r()<.5?-1:1,wide=w*(.24+.08*r()),rows=clamp(Math.round(h/7),1,5),split=r();
    block(m,0,.3,0,w,h,d,look,{ground:true});
    const fill=[look.trim,0xb7cbd6,0x8fb0c2].map(c=>blend(c,look.wall,city.crowned?.5:.25));
    for(const s of [1,-1]){
      const z=s*(d/2+.1),y0=.3+Math.min(2.4,h*.2),top=.3+h-bar;
      m.box(0,top,z,w+.3,bar,.34,line);m.box(0,y0-t,z,w+.3,t,.34,line);for(const a of [-1,1])m.box(a*(w/2),y0,z,t,top-y0,.34,line);
      const x=side*s*(w/2-wide);m.box(x,y0,z,t,top-y0,.34,line);
      // Cards beside the column, one of them solid.
      const from=side*s>0?-w/2:x,to=side*s>0?x:w/2,step=(top-y0)/rows,full=Math.floor(split*rows);
      for(let i=0;i<rows;i++){
        if(i)m.box((from+to)/2,y0+i*step-t/2,z,to-from,t,.34,line);
        if(i===full)m.box((from+to)/2,y0+i*step+.3,z,(to-from)*.82,Math.max(.4,step-.9),.3,fill[i%3]);else if((i+full)%2)m.box(from+(to-from)*.5,y0+i*step,z,t,step,.34,line)
      }
      for(let i=0;i<Math.min(6,rows*2);i++)m.box(x+side*s*wide/2,top-.9-i*1.5,z,wide*.6,.5,.2,line)
    }
    for(const a of [-1,1])for(const k of [.33,.66])m.box(a*(w/2+.06),.3+h*k,0,.2,t,d,line);
    ledge(m,design,0,.3+h,0,w,d);roofTop(m,design,0,.4+h,0,w,d,r,rich);return {x:0,z:d/2+.1,h}
  }
});

// Parts for the other constructs of a file. Most are small copies of the body
// that the construct gives when it is the main one. These stand on the roof, in
// a free place `p`, and k is the size of it.
const roofParts={
  cache(m,p){towerTank(m,p.x,p.y,p.z,p.k)},
  list(m,p,look){for(let i=0;i<4;i++)m.box(p.x+(i===2?.45*p.k:0),p.y+i*.68*p.k,p.z,1.75*p.k,.56*p.k,1.75*p.k,i%2?blend(look.trim,look.wall,.55):look.trim);m.box(p.x,p.y,p.z,1.1*p.k,2.5*p.k,1.1*p.k,0x24282c)},
  tree(m,p){
    const {x,y,z,k}=p,bar=(a,b,t)=>m.beam(a,b,t*k,0xb8bdbf),knob=(q,t)=>m.box(q[0],q[1]-t*k/2,q[2],t*k,t*k,t*k,0xd7b45a);
    bar([x,y,z],[x,y+1.5*k,z],.3);for(const a of [-1,1]){const q=[x,y+2.5*k,z+a*.65*k];bar([x,y+1.5*k,z],q,.24);knob(q,.42);for(const t of [-1,1]){const e=[x+t*.6*k,y+3.5*k,z+a*.9*k];bar(q,e,.17);knob(e,.4)}}
  },
  // Each step turns what the one before it gave.
  functional(m,p,look){const n=8;for(let i=0;i<n;i++){const a=i*.2,u=(.95-.045*i)*p.k,pts=[0,1,2,3].map(j=>[p.x+Math.cos(a-j*Math.PI/2+.78)*u*1.25,p.z+Math.sin(a-j*Math.PI/2+.78)*u*1.25]);prism(m,pts,p.y+i*.4*p.k,.4*p.k,{...look,mat:0,wall:i%2?blend(0xa9665c,look.wall,.5):look.trim,roof:look.trim})}},
  queries(m,p,look){const {x,y,z,k}=p;for(const a of [-1,1])m.box(x+a*.85*k,y,z,.5*k,2.1*k,.9*k,look.trim);m.box(x,y+2.1*k,z,2.3*k,.6*k,1*k,look.trim);for(const a of [-.35,0,.35])m.box(x+a*k,y,z,.1*k,2.1*k,.1*k,0x33383c);m.box(x,y+1.1*k,z,1.2*k,.1*k,.12*k,0x33383c)},
  singleton(m,p){const {x,y,z}=p,k=Math.min(p.k,1);m.drum(x,y,z,.7*k,.5*k,0xd8d2c2,.6*k,8);m.drum(x,y+.5*k,z,.13*k,3.6*k,0xd8d2c2,.09*k,6);m.drum(x,y+4*k,z,.14*k,.55*k,0xd8ab4e,.55*k,8);m.drum(x,y+4.55*k,z,.55*k,.55*k,0xd8ab4e,.1*k,8)}
};
// The rest lean on the walls. `b` is the roof deck, with the side walls as they
// really are: b.wall(side, low, high, z) is how far out a wall stands.
const pipeGray=0x9aa3a8,pipeDark=0x3b4044;
const addOns={
  threads(m,b,s){
    const z=b.z-.6,x=s*(b.wall(s,b.y*.3,b.y*.9,z)+.22);if(!b.ok(x))return;
    for(let i=0;i<4;i++)m.box(x,.3,z-.93+i*.62,.36,b.y+.5,.36,i%2?0xc9cdd0:pipeGray);for(const t of [.3,.62,.92])m.box(x,b.y*t,z,.5,.3,2.6,pipeDark)
  },
  async(m,b,s){
    const z=b.z-1.4,x=-s*(b.wall(-s,b.y*.3,b.y*.9,z)+.46);if(!b.ok(x))return;
    m.box(x,.3,z,.84,b.y+.6,1.2,0x9fc0cd,pipeDark);for(const t of [-1,1])m.box(x-s*.44,.3,z+t*.6,.14,b.y+.9,.14,pipeDark);m.box(x-s*.1,b.y*.56,z,.96,1.7,1.35,0xe9e3d2)
  },
  map(m,b,s){
    const k=clamp(b.y*.1,.6,1.3),y=.3+b.y*.3,z=b.z+1.2,x=s*(b.wall(s,y,y+3*k,z)+.18);if(!b.ok(x))return;
    for(let i=0;i<=3;i++){m.box(x,y+i*k,z,.5,.18,3*k+.18,0xd8d2c2);m.box(x,y,z-1.5*k+i*k,.5,3*k,.18,0xd8d2c2)}
    m.box(x-s*.06,y+k,z,.44,k,k,0x6f8794);m.box(x-s*.06,y+2*k,z+k,.44,k,k,0xb98b56);m.box(x-s*.06,y,z-k,.44,k,k,0x6f8794)
  },
  models(m,b,s){
    const z=b.z-1.5,at=b.wall(s,1,4,z);if(!b.ok(at+.5))return;
    for(let i=0;i<3;i++){const out=Math.min([.5,.95,.35][i],6.75-at);m.box(s*(at+out/2),.7+i*1.15,z,out,.95,2.4,0xb9ad95,0x3b3833);m.box(s*(at+out+.04),1+i*1.15,z,.08,.34,.8,0xf1ead8)}
  },
  database(m,b,s){const x=-s*5.72,z=-4.1,n=clamp(Math.round(b.y/9)+2,2,4);for(let i=0;i<n;i++){m.drum(x,.3+i*1.3,z,1.08,1.08,i%2?0x8d9aa3:0xa9b4ba,1.08,12);m.drum(x,1.38+i*1.3,z,.94,.22,0x2b3034,.94,12)}},
  objects(m,b,s){
    for(let i=0;i<3;i++){const y=b.y*(.36+.2*i),z=b.z+b.d*(.26-.26*i),x=s*(b.wall(s,y,y+1.7,z)+.3);if(y<1.6||y>b.y-1.6||!b.ok(x))continue;
      m.box(x,y,z,.8,1.7,1.7,0xc8bfae,0x6a5a4a);m.box(x+s*.42,y+.45,z,.06,.8,1,0x33444e);m.box(x,y+1.7,z,1,.18,2,0x5d4b3d)}
  },
  screens(m,b,s){const h=Math.min(3.4,b.y*.3),y=clamp(b.y*.5,1.4,b.y-h),z=b.z+1,x=-s*(b.wall(-s,y,y+h,z)+.12);if(!b.ok(x))return;m.box(x,y,z,.24,h,4.2,0x2a3035);m.box(x-s*.1,y+.2,z-.2,.12,h*.7,3.4,0xa9c4d2);m.box(x-s*.1,y+h*.84,z,.12,.34,3.8,0xe8edf0)}
};
// Design patterns. Observer, Factory and Strategy are drawn in buildings.js.
const signsOfPattern={
  builder(m,b,s){const z=b.z+1.2,x=-s*(b.wall(-s,2,b.y*.7,z)+.56);if(!b.ok(x-s*.1))return;for(const t of [-2.2,0,2.2])for(const o of [-.35,.35])m.box(x+o,.3,z+t,.13,b.y*.72,.13,0xa9743f);for(let y=2.2;y<b.y*.72;y+=2.4)m.box(x,y,z,.95,.13,4.8,0xc08a4e)},
  decorator(m,b){for(const t of [.3,.5,.7]){const y=b.y*t,x1=-b.wall(-1,y,y+.3,b.z),x2=b.wall(1,y,y+.3,b.z);if(x2>x1)m.box((x1+x2)/2,y,b.z,x2-x1+.5,.34,b.d+.4,0xc9a25c)}},
  adapter(m,b,s){const y=Math.max(1.6,b.y*.42),z=b.z-b.d*.1,x=b.wall(s,y,y+1.5,z);if(!b.ok(x+.9))return;m.box(s*(x+.4),y,z,.8,1.5,1.5,pipeGray);m.box(s*(x+.86),y-.3,z,.2,2.1,2.1,pipeDark)},
  repository(m,b,s){const y=Math.max(1.9,b.y*.26),x=s*(b.wall(s,y-1.5,y+1.5,b.z)+.2),at=(a,r)=>[x,y+Math.sin(a)*r,b.z+Math.cos(a)*r];if(!b.ok(x))return;for(let i=0;i<12;i++){const a=i*Math.PI/6;m.tri([x,y,b.z],at(a,1.5),at(a+Math.PI/6,1.5),0x8a9297);m.beam(at(a,1.5),at(a+Math.PI/6,1.5),.24,0x4a5156)}for(const a of [.3,1.35,2.4])m.beam(at(a,.95),at(a+Math.PI,.95),.16,0xd3b468)},
  state(m,b,s,front){const R=Math.min(1.25,front.h*.3),y=Math.max(R+.8,Math.min(front.h,b.y)*.78),z=front.z+.2,x=front.x;for(let i=0;i<12;i++){const a=i*Math.PI/6,c=a+Math.PI/6;m.tri([x,y,z],[x+Math.cos(a)*R,y+Math.sin(a)*R,z],[x+Math.cos(c)*R,y+Math.sin(c)*R,z],0xf0ead8);if(i%3===0)m.box(x+Math.cos(a)*R*.8,y+Math.sin(a)*R*.8-.1,z+.05,.18,.2,.06,0x2b2f33)}m.beam([x,y,z+.08],[x+.1,y+R*.68,z+.08],.12,0x2b2f33);m.beam([x,y,z+.08],[x+R*.44,y-.25,z+.08],.12,0xa8402f)},
  iterator(m,b,s){const z=b.z+b.d/2-.9,x=s*(b.wall(s,b.y*.2,b.y*.9,z)+.14);if(!b.ok(x))return;for(const t of [-1,1])m.box(x,.3,z+t*.45,.14,b.y+.7,.14,pipeDark);const n=Math.min(16,Math.round(b.y/1.1));for(let i=1;i<=n;i++)m.box(x,.3+i*b.y/n,z,.12,.12,.9,0xc0c6c8)}
};
function addParts(m,lot,front,start){
  const {design,file,body}=lot;if(!design.parts||file.retired||!(design.parts.length+design.patterns.length))return;
  const d=m.deck||{x:0,y:.3+body,z:0,w:8,d:8},end=m.n,b={x:d.x,y:d.y,z:d.z,w:Math.min(d.w,11),d:Math.min(d.d,10)};
  // Windows mark the walls. Ornaments and beasts stand out from them.
  b.wall=(s,low,high,z)=>{
    let far=-9;
    for(let i=start;i<end;i+=STRIDE*3){
      const mat=Math.floor(m.raw[i+3]/256)%16;if(mat<1||mat>6)continue;
      const y=[m.raw[i+1],m.raw[i+STRIDE+1],m.raw[i+2*STRIDE+1]],q=[m.raw[i+2],m.raw[i+STRIDE+2],m.raw[i+2*STRIDE+2]];
      if(Math.max(...y)<low||Math.min(...y)>high||Math.max(...q)<z-.5||Math.min(...q)>z+.5)continue;
      for(let k=0;k<3;k++)far=Math.max(far,s*m.raw[i+k*STRIDE])
    }
    return far
  };
  b.ok=x=>Math.abs(x)<6.5&&Math.abs(x)>1;
  const side=design.seed%2?1:-1;
  // Bodies without a common roof: a row along the top.
  const n=design.onRoof.length;if(!m.spots.length)for(let i=0;i<n;i++)m.spots.push({x:b.x+(i-(n-1)/2)*b.w*.9/n,y:b.y,z:b.z-b.d*.25,k:clamp(b.w*.9/n/2.6,.4,1)});
  design.onRoof.forEach((key,i)=>m.spots[i]&&roofParts[key](m,m.spots[i],design.look));
  for(const key of design.parts)addOns[key]?.(m,b,side);
  for(const key of design.patterns)signsOfPattern[key]?.(m,b,side,front)
}

// Files that use each other a lot, and stand close with nothing between them, are
// joined by a walkway. It gets a floor more at 16 and at 40 uses.
const walkFrom=6,walkReach=46;
function walksOf(lots,links){
  const at=new Map(),held=new Map(),out=[];
  for(const l of lots)if(l.file&&!l.file.retired&&l.code&&!l.copy&&!l.stack)at.set(l.path,l);
  for(const {a,b,n,both} of links?.talk||[]){
    if(n<walkFrom)break;
    const p=at.get(a),q=at.get(b);if(!p||!q||p.isle!==q.isle||held.get(a)>2||held.get(b)>2)continue;
    const long=Math.hypot(p.x-q.x,p.z-q.z),low=Math.min(p.body,q.body);if(long>walkReach||low<6.2)continue;
    const floors=Math.min(n>=40?3:n>=16?2:1,Math.floor((low-4.2)/2)),y=Math.max(3.6,Math.min(low*.5,low-.6-floors*2)),one=[p.x,p.z],two=[q.x,q.z];
    const near=l=>toLine([l.x,l.z],one,two)<6.3*Math.max(l.sx,l.sz)+1.1;
    if(lots.some(l=>l!==p&&l!==q&&l.isle===p.isle&&(l.stack||l.height>y-1)&&near(l)))continue;
    if(out.some(w=>w.isle===p.isle&&Math.abs(w.y-y)<(w.y<y?w.floors:floors)*2+.6&&crossing(one,two,w.one,w.two)))continue;
    held.set(a,(held.get(a)||0)+1);held.set(b,(held.get(b)||0)+1);
    out.push({key:a+' '+b,a,b,n,both,isle:p.isle,one,two,x:(p.x+q.x)/2,z:(p.z+q.z)/2,turn:Math.atan2(q.z-p.z,q.x-p.x),long,y,floors,open:long-5.4*(p.sx+q.sx),wall:blend(p.design.look.wall,q.design.look.wall,.5),trim:p.design.look.trim})
  }
  return out
}
// Two paths that cross, not counting a shared end.
function crossing(a,b,c,d){
  const same=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01;if(same(a,c)||same(a,d)||same(b,c)||same(b,d))return false;
  const side=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));
  return side(a,b,c)!==side(a,b,d)&&side(c,d,a)!==side(c,d,b)
}
function walkMesh(m,w){
  const from=m.n,L=w.long-4,open=Math.max(3,w.open),wide=2;
  for(let i=0;i<w.floors;i++){
    const y=w.y+i*2;block(m,0,y+.25,0,L,1.5,wide-.3,{mat:MAT.ribbon,wall:w.wall,trim:w.trim,bay:1.3,floor:1.5,roof:w.trim});
    m.box(0,y,0,L,.28,wide,w.trim);m.box(0,y+1.72,0,L,.28,wide,w.trim)
  }
  const top=w.y+w.floors*2;
  if(city.arches)for(const s of [-1,1])archRib(m,0,w.y-Math.min(2.4,open*.3),s*.9,open,Math.min(2.4,open*.3),.42,w.trim);
  else for(const s of [-1,1])for(const e of [-1,1])m.beam([e*open/2,w.y-Math.min(1.8,open*.2),s*.8],[e*open*.2,w.y,s*.8],.26,w.trim);
  for(const e of [-1,1])if(city.arches)for(const s of [-1,1])pinnacle(m,e*open*.24,top,s*.8,.7,w.trim);
  m.turn(from,w.x,w.z,w.turn)
}
