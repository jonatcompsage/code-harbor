'use strict';
const rookeryRoof=(look,seed)=>blend([0x3a1f1c,0x47271e,0x351d24,0x552f22][seed%4],look.roof,.1);
Object.assign(shapes,{
  // A domed hall with an arched portal between corner pavilions.
  observatory(m,h,design,r,rich){
    const {look}=design,iron=shade(look,works.iron),pale=shade(look,[0x6c6f70,works.bronze,works.cream][design.seed%3],.35),w=7.4,z=-.25,p=h*(.6+.12*r());
    block(m,0,.3,z,w,h,w+.6,{...look,wall:pale},{ground:true});block(m,0,.3,z,10.4,p*.8,6.6,{...look,wall:pale},{ground:true});m.box(0,.3+p*.8,z,10.7,.28,6.9,works.aged);m.box(0,.1+h,z,w+.5,.34,w+1.1,works.aged);
    for(const a of [-1,1])for(const c of [-1,1]){const x=a*4.35,Z=z+c*3.7;block(m,x,.3,Z,2.1,p,2.1,{...look,wall:iron});m.box(x,.3+p,Z,2.5,.3,2.5,works.aged);bowl(m,x,.6+p,Z,.95,Math.min(1.1,h*.14),brass.verdigris,8);if(rich)for(const q of [-.8,.8])m.box(x+q,.3,Z+c*1.08,.24,p,.16,works.aged)}
    const H=Math.min(h*.86,8.5);block(m,0,.3,4,4.8,H,2.1,{...look,wall:iron},{ground:true});arched(m,0,.3,5.05,3.5,H*.86,{fill:0x527a70,thick:.34});for(const a of [-2.25,2.25]){m.drum(a,.3,5,.27,H,works.aged,.24,8);m.drum(a,.3+H,5,.34,.5,brass.bright,.06,7)}m.box(0,.3+H,4,5.1,.3,2.4,works.aged);
    roofTop(m,design,0,.3+h,z,w,w,r,rich);return {x:0,z:5.05,h:H}
  },
  // A round arcade of iron and glass, made for a dome.
  conservatory(m,h,design,r,rich){
    const {look}=design,n=rich?16:10,R=4.75,iron=shade(look,works.iron),z=-.1,g=Math.min(1.1,h*.16);m.drum(0,.3,z,R*1.06,g,iron,R*1.06,n);
    prism(m,hoop(0,z,R,n),.3+g,h-g,{...look,mat:MAT.curtain,wall:blend(0x86ab9e,look.wall,.3),bay:1.1,floor:1.5});for(let i=0;i<n;i++){const a=-(i+.5)*2*Math.PI/n;m.box(Math.cos(a)*R,.3,z+Math.sin(a)*R,.36,h,.36,iron)}
    for(const t of h>12?[.34,.67,.985]:[.97])m.drum(0,.3+h*t-.2,z,R*1.07,.32,works.aged,R*1.07,n);
    const H=Math.min(h*.8,7);block(m,0,.3,4.05,3.9,H,2,{...look,wall:iron},{ground:true});const q=Math.min(1.5,H*.25);dial(m,0,.3+H-q*.55,5.05,q,1,false,1+r()*9);for(const a of [-1.8,1.8])m.drum(a,.3,4.95,.22,H,works.aged,.2,7);
    for(const s of [-1,1])if(rich)tree(m,s*4.6,3.9,.5,true,.3);roofTop(m,design,0,.3+h,z,R*1.6,R*1.6,r,rich);return {x:0,z:5.05,h:H*.55}
  },
  // A pump house that water pours out of, with brass pipes around it.
  wheelhouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,iron=shade(look,works.iron),H=h*.56;ironFoot(m,look,10.8,Math.max(1.6,H),9.5,.25,shade(look,works.slate));
    block(m,0,.3+H,-.3,9,h-H,7.6,{...look,wall:shade(look,works.bronze)});m.box(0,.1+h,-.3,9.4,.3,8,works.aged);for(const a of [-4.3,4.3])for(const c of [-3.9,3.3])m.box(a,.3+H,c,.4,h-H,.4,iron);
    cascade(m,s*3.9,.3+H,5.1,2.5,H-.15);run(m,[[-s*4.9,.3,3.9],[-s*4.9,.3+H+Math.min(1.6,h*.2),3.9],[-s*2.2,.3+H+Math.min(1.6,h*.2),3.9],[-s*2.2,.3+H+.1,3.2]],.34,brass.bright);if(rich){wheelValve(m,-s*4.9,.3+H*.6,4.4,.5);cog(m,-s*5.5,.3+h*.55,-1,Math.min(1.9,h*.16),works.worn,{across:true,rate:.4})}
    for(let i=0;i<(rich?3:1);i++)tank(m,s*(1.6+i*1.35),.3+H,4,.5,Math.min(1.1,h*.14),works.worn,false);
    roofTop(m,design,0,.3+h,-.3,8.8,7.4,r,rich);return {x:-s*.6,z:5.05,h:H}
  },
  // Engines on a long plinth of arches, two flywheels in front and two stacks behind.
  engineworks(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,navy=shade(look,0x2e3a48,.16),g=Math.max(1.8,h*.38),H=h-g;block(m,0,.3,.2,11,g,9.6,{...look,wall:navy},{ground:true});m.box(0,.3+g-.16,.2,11.3,.32,9.9,works.aged);
    if(g>2.4)for(const a of [-4.5,-2.7,2.7,4.5])arched(m,a,.7,5.02,1.1,Math.min(g-.9,3.2),{bars:rich,n:6,thick:.16});
    const w=6.6,x=-s*1.7;block(m,x,.3+g,-.5,w,H,6.8,{...look,wall:shade(look,works.iron)});for(const t of [.5,.97])m.box(x,.3+g+H*t-.16,-.5,w+.3,.28,7.1,works.aged);block(m,s*3.3,.3+g,-.3,3.2,H*.5,6,{...look,wall:navy});
    const q=Math.min(1.9,H*.4);for(const a of [-1,1]){const X=x+a*q*.98;m.beam([X,.3+g+q+.2,2.4],[X,.3+g+q+.2,3.6],.5,brass.iron);flywheel(m,X,.3+g+q+.2,3.5,q,{rate:a*.5,tint:a>0?works.aged:works.bronze})}
    for(const c of [-3,-.9]){const top=h+1.2;striped(m,s*4.2,.3+g,c,.62,top-g-.2)}m.flue=[s*4.2,h+1.4,-3];if(H>3)lying(m,s*3.3,.3+g+H*.5+.6,1.4,.6,2.6,works.worn,{bands:2,n:9});
    roofTop(m,design,x,.3+h,-.5,w,6.8,r,rich);return {x:0,z:5.05,h:g}
  },
  // A keep over a wide arch, between tanks of copper.
  gatehouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,wall=shade(look,works.slate,.3),a=Math.min(h*.48,7.4),w=6.6,z=.1,d=8.6;for(const q of [-1,1])block(m,q*2.75,.3,z,1.7,a+.4,d,{...look,wall},{ground:true});
    block(m,0,.3,z-.45,3.9,a+.3,d-.9,{...look,mat:MAT.plain,wall:0x2b2624},{roof:null});arched(m,0,.3,z+d/2-.02,3.8,a,{fill:0x342c28,bars:false,thick:.5,rim:works.bronze});
    block(m,0,.3+a+.3,z,w,h-a-.3,d,{...look,wall});for(const t of [a+.3,h-.05])m.box(0,.3+t-.18,z,w+.4,.34,d+.4,works.aged);if(rich)for(const q of [-1,1])for(let i=0;i<3;i++)m.beam([q*(w/2-.2),.3+a+.5+i*(h-a-1)/3,z+d/2+.06],[-q*(w/2-.2),.3+a+.5+(i+1)*(h-a-1)/3,z+d/2+.06],.14,brass.iron);
    for(const [X,Z,R,t,c] of [[s*4.55,1.9,1.25,.72,works.worn],[-s*4.5,1.3,1.3,.46,0xa8684a],[s*4.5,-2.3,1.2,.5,0x8a4e38],[-s*4.5,-2.5,1.15,.84,works.worn]]){tank(m,X,.3,Z,R,h*t,c,rich);m.beam([X,.3+h*t*.7,Z],[Math.sign(X)*2.6,.3+h*t*.7,Z],.34,works.aged)}
    roofTop(m,design,0,.3+h,z,w,d*.8,r,rich);return {x:0,z:z+d/2+.1,h:a}
  },
  // A nave with one tall window, between buttresses that end in pinnacles.
  minster(m,h,design,r,rich){
    const {look}=design,wall=shade(look,[works.rose,works.iron,0x8a7460][design.seed%3],.35),dark=shade(look,works.iron),w=5.8,z=-.1,d=9.2;block(m,0,.3,z,w,h,d,{...look,wall},{ground:true});
    const low=h*.52;for(const q of [-1,1]){const x=q*4.1;block(m,x,.3,z-.3,2.6,low,d-1,{...look,wall},{ground:true});m.as(MAT.roof,()=>m.quad([x+q*1.4,.3+low,z-d/2+.1],[x+q*1.4,.3+low,z+d/2-.7],[q*w/2,.3+low+h*.16,z+d/2-.7],[q*w/2,.3+low+h*.16,z-d/2+.1],0x3c4248,q<0?1:.8));
      for(const c of rich?[-3.6,-1,1.6,3.9]:[-3.6,3.9]){m.box(q*5.2,.3,c,.5,low*1.08,.7,dark);m.drum(q*5.2,.3+low*1.08,c,.34,Math.min(1.6,h*.14),works.aged,.04,5);m.beam([q*5.2,.3+low,c],[q*w/2,.3+h*.86,c],.3,dark)}
      spire(m,q*(w/2),.3,z+d/2-.2,.62,h*.96,Math.min(3.4,h*.2+1),look,dark,0x4a3a36,rich)}
    const t=Math.min(h*.3,3.4);arched(m,0,.3+t,z+d/2,2.7,h-t-.7,{fill:0x7aa79a,thick:.26});for(const q of [-.68,.68])m.box(q,.3+t,z+d/2+.1,.1,h-t-1.6,.1,brass.iron);m.box(0,.3+t-.14,z+d/2+.2,w,.28,.6,works.aged);
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:t}
  },
  // A clock tower with a house at its foot, outside stairs and a copper lamp stack.
  clockhouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,rose=shade(look,works.rose,.3),dark=shade(look,works.iron),T=5.2,X=s*1.5,Z=-.2;ironFoot(m,look,10.4,Math.min(2.6,h*.3),9.4,.3,dark);const g=Math.min(2.6,h*.3),y=.3+g,H=h-g;
    block(m,X,y,Z,T,H,T,{...look,wall:rose});for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*T/2,y,Z+c*T/2,.4,H,.4,dark);for(const t of H>9?[.45,.78]:[.6])m.box(X,y+H*t,Z,T+.5,.26,T+.5,works.aged);
    const q=Math.min(1.35,H*.16);if(H>4)dial(m,X,y+H-q*1.5,Z+T/2,q,1,false,1+r()*9);
    const k=H*(.42+.1*r()),x=-s*2.9;block(m,x,y,.5,4,k,7.2,{...look,wall:shade(look,works.bronze)},{roof:null});pitched(m,x,y+k,.5,4,7.2,Math.min(2.4,H*.24),0x34444e,shade(look,works.bronze),0x2e1c14,false,rich);
    const n=rich?9:5;for(let i=0;i<n;i++)m.box(X+s*(1.8-3.6*i/(n-1)),y+k*.9*i/(n-1),3.1,.62,.16,1,works.bronze);m.beam([X+s*2,y+.5,3.6],[X-s*2,y+k*.9+.7,3.6],.11,works.aged);
    const c=s*4.9,top=h+.9;m.drum(c,y,-2.8,.42,top-y-2,works.worn,.36,9);m.drum(c,top-2,-2.8,.4,.7,works.worn,.85,10);m.drum(c,top-1.3,-2.8,.8,.7,0x8fc0b0,.8,10);m.drum(c,top-.6,-2.8,.95,.7,works.worn,.1,10);if(rich)gallery(m,x,y+.05,4.4,4.2,1.1,true);
    roofTop(m,design,X,.3+h,Z,T,T,r,rich);return {x:0,z:5.05,h:g}
  },
  // A great drum of riveted copper plates with portholes and a smaller one behind.
  vat(m,h,design,r,rich){
    const {look}=design,n=rich?16:10,s=r()<.5?-1:1,R=4.1,x=-s*.7,z=.1,copper=shade(look,works.copper,.2),rust=shade(look,works.iron,.1),rows=Math.max(2,Math.round(h/3));
    for(let i=0;i<rows;i++){prism(m,hoop(x,z,R*(1.06-.06*i/rows),n),.3+h*i/rows,h/rows,{...look,wall:i%2?copper:blend(copper,rust,.3+.2*r()),bay:2.1,floor:2.4},{roof:null});m.drum(x,.3+h*i/rows-.08,z,R*1.09,.2,i%2?brass.iron:works.aged,R*1.09,n)}
    m.drum(x,.2+h,z,R*1.03,.12,rust,R*1.03,n);for(const a of rich?[.55,1.05,2.1,2.6]:[.7,2.4]){const c=Math.cos(a),t=Math.sin(a);m.beam([x+c*R*1.3,.3,z+t*R*1.24],[x+c*R,.3+h*.36,z+t*R],.6,rust)}
    const X=s*4.4,H=h*.84;tank(m,X,.3,-2.2,1.35,H,rust,rich);if(h>8)for(const t of [.35,.62])gallery(m,X,.3+h*t,-2.2,3,3,false);
    for(const [a,t] of [[-.3,.72],[.35,.45]])if(h>6)porthole(m,x+a*R,.3+h*t,z+R*.95,Math.min(.72,h*.09));
    block(m,x,.3,3.9,3.2,Math.min(3.4,h*.5),2.3,{...look,wall:rust},{ground:true});roofTop(m,design,x,.3+h,z,R*1.4,R*1.4,r,rich);if(['bare','flat'].includes(design.top))m.deck={x,y:.3+h,z,w:R*1.4,d:R*1.4,pts:hoop(x,z,R,n)};return {x,z:5.05,h:Math.min(3.4,h*.5)}
  },
  // A tavern that leans out over its own terrace, with barrels along the street.
  alehouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,wood=shade(look,0x4a3022,.12),g=Math.min(3.8,h*.42),y=.3+g,H=h-g,w=9.6,d=8.2,z=.35;block(m,0,.3,.55,8.6,g,9,{...look,mat:MAT.loft,wall:wood,bay:1.5,floor:1.7},{ground:true});
    gallery(m,0,y,.3,11.4,10.6,rich);for(const a of [-5,-2.6,2.6,5])m.beam([a*.84,y-1.3,4.9],[a,y-.1,5.4],.26,wood);block(m,0,y,z-.2,w,H,d,{...look,wall:shade(look,[works.cream,works.rose,0x8a6a44][design.seed%3],.3)});
    for(const a of rich?[-1,-.5,0,.5,1]:[-1,0,1])for(const c of [-1,1])m.box(a*w/2,y,z-.2+c*d/2,.28,H,.26,wood);for(const t of H>6?[.5,.98]:[.96])m.box(0,y+H*t-.14,z-.2,w+.3,.28,d+.3,wood);
    for(let i=0;i<(rich?6:3);i++)if(Math.abs(i-(rich?2.2:1))>.9)barrel(m,-4.7+i*(rich?1.88:4.7),.3,5.35,.42,.95);hoist(m,s*4.6,y+Math.min(2.6,H*.6),4.5,s,1.5,1,true);
    roofTop(m,design,0,.3+h,z-.2,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // A smith's tent on a timber frame, with lanterns and crates around it.
  forge(m,h,design,r,rich){
    const {look}=design,wood=shade(look,0x3c2a20,.12),w=9.6,d=8.8,z=.5;m.box(0,.3,.3,11,.24,10,works.bronze);block(m,0,.5,z,w,h-.2,d,{...look,mat:MAT.loft,wall:shade(look,0x5a4030,.2),bay:1.9,floor:2},{ground:true});
    for(const a of [-1,-.36,.36,1])for(const c of [-1,1])m.box(a*w/2,.3,z+c*d/2,.32,h,.3,wood);m.box(0,.1+h,z,w+.3,.3,d+.3,wood);
    for(const a of [-3.4,3.4]){m.as(MAT.lamp,()=>m.box(a,.3+h*.55,z+d/2+.35,.36,.5,.36,0xffc890));m.box(a,.3+h*.55+.5,z+d/2+.35,.46,.1,.46,brass.iron)}for(const s of [-1,1]){barrel(m,s*5,.3,2.6,.45,1);if(rich){m.box(s*5,.3,-.2,.9,.9,.9,0x7a5636);tank(m,s*5.05,.3,-2.6,.48,Math.min(1.5,h*.3),works.worn,false)}}
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:h*.7}
  },
  // A works of stepped blocks with arched windows, gauges and a boiler at one side.
  stackworks(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,wall=shade(look,[0x6f7270,works.rose,works.cream][design.seed%3],.34),dark=shade(look,works.iron),w=7.4,x=-s*1.5,z=.1;block(m,x,.3,z,w,h,9.4,{...look,wall},{ground:true});const k=h*(.55+.1*r());block(m,s*3.7,.3,-.4,3.2,k,8.2,{...look,wall},{ground:true});parapet(m,s*3.7,.3+k,-.4,3.2,8.2,dark);
    for(const a of [-1,0,1])m.box(x+a*(w/2-.15),.3,z+4.72,.4,h,.24,dark);m.box(x,.3+h-.3,z,w+.4,.34,9.8,works.aged);
    for(let y=3.4,i=0;y<h-2.2&&i<4;y+=3.3,i++)for(const a of [-1,1])arched(m,x+a*w*.24,y,z+4.7,1.5,2.1,{bars:rich,n:6,thick:.16});
    tank(m,s*4,.3+k,1.6,1.05,Math.max(.6,(h-k)*.5),works.worn,rich);const c=s*3.2;m.drum(c,.3+k,-2.6,.44,h-k+1,brass.iron,.38,9);m.drum(c,h+1,-2.6,.44,.4,works.aged,.6,9);run(m,[[s*5.3,.3,3.3],[s*5.3,.3+k*.7,3.3],[s*3,.3+k*.7,3.3]],.26,works.worn);if(rich)cog(m,s*5.4,.3+k*.55,-.6,Math.min(1.5,k*.2),works.aged,{across:true,rate:.5});
    roofTop(m,design,x,.3+h,z,w,9.2,r,rich);return {x,z:5.05,h}
  },
  // A round stone tower with a stair winding up one side and tanks on the other.
  stairtower(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,n=rich?14:9,R=3.3,x=-s*.3,stone=shade(look,0x6e7274,.34),dark=shade(look,works.iron);m.drum(0,.3,.1,5.3,.3,0x6a5c50,5.2,n);block(m,x,.3,3.3,4.2,Math.min(3.6,h*.5),3.5,{...look,wall:dark},{ground:true});
    prism(m,hoop(x,0,R*1.08,n),.3,h*.5,{...look,wall:stone},{roof:null,top:hoop(x,0,R*.96,n)});prism(m,hoop(x,0,R*.96,n),.3+h*.5,h*.5,{...look,wall:blend(stone,works.cream,.18)},{top:hoop(x,0,R,n)});for(const t of [.5,.98])m.drum(x,.3+h*t-.12,0,R*1.05,.28,works.aged,R*1.05,n);
    // The stair, around a post.
    const X=s*4.55,q=1.15,steps=Math.round(h*.86/(rich?.55:1.1));m.drum(X,.3,.4,.16,h*.9,brass.iron,.16,6);let was=null;for(let i=0;i<steps;i++){const a=i*(rich?.52:1.04),y=.5+i*h*.86/steps,c=Math.cos(a),t=Math.sin(a),e=[X+c*q,y+.85,.4+t*q];m.beam([X,y,.4],[X+c*q,y,.4+t*q],.3,works.bronze);if(was)m.beam(was,e,.09,works.aged);was=e}m.beam([X,.3+h*.87,.4],[x,.3+h*.87,.4],.5,works.bronze);
    for(const t of h>10?[.34,.64]:[.5]){const b=.3+h*t,o=-s*3.9;gallery(m,o,b,.3,3,4.2,rich);m.beam([-s*5,b-.1,.3],[x-s*R*.8,b-Math.min(1.8,h*.14),.3],.3,dark);tank(m,-s*4.3,b+.1,-.3,.78,Math.min(1.5,h*.12),works.worn,false)}
    const k=R*1.38;roofTop(m,design,x,.3+h,0,k,k,r,rich);if(['bare','flat'].includes(design.top))m.deck={x,y:.3+h,z:0,w:k,d:k,pts:hoop(x,0,R,n)};return {x,z:5.05,h:Math.min(3.6,h*.5)}
  },
  // A plaster house with dark quoins and a brass globe for a bay window.
  villa(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,pale=shade(look,works.cream,.22),dark=shade(look,0x463a34,.1),w=7.6,x=-s*.9,z=.1,d=9.2;block(m,x,.3,z,w,h,d,{...look,wall:pale},{ground:true});m.box(x,.3,z,w+.3,Math.min(.9,h*.12),d+.3,dark);
    for(const a of [-1,1])for(const c of [-1,1])for(let y=.3,i=0;y<h-.4;y+=.9,i++)m.box(x+a*(w/2-.12),y,z+c*(d/2-.12),i%2?.9:.6,.5,i%2?.6:.9,dark);m.box(x,.3+h*.52,z,w+.24,.24,d+.24,dark);
    const k=h*.66;block(m,s*4,.3,-1,2.8,k,6,{...look,wall:pale},{roof:null});m.as(MAT.roof,()=>m.quad([s*5.6,.2+k,-4.2],[s*5.6,.2+k,2.2],[x+s*w/2,.3+k+h*.2,2.2],[x+s*w/2,.3+k+h*.2,-4.2],0x33505c,s<0?1:.82));
    if(h>6.5){const b=.3+h*.3,q=Math.min(1.5,h*.12),X=x-s*w*.23;lathe(m,X,b,4.55,[[.15,-q*.6],[q*.75,0],[q,q*.55],[q,q*.95],[q*.8,q*1.5],[.1,q*1.95]],[works.aged,brass.bright,0x7fb0a0,brass.bright,works.aged],rich?12:8)}
    arched(m,x+s*w*.24,.3+h*.58,z+d/2,1.6,h*.34,{n:7});const c=-s*5.1,top=h+1.8;furnace(m,c,.3,-2.4,.5,top,works.bronze,h>9?.5:0,8);m.beam([c,.3+h*.6,-2.4],[x,.3+h*.6,-2.4],.4,works.worn);if(rich)cog(m,x-s*w*.2,.3+h*.82,z+d/2+.16,Math.min(.85,h*.07),works.aged,{back:false,rate:.5});
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return {x:x+s*.6,z:5.05,h:h*.5}
  },
  // A shop house with a round bay, big windows and a balcony.
  emporium(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,skin=shade(look,[0x5c3530,works.cream,works.slate][design.seed%3],.26),dark=shade(look,0x3a2826,.1),g=Math.min(3.9,h*.44),y=.3+g,H=h-g,w=10.2,d=9.2,z=.3;block(m,0,.3,z,w,g,d,{...look,mat:MAT.loft,wall:dark,bay:1.7,floor:1.9},{ground:true});block(m,0,y,z,w,H,d,{...look,wall:skin});
    for(const t of [0,.97])m.box(0,y+H*t-.14,z,w+.5,.34,d+.5,works.aged);for(const a of [-1,1])for(const c of [-1,1])m.box(a*(w/2-.1),.3,z+c*(d/2-.1),.6,h,.6,dark);
    const q=1.55,X=-s*3.1,n=rich?10:7;prism(m,hoop(X,4.1,q,n),y,H*.9,{...look,mat:MAT.curtain,wall:0x7fa698,bay:.9,floor:1.4},{roof:null});for(const t of H>7?[0,.45,.9]:[0,.9])m.drum(X,y+H*t-.1,4.1,q*1.1,.3,works.aged,q*1.1,n);m.drum(X,y+H*.9+.2,4.1,q*1.05,Math.min(.8,H*.1),works.worn,.1,n);
    for(let b=y+.7,i=0;b+2<.3+h-.4&&i<3;b+=3.4,i++){arched(m,s*2.1,b,z+d/2,2.6,2.1,{n:7,thick:.2});if(!i&&rich)gallery(m,s*2.1,y+.1,z+d/2+.45,3.9,.9,false)}hoist(m,s*4.7,y+Math.min(1.4,H*.4),z+d/2,s,1.5,.9,true);
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // Timber houses piled up around a shaft of stone, each on its own struts and
  // under its own roof, with cabins, turrets and hoists hung off the sides.
  rookery(m,h,design,r,rich){
    const {look,seed}=design,g=Math.min(3.9,h*.16),H=h-g,y0=.3+g,S=4.5,cz=-.5,timber=0x2e1c14,plank=0x4e3524,stone=blend(0x85807a,look.wall,.5);
    const skins=[[0xc48f3c,.22],[0xddd0b0,.2],[0x4a2f1f,.1],[0x8a5a44,.2],[0x5f4129,.1]].map(([c,k])=>blend(c,look.wall,k)),roofs=[0,1,2,3].map(i=>rookeryRoof(look,seed+i));
    block(m,0,.3,.55,8.4,g,9,{...look,mat:MAT.loft,wall:blend(stone,0x4a4440,.35),bay:1.6,floor:1.7},{ground:true});m.box(0,y0-.2,.55,8.9,.32,9.5,plank,timber);
    block(m,0,y0,cz,S,H,S,{...look,wall:stone,...(look.mat===MAT.curtain?{}:{mat:MAT.punched})});
    if(rich)for(const a of [-1,1])for(const c of [-1,1])m.box(a*S/2,y0,cz+c*S/2,.4,H,.4,blend(stone,0x3a3634,.35));
    // Posts carry the first floor over the street.
    for(const a of [-1,1])for(const c of [-3.6,4.2]){m.box(a*4.9,.2,c,.42,g+.5,.42,brass.iron);m.beam([a*4.9,g-.4,c],[a*3.4,y0+.4,c],.24,timber)}
    const n=Math.max(2,Math.round(H/5.3)),part=H/n,held=Math.floor(n*.42);let way=seed&2?1:-1;
    // A floor of planks on struts that lean back to the shaft.
    const shelf=(x,y,z,w,d,drop)=>{
      m.box(x,y-.14,z,w,.28,d,plank,0x7a5636,true);
      const s=Math.sign(x)||1,out=x+s*w*.44;for(const c of rich?[-.4,.4]:[0])m.beam([out,y-.1,z+c*d],[s*S*.46,y-drop,clamp(z+c*d,cz-S*.45,cz+S*.45)],.26,timber)
    };
    const house=(x,y,z,w,t,d,wall,roof,rise,along)=>{
      const k=t>2.6?.4:0;if(k)block(m,x,y,z,w-.3,t*k,d-.3,{...look,mat:MAT.punched,wall:skins[2]},{roof:null});
      block(m,x,y+t*k,z,w,t*(1-k),d,{...look,mat:MAT.punched,wall},{roof:null});if(k)m.box(x,y+t*k-.1,z,w+.22,.24,d+.22,timber);
      for(const a of [-1,1])for(const c of [-1,1])m.box(x+a*w/2,y,z+c*d/2,.26,t,.26,timber);
      if(rich){for(let i=1,p=Math.round(w/1.9);i<p;i++)m.box(x-w/2+w*i/p,y+t*k,z+d/2+.03,.18,t*(1-k),.12,timber);for(const a of [-1,1])m.box(x+a*(w/2+.03),y+t*k,z,.12,t*(1-k),.18,timber)}
      pitched(m,x,y+t,z,w,d,rise,roof,wall,timber,along,rich)
    };
    for(let i=0;i<n;i++){
      const y=y0+part*i+(i?part*.1*r():0),low=!i,rise=Math.min(1.9,part*.34),t=part*(.56+.1*r()),w=5.2+1.7*r(),d=5.5+1.1*r(),x=way*(.35+.75*r()),z=Math.min(4.75-d/2,cz+1.1+.5*r()),wall=skins[(seed+i*3)%5],roof=roofs[(seed+i)%4],along=(seed+i)%3!==0;
      // One storey in five is bare stone with a belt of timber, so the shaft shows.
      if(i&&i<n-1&&(seed+i)%5===3){
        for(const k of [.25,.8])m.box(0,y+part*k,cz,S+.9,.3,S+.9,k<.5?timber:0xcdbb8c);block(m,0,y+part*.3,cz,S+.5,part*.34,S+.5,{...look,mat:MAT.punched,wall:skins[0]},{roof:null})
      }else{
        shelf(x,y,z,w+.8,d+.6,part*.3);house(x,y+.14,z,w,t,d,wall,roof,rise,along);
        // A dormer looks out of a roof that slopes to the street.
        if(along&&rich){const q=Math.min(1,rise*.55),f=z+d*.36,b=y+.14+t;m.box(x-way*w*.14,b-.1,f,1.5,q,1.5,skins[1]);m.box(x-way*w*.14,b+.1,f+.76,.7,q*.6,.05,0x2c3a38);pitched(m,x-way*w*.14,b-.1+q,f,1.5,1.5,.7,roof,skins[1],timber,false,false)}
      }
      if(low&&h<9){way=-way;continue}
      // Something hangs on the other side: a turret, a cabin or a hoist.
      const s=-way,kind=i===held?0:1+(seed+i)%3,b=y+part*.42,Z=(r()-.5)*3.4,roof2=roofs[(seed+i+2)%4];
      if(kind===0){
        const q=2,X=s*4.15,T=Math.min(3.6,part*.62);shelf(s*3.6,b,Z,4,3.4,part*.5);block(m,X,b+.14,Z,q,T,q,{...look,mat:MAT.punched,wall:skins[0]},{roof:null});
        for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*q/2,b+.14,Z+c*q/2,.22,T,.22,timber);m.box(X,b+T,Z,q+.5,.24,q+.5,timber);peaked(m,X,b+.2+T,Z,q+1,Math.min(3,part*.55),roof2);pennant(m,X,b+.1+T+Math.min(3,part*.55),Z,1.7,2.4,-s);
        // A balloon on a line, with its basket below.
        const u=s*5.55,v=clamp(Z+2.9,-3.5,3.6),c=b+part*.5,k=1.15;lathe(m,u,c,v,[[.2*k,0],[.5*k,.5*k],[.92*k,1.1*k],[k,1.7*k],[.86*k,2.3*k],[.45*k,2.7*k],[.02,2.85*k]],[0xe9e4d6,0xd8cfba],rich?12:8);
        m.box(u,c-1,v,.5,.44,.5,0x6a3e26);for(const a of [-1,1])m.beam([u+a*.2,c-.6,v],[u+a*.18*k,c+.05,v],.06,0xb08a54);m.beam([u,c-.9,v],[s*5.1,b+.1,Z+1.3],.14,0xb9975c)
      }else if(kind===1){
        const q=2.5,X=s*3.95,T=Math.min(2.5,part*.44);shelf(X,b,Z,3,3.2,part*.4);house(X,b+.14,Z,q,T,2.7,skins[(seed+i)%2],roof2,1.1,false);
        if(rich){const c=X+s*.7;m.drum(c,b+T,Z-.8,.17,2,brass.iron,.17,6);m.drum(c,b+T+2,Z-.8,.28,.22,brass.iron,.22,6)}
      }else if(kind===2){
        gallery(m,s*3.1,b,clamp(Z,-2,1.6),3.6,4,rich);m.beam([s*4.6,b-.1,Z],[s*S*.46,b-part*.36,Z],.26,timber);hoist(m,s*3,b+2,clamp(Z,-2,1.6),s,2.7,1.2+r(),i%2===0)
      }else{
        // A pipe climbs the wall here, past the next floor.
        const c=s*(S/2+.75),e=-2.4;run(m,[[s*1.6,b-part*.3,e],[c,b-part*.3,e],[c,Math.min(h-.2,b+part*.9),e],[s*1.6,Math.min(h-.2,b+part*.9),e]],.24,i%2?brass.copper:brass.verdigris);if(rich)wheelValve(m,c,b+part*.2,e+.4,.36)
      }
      way=-way
    }
    roofTop(m,design,0,.3+h,cz+.3,5.6,5.6,r,rich);return {x:0,z:5.05,h:g}
  },
  // Odd volumes stacked off center, each one held up by great gears and pipe legs
  // with only a thin neck inside.
  contraption(m,h,design,r,rich){
    const {look,seed}=design,g=Math.min(3.6,h*.26),H=h-g,iron=blend(look.wall,0x3f3136,.6),tones=[look.wall,blend(look.wall,0x8a3a32,.45),blend(look.wall,0xc79c74,.45),blend(look.wall,0x6a5a58,.5)],n=clamp(Math.round(H/8.5),1,6),part=H/n,sides=rich?12:8;
    block(m,0,.3,1.1,8.2,g,7.9,{...look,mat:MAT.loft,wall:iron,bay:1.6,floor:1.7},{ground:true});m.box(0,.3+g-.15,1.1,8.5,.3,8.2,brass.dull);
    let way=r()<.5?-1:1,hold=[0,1.1,3.9,3.7],last=null,end=null;
    for(let i=0;i<n;i++){
      const b=.3+g+part*i,gap=Math.min(2.6,part*(i?.27:.2)),y=b+gap,t=part-gap,top=y+t,x=way*(.5+.55*r()),z=-.1+(r()-.5)*.6,kind=(seed+i*3+(i>>1))%4,wall=tones[(seed+i)%4],skin={...look,wall};
      prism(m,hoop(x*.5,z,1.5,8),b,gap,{...look,wall:iron,bay:1.5},{roof:null});
      let foot,w,d,X=x;
      if(kind===0){
        // A bulb.
        const R=4.25,a=Math.min(t*.3,2.6),c=Math.min(t*.26,2.2);foot=2.5;w=d=R*.74*1.38;
        prism(m,hoop(x,z,foot,sides),y,a,skin,{top:hoop(x,z,R,sides),roof:null});prism(m,hoop(x,z,R,sides),y+a,t-a-c,skin,{roof:null});prism(m,hoop(x,z,R,sides),y+t-c,c,skin,{top:hoop(x,z,R*.74,sides)});
        for(const k of [a,(a+t-c)/2,t-c])m.drum(x,y+k-.15,z,R*1.03,.3,brass.dull,R*1.03,sides)
      }else if(kind===1){
        // A hopper, wider at the top than at the foot.
        foot=2.3;w=8.3;d=7.4;const a=Math.min(t*.5,5.5);prism(m,box4(x,z,foot*2,foot*1.9),y,a,skin,{top:box4(x,z,w,d),roof:null});block(m,x,y+a,z,w,t-a,d,skin);m.box(x,y+a-.15,z,w+.3,.3,d+.3,brass.dull)
      }else if(kind===2){
        // A box set at an angle to everything else.
        const turn=(r()<.5?-1:1)*(.3+.25*r()),c=Math.cos(turn),s=Math.sin(turn),spin=q=>q.map(([u,v])=>[x+(u-x)*c-(v-z)*s,z+(u-x)*s+(v-z)*c]),body=spin(box4(x,z,6.5,6.2));foot=2.6;w=d=5;
        const a=Math.min(1.5,t*.2);prism(m,spin(box4(x,z,4.4,4.2)),y,a,skin,{top:body,roof:null});prism(m,body,y+a,t-a,skin);for(const k of [a,t-.25]){const q=spin(box4(x,z,6.8,6.5));for(let j=0;j<4;j++)m.beam([q[j][0],y+k,q[j][1]],[q[(j+1)%4][0],y+k,q[(j+1)%4][1]],.32,brass.dull)}
      }else{
        // A tower that leans over its own foot.
        foot=2.7;w=6.3;d=6.6;X=x-way*Math.min(1.3,t*.16);const lo=box4(x,z,w,d),hi=box4(X,z,w,d);prism(m,lo,y,t,skin,{top:hi});m.box(x,y-.12,z,w+.3,.3,d+.3,brass.dull);m.box((x+X)/2,y+t*.5,z,w+.3,.26,d+.3,brass.dull)
      }
      // Pipe legs spread from the roof below and reach under the overhang.
      const [hx,hz,hw,hd]=hold;for(const a of [-1,1])for(const c of [-1,1])run(m,[[hx+a*hw*.86,b-.1,hz+c*hd*.86],[x+a*(foot+.75),y+Math.min(1.2,t*.16),z+c*(foot+.5)]],.27,a*c>0?brass.copper:0x7a3a34);
      // The gears take the weight: one large, one small, turning against each other.
      const Rg=clamp(gap*.95,.8,2.5),q=Rg*.62,zf=Math.max(z+foot+.9,3.1),yg=b+gap*.55,xg=x-way*Rg*.55,tint=i%2?brass.copper:brass.dull;
      if(i||H>6){m.beam([xg,yg,z],[xg,yg,zf+.3],.5,brass.iron);cog(m,xg,yg,zf,Rg,tint,{teeth:rich?16:9,back:false,thick:.5,rate:way*.36});const u=xg+way*(Rg+q)*.94,v=yg+q*.3;m.beam([u,v,z],[u,v,zf+.3],.34,brass.iron);cog(m,u,v,zf,q,i%2?brass.dull:brass.copper,{teeth:rich?10:6,back:false,thick:.5,rate:-way*.36*(rich?1.6:1.5)})}
      if(rich&&i)cog(m,x-way*(foot+1.1),yg,z-.6,Rg*.9,brass.dull,{across:true,teeth:14,thick:.5,rate:.3});
      // A pipe loops out from the last volume into this one.
      if(last){const o=-way*5.35,a=last.y+last.t*.6,c=y+t*.55,k=z-1.6;run(m,[[last.x,a,k],[o,a,k],[o,c,k],[x,c,k]],.34,i%2?brass.verdigris:brass.copper)}
      if(t>4.5&&kind!==2)porthole(m,kind===3?(x+X)/2:x,y+t*.56,kind===0?z+4.2:kind===1?z+3.72:z+3.35,Math.min(.95,t*.13));
      hold=[X,z,w/2,d/2];last={x,y,t};way=-way;end=[X,top,z,w,d]
    }
    const [x,y,z,w,d]=end;roofTop(m,design,x,y,z,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // A half-timbered house under a steep gable, with a stone tower behind it, a
  // flywheel where they meet and a great pipe into its side.
  gabled(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.8,h*.32),H=h-g,y=.3+g,timber=blend(0x4a2f20,look.wall,.14),plaster=blend(0xc8b084,look.wall,.42),stone=blend(0x8a7558,look.wall,.5);
    block(m,0,.3,.2,10.6,g,9.5,{...look,mat:MAT.loft,wall:blend(look.wall,0x5a4030,.6),bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5,-1.8,1.8,5])m.box(a,.3,4.98,.34,g,.24,timber);m.box(0,y-.3,.25,11.1,.34,10,timber);
    // The tower.
    const X=side*2.55,Z=-2.1,T=4.9;block(m,X,y,Z,T,H,T,{...look,wall:stone});
    for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*(T/2-.1),y,Z+c*(T/2-.1),.5,H,.5,brass.dull);
    for(let b=6;b<H-2;b+=6.4)m.box(X,y+b,Z,T+.5,.34,T+.5,b%2?timber:brass.dull);
    // The house, each stage a little proud of the one below.
    const w=6.7,x=-side*1.85,d=5.9,rise=Math.min(3.6,H*.3),K=Math.max(H*.2,H*(H>12?.48+.2*r():.72)-rise),n=Math.max(1,Math.round(K/4.6)),top=y+K;let front=0;
    for(let i=0;i<n;i++){
      const b=y+K*i/n,t=K/n,D=d+i/n*.5,z=4.7-d/2+i/n*.2;front=z+D/2;block(m,x,b,z,w,t,D,{...look,wall:plaster});
      m.box(x,b-.12,z,w+.3,.32,D+.3,timber);const posts=rich?4:2;
      for(let j=0;j<=posts;j++)m.box(x+(j/posts-.5)*(w-.1),b,front+.03,.26,t,.14,timber);
      for(const q of [-1,1]){for(const c of [-.49,0,.49])m.box(x+q*(w/2+.03),b,z+c*D,.14,t,.26,timber);if(rich){m.beam([x+q*(w/2-.1),b+.2,front+.06],[x+q*(w/2-w/posts),b+t-.1,front+.06],.2,timber);m.beam([x+q*(w/2+.05),b+.2,z+D*.48],[x+q*(w/2+.05),b+t-.1,z+.1],.2,timber)}}
    }
    // The gable looks over the street, with crossed timbers in its peak.
    const z=4.7-d/2+.1,D=d+1.1,slate=blend([0x5a5046,0x4a5258,0x6a4238][seed%3],look.roof,.2),e=w/2+.5,rows=4;
    for(const q of [-1,1])m.as(MAT.roof,()=>{for(let i=0;i<rows;i++){const a=i/rows,b=(i+1)/rows;m.quad([x+q*e*(1-a),top-.3+(rise+.3)*a,z-D/2],[x+q*e*(1-a),top-.3+(rise+.3)*a,z+D/2],[x+q*e*(1-b),top-.3+(rise+.3)*b,z+D/2],[x+q*e*(1-b),top-.3+(rise+.3)*b,z-D/2],i%2?blend(slate,0x241a1a,.3):slate,q<0?1:.82)}});
    for(const c of [front,z-D/2+.3])m.tri([x-w/2,top,c],[x+w/2,top,c],[x,top+rise*.96,c],plaster);
    for(const q of [-1,1]){m.beam([x+q*e,top-.3,z+D/2],[x,top+rise,z+D/2],.3,timber);m.beam([x+q*w*.3,top+.1,front+.08],[x,top+rise*.62,front+.08],.2,timber)}
    m.box(x,top,front+.07,.24,rise*.9,.14,timber);m.box(x,top,front+.07,w,.26,.16,timber);m.box(x,top+rise,z,.2,.22,D,brass.copper);
    if(K>5)porthole(m,x+side*.9,y+K*(n>1?.5/n:.5),front,Math.min(.8,K/n*.24));
    // A stone wing fills the corner behind the house.
    const W=4.8,wing=Math.max(1,K*(.7+.25*r()));block(m,-side*2.6,y,-2.8,W,wing,3.9,{...look,wall:stone});parapet(m,-side*2.6,y+wing,-2.8,W,3.9,timber);
    // The flywheels: one on the tower over the roof, one on its side.
    const q=Math.min(1.5,H*.1);if(H>7){const c=Math.min(y+H-q*1.3,top+rise*.5+q*1.2);flywheel(m,X+side*.5,c,Z+T/2+.3,q,{rate:side*.8});cog(m,X-side*q*.95,c-q*.55,Z+T/2+.24,q*.55,brass.copper,{teeth:rich?10:7,back:false,rate:-side*1.5});
      flywheel(m,side*5.25,y+Math.min(H*.45,K*.8),Z-.4,q*1.15,{across:true,rate:.6})}
    // The great pipe rises beside the house and bends into it.
    const P=side*4.2,up=Math.max(1,Math.min(K*.62,9)),pz=2.1;m.drum(P,y,pz,.95,.5,brass.iron,.95,9);m.drum(P,y+.5,pz,.62,up,brass.copper,.62,9);for(let b=1.4;b<up;b+=2.4)m.drum(P,y+b,pz,.76,.26,brass.dull,.76,9);
    m.drum(P,y+.5+up,pz,.68,.66,0x8a4a30,.5,9);m.beam([P,y+.45+up,pz],[x+side*w*.45,y+.45+up,pz],1.05,brass.copper);if(rich)wheelValve(m,P,y+up*.55,pz+.8,.46);
    const s=Math.min(1,H/14),cx=side*5.1,cz=-4.35,tall=H+1.5*s;furnace(m,cx,y,cz,.4,tall,brass.copper,0,7);m.flue=[cx,y+tall+.1,cz];
    roofTop(m,design,X,.3+h,Z,T,T,r,rich);return {x:0,z:5.05,h:g}
  },
  // A hall with round turrets at two corners, a gabled bay and a great dial.
  turreted(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.9,h*.32),H=h-g,y=.3+g,z=-.35,x=-side*.35,w=8.9,d=8,dark=blend(look.wall,0x3a2a30,.5),cone=[0x28687e,0x6a262e,0x2a5a74,0x8a4a32][seed%4],n=rich?10:8;
    block(m,0,.3,.2,10.8,g,9.5,{...look,mat:MAT.loft,wall:dark,bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5.1,-1.8,1.8,5.1])m.box(a,.3,4.98,.3,g,.2,brass.dull);gallery(m,0,y,.2,11.4,10.6,rich);
    block(m,x,y,z,w,H,d,look);
    const k=Math.max(1,Math.round(H/8));for(let i=1;i<k;i++)m.box(x,y+H*i/k-.15,z,w+.4,.3,d+.4,look.trim);
    for(const a of [-1,-.34,.34,1])for(const c of [-1,1])m.box(x+a*(w/2-.15),y,z+c*(d/2+.05),.34,H,.3,look.trim);
    // The bay comes forward under a pointed gable.
    const bay=3.3,top=H*(.62+.14*r()),peak=Math.min(2.2,H*.14),front=z+d/2+.85,bx=x-side*1.2;
    block(m,bx,y,front-1,bay,top,2,{...look,wall:blend(look.wall,0xc79c74,.4)},{roof:null});
    m.tri([bx-bay/2,y+top,front],[bx+bay/2,y+top,front],[bx,y+top+peak,front],blend(look.wall,0xc79c74,.4));
    m.as(MAT.roof,()=>{for(const q of [-1,1])m.quad([bx,y+top+peak,front+.2],[bx+q*(bay/2+.25),y+top-.2,front+.2],[bx+q*(bay/2+.25),y+top-.2,z+d/2-.2],[bx,y+top+peak,z+d/2-.2],cone,q<0?1.05:.8)});
    dial(m,bx,y+top-Math.min(1.3,top*.16),front,Math.min(1.2,top*.18),1,false,1+r()*9,seed%3?brass.teal:brass.cream);
    // The turrets, one higher than the other, under steep caps.
    for(const [X,Z,t] of [[side*3.75,3,.93],[-side*3.85,-3.3,.84]]){
      const T=H*t,up=H-T+1.7,R=1.62,ring=hoop(X,Z,R,n);prism(m,ring,y,T,{...look,bay:.9},{roof:null});
      for(let b=Math.min(5,T*.5);b<T-1;b+=6)m.drum(X,y+b,Z,R*1.07,.26,look.trim,R*1.07,n);
      m.drum(X,y+T-.15,Z,R*1.16,.35,brass.dull,R*1.2,n);m.as(MAT.roof,()=>lathe(m,X,y+T+.2,Z,[[R*1.24,0],[R*.72,up*.38],[R*.34,up*.7],[.05,up]],[cone,blend(cone,0x241a1a,.18)],n));
      if(t>.9)porthole(m,X,y+T-1.2,Z+R*.97,Math.min(.62,T*.1))
    }
    if(rich)for(let i=0;i<3;i++)barrel(m,-side*(1.4+i*.8),y+.1,4.9,.32,.76);
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // A ringed column beside a vaulted hall, with a boiler and a chimney between them.
  gasworks(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.7,h*.3),H=h-g,y=.3+g,iron=blend(look.wall,0x3f3136,.6),n=rich?14:10;
    block(m,0,.3,.2,10.8,g,9.5,{...look,mat:MAT.loft,wall:iron,bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5.1,-1.8,1.8,5.1])m.box(a,.3,4.98,.3,g,.2,brass.dull);gallery(m,0,y,.2,11.4,10.6,rich);
    // The column.
    const R=2.65,X=side*2.55,Z=-.5,skin=blend(look.wall,[0x9a5238,0x7a3034,0xa4623c][seed%3],.5),gap=clamp(H/5,2.4,5);
    prism(m,hoop(X,Z,R,n),y,H,{...look,wall:skin,bay:1.3,floor:1.9});
    for(let b=gap;b<H-.6;b+=gap){m.drum(X,y+b,Z,R*1.09,.28,brass.dull,R*1.09,n);if(rich&&b+1<H)m.drum(X,y+b+.75,Z,R*1.1,.08,brass.iron,R*1.1,n)}
    for(let b=gap*.5,i=0;b<H-.8&&i<4;b+=gap*1.5,i++)porthole(m,X+(i%2?-.5:.5),y+b,Z+R*.985,Math.min(.78,gap*.2));
    // The hall.
    const x=-side*2.75,w=5,d=8.5,z=.1,rise=Math.min(2.3,H*.2),top=(H-rise)*(H>8?.58+.26*r():.8),roof=[0x28687e,0x8f4f34,0x6a262e][(seed>>2)%3];
    block(m,x,y,z,w,top,d,look,{roof:null});const k=Math.max(1,Math.round(top/6));for(let i=1;i<=k;i++)m.box(x,y+top*i/k-.2,z,w+.3,.28,d+.3,brass.dull);
    for(const a of [-1,0,1])m.box(x+a*(w/2-.15),y,z+d/2+.05,.3,top,.2,blend(look.wall,0x2a1a1a,.4));
    vaulted(m,x,y+top,z,w+.1,d,rise,roof,look.wall,{hour:1+r()*9,n:rich?8:6});if(top>7)dial(m,x,y+top*.56,z+d/2+.05,1.15,1,false,1+r()*9,brass.teal);
    // A boiler across the front of the gallery, a chimney behind and the pipes.
    const q=Math.min(.78,H*.13);lying(m,side*2.9,y+.3+q,3.75,q,3.6,brass.copper,{across:true,bands:3,n:rich?10:8});m.beam([side*2.9,y+.3+q*2,3.75],[side*2.9,y+.3+q*2.6,Z+R*.9],.3,brass.copper);
    const cx=side*4.65,cz=-3.75,tall=H+1.5;furnace(m,cx,y+.1,cz,.68,tall,skin,0,rich?10:8);if(rich)for(const t of [.45,.75]){m.drum(cx,y+tall*t,cz,.9,.16,brass.iron,.9,10);m.drum(cx,y+tall*t+.6,cz,.9,.07,brass.dull,.9,10)}m.flue=[cx,y+tall+.2,cz];
    for(let i=0;i<(rich?3:1);i++){const b=y+H*(.25+.22*i);m.beam([X-side*R*.8,b,Z-1],[x,b,Z-1],.4,i%2?0x8f3a32:brass.copper)}
    if(rich)wheelValve(m,side*2.9,y+.3+q,3.75+q+.12,.34);
    roofTop(m,design,X,.3+h,Z,R*1.42,R*1.42,r,rich);if(['bare','flat'].includes(design.top))m.deck={x:X,y:.3+h,z:Z,w:R*1.42,d:R*1.42,pts:hoop(X,Z,R,n)};return {x:0,z:5.05,h:g}
  },
  // A tall house that grew by additions: dark ironwork at the street, a railed
  // gallery, walls of brick, plaster and iron stacked over it, a bay under a barrel
  // vault, and a furnace up one side.
  tenement(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.9,h*.34),H=h-g,y=.3+g,z=-.25,stuff=(c,k=.42)=>blend(c,look.wall,k);
    const walls=[stuff(0x7a2c32),stuff(0xc79c74),stuff(0x4b3940),stuff(0xa4553a)],iron=stuff(0x3f3136,.2),from=seed%4;
    block(m,0,.3,.2,10.8,g,9.5,{...look,mat:MAT.loft,wall:iron,bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5.1,-1.8,1.8,5.1])m.box(a,.3,4.98,.3,g,.2,brass.dull);gallery(m,0,y,.2,11.5,10.7,rich);
    // The main house, a different wall on every stage.
    const x=side*.95,w=5.3,n=clamp(Math.round(H/7),1,6);
    for(let i=0;i<n;i++){
      const b=y+H*i/n,t=H/n,d=8.7-(i%2)*.5,wall=walls[(from+i)%4],front=z+d/2;
      block(m,x,b,z,w-(i%2)*.24,t,d,{...look,wall,mat:(from+i)%4===2?MAT.loft:MAT.punched});
      if(i)m.box(x,b-.15,z,w+.5,.3,9.3,i%2?brass.dull:iron);
      for(const a of [-1,1])m.box(x+a*(w/2-.1),b,front-.02,.26,t,.24,blend(wall,0x2a1a1a,.4));
      if(t>3.4&&(i+seed)%2===0)porthole(m,x+(r()-.5)*1.6,b+t*.58,front,Math.min(1.05,t*.2));
      else if(rich&&t>3.4){const c=x+(r()-.5);m.box(c,b+t*.44,front+.4,2.5,.14,.9,0x5a3a34);for(const k of [0,.5])m.box(c,b+t*.44+.3+k*.6,front+.82,2.5,.07,.07,brass.dull);for(const a of [-1.2,0,1.2])m.box(c+a,b+t*.44,front+.82,.08,.66,.08,brass.iron)}
      if(rich)porthole(m,x+side*(w/2-(i%2)*.12),b+t*.5,z+2.4,Math.min(.6,t*.16),side,true)
    }
    // The bay, pale plaster under a vault.
    const bx=-side*3.45,bw=3.7,bd=7.9,bz=.75,R=bw/2,up=Math.min(R*1.05,H*.22),top=(H-up)*(H>9?.6+.26*r():.8),pale=walls[from===1?0:1],steps=7;
    block(m,bx,y,bz,bw,top,bd,{...look,wall:pale},{roof:null});
    for(const t of H>12?[.33,.66,1]:[1])m.box(bx,y+top*t-.14,bz,bw+.3,.26,bd+.26,brass.dull);
    const arch=i=>{const a=Math.PI*i/steps;return [bx+Math.cos(a)*(R+.12),y+top+Math.sin(a)*up]},tile=blend([0x6a262e,0x28687e,0x8f4f34][seed%3],look.roof,.12);
    for(let i=0;i<steps;i++){const [a,b]=arch(i),[c,d]=arch(i+1);m.as(MAT.roof,()=>m.quad([a,b,bz-bd/2],[a,b,bz+bd/2+.16],[c,d,bz+bd/2+.16],[c,d,bz-bd/2],i%2?tile:blend(tile,0x24161a,.2),.8+.06*i));for(const q of [-1,1])m.tri([bx,y+top,bz+q*bd/2],[a,b,bz+q*bd/2],[c,d,bz+q*bd/2],pale);m.beam([a,b,bz+bd/2+.14],[c,d,bz+bd/2+.14],.26,brass.bright)}
    porthole(m,bx,y+top-Math.min(.5,top*.1),bz+bd/2,Math.min(1.15,top*.3));if(rich&&top>9)dial(m,bx,y+top*.45,bz+bd/2,.8,1,false,1+r()*5,brass.teal);
    // The furnace, and the pipes that feed it.
    const X=side*4.6,Z=-1.4,tall=H+1.5;furnace(m,X,y+.1,Z,.84,tall,stuff(0x5a3034,.15),H>7?.42+.2*r():0,rich?10:8);m.flue=[X,y+tall+.2,Z];
    for(let i=0;i<(rich?Math.min(4,n+1):1);i++){const b=y+H*(.2+.2*i);m.beam([X,b,Z+.3],[x,b,Z+.3],.36,brass.copper)}
    if(rich){
      const a=H*(.35+.3*r()),P=side*4.5;upright(m,P,y,2.6,.2,a,brass.copper);m.beam([P,y+a,2.6],[P,y+a,Z],.34,brass.copper);wheelValve(m,P,y+a*.5,2.9,.42);
      upright(m,P+side*.5,y,1.5,.14,a*.6,0x8f3a32);m.beam([P+side*.5,y+a*.6,1.5],[x,y+a*.6,1.5],.24,0x8f3a32);
      for(let i=0;i<2+seed%2;i++)barrel(m,side*(2.2+i*.85),y+.1,4.85,.34,.8)
    }
    roofTop(m,design,x,.3+h,z,w-.3,8.2,r,rich);return {x:0,z:5.05,h:g}
  },
  // A brick hall with one tall chimney up its side and pipes between them.
  mill(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=8.3+r()*.5,d=9.5,z=5.05-d/2,x=-side*(5.45-w/2),low=h>16?h*(.58+.16*r()):h,X=side*4.55,Z=-2.9,iron=blend(look.trim,brass.iron,.5);
    block(m,x,.3,z,w,low,d,look,{ground:true});
    // Brick piers with iron straps across them.
    for(let i=0;i<=3;i++)for(const c of [-1,1])m.box(x-w/2+.25+i*(w-.5)/3,.3,z+c*(d/2+.06),.5,low,.3,blend(look.wall,0x2a1a14,.2));
    for(let y=.3+Math.min(4,low*.4);y<low;y+=5.4)m.box(x,y,z,w+.24,.24,d+.5,iron);
    cornice(m,x,.4+low,z,w,d,look.trim,.5,.34);
    let u=w,v=d,c=z;
    if(low<h){u=w*(.7+.1*r());v=d*.74;c=z-.5;block(m,x,.3+low,c,u,h-low,v,look);m.box(x,.3+low+(h-low)*.5,c,u+.16,.22,v+.16,iron)}
    // The chimney.
    const top=h+1.4;m.box(X,.3,Z,2.3,Math.min(3,h*.3),2.3,look.wall);m.drum(X,.3,Z,1.02,top-.3,look.wall,.72,10);
    for(let y=4;y<top-2;y+=6)m.drum(X,y,Z,1.06-.3*y/top,.28,brass.dull,1.06-.3*y/top,10);m.drum(X,top-.6,Z,.76,.6,brass.iron,1,10);m.flue=[X,top+.1,Z];
    if(rich){upright(m,X,.3,.9,.26,h*.5);m.beam([X,.3+h*.5,.9],[X,.3+h*.5,Z],.46,brass.copper);upright(m,X,.3,2.2,.18,h*.3);m.beam([X,.3+h*.3,2.2],[x+side*w*.4,.3+h*.3,2.2],.32,brass.copper)}
    roofTop(m,design,x,.42+h,c,u,v,r,rich);return {x,z:5.05,h:low}
  },
  // A riveted boiler as tall as the file, with smaller ones piped to it.
  boiler(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,R=4.05+r()*.35,x=-side*(5.5-R),z=-.1,base=Math.min(4.2,h*.34),n=rich?14:10,plate={...look,mat:MAT.plain};
    block(m,0,.3,.2,10.9,base,9.7,{...look,mat:MAT.loft,bay:1.8,floor:1.6},{ground:true});m.box(0,.3+base-.2,.2,11.1,.3,9.9,look.trim);
    prism(m,hoop(x,z,R,n),.3+base,h-base,look);
    const gap=clamp((h-base)/5,2.6,5.2);for(let y=.3+base;y<h;y+=gap)m.drum(x,y,z,R*1.035,.34,look.trim,R*1.035,n);m.drum(x,h-.05,z,R*1.05,.38,look.trim,R*1.05,n);
    // Two smaller boilers on the other side, under copper domes.
    for(const [c,k,t] of [[-2.7,1.25,.66],[1.5,1.05,.46]]){
      const X=side*(5.5-k),H=Math.max(.8,(h-base)*t*(.85+.3*r()));prism(m,hoop(X,c,k,9),.3+base,H,plate,{roof:null});bowl(m,X,.3+base+H,c,k,k*.8,brass.copper,9);
      for(let y=.3+base+1;y<base+H;y+=3.4)m.drum(X,y,c,k*1.07,.22,brass.dull,k*1.07,9);
      m.beam([X,.3+base+H*.7,c],[x,.3+base+H*.7,c*.4],.42,brass.copper)
    }
    // A pressure gauge over the door.
    if(h-base>4){const g=Math.min(1.1,(h-base)*.16);dial(m,x,.3+base+(h-base)*.4,z+R*.985,g,1,false,1+r()*4,brass.teal)}
    const s=R*1.36;roofTop(m,design,x,.3+h,z,s,s,r,rich);if(design.top==='bare'||design.top==='flat')m.deck={x,y:.3+h,z,w:s,d:s,pts:hoop(x,z,R,n)};return {x:0,z:5.05,h:base}
  },
  // Glass on iron ribs. Every tier slopes in to the one above.
  glasshouse(m,h,design,r,rich){
    const {look}=design,n=h>30?4:h>17?3:h>9?2:1,iron=blend(look.trim,0x2f3a34,.35),base=Math.min(1.6,h*.16);
    let w=10.6,d=9.7,y=.3+base;const z=.15;m.box(0,.3,z,w+.3,base,d+.3,blend(look.wall,0x6b4a36,.75));
    const part=(h-base)/n;
    for(let i=0;i<n;i++){
      const last=i===n-1,W=last?w*.8:w*(.76+.05*r()),D=last?d*.8:d*(.76+.05*r()),wall=part*(last?.72:.7),slope=part-wall,lo=box4(0,z,w,d),hi=box4(0,z,W,D);
      block(m,0,y,z,w,wall,d,look,{ground:!i,roof:null});prism(m,lo,y+wall,slope,{...look,floor:.8},{top:hi});
      const ribs=rich?4:2;
      for(let k=0;k<=ribs;k++){const t=k/ribs-.5;for(const c of [-1,1]){
        m.box(t*w,y,z+c*(d/2+.04),.2,wall,.2,iron);m.beam([t*w,y+wall,z+c*(d/2+.04)],[t*W,y+part,z+c*(D/2+.04)],.2,iron);
        m.box(c*(w/2+.04),y,z+t*d,.2,wall,.2,iron);m.beam([c*(w/2+.04),y+wall,z+t*d],[c*(W/2+.04),y+part,z+t*D],.2,iron)
      }}
      m.box(0,y+wall-.14,z,w+.3,.26,d+.3,look.trim);m.box(0,y+part-.12,z,W+.24,.24,D+.24,look.trim);
      y+=part;if(!last){w=W*.97;d=D*.97}else{w=W;d=D}
    }
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:z+4.9,h:base+part*.7}
  },
  // A glass core in an open brass frame, with gears on the walls.
  clockwork(m,h,design,r,rich){
    const {look}=design,base=Math.min(4,h*.26),w=9.4,d=8.9,z=.2,W=w-1.7,D=d-1.7,metal=blend(look.trim,brass.bright,.5),dark=blend(metal,0x2a1c12,.45),H=h-base;
    block(m,0,.3,z,w+.8,base,d+.7,{...look,mat:MAT.loft,wall:blend(look.wall,0x6b4a36,.7)},{ground:true});cornice(m,0,.4+base,z,w+.8,d+.7,metal,.34,.14);
    block(m,0,.3+base,z,W,H,D,look);
    for(const a of [-1,1])for(const c of [-1,1]){m.drum(a*(w/2-.3),.3+base,z+c*(d/2-.3),.36,H,metal,.36,7);m.drum(a*(w/2-.3),.3+h-.5,z+c*(d/2-.3),.52,.5,dark,.52,7)}
    const n=Math.max(1,Math.round(H/7));for(let i=1;i<=n;i++){const y=.3+base+H*i/n-.34;ring(m,0,y,z,w-.6,d-.6,dark,.32)}
    // Gears in pairs, up the front and one side.
    const side=r()<.5?-1:1,count=Math.min(rich?4:2,Math.floor(H/5));
    for(let i=0;i<count;i++){
      const R=Math.min(2.5,H*.2)*(.8+.3*r()),y=.3+base+H*(i+.5)/count,s=i%2?-1:1,t=r();
      cog(m,s*.9,y,z+d/2-.5,R,i%2?brass.copper:metal,{teeth:rich?14:9,back:false,turn:t,rate:s*.42});cog(m,s*(.9-R*1.02-.55),y+R*.62,z+d/2-.44,R*.5,i%2?metal:brass.copper,{teeth:8,back:false,turn:t,rate:-s*.42*(rich?14:9)/8});
      if(!(i%2))cog(m,side*(w/2-.5),y,z-.6,R*.92,brass.copper,{across:true,teeth:rich?12:8,turn:t,rate:-.36})
    }
    roofTop(m,design,0,.3+h,z,W+.4,D+.4,r,rich);return {x:0,z:z+(d+.7)/2,h:base}
  }
});
// Glass is for the conservatory. The other works have walls with windows in them,
// whatever the age of their language.
for(const name of ['observatory','wheelhouse','engineworks','gatehouse','minster','clockhouse','vat','alehouse','forge','stackworks','stairtower','villa','emporium']){
  const make=shapes[name];shapes[name]=(m,h,design,r,rich)=>{const {look}=design;if(look.mat===MAT.curtain)design={...design,look:{...look,mat:MAT.punched,bay:1.1,floor:1.35}};return make(m,h,design,r,rich)}
}
finials.orb=(m,x,y,z)=>{
  m.box(x,y,z,1.2,.32,1.2,brass.dull);m.drum(x,y+.32,z,.3,.5,brass.bright,.3,7);m.drum(x,y+.82,z,.3,.5,brass.bright,.66,9);m.drum(x,y+1.32,z,.66,.62,brass.bright,.12,9);m.drum(x,y+1.9,z,.09,.9,brass.dull,.03,5);return 2.7
};
