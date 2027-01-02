'use strict';
// The building kit. Shapes are generic. The city file decides which to use, how
// often, and in what materials. Everything follows from the file's path, so a
// building keeps its look between scans. A lot is 12 by 11.8 with its door at +Z.
const box4=(x,z,w,d)=>[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]];
function randomStream(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
// The same stream with a place that can be saved and set again.
const dice=seed=>{const roll=()=>(roll.seed=(Math.imul(1664525,roll.seed)+1013904223)>>>0)/4294967296;roll.seed=seed;return roll};
const pickOf=(list,r)=>list[Math.min(list.length-1,Math.floor(r*list.length))];
function weighted(entries,r){
  let at=r*entries.reduce((n,e)=>n+e[1],0);
  for(const [name,share] of entries)if((at-=share)<0)return name;
  return entries[0][0]
}
// A choice that belongs to the building being drawn, from 0 up to n. Each `salt`
// is another choice. Scenery has no seed and always gets the first.
const variantOf=(m,n,salt=0)=>{
  if(m.seed==null)return 0;
  let s=Math.imul(m.seed+salt*7919+1,2654435761);s=Math.imul(s^s>>>15,2246822519);return ((s^s>>>13)>>>0)%n
};
// Other windows that suit an era, so that its buildings are not all alike. The
// first is the usual one and comes as often as all the others together.
const windowKin={punched:['piers','loft'],piers:['punched','loft'],curtain:['ribbon','bronze'],bronze:['curtain','piers'],ribbon:['piers','loft','curtain'],loft:['punched','piers']};
// Which building a file gets. The era of its language sets the types and their
// details. The borough sets the colors and leans toward the types it favors. `crown` is the height above the measured body.
const blend=(a,b,t)=>[16,8,0].reduce((n,s)=>n|Math.round((a>>s&255)*(1-t)+(b>>s&255)*t)<<s,0);
function designOf(id,h,style,quarter,grand=false,era=city.plain,made=null){
  if(city.real)return realDesign(id,h,style,quarter,grand,era,made);
  const r=randomStream(id*2654435+97);r();
  const size=h>=city.heights.tall?'tall':h>=city.heights.middle?'middle':'low',favors=new Set(quarter[size].map(e=>e[0]));
  const names=era[size].map((e,i)=>[i,e[1]*(favors.has(e[0])?1.8:1)]),picked=era[size][weighted(names,r())];
  const [kind,,dress]=grand&&size==='tall'&&city.tallest?era.tall[0]:grand&&h>=city.heights.middle?era.grand:picked,spec={...city.looks[kind],...city.looks[dress||kind]},scale=clamp(h/34,.5,1.2)*(city.soar||1);
  const wall=blend(blend(pickOf(quarter.walls,r()),0x8d8880,.12+.26*r()),pickOf(spec.walls,r()),era.tone);
  // Small differences between buildings of one type: shade, windows and spacing.
  const own=dice((id*40503+11)>>>0);own();const light=own(),kin=(city.windowKin||windowKin)[spec.mat]||[],mat=own()<.5||!kin.length?spec.mat:pickOf(kin,own());
  const look={...spec,mat:MAT[mat],wall:blend(wall,light<.5?0x1a1c20:0xf2ead8,Math.abs(light-.5)*.3),trim:era.trim?blend(quarter.trim,era.trim,.6):quarter.trim,roof:pickOf(quarter.roofs,r()),bay:spec.bay*(.85+.35*own()),floor:spec.floor*(.92+.24*own())};
  // What the code is built from gives the body. The era gives its material.
  const form=city.forms[made?.main],type=form?pickOf(form,chance('form'+id)):city.spare[kind]||kind;
  let top='flat';
  if(style==='Observer')top='bare';
  else if(city.tops?.[type])top=city.tops[type];
  else if(city.crowned)top=weighted(Object.entries(era.crowns||city.crowns),r());
  else if(kind==='setback'||kind==='palazzo'||kind==='gothic'||city.crownedKinds?.includes(kind))top=weighted(Object.entries(era.crowns||city.crowns),r());
  else if(kind==='brick'||kind==='loft')top=r()<.6?'flat':'garden';
  else if(kind==='walkup')top='flat';
  else if(kind==='glass')top=h>36&&r()<.5?'needle':r()<.5&&type==='glass'?'slope':'flat';
  else if(kind==='framed')top=h>36&&r()<.5?'needle':'flat';
  else if(r()<.3)top='garden';
  const tank=['reservoir','cistern','orbs'].includes(type);if(tank)top='bare';
  const parts=made?.parts||[],patterns=(made?.pattern||[]).map(p=>p[0]),onRoof=[...parts,...patterns].filter(k=>roofParts[k]);
  if(onRoof.length&&top==='slope')top='flat';
  let crown=tank?4:style==='Observer'?11:style==='Factory'?5:style==='Strategy'?1:
    {pyramid:9.5*scale,dome:7.5*scale,ziggurat:8*scale,mansard:4.6*scale,spire:16*scale,needle:15*scale,slope:1.5,garden:2,flat:2}[top]??city.rises[top]*scale;
  if(onRoof.length||type==='craneworks')crown=Math.max(crown,4);
  return {type,look,top,crown,scale,seed:id*31+7,parts,patterns,onRoof,units:made?.units||0}
}
// Any upright form: walls between two outlines, then a flat or sloped roof.
function prism(m,pts,y,h,look,{top=pts,lift=null,ground=false,roof=look.roof}={}){
  const n=pts.length,rows=Math.max(1,Math.round(h/look.floor)),v0=ground?0:3,sx=m.sx||1,sz=m.sz||1;
  m.recipe=Mesh.detailed&&look.mat?look.recipe||0:0;
  for(let i=0;i<n;i++){
    const j=(i+1)%n,[ax,az]=pts[i],[bx,bz]=pts[j],[Ax,Az]=top[i],[Bx,Bz]=top[j];
    const len=Math.hypot((bx-ax)*sx,(bz-az)*sz);if(len<.02)continue;
    const cols=Math.max(1,Math.round(len/look.bay)),k=.8+.2*(-(bz-az)*-.5+(bx-ax)*.62)/len;
    const at=(f,t)=>f?[bx+(Bx-bx)*t,y+(h+(lift?lift[j]:0))*t,bz+(Bz-bz)*t]:[ax+(Ax-ax)*t,y+(h+(lift?lift[i]:0))*t,az+(Az-az)*t];
    const piece=(from,to,state)=>{
      if(to-from<.001)return;
      m.mat=look.mat+16*state;
      m.panel(at(0,from),at(1,from),at(1,to),at(0,to),look.wall,k,cols,v0+rows*from,v0+rows*to);
      if(Mesh.baked)bands(m,at,from,to,look,state,k,rows)
    };
    const c=m.cover;
    if(!c)piece(0,1,look.dark?2:0);
    else if(c.tested==null)piece(0,1,3);
    else{const cut=clamp(Math.round(((c.top*c.tested/100-y+.3)/h)*rows)/rows,0,1);piece(0,cut,1);piece(cut,1,2)}
  }
  m.recipe=0;
  if(roof!=null){
    m.mat=MAT.roof;
    const v=i=>[top[i][0],y+h+(lift?lift[i]:0),top[i][1]];
    for(let i=1;i<n-1;i++)m.tri(v(0),v(i),v(i+1),roof,1.05)
  }
  m.mat=0
}
// Without WebGL there is no window pattern, so draw a few rows of glass.
function bands(m,at,from,to,look,state,k,rows){
  const n=Math.min(6,Math.max(1,Math.round(rows*(to-from)*.5))),was=m.mat;m.mat=0;
  const tint=[look.mat===MAT.curtain?0x3b6480:0x3d5061,0xffc143,0x242e42,0x536679][state];
  for(let i=0;i<n;i++){
    const a=from+(to-from)*(i+.3)/n,b=from+(to-from)*(i+.75)/n,out=p=>[p[0]*1.004,p[1],p[2]*1.004];
    m.quad(out(at(0,a)),out(at(1,a)),out(at(1,b)),out(at(0,b)),tint,k)
  }
  m.mat=was
}
function block(m,x,y,z,w,h,d,look,options){prism(m,box4(x,z,w,d),y,h,look,options)}
function parapet(m,x,y,z,w,d,tint,h=.42){
  for(const s of [-1,1]){m.box(x+s*(w/2-.11),y,z,.22,h,d,tint);m.box(x,y,z+s*(d/2-.11),w-.44,h,.22,tint)}
}
// A projecting band around the top of a wall. The roof stays open inside it.
function cornice(m,x,y,z,w,d,tint,h=.42,out=.36){
  for(const s of [-1,1]){m.box(x+s*(w/2+out/2-.05),y-h+.2,z,out+.1,h,d+out*2,tint);m.box(x,y-h+.2,z+s*(d/2+out/2-.05),w-.1,h,out+.1,tint)}
}
function tree(m,x,z,k,low=false,y=.12){
  if(city.real){realTree(m,x,z,k,low,y);return}
  const tint=pickOf(city.trees,(Math.abs(Math.sin(x*12.99+z*78.2))*43758.5)%1);
  m.box(x,y,z,.24*k,k*.9,.24*k,0x5a4636);
  m.as(MAT.leaf,()=>{
    m.drum(x,y+.62*k,z,k*.5,k*.75,tint,k*.98,low?5:7);m.drum(x,y+1.37*k,z,k*.98,k*.95,tint,k*.32,low?5:7);
    if(!low)m.drum(x-k*.45,y+1.1*k,z+k*.35,k*.55,k*.8,tint,k*.3,5)
  })
}
function towerTank(m,x,y,z,k=1){
  for(let a of [-1,1])for(let b of [-1,1])m.box(x+a*.6*k,y,z+b*.6*k,.15,1.4*k,.15,0x3a3734);
  m.drum(x,y+1.25*k,z,1*k,1.95*k,0x7d5338,1*k,9);m.drum(x,y+2*k,z,1.04*k,.1,0x3a3734,1.04*k,9);
  m.drum(x,y+3.2*k,z,1.14*k,.85*k,0x4c4642,.05,9)
}
// Stair bulkhead, cooling units, vents and pipes, never in the middle.
function plant(m,x,y,z,w,d,r,rich=true){
  const s=r()<.5?-1:1,t=r()<.5?-1:1,bw=w*(.24+.14*r()),bd=d*(.26+.12*r());
  m.as(MAT.roof,()=>{m.box(x+s*w*.18,y,z+t*d*.15,bw,1.1+r()*.9,bd,0x8d8a84,0x6b6a68)});
  if(!rich||w<3.4)return;
  const extra=pickOf(city.roofKit||['','skylight','solar','pergola','chimney'],(variantOf(m,60,1)+.5)/60);if(extra&&w>5){roofKits[extra](m,x-s*w*.2,y,z-t*d*.05,w*.42,d*.5);return}
  const n=1+Math.floor(r()*3);
  for(let i=0;i<n;i++)m.box(x-s*w*(.12+.13*i),y,z-t*d*(.24-.1*r()),.85,.62,.95,0xaeb0ad,0x7d8182);
  if(r()<.5)m.box(x-s*w*.22,y,z+t*d*.24,w*.24,.24,.3,0x9a9c99);
  if(r()<.4)m.drum(x+s*w*.3,y,z-t*d*.3,.24,1.2,0x6f7375,.24,6)
}
// What else stands on a flat roof.
const roofKits={
  skylight(m,x,y,z,w,d){const t=y+1.1;m.box(x,y,z,w,.3,d,0x7d8182);for(const s of [-1,1])m.as(MAT.curtain,()=>m.panel([x+s*w/2,y+.3,z+s*d/2],[x+s*w/2,y+.3,z-s*d/2],[x,t,z-s*d/2],[x,t,z+s*d/2],0x9fb4bd,1,4,0,1));for(const s of [-1,1])m.tri([x-s*w/2,y+.3,z+s*d/2],[x+s*w/2,y+.3,z+s*d/2],[x,t,z+s*d/2],0x8d979b)},
  solar(m,x,y,z,w,d){const n=Math.max(2,Math.floor(d/1.5));for(let i=0;i<n;i++){const q=z-d/2+(i+.5)*d/n;m.quad([x-w/2,y+.2,q+.5],[x+w/2,y+.2,q+.5],[x+w/2,y+.8,q-.4],[x-w/2,y+.8,q-.4],i%2?0x26384c:0x2c4058);m.quad([x+w/2,y+.12,q+.5],[x-w/2,y+.12,q+.5],[x-w/2,y+.72,q-.4],[x+w/2,y+.72,q-.4],0x6d7478,.7)}},
  pergola(m,x,y,z,w,d){for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*(w/2-.1),y,z+b*(d/2-.1),.16,1.5,.16,0x8a6a4a);for(let i=0;i<5;i++)m.box(x,y+1.5,z-d/2+.1+i*(d-.2)/4,w+.3,.12,.16,0x9a7856);m.as(MAT.leaf,()=>m.box(x-w*.3,y,z,w*.2,.5,d*.7,city.trees[0]))},
  chimney(m,x,y,z,w,d){for(const a of [-.3,.3]){m.box(x+a*w,y,z,.9,2,.8,0x7a5244,0x4a4038);for(const b of [-.2,.2])m.drum(x+a*w+b,y+2,z,.15,.4,0x8d5a3c,.13,6)}}
};
function roofGarden(m,x,y,z,w,d,r){
  m.as(MAT.paving,()=>{m.box(x,y,z,w*.82,.16,d*.8,0x6a5d4c,0x4b6733)});
  for(let i=0;i<4;i++)tree(m,x+(r()-.5)*w*.62,z+(r()-.5)*d*.6,.42+r()*.28,true,y+.12);
  m.rect(x+w*.12,y+.2,z,w*.22,d*.5,0xb8a685)
}
// More crowns, added by a city that needs them.
const crowns={};
function roofTop(m,design,x,y,z,w,d,r,rich){
  const need=design.onRoof?.length-(m.spots?.length||0);if(need>0){terrace(m,design,need,x,y,z,w,d,r);return}
  m.summit=[x,z,Math.min(w,d)];m.deck={x,y,z,w,d};
  const {top,scale:s,look}=design,tint=pickOf(city.copper,r());
  if(crowns[top]){crowns[top](m,design,x,y,z,w,d,tint);return}
  const cap=(pts,h,to,color)=>{prism(m,pts,y,h,{...look,wall:color,mat:0,roof:color},{top:to})};
  if(top==='pyramid'){
    cornice(m,x,y+.1,z,w,d,look.trim);
    m.as(MAT.roof,()=>{const h=7*s,p=box4(x,z,w*.94,d*.94);for(let i=0;i<4;i++)m.tri([p[i][0],y,p[i][1]],[p[(i+1)%4][0],y,p[(i+1)%4][1]],[x,y+h,z],tint,.8+.06*i)});
    m.box(x,y+6.2*s,z,.5,2.2*s,.5,look.trim);m.drum(x,y+8.4*s,z,.3,1.1*s,0xd8ab4e,.04,6)
  }else if(top==='dome'){
    m.drum(x,y,z,Math.min(w,d)*.46,1.3*s,look.wall,undefined,12);
    let a=Math.min(w,d)*.47,b=y+1.3*s;
    for(const [k,h] of [[.9,1.3],[.66,1.1],[.3,.8]]){m.as(MAT.roof,()=>m.drum(x,b,z,a,h*s,tint,Math.min(w,d)*.47*k,12));a=Math.min(w,d)*.47*k;b+=h*s}
    m.drum(x,b,z,.42,1.1*s,look.trim,.42,6);m.drum(x,b+1.1*s,z,.5,1.4*s,tint,.03,6)
  }else if(top==='ziggurat'||top==='spire'){
    let u=w*.8,v=d*.8,b=y;
    for(let i=0;i<3;i++){const h=(1.9-.3*i)*s;block(m,x,b,z,u,h,v,look);m.box(x,b+h-.12,z,u+.2,.2,v+.2,look.trim);b+=h;u*=.7;v*=.7}
    m.drum(x,b,z,.55,1.6*s,tint,.3,7);
    if(top==='spire'){m.drum(x,b+1.5*s,z,.32,7*s,city.pole??0xb9b7ae,.1,6);m.box(x,b+8*s,z,.12,1.8*s,.12,0x8d3a2e)}
    else m.drum(x,b+1.6*s,z,.32,1.3*s,0xd8ab4e,.03,6)
  }else if(top==='mansard'){
    cornice(m,x,y+.1,z,w,d,look.trim);
    m.as(MAT.roof,()=>cap(box4(x,z,w*.97,d*.97),3.4*s,box4(x,z,w*.62,d*.6),tint));
    for(const t of [-.25,.25])m.box(x+w*t,y+.5*s,z+d*.42,w*.13,1.4*s,.9,look.trim,tint);
    m.box(x+w*.12,y+3.3*s,z,w*.16,1.2*s,w*.16,0x8b5c44)
  }else{
    parapet(m,x,y,z,w,d,look.trim);if(look.corner)corners[look.corner](m,x,y,z,w,d,look,top);
    if(top==='garden')roofGarden(m,x,y,z,w,d,r);else if(top!=='bare')plant(m,x,y,z,w,d,r,rich);
    if(top==='needle'){m.drum(x,y,z,w*.2,1.6,0x8f999d,w*.17,9);m.drum(x,y+1.6,z,.42,8*design.scale,city.pole??0xc8c8c0,.14,7);m.box(x,y+1.6+8*design.scale,z,.14,4.6*design.scale,.14,0xb2402f)}
  }
}
// Each shape fills height h from .3 up, and returns the front wall that carries
// the door and the fire escape: center, plane and height.
// What stands on the corners of a ledge, if the city wants anything there.
const corners={};
// What a city adds to a finished building.
const extras={};
const shapes={
  // Stone steps back as it rises, never quite above its own center.
  setback(m,h,design,r,rich){
    const {look}=design,D=9.4+r()*.9,W=10.1+r()*1.1,base=h*(.2+.17*r());
    let x=(r()-.5)*.5,z=5.05-D/2,w=W,d=D,y=.3,left=h-base;
    block(m,x,y,z,w,base,d,look,{ground:true});cornice(m,x,y+base,z,w,d,look.trim,.3,.16);
    m.box(x,y+1.5,z,w+.14,.18,d+.14,look.trim);y+=base;
    const front={x,z:5.05,h:base},n=h>38?4:h>26?3:h>15?2:1;
    for(let i=0;i<n;i++){
      const k=.88-.17*r(),nw=Math.max(4.3,w*k),nd=Math.max(4.2,d*(.88-.17*r())),part=i===n-1?left:left*(.3+.26*r());
      x+=(w-nw)*(r()-.5)*.92;z+=(d-nd)*(r()-.5)*.92;
      block(m,x,y,z,nw,part,nd,look);
      // A shallower shoulder gives the shaft its ribs.
      if(nw>5.4){const a=part*(.62+.25*r()),side=r()<.5?-1:1;block(m,x+side*nw*.12,y,z,nw*.55,a,Math.min(d,nd+1),look);block(m,x,y,z+side*nd*.1,Math.min(w,nw+.9),a*.8,nd*.5,look)}
      y+=part;left-=part;
      if(i<n-1){m.box(x,y-.2,z,nw+.2,.26,nd+.2,look.trim);if(look.corner)corners[look.corner](m,x,y,z,nw,nd,look);if(rich&&r()<.4)plant(m,x,y,z,nw*.98,nd*.98,()=>.9,false)}
      w=nw;d=nd
    }
    roofTop(m,design,x,y,z,w,d,r,rich);return front
  },
  // Slim curtain wall on a low base, with cut corners or a sloping top.
  glass(m,h,design,r,rich){
    const {look}=design,w=7.4+r()*2.8,d=7.2+r()*2.2,side=r()<.5?-1:1,x=side*(5.5-w/2)*.85,z=5.05-d/2,base=Math.min(h*.3,2.6+r()*2.2);
    const stone={...city.looks.ribbon,mat:MAT.ribbon,wall:look.trim,roof:look.roof};
    block(m,0,.3,-.1,11,base,10,stone,{ground:true});if(rich)roofGarden(m,-side*3.6,.3+base,-1,3.4,7,r);
    const a=.4+r()*1.8,b=.4+r()*1.8,l=x-w/2,q=x+w/2,n=z-d/2,s=z+d/2,shape=[[l,n+a],[l,s-.3],[l+.3,s],[q-b,s],[q,s-b],[q,n+.3],[q-.3,n],[l+a,n]];
    const lean=.82+r()*.18,cx=x+side*r()*.5,top=shape.map(([X,Z])=>[cx+(X-x)*lean,z+(Z-z)*lean]);
    const slope=design.top==='slope'?shape.map(([X,Z])=>-Math.min(6,h*.14)*(X-l)/w*(side>0?1:.4)-.4*(Z-n)/d):null;
    prism(m,shape,.3+base,h-base,look,{top,lift:slope});
    for(const i of [1,4])m.beam([shape[i][0],.3+base,shape[i][1]],[top[i][0],.3+h+(slope?slope[i]:0),top[i][1]],.16,look.trim);
    for(const t of [.36,.7])if(h>24)m.box(x+(cx-x)*t,.3+base+(h-base)*t,z,w*(1+(lean-1)*t)+.06,.6,d*(1+(lean-1)*t)+.06-1,0x59656b);
    if(!slope)roofTop(m,design,cx,.3+h,z,w*lean*.8,d*lean*.8,r,rich);
    m.deck={x:cx,y:.3+h,z,w:w*lean,d:d*lean,pts:top};
    return {x:x,z:5.05,h}
  },
  // A dark slab to one side of its plaza.
  slab(m,h,design,r,rich){
    const {look}=design,w=6.6+r()*2.6,d=9.9,side=r()<.5?-1:1,x=side*(5.6-w/2),low=Math.min(h*.45,3+r()*5);
    block(m,x,.3,.1,w,h,d,look,{ground:true});m.box(x,.3+h-.95,.1,w+.12,.9,d+.12,look.trim);
    if(design.top!=='bare')m.as(MAT.roof,()=>{m.box(x+w*.06,.3+h,-.5,w*.6,1.7,d*.5,0x4a4a4c,0x5c5c5e)});parapet(m,x,.3+h,.1,w,d,look.trim,.5);
    const rest=11.2-w,X=x-side*(w/2+rest/2);
    if(r()<.55){block(m,X,.3,-1.5,rest,low,6.6,look);parapet(m,X,.3+low,-1.5,rest,6.6,look.trim);roofGarden(m,X,.3+low,-1.5,rest,6.6,r)}
    else for(let i=0;i<4;i++)tree(m,X+(i%2-.5)*1.6,-3+i*1.9,.8+r()*.4,!rich,.3);
    m.summit=[x,.1,w];m.deck={x,y:.3+h,z:.1,w,d};return {x,z:5.05,h}
  },
  // One face follows a curve.
  curved(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,pts=[[-5.3*side,-4.9],[-5.3*side,5]],n=11,reach=.6+.4*r();
    for(let i=0;i<=n;i++){const a=Math.PI/2*(1-2*i/n);pts.push([side*(-1.2*reach+6.5*reach*Math.cos(a)),.05+4.95*Math.sin(a)])}
    const base=Math.min(4,h*.25),inner=pts.map(([x,z])=>[x*.93,z*.93]);
    prism(m,pts,.3,base,{...look,mat:MAT.loft,bay:1.7},{ground:true});prism(m,inner,.3+base,h*.86-base,look);
    const back=pts.map(([x,z])=>[x*.74-side*.5,z*.78]);prism(m,back,.3+h*.86,h*.14,look);
    for(const f of [.45,.86])prism(m,inner.map(([x,z])=>[x*1.02,z*1.02]),.3+h*f-.3,.34,{...look,mat:0,wall:look.trim},{roof:look.trim});
    m.summit=[-side*1.6,0,5];m.deck={x:-side*1.4,y:.3+h,z:.05,w:5.2,d:6.4,pts:back};if(design.onRoof.length)m.spots.push(...design.onRoof.map((_,i,all)=>({x:-side*(1.3-(i%2?1.25:-1.25)*(all.length>1)),y:.3+h,z:all.length>2?(i<2?-1.7:1.7):0,k:all.length>1?.85:1.4})));
    else if(design.top!=='bare')m.drum(-side*1.6,.3+h,0,2.1,1.5,0x77787a,2.1,10);if(design.top==='garden'&&!design.onRoof.length)roofGarden(m,-side*1.4,.3+h,.2,4.6,5.5,r);
    return {x:-side*2,z:5.03,h:base}
  },
  // Boxes set on one another, each pushed its own way.
  stacked(m,h,design,r,rich){
    const {look}=design,n=clamp(Math.round(h/7.5),2,6);let y=.3,x=0,z=0,w=0,d=0;
    for(let i=0;i<n;i++){
      const part=i===n-1?.3+h-y:(h/n)*(.75+.5*r());
      w=i?6.4+r()*2.8:10.2;d=i?6.2+r()*2.4:9.8;x=i?(r()-.5)*(10.8-w):0;z=i?(r()-.5)*(10-d):.1;
      block(m,x,y,z,w,part,d,i%2?{...look,mat:MAT.ribbon,wall:look.trim}:look,{ground:!i});m.box(x,y+part-.16,z,w+.3,.22,d+.3,look.trim);
      if(!i&&rich)roofGarden(m,x,y+part,z,w,d,r);y+=part
    }
    roofTop(m,design,x,y,z,w,d,r,rich);return {x:0,z:5,h:h/n*.75}
  },
  ribbon(m,h,design,r,rich){
    const {look}=design,cut=h>14?.62+.2*r():1,side=r()<.5?-1:1,w=h>20?8.4+r()*2:10.6,x=side*(5.3-w/2);
    block(m,x,.3,0,w,h*cut,10,look,{ground:true});
    let X=x,W=w,D=10,Z=0;
    if(cut<1){m.box(x,.3+h*cut-.1,0,w+.2,.24,10.2,look.trim);W=w*(.62+.2*r());D=7+r()*2;X=x+side*(w-W)/2*(r()<.7?1:-1);Z=(r()-.5)*(10-D);block(m,X,.3+h*cut,Z,W,h*(1-cut),D,look);if(rich)roofGarden(m,x-(X-x)*1.6,.3+h*cut,0,Math.max(1.4,w-W),8,r)}
    if(w<9.6){const rest=11-w;block(m,x-side*(w/2+rest/2),.3,.4,rest,Math.min(h*.4,3.4),8.6,look,{ground:true})}
    roofTop(m,design,X,.3+h,Z,W,D,r,rich);return {x,z:5,h:h*cut}
  },
  // Red brick around a court, with terraces where the top steps in.
  brick(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=5+r()*1.4,rest=10.9-w,low=h*(.62+.28*r()),step=h>9?h*(.8+.1*r()):h,x=side*(5.45-w/2),X=-side*(5.45-rest/2);
    block(m,x,.3,0,w,step,10.1,look,{ground:true});
    if(step<h){const k=.7+.14*r();block(m,x+side*w*(1-k)/2,.3+step,-.8,w*k,h-step,7.6,look);parapet(m,x,.3+step,0,w,10.1,look.trim,.36);if(rich)for(let i=0;i<3;i++)tree(m,x+(r()-.5)*w*.7,4,.4,true,.3+step)}
    const deep=6.4+r()*1.8;block(m,X,.3,-5.05+deep/2,rest,low,deep,look,{ground:true});cornice(m,X,.3+low+.1,-5.05+deep/2,rest,deep,look.trim,.34,.16);
    m.box(x,.3+2.3,0,w+.12,.2,10.22,look.trim);m.box(x,.3+step-1.4,0,w+.1,.16,10.2,look.trim);
    if(design.top==='garden')roofGarden(m,X,.3+low+.1,-5.05+deep/2,rest,deep,r);else plant(m,X,.3+low+.1,-5.05+deep/2,rest,deep,r,rich);
    for(let i=0;i<2;i++)tree(m,X+(i-.5)*rest*.5,3.4,.75+r()*.3,!rich,.3);
    roofTop(m,{...design,top:design.top==='garden'?'flat':design.top},step<h?x+side*w*.11:x,.3+h,step<h?-.8:0,step<h?w*.72:w,step<h?7.4:10.1,r,rich);return {x,z:5.05,h:step}
  },
  loft(m,h,design,r,rich){
    const {look}=design,w=9.4+r()*1.5,d=9.6;
    block(m,0,.3,.2,w,h,d,look,{ground:true});cornice(m,0,.3+h+.12,.2,w,d,look.trim,.62,.4);
    m.box(0,2.1,.2,w+.3,.26,d+.3,look.trim);for(const s of [-1,1])m.box(s*(w/2-.16),.3,5.02,.42,h,.16,look.trim);
    if(rich&&h>5)for(let y=.3+h*.5;y<h;y+=h*.6)m.box(0,y,.2,w+.16,.16,d+.16,look.trim);
    roofTop(m,design,0,.42+h,.2,w,d,r,rich);return {x:0,z:5.05,h}
  },
  // Carved stone: arches at the street, corner piers and a deep cornice.
  palazzo(m,h,design,r,rich){
    const {look}=design,w=9.7+r()*1.3,d=9.6,z=.2,x=(r()-.5)*(11-w),base=Math.min(4.4,h*.42),stone=blend(look.trim,look.wall,.4),dark=blend(stone,0x20242a,.3),n=w>10.3?5:4,bay=w/n;
    block(m,x,.3,z,w,base,d,{...look,mat:MAT.plain,wall:stone},{ground:true});
    for(let y=.3+base*.2;y<base;y+=base*.2)m.box(x,y,z,w+.06,.06,d+.06,dark);
    for(let i=0;i<n;i++){
      const a=x-w/2+(i+.5)*bay,q=z+d/2+.08,u=bay*.3,b=base*.5;m.box(a,.3,q-.06,u*2,b,.08,0x27323a);
      for(let k=0;k<6;k++){const f=k*Math.PI/6,g=(k+1)*Math.PI/6;m.tri([a,.3+b,q],[a+Math.cos(f)*u,.3+b+Math.sin(f)*u,q],[a+Math.cos(g)*u,.3+b+Math.sin(g)*u,q],0x27323a)}
      m.box(a,.3+b+u,q,.3,.34,.16,look.trim)
    }
    const part=h>24?(h-base)*(.66+.12*r()):h-base,W=w-.4,D=d-.4,top=.3+base+part;
    cornice(m,x,.3+base+.1,z,w,d,look.trim,.3,.2);block(m,x,.3+base,z,W,part,D,look);
    for(const a of [-1,1])for(const c of [-1,1])m.box(x+a*(W/2-.22),.3+base,z+c*(D/2-.22),.62,part,.62,stone);
    for(let y=.3+base+part*.34;y<top-1.5;y+=part*.34)m.box(x,y,z,W+.2,.16,D+.2,look.trim);
    cornice(m,x,top+.1,z,W,D,look.trim,.72,.62);
    if(h>24){
      const u=W*.7,v=D*.7;block(m,x,top,z-.3,u,h-base-part,v,look);cornice(m,x,.4+h,z-.3,u,v,look.trim,.5,.36);
      roofTop(m,design,x,.4+h,z-.3,u,v,r,rich)
    }else roofTop(m,design,x,.4+h,z,W,D,r,rich);
    return {x,z:z+d/2,h:base+part}
  },
  // Every floor turns a little further than the one below.
  twist(m,h,design,r,rich){
    const {look}=design,s=3.7+r()*.4,turn=(r()<.5?-1:1)*(.6+r()*.7)*Math.min(1,h/26),slim=.74+.16*r(),base=Math.min(3.2,h*.25),n=clamp(Math.round(h/2),3,16),H=h-base;
    block(m,0,.3,0,10.6,base,9.8,{...city.looks.ribbon,mat:MAT.ribbon,wall:look.trim,roof:look.roof},{ground:true});if(rich)for(const a of [-1,1])tree(m,a*4.6,-4,.5,true,.3+base);
    const ring=t=>{const a=turn*t,k=s*(1-(1-slim)*t),c=Math.cos(a)*k,q=Math.sin(a)*k;return [[-1,-.75],[-1,.75],[-.75,1],[.75,1],[1,.75],[1,-.75],[.75,-1],[-.75,-1]].map(([x,z])=>[x*c-z*q,x*q+z*c])};
    for(let i=0;i<n;i++)prism(m,ring(i/n),.3+base+H*i/n,H/n,look,{top:ring((i+1)/n),roof:i===n-1?look.roof:null});
    const u=s*slim*1.35;roofTop(m,design,0,.3+h,0,u,u,r,rich);m.deck={x:0,y:.3+h,z:0,w:u,d:u,pts:ring(1)};return {x:0,z:4.9,h:base}
  },
  // A square below becomes a smaller square turned by an eighth above.
  facet(m,h,design,r,rich){
    const {look}=design,w=9.6+r()*.9,d=9.4,base=Math.min(4,h*.2),a=w/2-.3,b=d/2-.3,low=[[-a,-b],[-a,0],[-a,b],[0,b],[a,b],[a,0],[a,-b],[0,-b]];
    block(m,0,.3,.1,w,base,d,{...look,wall:look.trim},{ground:true});
    const mids=low.map(p=>[p[0]*.9,p[1]*.9]),top=low.map((p,i)=>i%2?mids[i]:[(mids[(i+7)%8][0]+mids[(i+1)%8][0])/2,(mids[(i+7)%8][1]+mids[(i+1)%8][1])/2]);
    prism(m,low,.3+base,h-base,look,{top});
    for(let i=0;i<8;i+=2)for(const j of [(i+7)%8,(i+1)%8])m.beam([low[i][0],.3+base,low[i][1]],[top[j][0],.3+h,top[j][1]],.13,look.trim);
    roofTop(m,design,0,.3+h,0,a*.95,b*.95,r,rich);m.deck={x:0,y:.3+h,z:0,w:a,d:b,pts:top};return {x:0,z:.1+d/2,h:base}
  },
  walkup(m,h,design,r,rich){
    const {look}=design,w=7+r()*3.4,x=(r()-.5)*(10.8-w),d=8.6+r();
    block(m,x,.3,5-d/2,w,h,d,look,{ground:true});cornice(m,x,.3+h+.1,5-d/2+.1,w,d-.1,look.trim,.5,.26);
    m.box(x+w*.24,.3,5.5,1.3,.62,1.1,0x9a8468);
    if(w<9){const s=x>0?-1:1,rest=10.9-w-Math.abs(x);if(rest>1.6)tree(m,x+s*(w/2+rest*.45),1+r()*2,.9,!rich,.3)}
    roofTop(m,design,x,.4+h,5-d/2,w,d,r,rich);return {x,z:5,h}
  }
};
// Radio mast for a file that seems to publish or subscribe.
function mast(m,x,z,w,h){
  const k=clamp(w/7.5,.5,.85),y=.3+h,red=0xa8402f;
  m.box(x,y,z,2.9*k,.7,2.9*k,0x5d5853,0x77726c);
  for(const s of [-1,1])for(const t of [-1,1])m.beam([x+s*1.1*k,y+.7,z+t*1.1*k],[x+s*.16,y+8.4,z+t*.16],.15,red);
  for(let i=0;i<5;i++){const a=y+1.6+i*1.45,q=1.1*k*(1-(a-y-.7)/8.6)+.1;ring(m,x,a,z,q*2,q*2,i%2?0xd8d2c6:red,.13);m.beam([x-q,a,z+q],[x+q*.85,Math.min(a+1.45,y+8.3),z+q*.85],.09,red)}
  m.drum(x,y+4.4,z+.9*k,.52,.16,0xcfcac0,.52,8);m.box(x,y+8.3,z,.12,2.3,.12,0xd8d2c6);m.as(MAT.glow,()=>m.drum(x,y+10.5,z,.17,.28,0xff6a4a,.17,6))
}
// Steps and columns mark a building that much of the code depends on.
function portico(m,x,z,trim){
  const stone=blend(trim,0xffffff,.25);
  for(let i=0;i<3;i++)m.box(x,.3+i*.16,z+.55-i*.12,8-i*.5,.16,1.1-i*.2,stone);
  for(const a of [-2.9,-1.75,1.75,2.9]){m.drum(x+a,.75,z+.5,.27,3.1,stone,.22,8);m.box(x+a,3.8,z+.5,.62,.16,.62,stone)}
  m.box(x,3.95,z+.42,7.2,.55,.95,stone);m.tri([x-3.7,4.5,z+.88],[x+3.7,4.5,z+.88],[x,5.6,z+.88],stone);
  m.quad([x-3.7,4.5,z+.88],[x,5.6,z+.88],[x,5.6,z],[x-3.7,4.5,z],trim,1.05);m.quad([x,5.6,z+.88],[x+3.7,4.5,z+.88],[x+3.7,4.5,z],[x,5.6,z],trim,.9)
}
// What keeps the rain off the door: a flat slab, a sloping cloth, a round one or a small gable.
function doorCover(m,x,z,tint,look){
  const kind=variantOf(m,4,9),y=2.2,a=x-1.35,b=x+1.35,f=z+1.2;
  if(kind===0){m.box(x,y,z+.6,2.7,.16,1.2,tint);return}
  if(kind===1){m.quad([a,y,f],[b,y,f],[b,y+.9,z+.05],[a,y+.9,z+.05],tint,1.05);m.quad([b,y,f],[a,y,f],[a,y+.9,z+.05],[b,y+.9,z+.05],tint,.6);m.box(x,y-.24,f,2.7,.28,.08,tint);for(const s of [a,b])m.tri([s,y,z+.05],[s,y,f],[s,y+.9,z+.05],tint,.8);return}
  if(kind===2){const p=i=>[x-Math.cos(i*Math.PI/6)*1.3,y+Math.sin(i*Math.PI/6)*.95];for(let i=0;i<6;i++){const [u,v]=p(i),[U,V]=p(i+1);m.quad([u,v,f],[U,V,f],[U,V,z+.05],[u,v,z+.05],tint,.8+.06*i);m.tri([x,y,f],[U,V,f],[u,v,f],look.trim)}return}
  for(const s of [-1,1]){m.box(x+s*1.2,.3,f-.15,.16,y-.3,.16,look.trim);m.quad([x+s*1.45,y,z],[x+s*1.45,y,f],[x,y+.95,f],[x,y+.95,z],tint,s>0?.85:1.05);m.quad([x+s*1.45,y,f],[x+s*1.45,y,z],[x,y+.95,z],[x,y+.95,f],tint,.7)}m.tri([x-1.35,y,f-.1],[x+1.35,y,f-.1],[x,y+.85,f-.1],look.trim)
}
// A file's building, drawn at the origin. Its style says how old the language is
// and the banner names it. Height, width, a portico, stairs, masts, workshops, wings, boards and service colors do.
function addBuilding(m,lot,coverage,cut,rich){
  const {file,body:h,design}=lot;
  if(!file){demolition(m,0,0);return}
  if(cut){interior(m,0,0);return}
  if(design.real&&!file.retired){realBuilding(m,lot,coverage,rich);return}
  const r=randomStream(design.seed),{look}=design,awning=pickOf(city.awnings,r());m.seed=design.seed;
  m.cover=coverage?{tested:lot.cover,top:h}:null;
  let front={x:0,z:5.05,h};m.deck=m.paint=null;m.spots=[];const start=m.n;
  if(file.retired){
    const old={...look,mat:MAT.punched,bay:1.6,floor:1.7,wall:0x857b70,roof:0x5a5652,dark:true};
    block(m,0,.3,.1,10.6,h,9.9,old,{ground:true});parapet(m,0,.3+h,.1,10.6,9.9,0x6d655c);
    for(let y=1.6;y<h-1;y+=3.4)for(const a of [-3.2,0,3.2])for(const k of [-1,1])m.beam([a-1.05,y,5.14],[a+1.05,y+k*1.05+.2,5.14],.2,0xb98a5a);
    for(const a of [-3,0,3])m.box(a,.4,5.15,2.5,1.5,.14,0xa97b4e)
  }else if(file.style==='Strategy'){
    const glass=look,stone={...city.looks.ribbon,mat:MAT.ribbon,wall:look.trim,roof:look.roof};
    block(m,0,.3,.05,11.5,3.1,10,stone,{ground:true});front.h=3.1;
    for(let j=-1;j<=1;j++){
      const a=j*3.77,top=Math.max(3,h-3.4-Math.abs(j)*1.6-(j>0?1:0));
      block(m,a,3.4,-.6,3.15,top,6.8,glass);if(!j)m.deck={x:a,y:3.4+top,z:-.6,w:3.15,d:6.8};parapet(m,a,3.4+top,-.6,3.15,6.8,0xd9d6cc);m.box(a,3.32,3.54,3.15,.31,2.48,[0x1f8c9c,0xd98a2b,0x2b8f79][j+1])
    }
  }else if(file.style==='Factory'){
    const works={...city.looks.loft,mat:MAT.loft,wall:look.wall,roof:look.roof},b=h-1.9;
    block(m,0,.3,.2,11,Math.max(1,h-2.2),9.6,works,{ground:true});front.h=h-2.2;m.deck={x:0,y:Math.max(1.3,h-2),z:.2,w:11,d:9.6};
    for(let j=-1;j<=1;j++){
      const a=j*3.66;
      m.tri([a-1.83,b,5],[a+1.83,b,5],[a+1.83,b+2,5],look.wall);
      m.as(MAT.roof,()=>m.quad([a-1.83,b,5],[a-1.83,b,-4.6],[a+1.83,b+2,-4.6],[a+1.83,b+2,5],0xb9b6ac));
      m.box(a+1.7,b,.2,.26,2,9.5,C.glass)
    }
    for(const a of [-3.3,-1]){m.drum(a,h-1,-2,.66,5.4,0x8d4530,.48);m.drum(a,h+3,-2,.56,.6,0xd9d2c2)}
    for(let i=0;i<3;i++)m.box(2.1+i*1.08,.28,5.4,.98,1,.8,0xa9743f)
  }else front=shapes[design.type](m,h,design,r,rich);
  if(file.style==='Observer'&&!file.retired)mast(m,...m.summit,h);
  addParts(m,lot,front,start);
  extras[city.extra]?.(m,lot,front,rich);
  m.cover=null;if(!file.retired){serviceRoof(m,lot);if(lot.title)roofSign(m,lot.title)}
  const door=front.x-(h>20?0:1.2);
  m.box(door,.3,front.z+.06,2,1.9,.3,file.retired?0x6a5038:0x1f2a31);
  if(lot.lang&&!file.retired)banner(m,lot,front);
  if(lot.shop){
    // A slim building's shop reaches over its court, so it gets a room behind.
    const x=clamp(front.x,-1.4,1.4);if(x!==front.x)m.box(x,.3,front.z-1.1,8.2,2.6,2.2,look.wall,look.roof);
    shopFront(m,lot.shop,x,front.z)
  }
  else if(lot.grand&&!file.retired)portico(m,front.x,front.z,look.trim);
  else if(!file.retired){
    doorCover(m,door,front.z,h<12?awning:look.trim,look);
    if(h<12&&rich)for(const j of [-1,1])if(Math.abs(front.x+j*3.4)<4.6)m.box(front.x+j*3.4,1.95,front.z+.45,2.2,.18,.9,awning)
  }
  if(file.branches){
    // Stairs start above a shop.
    const foot=lot.shop&&front.h>7?4.6:1,n=Math.min(file.branches,11,Math.max(1,Math.floor((front.h-foot)/.5))),rise=clamp((front.h-foot-.1)/n,.55,2.3),x=front.x+(Math.abs(front.x)>2.4?0:2.2);
    for(let j=0;j<n;j++){
      const side=j%2?-1:1,y=foot+j*rise;
      m.box(x,y,front.z+.42,2.9,.13,.84,0x2c2f31);m.box(x,y+.42,front.z+.82,2.9,.07,.07,0x2c2f31);
      m.beam([x-1.25*side,y+.1,front.z+.62],[x+1.25*side,y+rise,front.z+.62],.26,0x3a3d3f)
    }
  }
  m.seed=null
}
