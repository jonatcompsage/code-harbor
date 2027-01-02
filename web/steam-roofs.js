'use strict';
Object.assign(crowns,{
  // Crowns of the smaller works. Each fills the height it was given.
  ribbed(m,d0,x,y,z,w,d){const R=Math.min(w,d)*.5,T=d0.crown;m.drum(x,y,z,R*1.04,T*.12,shade(d0.look,works.bronze),R*1.04,12);ribbedDome(m,x,y+T*.12,z,R,T*.6,d0.look,{tint:[brass.verdigris,0x3d6a62,works.worn][d0.seed%3],lantern:T*.24})},
  glazed(m,d0,x,y,z,w,d){const R=Math.min(w,d)*.53,T=d0.crown,top=ribbedDome(m,x,y,z,R,T*.66,d0.look,{glass:0x9fc4b8,lantern:T*.16}),q=T*.07;for(const a of [.5,-.6]){const n=10,p=i=>{const b=i*2*Math.PI/n,u=Math.cos(b)*q*1.9;return [x+u*Math.cos(a),top+q*.9+u*Math.sin(a),z+Math.sin(b)*q*1.9]};for(let i=0;i<n;i++)m.beam(p(i),p(i+1),.12,brass.bright)}m.drum(x,top,z,q*.5,q*.9,brass.bright,q*.9,8);m.drum(x,top+q*.9,z,q*.9,q*.9,brass.bright,.05,8)},
  // A wheel as large as the house, in a cradle on the roof.
  greatwheel(m,d0,x,y,z,w,d){
    const T=d0.crown,R=Math.min(w*.47,T*.62),c=y+T-R-.2,k=Math.min(1.6,d*.26);
    for(const s of [-1,1]){for(const a of [-1,1])m.beam([x+a*R*.85,y,z+s*k],[x,c,z+s*k],.42,brass.iron);m.box(x,c-.4,z+s*k,.9,.8,.5,works.aged)}m.beam([x,c,z-k-.4],[x,c,z+k+.4],.5,brass.bright);
    for(const s of [-.7,.7])flywheel(m,x,c,z+s*k,R,{rate:.28,tint:s>0?works.bronze:brass.iron});cog(m,x,c,z+k+.35,R*.46,brass.bright,{teeth:14,back:false,rate:.28});
    m.box(x,y,z,w*.9,Math.min(.7,T*.1),d*.8,brass.iron,works.bronze)
  },
  // Three pointed turrets on a stepped keep.
  spires(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,wall=shade(look,works.slate),tint=blend(0x5a4a44,works.worn,.25);block(m,x,y,z,w*.62,T*.3,d*.6,{...look,wall});m.box(x,y+T*.3,z,w*.66,.2,d*.64,works.aged);
    [[0,0,.5,.5],[-.34,.2,.3,.36],[.35,-.16,.38,.4]].forEach(([a,b,t,c],i)=>spire(m,x+a*w*(seed%2?1:-1),y+(i?0:T*.3),z+b*d,Math.min(1.1,w*.13)*(i?.85:1),T*(i?t:.3),T*(i?c:.4),look,wall,tint,true));
  },
  // A steep gable to the street, with a finial at each end and a small round light.
  steep(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,tint=blend([0x33505c,0x3a3c44,0x4a3030][seed%3],look.roof,.12),wall=d0.type==='villa'?shade(look,works.cream):look.wall,rise=T*.8;
    pitched(m,x,y,z,w,d,rise,tint,wall,0x3a2a22,false,true);porthole(m,x,y+rise*.36,z+d/2,Math.min(.95,rise*.17));for(const s of [-1,1])m.drum(x,y+rise,z+s*(d/2+.2),.2,T*.2,brass.bright,.04,6);
    const c=x+(seed%2?1:-1)*w*.3;m.box(c,y+rise*.2,z-d*.22,.8,rise*.72,.8,shade(look,0x6a4038));furnace(m,c,y+rise*.9,z-d*.22,.3,Math.max(1.4,T*.24),works.worn,0,8);m.flue??=[c,y+rise*.9+Math.max(1.4,T*.24),z-d*.22]
  },
  // A slate spire over a clock stage, with a small gable on each side.
  slate(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,tint=blend(0x34444e,look.roof,.12),b=T*.26,u=Math.min(w,d);m.box(x,y-.1,z,w+.5,.3,d+.5,works.aged);block(m,x,y,z,w*.94,b,d*.94,look,{roof:null});
    for(const [s,across] of [[1,false],[-1,false],[1,true],[-1,true]])dial(m,across?x+s*w*.47:x,y+b*.5,across?z:z+s*d*.47,Math.min(b*.38,u*.26),s,across,1+seed%10);
    m.box(x,y+b-.06,z,w+.5,.26,d+.5,works.aged);peaked(m,x,y+b+.2,z,u+.7,T*.62,tint);m.drum(x,y+b+T*.6,z,.13,T*.14,brass.bright,.03,5)
  },
  // A shallow copper lid behind a railing, with a second drum standing out of it.
  lid(m,d0,x,y,z,w,d){
    const T=d0.crown,R=Math.min(w,d)*.5,n=12,tint=shade(d0.look,works.copper,.15),s=d0.seed%2?1:-1;m.drum(x,y,z,R*1.34,.25,brass.iron,R*1.34,n);
    for(let i=0;i<n;i++){const p=(j,h)=>{const a=j*2*Math.PI/n;return [x+Math.cos(a)*R*1.3,y+h,z+Math.sin(a)*R*1.3]};m.beam(p(i,.2),p(i,1),.09,brass.iron);m.beam(p(i,1),p(i+1,1),.09,works.aged)}
    m.drum(x,y+.2,z,R,T*.16,tint,R,n);m.as(MAT.roof,()=>m.drum(x,y+.2+T*.16,z,R*1.06,T*.2,tint,R*.25,n));
    const q=R*.4,X=x+s*R*.5,Z=z-R*.3;m.drum(X,y,Z,q,T*.66,tint,q,10);for(const t of [.3,.6])m.drum(X,y+T*t,Z,q*1.08,.18,works.aged,q*1.08,10);bowl(m,X,y+T*.66,Z,q,q*.5,works.worn,10);
    for(const a of [0,.5])m.drum(x-s*R*(.2+a*.5),y+T*.2,z-R*.35,.14,T*(.5+a*.3),brass.iron,.14,6);m.flue??=[x-s*R*.45,y+T*.85,z-R*.35]
  },
  // A barrel vault with one great round window in front.
  drumroof(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,rise=Math.min(T*.72,w*.55),tint=blend(0x3c4c56,look.roof,.14);vaulted(m,x,y,z,w*.98,d*.98,rise,tint,shade(look,works.cream),{face:null,n:10});
    const q=Math.min(rise*.4,w*.26),c=y+rise*.45;dial(m,x,c,z+d*.5,q,1,false,0,0x7fb0a0);for(const a of [-.5,0,.5])m.box(x+a*q,c-q*Math.sqrt(1-a*a),z+d*.5+.14,.1,2*q*Math.sqrt(1-a*a),.1,brass.iron);m.box(x,c-.05,z+d*.5+.14,q*2,.1,.1,brass.iron);
    const k=Math.min(.75,w*.1),X=x+(seed%2?1:-1)*w*.18,b=y+rise*.86,H=T-(b-y);m.drum(X,b,z-d*.12,k*.7,H*.4,brass.iron,k*.6,10);m.drum(X,b+H*.4,z-d*.12,k*.6,H*.45,works.worn,k*1.25,10);m.drum(X,b+H*.85,z-d*.12,k*1.35,H*.12,works.aged,k*1.35,10);m.flue??=[X,b+H,z-d*.12]
  },
  // Patched canvas over a ridge pole, with guy ropes, a stovepipe and a flag.
  canvas(m,d0,x,y,z,w,d){
    const T=d0.crown,{seed}=d0,rise=T*.72,tint=[0x4a4038,0x5a4634,0x3f3c3a][seed%3],n=6,e=w/2+.5;
    for(const q of [-1,1])for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,Z=t=>z-d/2-.3+(d+.6)*t,sag=t=>-.35*Math.sin(Math.PI*t)*Math.min(1,T/5),c=(i+seed)%4===1?blend(tint,0x9a5a3a,.35):i%2?tint:blend(tint,0x1c1614,.18);
      m.quad([x,y+rise+sag(a),Z(a)],[x+q*e*.55,y+rise*.36+sag(a),Z(a)],[x+q*e*.55,y+rise*.36+sag(b),Z(b)],[x,y+rise+sag(b),Z(b)],c,q<0?1.05:.82);m.quad([x+q*e*.55,y+rise*.36+sag(a),Z(a)],[x+q*e,y-.35,Z(a)],[x+q*e,y-.35,Z(b)],[x+q*e*.55,y+rise*.36+sag(b),Z(b)],c,q<0?.96:.76)}
    for(const s of [-1,1]){const Z=z+s*d/2;m.tri([x-e*.55,y+rise*.36,Z],[x+e*.55,y+rise*.36,Z],[x,y+rise,Z],blend(tint,works.bronze,.4));m.quad([x-e+.3,y,Z],[x+e-.3,y,Z],[x+e*.55,y+rise*.36,Z],[x-e*.55,y+rise*.36,Z],blend(tint,works.bronze,.4))}
    porthole(m,x,y+rise*.44,z+d/2+.02,Math.min(.8,rise*.2));pennant(m,x,y+rise-.1,z+d/2-.2,T*.27,1.7,1);const c=x+(seed%2?1:-1)*w*.3;m.drum(c,y,z-d*.2,.3,T*.82,works.worn,.3,8);m.drum(c,y+T*.82,z-d*.2,.46,.4,brass.iron,.34,8);m.flue??=[c,y+T*.9,z-d*.2]
  },
  // A row of striped chimneys behind a gabled attic.
  flues(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,s=seed%2?1:-1,q=Math.min(.55,w*.065);parapet(m,x,y,z,w,d,works.aged);block(m,x-s*w*.12,y,z+d*.1,w*.4,T*.34,d*.5,look);dial(m,x-s*w*.12,y+T*.19,z+d*.35,Math.min(T*.11,w*.13),1,false,1+seed%9);m.box(x-s*w*.12,y+T*.34,z+d*.1,w*.45,.22,d*.55,works.aged);
    [.7,1,.9,.8].forEach((t,i)=>striped(m,x+s*w*(.42-.16*i*(i>2?1.65:1)),y,z-d*.3,q,T*t));m.flue??=[x+s*w*.26,y+T+.2,z-d*.3]
  },
  // A cone of shingles with a copper pipe that bends out of it.
  cone(m,d0,x,y,z,w,d){
    const T=d0.crown,R=Math.min(w,d)*.72,tint=blend(0x8a7466,d0.look.roof,.2),s=d0.seed%2?1:-1;m.drum(x,y-.1,z,R*1.1,.3,works.aged,R*1.14,12);
    m.as(MAT.roof,()=>{for(let i=0;i<5;i++)m.drum(x,y+.2+T*.15*i,z,R*1.16*(1-i/5)+.06,T*.15,i%2?blend(tint,0x2a1c18,.25):tint,R*1.16*(1-(i+1)/5)+.05,12)});m.drum(x,y+T*.9,z,.12,T*.1,brass.bright,.03,5);hook(m,x-s*R*.55,y,z-R*.3,.24,T*.5,-s*Math.min(1.5,R*.6),T*.3)
  },
  // A great brass cog on the corner of the parapet, and a lamp over the street.
  greatcog(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,s=seed%2?1:-1,R=Math.min(T*.44,w*.27);cornice(m,x,y+.15,z,w,d,works.aged,.5,.3);parapet(m,x,y,z,w,d,look.trim,.6);
    const X=x+s*(w/2-R*.95),c=y+R*.96,Z=z+d/2-.3;m.box(X,y,Z-.5,.5,R,.5,brass.iron);cog(m,X,c,Z+.1,R,brass.bright,{teeth:16,thick:.5,rate:s*.3});dial(m,X,c,Z+.36,R*.42,1,false,3+seed%5);
    for(const a of [.3,.12])m.box(x-s*w*a,y,z-d*.25,.7,T*(.6+a),.7,shade(look,0x6a4038));m.drum(x-s*w*.3,y+T*.9,z-d*.25,.24,T*.1,works.worn,.3,7);m.flue??=[x-s*w*.3,y+T,z-d*.25]
  },
  // The last house of a rookery, and a lookout beside it that flies a pennant.
  lookout(m,{scale:s,seed,look},x,y,z,w,d){
    const way=seed%2?1:-1,timber=0x3e261a,tint=rookeryRoof(look,seed),W=w*.66,D=d*.86,t=2.4*s,X=x-way*w*.16;
    m.box(x,y-.05,z,w+.5,.3,d+.5,0x6a4830,timber);
    block(m,X,y+.25,z,W,t,D,{...look,mat:MAT.punched,wall:blend(0xb98440,look.wall,.25)},{roof:null});for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*W/2,y+.25,z+c*D/2,.26,t,.26,timber);
    pitched(m,X,y+.25+t,z,W,D,2.1*s,tint,0x7a5030,timber,true,true);
    const u=x+way*w*.36,v=z+d*.1,q=1.7*Math.max(.8,s),H=4*s;m.box(u,y+.25,v,q,H,q,0xd8ccb0);m.box(u,y+.25+H*.55,v,q+.08,H*.24,q*.5,0x35291f);m.box(u,y+.25+H*.55,v,q*.5,H*.24,q+.08,0x35291f);
    for(const a of [-1,1])for(const c of [-1,1])m.box(u+a*q/2,y+.25,v+c*q/2,.2,H,.2,timber);m.box(u,y+.15+H,v,q+.5,.2,q+.5,timber);peaked(m,u,y+.35+H,v,q+.9,3*s,tint);pennant(m,u,y+2.9*s+H,v,2.5*s,2.9,-way);
    hoist(m,u,y+H*.5,v+q*.6,way,clamp(6.3-way*u,.5,2),1.5*s,true);
    const c=X-way*W*.3;m.drum(c,y+t,z-D*.25,.26,3*s,brass.iron,.26,7);m.drum(c,y+t+3*s,z-D*.25,.4,.3,brass.iron,.34,7);m.flue??=[c,y+t+3.4*s,z-D*.25]
  },
  // A steep roof of red tiles, with dormers and chimney pots.
  tiles(m,{scale:s,look,seed},x,y,z,w,d){
    const tint=blend([0x6a262e,0x28687e,0x7e3a30,0x5c2330,0x2a5a74,0x4c3c46][seed%6],look.roof,.14),h=4.4*s;
    cornice(m,x,y+.1,z,w,d,brass.dull,.4,.3);tiled(m,x,y,z,w,d,h,tint);m.box(x,y+h,z,w*.58,.2,.22,brass.dull);
    // Dormers look out over the front and both sides.
    const u=Math.min(1.5,w*.24),v=1.7*s;
    for(const a of w>6?[-.22,.22]:[0]){m.box(x+w*a,y+h*.14,z+d*.37,u,v,d*.2,look.wall);m.box(x+w*a,y+h*.14+v*.22,z+d*.471,u*.6,v*.56,.06,0x5d8878);m.as(MAT.roof,()=>{for(const q of [-1,1])m.quad([x+w*a,y+h*.14+v*1.42,z+d*.49],[x+w*a+q*u*.68,y+h*.14+v*.94,z+d*.49],[x+w*a+q*u*.68,y+h*.14+v*.94,z+d*.22],[x+w*a,y+h*.14+v*1.42,z+d*.22],tint,q<0?1.06:.8)});m.tri([x+w*a-u*.5,y+h*.14+v,z+d*.472],[x+w*a+u*.5,y+h*.14+v,z+d*.472],[x+w*a,y+h*.14+v*1.38,z+d*.472],look.trim)}
    for(const q of [-1,1])porthole(m,x+q*w*.4,y+h*.34,z-d*.06,Math.min(.62,w*.1)*Math.max(.8,s),q,true);
    // Two pots of different heights, and a pipe that bends over.
    const r=Math.min(.62,w*.09)*Math.max(.8,s);
    m.box(x-w*.2,y+h*.5,z-d*.2,r*2.6,h*.5+.5*s,r*2.6,blend(look.wall,0x3a2226,.35));furnace(m,x-w*.2,y+h+.5*s,z-d*.2,r,2*s,brass.iron,0,8);m.drum(x+w*.17,y+h*.7,z-d*.16,r*.7,h*.3+1.5*s,brass.copper,r*.7,8);m.drum(x+w*.17,y+h+1.5*s,z-d*.16,r,.3*s,brass.iron,r*1.1,8);m.flue??=[x-w*.2,y+h+2.5*s,z-d*.2]
  },
  // A barrel vault in copper or verdigris with a great dial, and a flue behind.
  vault(m,{scale:s,look,seed},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,brass.dull,.4,.3);vaulted(m,x,y,z,w*.94,d*.94,4.1*s,tint,look.wall,{hour:1+seed%9});
    for(const a of [-1,1])for(const b of [-1,1])lathe(m,x+a*(w/2-.35),y,z+b*(d/2-.35),[[.26,0],[.26,.7*s],[.46,1*s],[.46,1.3*s],[.06,2.1*s]],[look.trim,brass.dull,brass.bright,brass.bright],7);
    const r=Math.min(.55,w*.08)*Math.max(.8,s);furnace(m,x+w*.2,y+2.4*s,z-d*.28,r,4*s,brass.copper,0,8);m.flue??=[x+w*.2,y+6.4*s,z-d*.28]
  },
  // A boiler lying on the roof like a locomotive, with a smaller one beside it.
  engine(m,{scale:s,look,seed},x,y,z,w,d){
    parapet(m,x,y,z,w,d,look.trim);const q=Math.min(w*.27,d*.27,1.9*s),c=y+.7*s+q,a=x-w*.14,long=d*.66,skin=[0x9a5238,0x2f6e84,0x7a3034][seed%3];
    for(const t of [-.3,.3]){m.box(a,y,z+long*t,q*1.7,.7*s+q*.3,.5,brass.iron);}
    lying(m,a,c,z,q,long,skin,{face:brass.teal,hour:1+seed%10});
    const X=x+w*.31,R=Math.min(q*.46,w*.14);m.box(X,y,z-d*.05,R*1.5,.5*s,long*.6,brass.iron);lying(m,X,y+.5*s+R,z-d*.05,R,long*.62,brass.copper,{bands:3,n:9});
    m.beam([X,y+.6*s+R*1.8,z],[a,c+q*.5,z],.3*s,brass.copper);
    const top=y+7.9*s,b=c+q*.8;m.drum(a,b,z-long*.3,q*.34,top-b,brass.iron,q*.27,9);m.drum(a,top-.5*s,z-long*.3,q*.3,.5*s,brass.dull,q*.46,9);lathe(m,a,c+q*.86,z+long*.12,[[q*.34,0],[q*.34,.5*s],[q*.26,.8*s],[.05,1*s]],brass.bright,9);m.flue??=[a,top,z-long*.3]
  },
  // A great copper dome under a lantern of columns, with pipes curling over it.
  cupola(m,{scale:s,look,seed},x,y,z,w,d){
    cornice(m,x,y+.1,z,w,d,brass.dull,.45,.3);const R=Math.min(w*.43,d*.43,3.5*s+.4),g=i=>i*s,gold=blend([0xa06a34,0x8f5430,0xa87a42][seed%3],look.wall,.12);
    m.drum(x,y,z,R*1.02,g(.9),look.wall,R*1.02,12);m.drum(x,y+g(.9),z,R*1.1,g(.24),brass.dull,R*1.1,12);
    m.as(MAT.roof,()=>lathe(m,x,y,z,[[R,g(1.1)],[R*.96,g(2)],[R*.8,g(3)],[R*.56,g(3.8)],[R*.34,g(4.2)]],[gold,blend(gold,0x241a1a,.14)]));
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.3,c=Math.cos(a),q=Math.sin(a);m.beam([x+c*R,y+g(1.1),z+q*R],[x+c*R*.83,y+g(3),z+q*R*.83],.16*s,brass.bright);m.beam([x+c*R*.83,y+g(3),z+q*R*.83],[x+c*R*.36,y+g(4.25),z+q*R*.36],.16*s,brass.bright)}
    const u=R*.36;m.drum(x,y+g(4.2),z,u*1.25,g(.3),brass.dull,u*1.25,8);m.drum(x,y+g(4.5),z,u*.5,g(1.7),0x2e2420,u*.5,6);for(let i=0;i<6;i++){const a=i*Math.PI/3;m.drum(x+Math.cos(a)*u,y+g(4.5),z+Math.sin(a)*u,.13*s,g(1.7),brass.bright,.13*s,5)}
    m.drum(x,y+g(6.2),z,u*1.35,g(.26),brass.dull,u*1.35,8);lathe(m,x,y,z,[[u*1.2,g(6.46)],[u*.95,g(7.1)],[u*.3,g(7.6)],[.1*s,g(7.9)],[.24*s,g(8.2)],[.05,g(9.8)]],[gold,gold,brass.bright,brass.bright,brass.bright],8);
    const e=w/2-.3;hook(m,x+e,y,z+d*.22,.2*s,g(3.4),-Math.max(.8,e-R*.62),g(.8));upright(m,x-e,y,z+d*.16,.16*s,g(2.3),brass.copper);m.beam([x-e,y+g(2.3),z+d*.16],[x-R*.85,y+g(2.3),z+d*.08],.3*s,brass.copper);
    furnace(m,x-e,y,z-d*.36,.34*Math.max(.8,s),g(7),brass.copper,0,7);m.flue??=[x-e,y+g(7.1),z-d*.36]
  },
  // A tall clock stage under a steep slate spire, with a pinnacle at each corner.
  belfry(m,{scale:s,look,seed},x,y,z,w,d){
    cornice(m,x,y+.1,z,w,d,look.trim,.4,.25);const u=Math.min(w*.62,d*.62,4.6*s+.4),h=4.6*s,b=y+h,slate=[0x46535a,0x54443e,0x2f5a68][seed%3],hour=1+seed%11;
    m.box(x,y,z,u*1.2,.7*s,u*1.2,look.trim);m.box(x,y+.7*s,z,u,h-.7*s,u,look.wall);for(const a of [-1,1])for(const c of [-1,1]){m.box(x+a*u/2,y,z+c*u/2,.36*s,h,.36*s,look.trim);lathe(m,x+a*u/2,b,z+c*u/2,[[.3*s,0],[.3*s,.9*s],[.44*s,.9*s],[.03,3*s]],[look.trim,look.trim,slate],6)}
    for(const a of [-1,1]){dial(m,x,y+h*.58,z+a*u/2,u*.32,a,false,hour);dial(m,x+a*u/2,y+h*.58,z,u*.32,a,true,hour)}
    cornice(m,x,b+.1,z,u,u,brass.dull,.3,.22);const p=box4(x,z,u*1.06,u*1.06),q=box4(x,z,u*.5,u*.5),k=b+3*s,top=b+8.2*s;
    m.as(MAT.roof,()=>{for(let i=0;i<4;i++){const j=(i+1)%4,c=.78+.08*i;m.quad([p[i][0],b+.1,p[i][1]],[p[j][0],b+.1,p[j][1]],[q[j][0],k,q[j][1]],[q[i][0],k,q[i][1]],slate,c);m.tri([q[i][0],k,q[i][1]],[q[j][0],k,q[j][1]],[x,top,z],blend(slate,0x241a1a,.16),c)}});
    m.drum(x,top-.4*s,z,.16*s,.5*s,brass.bright,.16*s,6);m.drum(x,top,z,.06*s,1.1*s,brass.bright,.03,5)
  },
  // Copper bulbs and a glass lantern, one over the other.
  retort(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim);const R=Math.min(w,d)*.3,g=i=>i*s;
    lathe(m,x,y,z,[[R*1.15,0],[R*1.15,g(.5)],[R*.62,g(.5)],[R*.72,g(1)],[R*1.05,g(1.9)],[R*1.02,g(2.5)],[R*.6,g(3.2)]],[brass.iron,brass.iron,brass.dull,brass.copper,brass.bright,brass.copper]);
    m.as(MAT.sign,()=>m.drum(x,y+g(3.2),z,R*.58,g(1.7),brass.teal,R*.58,12));for(let i=0;i<6;i++){const a=i*Math.PI/3;m.box(x+Math.cos(a)*R*.6,y+g(3.2),z+Math.sin(a)*R*.6,.16,g(1.7),.16,brass.dull)}
    lathe(m,x,y,z,[[R*.95,g(4.9)],[R*.95,g(5.1)],[R*.45,g(5.1)],[R*.78,g(5.8)],[R*.78,g(6.3)],[R*.4,g(7.2)],[R*.14,g(8.2)],[R*.14,g(8.8)],[R*.24,g(9)],[.04,g(10.2)]],[brass.dull,brass.dull,tint,tint,brass.copper,brass.copper,brass.dull,brass.bright,brass.bright]);
    for(const q of [-1,1]){m.beam([x+q*R*.9,y+g(2.2),z],[x+q*w*.42,y+g(2.2),z],.3*s,brass.copper);upright(m,x+q*w*.42,y,z,.18*s,g(2.2),brass.copper)}
  },
  // A swelling dome between four pinnacles.
  minarets(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.4,.3);const R=Math.min(w*.36,d*.36,3.1*s+.3),g=i=>i*s;
    m.drum(x,y,z,R*.92,g(1.3),look.wall,R*.92,12);for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;m.box(x+Math.cos(a)*R*.9,y+g(.3),z+Math.sin(a)*R*.9,.5,g(.75),.5,brass.teal)}
    m.drum(x,y+g(1.3),z,R*1.02,g(.25),brass.dull,R*1.02,12);m.as(MAT.roof,()=>lathe(m,x,y,z,[[R*.9,g(1.55)],[R*1.04,g(2.3)],[R*1.02,g(3.1)],[R*.78,g(4.2)],[R*.42,g(5.1)],[R*.12,g(6)]],[tint,blend(tint,0x241a1a,.14)]));
    lathe(m,x,y,z,[[R*.12,g(6)],[R*.2,g(6.4)],[R*.2,g(6.7)],[.05,g(7.4)],[.03,g(9.4)]],brass.bright,7);
    for(const a of [-1,1])for(const b of [-1,1])lathe(m,x+a*(w/2-.5),y,z+b*(d/2-.5),[[.42*s,0],[.34*s,g(2.9)],[.56*s,g(3)],[.56*s,g(3.3)],[.36*s,g(3.4)],[.52*s,g(4)],[.34*s,g(4.7)],[.04,g(6)]],[look.trim,brass.dull,brass.dull,brass.dull,tint,tint,tint],8)
  },
  // A red pressure vessel on legs, with a tall pipe out of the top.
  vessel(m,{scale:s,look},x,y,z,w,d){
    parapet(m,x,y,z,w,d,look.trim);const R=Math.min(w,d)*.27,b=y+1.2*s,red=0x8f3430,n=11;
    for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2;m.beam([x+Math.cos(a)*R*1.15,y,z+Math.sin(a)*R*1.15],[x+Math.cos(a)*R*.75,b+.5*s,z+Math.sin(a)*R*.75],.24,brass.iron)}
    m.drum(x,b-.4*s,z,R*.35,.8*s,brass.copper,R*.8,n);m.drum(x,b+.4*s,z,R*.8,.6*s,red,R,n);m.drum(x,b+s,z,R,1.3*s,red,R,n);m.drum(x,b+2.3*s,z,R,.7*s,brass.copper,R*.62,n);m.drum(x,b+3*s,z,R*.62,.4*s,brass.copper,R*.3,n);
    for(const t of [1,2.16])m.drum(x,b+t*s,z,R*1.05,.18,brass.bright,R*1.05,n);porthole(m,x,b+1.65*s,z+R*.97,Math.min(.5*s,R*.34));
    m.drum(x,b+3.2*s,z,R*.26,3.2*s,brass.iron,R*.22,8);m.drum(x,b+4.6*s,z,R*.32,.2,brass.dull,R*.32,8);m.drum(x,b+6.4*s,z,R*.24,.4*s,brass.dull,R*.4,8);m.flue??=[x,b+6.8*s,z];
    // A pipe comes out of its side, bends and goes back through the roof.
    const X=x+R*1.5;m.beam([x+R*.9,b+2*s,z],[X,b+2*s,z],.34*s,brass.copper);upright(m,X,y,z,.2*s,b+2*s-y,brass.copper)
  },
  // A square tower with a dial on every side, under a copper roof.
  clock(m,{scale:s,look,seed},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);
    const u=Math.min(w,d,7.6)*.56,h=5.2*s,b=y+h,hour=(seed%12)/12*2*Math.PI;
    m.box(x,y,z,u*1.24,.9*s,u*1.24,look.trim);m.box(x,y+.9*s,z,u,h-.9*s,u,look.wall);
    for(const a of [-1,1])for(const c of [-1,1])m.box(x+a*u/2,y,z+c*u/2,.34*s,h,.34*s,look.trim);
    for(const a of [-1,1]){dial(m,x,y+h*.6,z+a*u/2,u*.36,a,false,hour);dial(m,x+a*u/2,y+h*.6,z,u*.36,a,true,hour)}
    cornice(m,x,b+.1,z,u,u,brass.bright,.34,.24);
    const p=box4(x,z,u*1.1,u*1.1),top=b+5*s;m.as(MAT.roof,()=>{for(let i=0;i<4;i++)m.tri([p[i][0],b+.1,p[i][1]],[p[(i+1)%4][0],b+.1,p[(i+1)%4][1]],[x,top,z],tint,.8+.06*i)});
    m.drum(x,top-.7*s,z,.3*s,.5*s,brass.bright,.3*s,6);m.drum(x,top-.2*s,z,.1*s,2.1*s,brass.bright,.03,5)
  },
  // Chimneys in a row, strapped with brass.
  stacks(m,{scale:s,look,seed},x,y,z,w,d){
    parapet(m,x,y,z,w,d,look.trim);
    const n=w>6?3:2,r=Math.min(.78,w*.09)*Math.max(.8,s);
    for(let i=0;i<n;i++){
      const a=x+(i-(n-1)/2)*w*.27,c=z-d*.2,h=(4.4+((seed+i*7)%5)*.38)*s;
      m.box(a,y,c,r*2.7,.9*s,r*2.7,look.wall);m.drum(a,y+.9*s,c,r,h-.9*s,i%2?brass.iron:look.wall,r*.76,9);
      m.drum(a,y+h*.55,c,r*1.02,.22,brass.dull,r*1.02,9);m.drum(a,y+h-.34*s,c,r*.78,.4*s,brass.iron,r*1.1,9)
    }
    m.drum(x+w*.2,y,z+d*.22,Math.min(w,d)*.13,1.1*s,brass.copper,undefined,9);bowl(m,x+w*.2,y+1.1*s,z+d*.22,Math.min(w,d)*.13,.8*s,brass.copper,9);
    m.beam([x-w*.3,y+.5,z+d*.22],[x+w*.2,y+.5,z+d*.22],.26,brass.copper)
  },
  // A brass globe inside tilted rings.
  orrery(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);
    const r=Math.min(w,d)*.3,g=Math.min(1.5*s,r*.8),c=y+1.8*s+g*1.9;
    m.drum(x,y,z,r*1.2,.9*s,look.wall,r*1.2,10);m.drum(x,y+.9*s,z,r*1.24,.24,brass.bright,r*1.24,10);m.drum(x,y+.9*s,z,.5*s,1.2*s,brass.dull,.24*s,7);
    m.drum(x,c-g,z,g*.3,g*.6,tint,g*.9,9);m.drum(x,c-g*.4,z,g*.9,g*.8,tint,g*.9,9);m.drum(x,c+g*.4,z,g*.9,g*.6,tint,g*.2,9);
    for(const [tilt,k] of [[.5,1.75],[-.75,1.45]]){const n=14,p=i=>{const a=i*2*Math.PI/n,u=Math.cos(a)*g*k;return [x+u*Math.cos(tilt),c+u*Math.sin(tilt),z+Math.sin(a)*g*k]};for(let i=0;i<n;i++)m.beam(p(i),p(i+1),.15*s,brass.bright)}
    m.drum(x,c+g*.9,z,.1*s,1.3*s,brass.bright,.03,5)
  }
});
