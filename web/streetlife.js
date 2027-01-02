'use strict';
// What moves and grows in a realistic city: trees with crowns of leaves, cars with
// paint and glass, boats and street lamps. Sizes are close to real ones,
// with cars a little larger so that they can be seen from the air.
const {realTree,realCar,realRides,realBoat,streetLamp}=(()=>{
  // Smooth surfaces carry a number in place of a recipe: 1 paint, 2 glass, 3 steel, 4 rubber.
  const made=(m,k,draw)=>{const was=m.recipe;m.recipe=Mesh.detailed?k:0;draw();m.recipe=was};
  // A ball of triangles, cut once or twice as fine.
  const ball=fine=>{
    const t=(1+Math.sqrt(5))/2,points=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm);
    let faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    if(fine){const mid=new Map(),half=(a,b)=>{const k=Math.min(a,b)+' '+Math.max(a,b);if(!mid.has(k)){mid.set(k,points.length);points.push(norm(add(points[a],points[b])))}return mid.get(k)};
      faces=faces.flatMap(([a,b,c])=>{const d=half(a,b),e=half(b,c),f=half(c,a);return [[a,d,f],[b,e,d],[c,f,e],[d,e,f]]})}
    return {points,faces}
  };
  const fineBall=ball(true),plainBall=ball(false),rough=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
  // A clump of leaves. Its corners carry the direction they face, for soft light.
  function clump(m,x,y,z,r,h,tint,seed,fine){
    const {points,faces}=fine?fineBall:plainBall,at=points.map((p,i)=>{const k=.8+.38*rough(i+1,seed);return [x+p[0]*r*k,y+p[1]*h*k,z+p[2]*r*k]});
    m.as(MAT.leaf,()=>{for(const [a,b,c] of faces)m.tri(at[a],at[b],at[c],tint,1,[points[a][0]*.98,points[a][2]*.98,points[b][0]*.98,points[b][2]*.98,points[c][0]*.98,points[c][2]*.98])})
  }
  function realTree(m,x,z,k,low,y){
    const s=Math.abs(Math.sin(x*12.99+z*78.2)*43758.5)%1,t=s*17.3%1,q=s*91.7%1,tint=pickOf(city.trees,s);k*=(y>1?.95:1.25)+.5*t;
    const tall=.9+.3*q,trunk=.75*k*tall;m.drum(x,y,z,.1*k,trunk,0x4d4339,.065*k,low?4:6);
    if(low){clump(m,x,y+trunk+.5*k,z,.82*k,.72*k*tall,tint,s,false);clump(m,x+(t-.5)*.7*k,y+trunk+.95*k*tall,z+(q-.5)*.7*k,.58*k,.5*k,blend(tint,0xcdd08a,.1),t,false);return}
    for(let i=0;i<3;i++){const a=(i+s)*2.1;m.beam([x,y+trunk*.8,z],[x+Math.cos(a)*.5*k,y+trunk+.55*k,z+Math.sin(a)*.5*k],.06*k,0x4d4339)}
    clump(m,x,y+trunk+.62*k,z,.68*k,.62*k*tall,blend(tint,0x10180c,.16),s,true);
    for(let i=0;i<4;i++){const a=(i+t)*1.571,u=.46*k*(.75+.5*rough(i,s));clump(m,x+Math.cos(a)*u,y+trunk+(.5+.5*rough(i,t))*k*tall,z+Math.sin(a)*u,.5*k*(.8+.4*rough(i,q)),.44*k,blend(tint,0xd2d48c,.03+.13*rough(i,s+1)),i+s,i<2)}
  }
  // A body drawn through cross sections: [x, half width and height of the sill, of the shoulder, of the top].
  function hull(m,parts,tint,f){
    const P=(s,i,z)=>[s[0]*f,s[i*2+2]*f,z*s[i*2+1]*f],levels=(parts[0].length-1)/2;
    for(let j=1;j<parts.length;j++){const a=parts[j-1],b=parts[j];for(const z of [-1,1])for(let i=1;i<levels;i++)m.quad(P(a,i-1,z),P(b,i-1,z),P(b,i,z),P(a,i,z),tint);m.quad(P(a,levels-1,-1),P(b,levels-1,-1),P(b,levels-1,1),P(a,levels-1,1),tint)}
    for(const s of [parts[0],parts.at(-1)])for(let i=1;i<levels;i++)m.quad(P(s,i-1,-1),P(s,i-1,1),P(s,i,1),P(s,i,-1),tint)
  }
  function wheel(m,x,z,r,f,n=10){
    const s=Math.sign(z),at=(i,k,o)=>{const a=i/n*Math.PI*2;return [(x+Math.cos(a)*k)*f,(r+Math.sin(a)*k)*f,(z+s*o)*f]};
    // A parked car seen from the air needs no more than two rounds.
    if(n<8){made(m,4,()=>{for(let i=0;i<n;i++)m.tri([x*f,r*f,(z+s*.02)*f],at(i,r,.02),at(i+1,r,.02),0x17181a)});made(m,3,()=>{for(let i=0;i<n;i+=2)m.tri(at(i,r*.58,.03),at(i+1,r*.58,.03),at(i+2,r*.58,.03),0x8b9093)});return}
    made(m,4,()=>{for(let i=0;i<n;i++){m.quad(at(i,r,0),at(i+1,r,0),at(i+1,r,-.24),at(i,r,-.24),0x17181a);m.quad(at(i,r,0),at(i+1,r,0),at(i+1,r*.66,0),at(i,r*.66,0),0x17181a)}});
    made(m,3,()=>{for(let i=0;i<n;i++)m.tri([x*f,r*f,(z+s*.01)*f],at(i,r*.66,-.03),at(i+1,r*.66,-.03),i%2?0x9b9fa2:0x54585b)})
  }
  // `shape`: where the cabin starts and ends at the belt and at the roof, and how high they are.
  const forms={
    sedan:{L:2.38,W:.92,belt:.97,roof:1.45,cabin:[-1.75,-.95,.3,1.1],hood:.8,trunk:.96},
    hatch:{L:2.05,W:.88,belt:.98,roof:1.5,cabin:[-1.9,-1.45,.15,.95],hood:.84,trunk:.97},
    suv:{L:2.42,W:.98,belt:1.12,roof:1.78,cabin:[-2.25,-1.95,.35,1.05],hood:1,trunk:1.1},
    van:{L:2.7,W:1.02,belt:1.18,roof:2.35,cabin:[-2.68,-2.62,1.25,1.95],hood:1.05,trunk:1.16,panel:true},
    pickup:{L:2.75,W:1,belt:1.1,roof:1.8,cabin:[-.55,-.4,.65,1.3],hood:1.05,trunk:1.06}
  };
  function auto(m,name,tint,f=.5,{taxi=false,fine=true,lit=false}={}){
    const {L,W,belt,roof,cabin:[a,b,c,d],hood,trunk,panel}=forms[name],mid=belt-.27;
    made(m,1,()=>hull(m,[[-L,W*.8,.36,W*.86,mid-.02,W*.78,trunk-.1],[-L+.18,W*.95,.27,W*.98,mid,W*.86,trunk],[a+.5,W,.24,W,mid+.02,W*.86,belt],[c,W,.24,W,mid,W*.86,belt-.01],[d+.15,W*.99,.24,W*.98,mid-.05,W*.84,hood+.1],[L-.3,W*.93,.25,W*.92,mid-.12,W*.76,hood],[L,W*.74,.34,W*.78,mid-.2,W*.64,hood-.16]],tint,f));
    // The cabin: glass all round under a painted roof, with posts between.
    const w=W*.84,u=W*.68,P=(x,y,z)=>[x*f,y*f,z*f],B=belt-.02;
    made(m,2,()=>{const g=0x12181c;for(const s of [-1,1])m.quad(P(a,B,s*w),P(d,B,s*w),P(c,roof,s*u),P(b,roof,s*u),g);m.quad(P(d,B,-w),P(d,B,w),P(c,roof,u),P(c,roof,-u),g);m.quad(P(a,B,-w),P(a,B,w),P(b,roof,u),P(b,roof,-u),g)});
    made(m,1,()=>{m.quad(P(b,roof,-u),P(b,roof,u),P(c,roof,u),P(c,roof,-u),tint);m.quad(P(b-.05,roof-.07,-u*1.04),P(c+.05,roof-.07,-u*1.04),P(c,roof,-u),P(b,roof,-u),tint);m.quad(P(b-.05,roof-.07,u*1.04),P(c+.05,roof-.07,u*1.04),P(c,roof,u),P(b,roof,u),tint);
      if(fine||panel)for(const s of [-1,1]){m.beam(P(a,B,s*w),P(b,roof-.02,s*u),.09*f*1.3,tint);m.beam(P(d,B,s*w),P(c,roof-.02,s*u),.08*f*1.2,tint);const x=(a+d)/2-.1;m.beam(P(x,B,s*w*1.005),P(x-.03,roof-.02,s*u*1.01),.08*f,tint);if(panel)m.quad(P(a,B,s*w*1.01),P(.9,B,s*w*1.01),P(.8,roof-.05,s*u*1.02),P(b,roof-.05,s*u*1.02),tint);if(fine)m.box((d-.15)*f,(B+.02)*f,s*(W+.08)*f,.14*f,.14*f,.2*f,tint)}
      if(name==='pickup'){m.box(-1.65*f,(trunk-.02)*f,0,2*f,.03*f,W*1.5*f,0x1c1d1f);for(const s of [-1,1])m.box(-1.65*f,trunk*f,s*W*.84*f,2.1*f,.14*f,.1*f,tint)}});
    for(const x of [-L*.6,L*.62])for(const s of [-1,1])wheel(m,x,s*W*.985,name==='suv'||name==='pickup'||name==='van'?.38:.33,f,fine?12:6);
    made(m,4,()=>{m.box((L-.03)*f,.36*f,0,.1*f,.24*f,W*1.15*f,0x131517);m.box((-L+.02)*f,.32*f,0,.08*f,.13*f,W*1.4*f,0x1b1d1f)});
    for(const s of [-1,1]){m.as(MAT.lamp,()=>m.box((L-.13)*f,(mid-.26)*f,s*W*.62*f,.2*f,.15*f,.34*f,0xd8dad4));m.as(MAT.sign,()=>m.box((-L+.05)*f,(trunk-.36)*f,s*W*.66*f,.12*f,.16*f,.34*f,0x8c1414))}
    m.box((-L-.01)*f,(trunk-.34)*f,0,.03*f,.14*f,.36*f,0xd9cf9c);
    if(taxi){m.as(MAT.lamp,()=>m.box(((b+c)/2)*f,roof*f,0,.26*f,.17*f,.72*f,0xe8e2c8));made(m,4,()=>{for(const s of [-1,1])for(let i=0;i<(fine?9:0);i++)m.box((-1.1+i*.24)*f,(mid-.16)*f,s*W*1.004*f,.12*f,.07*f,.012*f,0x1a1a1a)})}
    if(lit)m.as(MAT.glow,()=>{for(const s of [-1,1]){m.box((L-.02)*f,(mid-.25)*f,s*W*.62*f,.06*f,.13*f,.3*f,0xffefcb);m.box((-L)*f,(trunk-.35)*f,s*W*.66*f,.05*f,.14*f,.3*f,0xff2a18)}})
  }
  const yellow=t=>t===city.cabs[0];
  // A parked car, or one drawn with the ground.
  const realCar=(m,x,z,tint)=>{const at=m.n;auto(m,yellow(tint)?'sedan':pickOf(['sedan','suv','sedan','hatch','suv','van'],rough(x,z)),tint,.44,{taxi:yellow(tint),fine:false});for(let i=at;i<m.n;i+=STRIDE){m.raw[i]+=x;m.raw[i+1]+=.13;m.raw[i+2]+=z}};
  const box=(m,x,y,w,h,d,tint,kind=1,cap)=>made(m,kind,()=>m.box(x,y,0,w,h,d,tint,cap)),axle=(m,list,half,r=.5)=>{for(const x of list)for(const s of [-1,1])wheel(m,x,s*half,r,.5,10)};
  const realRides={
    sedan:(m,t)=>auto(m,'sedan',t,.5,{taxi:yellow(t)}),hatch:(m,t)=>auto(m,'hatch',t),suv:(m,t)=>auto(m,'suv',t,.5,{taxi:yellow(t)}),pickup:(m,t)=>auto(m,'pickup',t),van:(m,t)=>auto(m,'van',t),
    bus(m,t,lit){
      box(m,0,.22,5.6,.42,1.3,0xe4e6e7);box(m,0,.64,5.6,.12,1.305,t);box(m,0,.76,5.58,.56,1.26,0x11161a,2);box(m,0,1.32,5.6,.24,1.3,0xe4e6e7,1,0xcfd3d5);box(m,2.79,.5,.05,.86,1.18,0x11161a,2);for(let i=-4;i<5;i++)box(m,i*.62,.74,.05,.6,1.285,0x1b1f22,4);
      m.as(MAT.lamp,()=>m.box(2.8,1.36,0,.05,.16,.9,0xffb648));box(m,-1.5,1.56,1.5,.16,.9,0xb6babc,4);box(m,.9,1.56,.9,.12,.8,0xb6babc,4);axle(m,[-3.3,3.5],1.3);if(lit)m.as(MAT.lamp,()=>m.box(0,.9,0,5,.3,1.27,0xffe2ae))
    },
    box(m,t){box(m,-.62,.5,3,1.55,1.34,blend(t,0xf1efe8,.72),1,0xd5d5d0);box(m,-.62,.98,3.01,.3,1.35,t);box(m,0,.3,4,.2,1,0x232628,4);box(m,1.5,.3,1,.72,1.24,0xe6e4dd);box(m,1.42,1.02,.8,.52,1.16,0xe6e4dd);box(m,1.64,.98,.42,.44,1.18,0x12181c,2);axle(m,[-3,2.9],1.28)}
  };
  // White and blue, with a bar of lights. The lowest bit of the tint is the flash.
  realRides.police=(m,t,lit)=>{auto(m,'sedan',0xe4e6e8,.5);made(m,1,()=>{for(const s of [-1,1])m.box(0,.3,s*.462,1.7,.1,.012,0x1f4f9c)});m.box(-.16,.73,0,.16,.035,.62,0x1c1e20);m.as(MAT.glow,()=>{m.box(-.16,.765,-.17,.13,.06,.26,t&1?0xff2a1c:0x5a1512);m.box(-.16,.765,.17,.13,.06,.26,t&1?0x17306a:0x2f74ff)})};
  // A working boat or a ferry. Its length is about nine times `k`, and the wake is the map's own.
  function shell(m,L,W,low,high,tint,ends=1,sheer=.3){
    const n=10,at=i=>{const t=i/n*2-1,a=Math.abs(t),round_=t>0||ends===2?Math.sqrt(Math.max(0,1-Math.pow(a,ends===2?3.2:2.6))):1-.16*a*a;return [t*L/2,Math.max(.03,round_)*W/2,sheer*a*a*(t>0||ends===2?1:.25)]};
    for(let i=0;i<n;i++){const [x,w,s]=at(i),[X,V,S]=at(i+1);for(const z of [-1,1]){m.quad([x*.95,low,z*w*.8],[X*.95,low,z*V*.8],[X,high+S,z*V],[x,high+s,z*w],tint);m.quad([x,high+s,z*w],[X,high+S,z*V],[X,high+S+.12,z*V],[x,high+s+.12,z*w],blend(tint,0xffffff,.3))}m.quad([x,high+s,-w],[X,high+S,-V],[X,high+S,V],[x,high+s,w],0x7b756b)}
    const [x,w,s]=at(0);m.quad([x*.95,low,-w*.8],[x*.95,low,w*.8],[x,high+s,w],[x,high+s,-w],tint)
  }
  const sea=-2;
  function realBoat(m,k,tint){
    const red=tint>>16,blue=tint&255,y=sea;
    if(red>200&&blue<90&&k>=1){
      // The orange ferry: the same at both ends, two long decks of windows, a pilot house at each end.
      const L=15*k,W=4.1*k,o=0xa9561f,pale=0xb4722f,rows=recipeOf({open:'band',w:.86,h:.5,sill:.3,deep:.05,across:1,up:1,glass:0x1a242b,mirror:.22,skin:'metal',rough:.5,wear:.2,lit:.5,shop:0}),look={mat:MAT.ribbon,wall:o,roof:0x8d8f8d,trim:pale,bay:.55*k,floor:1.02*k,recipe:rows};
      made(m,1,()=>{shell(m,L,W*1.04,y-.1,y+.97*k,0x1d2836,2,.2*k)});
      const deck=(from,l,w,h,a)=>{const c=w*.28,p=[[-l/2,-w/2+c],[-l/2,w/2-c],[-l/2+c*1.6,w/2],[l/2-c*1.6,w/2],[l/2,w/2-c],[l/2,-w/2+c],[l/2-c*1.6,-w/2],[-l/2+c*1.6,-w/2]];prism(m,p,from,h,a)};
      deck(y+.97*k,L*.8,W*.86,1.03*k,look);deck(y+2*k,L*.78,W*.9,.95*k,look);deck(y+2.95*k,L*.84,W*.97,.1*k,{...look,mat:0,recipe:0,wall:pale});deck(y+3.05*k,L*.5,W*.6,.75*k,look);
      for(const s of [-1,1]){const at=m.n;prism(m,box4(0,0,1.3*k,1.7*k),y+3.05*k,.85*k,{...look,bay:.4*k,floor:.85*k});m.box(0,y+3.9*k,0,1.5*k,.08*k,1.9*k,pale);m.turn(at,s*L*.3,0,0);
        // The apron where the cars and the crowd get off, and the rail around the upper deck.
        m.box(s*L*.43,y+1.02*k,0,L*.07,.07*k,W*.5,0x4a4d50);m.box(s*L*.405,y+1.09*k,0,.08*k,.5*k,W*.44,0x2a2d30);
        // It follows the edge, which narrows to the end.
        const rim=[[3.95,1.9],[4.5,1.9],[5.1,1.53],[5.7,1.15],[6.2,.84],[6.2,0],[6.2,-.84],[5.7,-1.15],[5.1,-1.53],[4.5,-1.9],[3.95,-1.9]].map(([u,v])=>[s*u*k,v*k]);
        rim.forEach(([u,v],i)=>{m.box(u,y+3.15*k,v,.028*k,.4*k,.028*k,0xd9d6cc);if(i)for(const h of [.14,.27,.4])m.beam([rim[i-1][0],y+(3.15+h)*k,rim[i-1][1]],[u,y+(3.15+h)*k,v],(h===.4?.022:.011)*k,0xd9d6cc)})}
      // Lifeboats along the top, orange under white covers.
      for(const u of [-.13,0,.13])for(const s of [-1,1]){m.box(u*L,y+3.1*k,s*W*.37,.95*k,.24*k,.3*k,0xc9551a);m.box(u*L,y+3.34*k,s*W*.37,.85*k,.08*k,.24*k,0xe3e0d6)}
      made(m,1,()=>{for(const s of [-1,1]){m.drum(s*1.1*k,y+3.8*k,0,.42*k,1.3*k,o,.36*k,12);m.drum(s*1.1*k,y+5*k,0,.38*k,.22*k,0x17181a,.38*k,12)}});m.beam([0,y+3.8*k,0],[0,y+6*k,0],.07*k,0xd8d8d2)
    }else if(red>200){
      // A white excursion boat with open top deck.
      const L=9.4*k,W=2.7*k,glass=recipeOf({open:'band',w:.9,h:.56,sill:.26,deep:.03,across:1,up:1,glass:0x10181d,mirror:.3,skin:'metal',rough:.4,wear:.05,lit:.5,shop:0}),look={mat:MAT.ribbon,wall:0xdfe0dc,roof:0xb9bab6,trim:0xe9e9e4,bay:.5*k,floor:.8*k,recipe:glass};
      made(m,1,()=>shell(m,L,W,y-.1,y+.7*k,red>225?0xe4e5e2:0x23415c,1,.5*k));prism(m,box4(-.5*k,0,L*.64,W*.8),y+.7*k,.8*k,look);prism(m,box4(-.1*k,0,L*.34,W*.66),y+1.5*k,.7*k,look,{top:box4(-.3*k,0,L*.28,W*.6)});
      m.beam([-.4*k,y+2.2*k,0],[-.6*k,y+3.4*k,0],.06*k,0xdadada)
    }else{
      // A tug: high bow, low stern, a tall wheelhouse and black tires along the side.
      const L=7.4*k,W=2.8*k,look={mat:MAT.punched,wall:0xa5452c,roof:0x8a8c8a,trim:0xd9d4c6,bay:.5*k,floor:.9*k,recipe:recipeOf({w:.56,h:.5,sill:.34,deep:.04,across:1,up:1,skin:'metal',rough:.5,lit:.6,shop:0})};
      made(m,1,()=>shell(m,L,W,y-.1,y+.85*k,blend(tint,0x14181c,.45),1,.8*k));made(m,4,()=>{for(let i=0;i<5;i++)for(const s of [-1,1])m.drum(-L*.36+i*L*.17,y+.35*k,s*W*.5,.2*k,.34*k,0x141414,.2*k,7)});
      prism(m,box4(0,0,L*.46,W*.62),y+.85*k,.9*k,look);prism(m,box4(.5*k,0,1.5*k,W*.5),y+1.75*k,.9*k,{...look,wall:0xd9d4c6});m.box(.5*k,y+2.65*k,0,1.7*k,.1*k,W*.58,0xa5452c);made(m,1,()=>m.drum(-1*k,y+1.75*k,0,.36*k,1.5*k,0x1b1c1e,.3*k,10));m.beam([.3*k,y+2.7*k,0],[.3*k,y+4.3*k,0],.06*k,0xd8d8d2)
    }
  }
  // A street lamp with its arm over the road.
  function streetLamp(m,x,s,post,tint){m.drum(x,.1,s*2.5,.07,2.3,post,.045,6);m.beam([x,2.35,s*2.5],[x,2.62,s*1.75],.05,post);m.as(MAT.lamp,()=>m.box(x,2.56,s*1.62,.13,.06,.34,tint))}
  return {realTree,realCar,realRides,realBoat,streetLamp}
})();
// The taxi to ride behind.
rides.taxi={kind:'own',lights:0,long:2.4,wide:1,tall:.9,draw(m,t,lit){const at=m.n;realRides.sedan(m,cities.realistic.cabs[0],lit);for(let i=at;i<m.n;i+=STRIDE)for(let k=0;k<3;k++)m.raw[i+k]*=1.06;if(lit)m.as(MAT.glow,()=>{for(const s of [-1,1]){m.box(1.26,.27,s*.3,.04,.08,.18,0xffefcb);m.box(-1.27,.36,s*.33,.04,.08,.18,0xff2a18)}})}};
// Lane lines, crosswalks at every corner, a red bus lane on the avenue, and cars
// parked at the curb wherever nobody drives past.
function realStreets(m,plan,b,w,z1,z2,promenade,parked,rand){
  const white=0xaaa79d,yellow=0xb08a2c,mid=b.mid,crowd=Math.min(.6,1500/Math.max(1,plan.blocks.length*plan.rows*19)),bus=plan.cols>14;
  for(const s of [-1,1]){
    m.rect(mid,.116,s*.07,w-3.4,.045,yellow);for(let x=b.left+2.6;x<b.right-2;x+=2.3)m.rect(x,.116,s*.98,1,.05,white);
    if(bus)m.as(MAT.paving,()=>m.rect(mid,.106,s*1.42,w-3.2,.8,0x6e2f2a));
    for(let x=b.left+2.7;x<b.right-2.4;x+=1.45)if(rand()<crowd*(bus?.25:1))parked(x,s*1.84,pickOf(city.cabs,rand()),true)
  }
  for(let z=z1+2.4;z<z2-1.6;z+=2.3)m.rect(b.left,.1,z,.045,1,white);
  for(let j=-b.north;j<=b.south;j++){
    const z=rowLine(j),half=j?1.5:2.15;if(promenade(b.i,j))continue;
    for(const s of [-1,1]){for(let i=-2;i<=2;i++)m.rect(b.left+i*.52,.121,z+s*(half+.42),.24,.62,white);for(let i=-(j?2:3);i<=(j?2:3);i++)m.rect(b.left+s*1.84,.121,z+i*.55,.62,.25,white)}
    if(!j)continue;m.rect(mid,.1,z,w-4.6,.045,yellow);
    if(cellAt(plan,b.i,j)?.area===plan.park&&cellAt(plan,b.i,j-1)?.area===plan.park)continue;
    for(const s of [-1,1])for(let x=b.left+2.9;x<b.right-2.5;x+=1.45)if(rand()<crowd)parked(x,z+s*1.06,pickOf(city.cabs,rand()))
  }
}
// What stands in the harbor. Each project gets one of its own.
landmarks.keepsake=(m,x,z)=>{
  const seed=typeof projectName==='string'?projectName:'',kind=Math.floor(chance('keepsake'+seed)*3),r=randomStream(streetSeed('keepsake'+seed)),n=22,stone=0x9a938a;
  const rim=(k,y)=>Array.from({length:n},(_,i)=>{const a=-i/n*Math.PI*2,f=k*(1+.12*Math.sin(a*3)+.07*Math.sin(a*7+seed.length));return [x+Math.cos(a)*10*f,z+Math.sin(a)*8*f]});
  // An islet with a sea wall of boulders, a lawn and a few trees.
  prism(m,rim(1.06),-2.6,1.9,{mat:0,wall:0x6c675f,roof:0x6c675f,bay:3,floor:3},{top:rim(1)});prism(m,rim(.97),-.8,.7,{mat:0,wall:stone,roof:stone,bay:3,floor:3});m.as(MAT.paving,()=>prism(m,rim(.86),-.1,.06,{mat:MAT.paving,wall:0x4c6030,roof:null,bay:3,floor:3}));
  m.as(MAT.paving,()=>{const p=rim(.86);for(let i=1;i<n-1;i++)m.tri([p[0][0],-.03,p[0][1]],[p[i][0],-.03,p[i][1]],[p[i+1][0],-.03,p[i+1][1]],0x4c6030)});
  for(let i=0;i<64;i++){const a=i/64*6.283,k=1.03+.07*r(),s=.4+.55*r();m.as(MAT.roof,()=>m.drum(x+Math.cos(a)*10*k*(1+.1*Math.sin(a*3)),-2.3,z+Math.sin(a)*8*k*(1+.1*Math.sin(a*3)),s,.7+.8*r(),blend(0x5e5a53,0x8d877c,r()),s*.55,5))}
  for(let i=0;i<9;i++){const a=i*.7+2.1;tree(m,x+Math.cos(a)*7,z+Math.sin(a)*5.4,.8+.4*r(),false,-.05)}
  if(kind===0){
    // A lighthouse with its keeper's house.
    const white=0xcfcabd,red=0x8e3a2c;for(let i=0;i<5;i++)m.drum(x,i*3.1,z,2-.2*i,3.1,i%2?red:white,1.8-.2*i,20);m.drum(x,15.5,z,1.7,.22,0x3a3c3e,1.7,20);m.drum(x,15.7,z,.8,1.5,0x9fb4bb,.8,12);m.as(MAT.lamp,()=>m.drum(x,15.9,z,.4,1,0xffe3a4,.4,8));m.drum(x,17.2,z,1.05,1,0x3a3c3e,.06,12);for(let i=0;i<10;i++){const a=i*.628;m.box(x+Math.cos(a)*1.6,15.7,z+Math.sin(a)*1.6,.06,.6,.06,0x3a3c3e)}
    const look=skins.siding(r);block(m,x+4.3,-.03,z+.6,3.6,2.1,2.6,look);for(const s of [-1,1])m.as(MAT.roof,()=>m.quad([x+2.3,1.95,z+.6+s*1.6],[x+6.3,1.95,z+.6+s*1.6],[x+6.3,3.4,z+.6],[x+2.3,3.4,z+.6],0x54504c));for(const s of [-1,1])m.tri([x+4.3+s*1.8,2.05,z-.7],[x+4.3+s*1.8,2.05,z+1.9],[x+4.3+s*1.8,3.35,z+.6],look.wall);return []
  }
  if(kind===1){
    // A round fort of red stone around a tall column.
    const wall=0x8a5a45;const ringAt=(a,b,y,h,c)=>{for(let i=0;i<28;i++){const t=i*Math.PI/14,u=(i+1)*Math.PI/14,p=(k,q,v)=>[x+Math.cos(q)*k,v,z+Math.sin(q)*k];m.quad(p(a,t,y),p(a,u,y),p(a,u,y+h),p(a,t,y+h),c);m.quad(p(b,t,y),p(b,u,y),p(b,u,y+h),p(b,t,y+h),c);m.quad(p(a,t,y+h),p(a,u,y+h),p(b,u,y+h),p(b,t,y+h),blend(c,0xffffff,.15))}};
    ringAt(5.6,4.5,0,2.3,wall);ringAt(5.8,5.3,2.3,.3,0xa89a86);for(let i=0;i<14;i++){const a=i*.449;m.box(x+Math.cos(a)*5.55,.7,z+Math.sin(a)*5.55,.5,.7,.5,0x1b1a19)}
    m.box(x,0,z,2.6,1.6,2.6,0xb0a794);m.drum(x,1.6,z,.85,13,0xbdb4a1,.68,18);m.box(x,14.6,z,1.9,.5,1.9,0xbdb4a1);m.drum(x,15.1,z,.55,1,0xbdb4a1,.45,12);m.drum(x,16.1,z,.6,.7,0xc79a3a,.5,12);m.drum(x,16.8,z,.5,.6,0xc79a3a,.08,12);return []
  }
  // Two great arcs of steel that lean on each other.
  for(const s of [-1,1]){let was=null;for(let i=0;i<=22;i++){const t=i/22*Math.PI*.94,p=[x+Math.cos(t)*6*s,Math.sin(t)*15,z+s*Math.sin(t)*1.7];if(was)m.beam(was,p,.95-.55*i/22,0xa9afb1);was=p}}
  m.drum(x,0,z,2.4,.5,stone,2.2,20);return []
};
