'use strict';
const patina=(c,t=.3,to=0x6b4a2c)=>blend(c,to,t);
const brass={bright:0xb98a45,dull:0x8a6434,copper:0xa05a38,iron:0x34302e,verdigris:0x3a7f92,teal:0x429db8,cream:0xefe3c6};
// A cog that faces along z, or along x when `across` is set.
function cog(m,x,y,z,r,tint,{rate=0,...shape}={}){
  wheel(m,[x,y,z],shape.across?[0,0,1]:[1,0,0],[0,1,0],rate,()=>cogTeeth(m,x,y,z,r,tint,shape))
}
function cogTeeth(m,x,y,z,r,tint,{across=false,teeth=12,thick=.3,back=true,turn=0}){
  const at=(a,b,c)=>across?[x+c,y+b,z+a]:[x+a,y+b,z+c],n=teeth*2,p=i=>{const a=turn+i*2*Math.PI/n;return [Math.cos(a),Math.sin(a)]},t=thick/2;
  for(let i=0;i<n;i++){
    const [c,s]=p(i),[C2,S2]=p(i+1),o=i%2?r*.84:r,q=r*.6;
    for(const k of back?[-t,t]:[t])m.quad(at(c*q,s*q,k),at(c*o,s*o,k),at(C2*o,S2*o,k),at(C2*q,S2*q,k),tint,i%2?.94:1.04);
    m.quad(at(c*o,s*o,-t),at(C2*o,S2*o,-t),at(C2*o,S2*o,t),at(c*o,s*o,t),blend(tint,0x241a12,.35),.8);
    if(i%2){const w=r*.84;m.quad(at(c*w,s*w,-t),at(c*r,s*r,-t),at(c*r,s*r,t),at(c*w,s*w,t),tint,.7)}
  }
  for(let i=0;i<3;i++){const a=turn+i*Math.PI/3,c=Math.cos(a)*r*.66,s=Math.sin(a)*r*.66;m.beam(at(-c,-s,0),at(c,s,0),Math.min(.34,r*.17),tint)}
  m.box(x,y-r*.17,z,across?thick*1.5:r*.34,r*.34,across?r*.34:thick*1.5,blend(tint,0x241a12,.3))
}
// An upright pipe with flanges, and one that runs between two points.
function upright(m,x,y,z,r,h,tint=brass.copper){
  m.drum(x,y,z,r,h,tint,r,7);for(const t of [.02,.5,.94])m.drum(x,y+h*t,z,r*1.35,.2,brass.dull,r*1.35,7)
}
// A half sphere of copper or glass.
function bowl(m,x,y,z,r,h,tint,n=10){
  let a=r,b=y;for(const [k,t] of [[.9,.42],[.66,.34],[.02,.24]]){m.drum(x,b,z,a,h*t,tint,r*k,n);a=r*k;b+=h*t}
}
// A barrel with iron hoops, and a small red valve wheel.
function barrel(m,x,y,z,r,h){
  m.drum(x,y,z,r*.84,h/2,0x8a5a34,r,8);m.drum(x,y+h/2,z,r,h/2,0x7a4c2c,r*.84,8);for(const t of [.2,.72])m.drum(x,y+h*t,z,r*1.02,.07,brass.iron,r*1.02,8)
}
function wheelValve(m,x,y,z,r){
  const p=i=>[x+Math.cos(i*Math.PI/4)*r,y+Math.sin(i*Math.PI/4)*r,z];for(let i=0;i<8;i++)m.beam(p(i),p(i+1),.09,0x9c2f2c);for(let i=0;i<4;i+=2)m.beam(p(i),p(i+4),.06,0x9c2f2c)
}
// A round window in a brass rim, on a wall that faces `s` along z, or along x.
function porthole(m,x,y,z,r,s=1,across=false){
  const at=(a,b,c)=>across?[x+c*s,y+b,z+a]:[x+a,y+b,z+c*s],n=12,p=(i,k)=>[Math.cos(i*2*Math.PI/n)*r*k,Math.sin(i*2*Math.PI/n)*r*k];
  for(let i=0;i<n;i++){
    const [a,b]=p(i,1),[c,d]=p(i+1,1),[A,B]=p(i,1.26),[C2,D]=p(i+1,1.26);
    m.as(MAT.sign,()=>m.tri(at(0,0,.1),at(a,b,.1),at(c,d,.1),(i+1)%12<6?brass.teal:0x2d7590));
    m.quad(at(a,b,.24),at(c,d,.24),at(C2,D,.24),at(A,B,.24),i%3?brass.dull:brass.bright);m.quad(at(A,B,0),at(C2,D,0),at(C2,D,.24),at(A,B,.24),brass.dull,.75)
  }
  m.beam(at(-r,0,.16),at(r,0,.16),.1,brass.iron);m.beam(at(0,-r,.16),at(0,r,.16),.1,brass.iron)
}
// A roof of tiles in courses, steep up to a flat top.
function tiled(m,x,y,z,w,d,h,tint,W=w*.56,D=d*.5,rows=7){
  m.as(MAT.roof,()=>{for(let i=0;i<rows;i++){
    const a=i/rows,b=(i+1)/rows,lo=box4(x,z,w+(W-w)*a+.14,d+(D-d)*a+.14),hi=box4(x,z,w+(W-w)*b,d+(D-d)*b);
    for(let j=0;j<4;j++){const k=(j+1)%4;m.quad([lo[j][0],y+h*a,lo[j][1]],[lo[k][0],y+h*a,lo[k][1]],[hi[k][0],y+h*b,hi[k][1]],[hi[j][0],y+h*b,hi[j][1]],i%2?blend(tint,0x24161a,.42):tint,[.78,1,.9,.72][j])}
  }
  m.rect(x,y+h,z,W,D,blend(tint,0x24161a,.4))});
}
// A furnace chimney: banded iron, a swollen copper vessel and a flared cap.
function furnace(m,x,y,z,r,h,tint,swell=.5,n=10){
  m.drum(x,y,z,r*1.25,.6,brass.iron,r*1.25,n);m.drum(x,y+.6,z,r,h-.6,tint,r*.8,n);
  for(let b=y+2.4;b<y+h-1;b+=2.9)m.drum(x,b,z,r*1.1,.24,brass.dull,r*1.1,n);
  if(swell){
    const R=r*1.4,H=Math.min(R*2,h*.34),b=y+h*swell;
    m.drum(x,b,z,r,H*.28,brass.copper,R,n);m.drum(x,b+H*.28,z,R,H*.4,0x8f3a32,R,n);m.drum(x,b+H*.68,z,R,H*.32,brass.copper,r*.7,n);m.drum(x,b+H*.44,z,R*1.04,.2,brass.bright,R*1.04,n)
  }
  m.drum(x,y+h-.9,z,r*.82,.5,brass.dull,r*1.16,n);m.drum(x,y+h-.4,z,r*1.16,.4,brass.iron,r*1.1,n)
}
// A turned form: rings of a given radius and height, joined up.
function lathe(m,x,y,z,rings,tint,n=12){
  for(let i=1;i<rings.length;i++){const [r,a]=rings[i-1],[R,b]=rings[i];m.drum(x,y+a,z,r,b-a,Array.isArray(tint)?tint[(i-1)%tint.length]:tint,R,n)}
}
// A riveted boiler lying along z, or along x, with brass bands. A dial closes its end.
function lying(m,x,y,z,r,long,tint,{across=false,bands=4,face=null,n=12,hour=2}={}){
  const at=(a,b,c)=>across?[x+c,y+b,z-a]:[x+a,y+b,z+c],p=(i,k=1)=>{const a=i*2*Math.PI/n;return [Math.cos(a)*r*k,Math.sin(a)*r*k]},h=long/2;
  for(let i=0;i<n;i++){
    const [a,b]=p(i),[c,d]=p(i+1),k=.82+.24*Math.max(0,Math.sin((i+.5)*2*Math.PI/n));m.quad(at(a,b,-h),at(a,b,h),at(c,d,h),at(c,d,-h),tint,k);
    for(const s of [-1,1]){const [A,B]=p(i,.72),[C2,D]=p(i+1,.72),q=s*(h+r*.28);m.quad(at(a,b,s*h),at(c,d,s*h),at(C2,D,q),at(A,B,q),tint,.9);m.tri(at(0,0,q),at(A,B,q),at(C2,D,q),tint,1)}
    for(let j=0;j<bands;j++){const o=-h+long*(j+.5)/bands,[A,B]=p(i,1.05),[C2,D]=p(i+1,1.05);m.quad(at(A,B,o-.13),at(A,B,o+.13),at(C2,D,o+.13),at(C2,D,o-.13),brass.dull,k*1.1)}
  }
  if(face!=null)for(const s of [1,-1])if(across)dial(m,x+s*(h+r*.28),y,z,r*.6,s,true,hour,face);else if(s>0)dial(m,x,y,z+h+r*.28,r*.6,s,false,hour,face)
}
// A barrel vault of sheet metal over a hall, closed at the ends, with a dial in front.
function vaulted(m,x,y,z,w,d,rise,tint,wall,{face=brass.teal,n=8,hour=2}={}){
  const at=i=>{const a=Math.PI*i/n;return [x+Math.cos(a)*w/2,y+Math.sin(a)*rise]};
  for(let i=0;i<n;i++){
    const [a,b]=at(i),[c,e]=at(i+1);m.as(MAT.roof,()=>m.quad([a,b,z-d/2],[a,b,z+d/2],[c,e,z+d/2],[c,e,z-d/2],i%2?tint:blend(tint,0x241a1a,.16),.8+.05*i));
    for(const s of [-1,1]){m.tri([x,y,z+s*d/2],[a,b,z+s*d/2],[c,e,z+s*d/2],wall);m.beam([a,b,z+s*d/2],[c,e,z+s*d/2],.3,brass.dull)}
    m.beam([a,b+.03,z],[c,e+.03,z],.2,brass.dull)
  }
  const q=Math.min(rise*.42,w*.3);if(face!=null)dial(m,x,y+rise*.46,z+d/2,q,1,false,hour,face)
}
// A flywheel with curved weight on its rim. It turns like a cog.
function flywheel(m,x,y,z,r,{across=false,rate=.7,tint=brass.dull}={}){
  const at=(a,b,c)=>across?[x+c,y+b,z+a]:[x+a,y+b,z+c];
  wheel(m,[x,y,z],across?[0,0,1]:[1,0,0],[0,1,0],rate,()=>{
    const n=14,p=(i,k)=>{const a=i*2*Math.PI/n;return [Math.cos(a)*r*k,Math.sin(a)*r*k]};
    for(let i=0;i<n;i++){const [a,b]=p(i,1),[c,d]=p(i+1,1),[A,B]=p(i,.78),[C2,D]=p(i+1,.78);for(const s of [-.14,.14])m.quad(at(A,B,s),at(a,b,s),at(c,d,s),at(C2,D,s),tint,1);m.quad(at(a,b,-.14),at(c,d,-.14),at(c,d,.14),at(a,b,.14),blend(tint,0x241a12,.35),.9);m.quad(at(A,B,-.14),at(C2,D,-.14),at(C2,D,.14),at(A,B,.14),blend(tint,0x241a12,.35),.7)}
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;m.beam(at(0,0,0),at(Math.cos(a)*r*.8,Math.sin(a)*r*.8,0),r*.11,tint)}
    m.box(x,y-r*.14,z,across?.5:r*.28,r*.28,across?r*.28:.5,brass.bright)
  })
}
// A pipe that climbs, bends over and comes down again `reach` along x.
function hook(m,x,y,z,r,h,reach,drop,tint=brass.copper){
  upright(m,x,y,z,r,h,tint);const n=5,c=x+reach/2,q=Math.abs(reach)/2;let was=[x,y+h,z];
  for(let i=1;i<=n;i++){const a=Math.PI*i/n,now=[c-Math.cos(a)*reach/2,y+h+Math.sin(a)*q,z];m.beam(was,now,r*1.9,tint);was=now}
  m.drum(x+reach,y+h-drop,z,r,drop,tint,r,7);m.drum(x+reach,y+h-drop,z,r*1.4,.22,brass.dull,r*1.4,7)
}
// Gas lamps with a lantern on a scrolled arm.
function gasLamp(m,x,s,post,tint){
  const z=s*2.45;m.box(x,.1,z,.3,.34,.3,post);m.box(x,.4,z,.12,2.5,.12,post);m.box(x,1.9,z,.5,.07,.07,post);m.beam([x,2.3,z],[x,2.78,s*2.05],.08,post);
  m.as(MAT.lamp,()=>m.drum(x,2.14,s*1.98,.11,.38,tint,.2,5));m.drum(x,2.52,s*1.98,.25,.24,post,.04,5)
}
// A steam carriage: a high body, big back wheels and a small boiler at the front.
function steamCarriage(m,x,z,tint){
  m.box(x-.2,.55,z,1.25,.62,.78,tint);m.box(x-.3,1.17,z,.86,.44,.7,brass.iron,tint);m.box(x+.1,.42,z,2,.12,.5,brass.iron);
  m.drum(x+.72,.5,z,.28,.62,brass.copper,.28,6);m.drum(x+.72,1.12,z,.09,.6,brass.iron,.12,5);
  for(const s of [-1,1])for(const [a,r] of [[-.72,.46],[.78,.32]])for(let i=0;i<7;i++){const p=j=>[x+a+Math.cos(j*2*Math.PI/7)*r,.12+r+Math.sin(j*2*Math.PI/7)*r,z+s*.47];m.tri([x+a,.12+r,z+s*.53],p(i),p(i+1),i%2?0x4a3424:brass.dull)}
}
// Clock towers and steeples over the far city. They stay as low as its roofs must.
function farSpires(m,h,cap,X,Z,k){
  const at=Math.abs(Math.sin(X*12.9898+Z*78.233)*43758.5453)%1;if(at>.13||h<3)return;
  const w=(1.5+at*7)*Math.min(k,2.2),top=cap*(.66+at*3),body=Math.max(1,top*.72-h),b=h+body,tint=pickOf(city.farRows,at*7.6);
  m.box(0,h,0,w,body,w,tint);m.box(0,b-.1,0,w*1.22,.3,w*1.22,blend(tint,0x2a1c14,.3));
  const p=box4(0,0,w*1.15,w*1.15);for(let i=0;i<4;i++)m.tri([p[i][0],b+.2,p[i][1]],[p[(i+1)%4][0],b+.2,p[(i+1)%4][1]],[0,top,0],at<.05?0x3c5c64:0x54443c,.8+.07*i);
  // A dull dial, so that it does not glint from far away.
  if(at>.05)for(const s of [-1,1]){const c=b-w*.5,q=w*.27,u=q*.7,v=s*w*.51;m.quad([-q,c,v],[-u,c-u,v],[0,c-q,v],[u,c-u,v],0xb39a72);m.quad([u,c-u,v],[q,c,v],[u,c+u,v],[0,c+q,v],0xb39a72);m.quad([0,c+q,v],[-u,c+u,v],[-q,c,v],[u,c-u,v],0xb39a72)}
}
// A pipe through any points, with a collar at each bend and brass flanges on the way.
function run(m,points,r,tint=brass.copper){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],long=Math.hypot(...sub(b,a)),n=Math.floor(long/3.4);m.beam(a,b,r*1.8,tint);
    for(let j=1;j<=n;j++){const at=t=>add(a,mul(sub(b,a),t)),t=j/(n+1);m.beam(at(t-.12/long),at(t+.12/long),r*2.7,brass.dull)}
    if(i<points.length-1)m.drum(b[0],b[1]-r*1.2,b[2],r*1.25,r*2.4,brass.dull,r*1.25,7)
  }
}
// Pipes up the outside of a building, each bending into its wall, and on many a pair
// of great gears on an axle. They stand at the sides and back, clear of the front.
function plumbing(m,h,seed,rich){
  const r=randomStream(seed*7+13),spots=[[5.4,-4.5],[-5.4,-2.6],[5.45,2.5],[-5.45,3],[-5.4,-4.9],[5.4,-.6]],n=Math.min(h<7?2:rich?4:2,6),from=seed%6;r();
  for(let i=0;i<n;i++){
    const [x,z]=spots[(from+i*(from%2?1:5))%6],k=.17+.25*r(),top=.3+h*(.3+.56*r()),tint=pickOf([brass.copper,0x7a3a34,0x8a5a3a,brass.verdigris,0x4a4240],r()),low=.3+(top-.3)*(.3+.3*r());
    run(m,[[x,.2,z],[x,top,z],[x*.3,top,z*.5]],k,tint);m.drum(x,.2,z,k*1.9,.4,brass.iron,k*1.9,7);
    // A branch leaves it lower down, and one in two has a valve.
    if(top>6)run(m,[[x,low,z],[x*.3,low,z*.5]],k*.8,tint);if(rich&&i%2===0&&top>5)wheelValve(m,x,Math.min(3.4,low),z+k*1.5,k*1.7)
  }
  if(seed%2||h<5)return;
  const s=seed&4?1:-1,R=clamp(h*.085,1.1,2.6),y=.3+Math.max(R+.6,h*(.22+.3*r())),z=-1.1+r(),q=R*.56,a=.7+r()*.8,rate=s*.34;
  m.beam([0,y,z],[s*5.95,y,z],.5,brass.iron);cog(m,s*5.72,y,z,R,brass.dull,{across:true,teeth:rich?16:9,rate});
  const Y=y+Math.sin(a)*(R+q*.9),Z=z+Math.cos(a)*(R+q*.9);m.beam([0,Y,Z],[s*5.95,Y,Z],.34,brass.iron);cog(m,s*5.72,Y,Z,q,brass.copper,{across:true,teeth:rich?9:6,rate:-rate*(rich?16/9:1.5)})
}
// A ledge with a rail around it, held up by brackets.
function gallery(m,x,y,z,w,d,rich){
  m.box(x,y-.16,z,w,.26,d,0x4a3230,0x7a5a42,true);
  for(const t of [.42,.84]){for(const s of [-1,1])m.box(x+s*(w/2-.06),y+t,z,.08,.08,d,brass.dull);m.box(x,y+t,z+d/2-.06,w,.08,.08,brass.dull)}
  const n=rich?6:3;for(let i=0;i<=n;i++){const a=x-w/2+.06+i*(w-.12)/n;m.box(a,y+.1,z+d/2-.06,.1,.82,.1,brass.iron);if(rich&&i%2===0)m.beam([a,y-.2,z+d/2-.1],[a,y-1.1,z+d/2-.75],.14,brass.iron)}
  if(rich)for(const s of [-1,1])for(const t of [-.4,-.1,.2])m.box(x+s*(w/2-.06),y+.1,z+d*t,.1,.82,.1,brass.iron)
}
const hoop=(x,z,r,n=12)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)*2*Math.PI/n;return [x+Math.cos(a)*r,z+Math.sin(a)*r]});
corners.orb=(m,x,y,z,w,d,look)=>{for(const a of [-1,1])for(const b of [-1,1]){const u=x+a*(w/2-.3),v=z+b*(d/2-.3);m.box(u,y,v,.46,.7,.46,look.trim);m.drum(u,y+.7,v,.2,.3,brass.bright,.38,6);m.drum(u,y+1,v,.38,.38,brass.bright,.06,6)}};
// A clock face on a wall that faces `s` along z, or along x.
function dial(m,x,y,z,r,s,across,hour,face=brass.cream){
  const at=(a,b,c)=>across?[x+c*s,y+b,z+a]:[x+a,y+b,z+c*s],n=14,p=i=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)];
  for(let i=0;i<n;i++){const [a,b]=p(i),[c,d]=p(i+1);m.quad(at(a*r,b*r,.12),at(c*r,d*r,.12),at(c*r*1.16,d*r*1.16,.12),at(a*r*1.16,b*r*1.16,.12),brass.bright);m.as(MAT.sign,()=>m.tri(at(0,0,.1),at(a*r,b*r,.1),at(c*r,d*r,.1),face))}
  for(const [t,l,w] of [[hour,.56,.15],[hour*12,.84,.1]])m.beam(at(0,0,.17),at(Math.sin(t)*r*l,Math.cos(t)*r*l,.17),w*r,0x1d1714)
}
// The palette of the smaller works: dark iron, slate blue, copper, rose and cream.
const shade=(look,c,k=.24)=>blend(blend(c,look.wall,k),0x1e1917,.2);
const works={iron:0x3b3a3c,slate:0x364450,copper:0x96563a,rose:0xb07a60,cream:0xd9ccae,bronze:0x5c4632,aged:0x6b4e2e,worn:0x80482f};
// An arched opening with a brass rim, on a wall that faces z.
function arched(m,x,y,z,w,h,{fill=0x6f9a8a,rim=works.aged,n=8,bars=true,thick=.24}={}){
  const R=w/2,b=y+Math.max(0,h-R),p=i=>{const a=Math.PI*i/n;return [x+Math.cos(a)*R,b+Math.sin(a)*Math.min(R,h)]};
  m.as(MAT.sign,()=>{if(b>y)m.quad([x-R,y,z+.05],[x+R,y,z+.05],[x+R,b,z+.05],[x-R,b,z+.05],fill);for(let i=0;i<n;i++){const [a,c]=p(i),[d,e]=p(i+1);m.tri([x,b,z+.05],[a,c,z+.05],[d,e,z+.05],fill)}});
  for(const s of [-1,1])m.box(x+s*R,y,z+.08,thick,b-y,.24,rim);for(let i=0;i<n;i++)m.beam([...p(i),z+.1],[...p(i+1),z+.1],thick,rim);
  if(bars){m.box(x,y,z+.1,.09,h,.08,brass.iron);m.box(x,b,z+.1,w,.09,.08,brass.iron)}
}
// A dome of panels between brass ribs: glass, or sheet metal.
function ribbedDome(m,x,y,z,R,H,look,{glass=null,tint=brass.verdigris,rich=true,lantern=1.2}={}){
  const n=rich?14:10,rows=rich?5:3,at=i=>{const a=i/rows*1.38;return [R*Math.cos(a),H*Math.sin(a)/Math.sin(1.38)]};
  for(let i=0;i<rows;i++){
    const [r,a]=at(i),[q,b]=at(i+1);
    if(glass)prism(m,hoop(x,z,r,n),y+a,b-a,{...look,mat:MAT.curtain,wall:glass,bay:1.1,floor:1.2},{top:hoop(x,z,q,n),roof:null});
    else m.as(MAT.roof,()=>m.drum(x,y+a,z,r,b-a,i%2?blend(tint,0x1c1a1a,.2):tint,q,n));
    if(i)m.drum(x,y+a-.08,z,r*1.02,.18,works.aged,r*1.02,n)
  }
  for(let j=0;j<n;j+=rich?2:3){const g=-(j+.5)*2*Math.PI/n,c=Math.cos(g),t=Math.sin(g);for(let i=0;i<rows;i++){const [r,a]=at(i),[q,b]=at(i+1);m.beam([x+c*r*1.02,y+a,z+t*r*1.02],[x+c*q*1.02,y+b+.03,z+t*q*1.02],.2,works.aged)}}
  const [q,b]=at(rows),k=Math.max(q,.5);m.drum(x,y+b-.1,z,k*1.25,.24,brass.bright,k*1.25,9);m.drum(x,y+b+.1,z,k*.8,lantern*.5,0x8fc0b0,k*.8,8);m.drum(x,y+b+.1+lantern*.5,z,k*1.15,lantern*.5,works.worn,.06,9);return y+b+lantern
}
// A tank of copper plate under a round cap, banded with brass.
function tank(m,x,y,z,r,h,tint,rich){
  const n=rich?12:8;m.drum(x,y,z,r*1.06,.3,brass.iron,r*1.06,n);m.drum(x,y+.3,z,r,Math.max(.3,h-.3),tint,r,n);bowl(m,x,y+h,z,r,r*.9,tint,n);for(let b=y+Math.min(1.2,h*.5);b<y+h;b+=1.9)m.drum(x,b,z,r*1.05,.16,works.aged,r*1.05,n);m.drum(x,y+h+r*.85,z,.16,.5,brass.bright,.05,6)
}
// A slim turret under a pointed cap.
function spire(m,x,y,z,r,h,cap,look,wall,tint,rich){
  const n=rich?8:6;prism(m,hoop(x,z,r,n),y,h,{...look,wall,bay:.9},{roof:null});m.drum(x,y+h-.1,z,r*1.25,.28,works.aged,r*1.3,n);m.as(MAT.roof,()=>m.drum(x,y+h+.16,z,r*1.32,cap*.84,tint,.07,n));m.drum(x,y+h+cap*.78,z,.1,cap*.22,brass.bright,.03,5)
}
// Water that pours over an edge and down the front of a wall.
function cascade(m,x,y,z,w,h){
  const n=5;for(let i=0;i<n;i++){const a=x-w/2+w*i/n,b=a+w/n,t=i%2?0xc9dad6:0xa9c6c6;m.quad([a,y,z-.5],[a,y-.15,z+.2],[b,y-.15,z+.2],[b,y,z-.5],t);m.quad([a,y-h,z+.42],[b,y-h,z+.42],[b,y-.15,z+.2],[a,y-.15,z+.2],t,.96)}
  m.box(x,y-h,z+.35,w+.5,.14,.9,0xdce8e4)
}
// A chimney in stripes of copper and dark iron.
function striped(m,x,y,z,r,h,n=9){
  const k=Math.max(3,Math.round(h/1.1));for(let i=0;i<k;i++)m.drum(x,y+h*i/k,z,r*(1-.16*i/k),h/k,i%2?works.worn:brass.iron,r*(1-.16*(i+1)/k),n);m.drum(x,y+h-.1,z,r,.3,works.aged,r*1.25,n)
}
const ironFoot=(m,look,w,g,d,z,tint)=>{block(m,0,.3,z,w,g,d,{...look,mat:MAT.loft,wall:tint,bay:1.6,floor:1.7},{ground:true});m.box(0,.3+g-.16,z,w+.35,.3,d+.35,works.aged)};
// A pitched roof with its ridge along x, or along z. The ends are closed in `wall`.
function pitched(m,x,y,z,w,d,rise,tint,wall,timber,along,rich){
  const at=(a,b,c)=>along?[x+c,y+b,z+a]:[x+a,y+b,z+c],W=(along?d:w)/2,D=(along?w:d)/2,e=W+.42,o=D+.34,rows=rich?4:2,low=-.34;
  m.as(MAT.roof,()=>{for(const q of [-1,1])for(let i=0;i<rows;i++){
    const a=i/rows,b=(i+1)/rows,A=q*e*(1-a),B=q*e*(1-b),p=low+(rise-low)*a,P=low+(rise-low)*b+.08;
    m.quad(at(A,p,-o),at(A,p,o),at(B,P,o),at(B,P,-o),i%2?blend(tint,0x1c1010,.3):tint,q<0?1.04:.84)
  }});
  for(const c of [-D,D])m.tri(at(-W,0,c),at(W,0,c),at(0,rise*.94,c),wall);
  for(const c of [-o,o])for(const q of [-1,1])m.beam(at(q*e,low,c),at(0,rise+.05,c),.24,timber);
  m.beam(at(0,rise+.08,-o),at(0,rise+.08,o),.26,timber)
}
// A hipped cap that flares at the eaves and ends in a point.
function peaked(m,x,y,z,w,h,tint){
  m.as(MAT.roof,()=>{let a=w,b=y;for(const [k,t] of [[.62,.26],[.4,.3],[.03,.44]]){const p=box4(x,z,a,a),q=box4(x,z,w*k,w*k);for(let i=0;i<4;i++){const j=(i+1)%4;m.quad([p[i][0],b,p[i][1]],[p[j][0],b,p[j][1]],[q[j][0],b+h*t,q[j][1]],[q[i][0],b+h*t,q[i][1]],k===.4?blend(tint,0x1c1010,.3):tint,[.8,1.04,.9,.74][i])}a=w*k;b+=h*t}})
}
// A long orange pennant on a pole. It streams along x.
function pennant(m,x,y,z,h,long,way){
  m.box(x,y,z,.13,h,.13,brass.iron);let was=[x,y+h-.1,0];
  for(let i=1;i<=4;i++){const now=[x+way*long*i/4,y+h-.1+(i%2?.2:-.06),(i%2?.16:-.1)],a=.8-.15*(i-1),b=.8-.15*i;m.quad([was[0],was[1]-a,z+was[2]],[now[0],now[1]-b,z+now[2]],[now[0],now[1],z+now[2]],[was[0],was[1],z+was[2]],i%2?0xc8642c:0xa94f24);m.quad([now[0],now[1]-b,z+now[2]-.03],[was[0],was[1]-a,z+was[2]-.03],[was[0],was[1],z+was[2]-.03],[now[0],now[1],z+now[2]-.03],0xb4582a,.8);was=now}
}
// A beam over the street with something on its rope.
function hoist(m,x,y,z,way,out,drop,lamp){
  const X=x+way*out;m.beam([x,y,z],[X,y,z],.2,0x7a5636);m.beam([x,y-.9,z],[x+way*out*.6,y,z],.14,0x5a3a26);m.box(X-way*.15,y-drop,z,.07,drop,.07,0xb08a54);
  if(lamp){m.box(X-way*.15,y-drop-.1,z,.46,.1,.46,brass.iron);m.as(MAT.lamp,()=>m.box(X-way*.15,y-drop-.56,z,.34,.46,.34,0xffc890))}else m.box(X-way*.15,y-drop-.66,z,.66,.66,.66,0x9a5a34)
}
