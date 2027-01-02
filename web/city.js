'use strict';
// Right-handed world, Y up. Both rendering paths use the same triangle meshes.
const V=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
function rgb(col,k=1){return [col>>16,(col>>8)&255,col&255].map(v=>Math.round(Math.min(255,v*k)))}
// Surface kinds. The first six after plain are window patterns, drawn per pixel.
const MAT={plain:0,punched:1,piers:2,curtain:3,bronze:4,ribbon:5,loft:6,roof:7,water:8,glow:9,leaf:10,paving:11,foam:12,sign:13,lamp:14,shimmer:15,screen:73};// signs keep their color at night, lamps light up, shimmer is their light on water and screen is a moving picture
const STRIDE=8;// x y z, red with the surface kind above it, green, blue, and a position on the wall
class Mesh{
  // Without WebGL there is no light, so shading is painted into the colors.
  static baked=true;
  // In a realistic city a wall also carries its recipe and the number of its
  // building, above green and blue. See facades.js.
  static detailed=false;
  constructor(raw){this.raw=raw||new Float32Array(1<<15);this.n=0;this.mat=0;this.cover=null;this.recipe=0;this.own=0}
  tri(a,b,c,col,k=1,uv=null){
    if(this.n+24>this.raw.length){const next=new Float32Array(this.raw.length*2);next.set(this.raw);this.raw=next}
    // WebGL shades the triangle itself. Avoid an array and three rounding
    // operations per triangle on the hardware path.
    let r=col>>16,g=(col>>8)&255,v=col&255;
    if(Mesh.baked&&k!==1){
      r=Math.round(Math.min(255,r*k));
      g=Math.round(Math.min(255,g*k));
      v=Math.round(Math.min(255,v*k));
    }
    g+=256*this.recipe;v+=256*this.own;
    const R=r+256*this.mat,o=this.raw;
    let n=this.n;
    for(let i=0;i<3;i++){const p=i?i===1?b:c:a;o[n++]=p[0];o[n++]=p[1];o[n++]=p[2];o[n++]=R;o[n++]=g;o[n++]=v;o[n++]=uv?uv[i*2]:0;o[n++]=uv?uv[i*2+1]:0}
    this.n=n
  }
  quad(a,b,c,d,col,k=1){this.tri(a,b,c,col,k);this.tri(c,d,a,col,k)}
  // A wall. Its position runs across in window bays and up in floors.
  panel(a,b,c,d,col,k,cols,v0,v1){this.tri(a,b,c,col,k,[0,v0,cols,v0,cols,v1]);this.tri(c,d,a,col,k,[cols,v1,0,v1,0,v0])}
  as(mat,make){const was=this.mat;this.mat=mat;make(this);this.mat=was}
  rect(x,y,z,w,d,col){
    let l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2;
    this.quad([l,y,b],[l,y,t],[r,y,t],[r,y,b],col)
  }
  box(x,y,z,w,h,d,col,cap,base=false){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,f=y+h;
    const p=[a,y,c],q=[a,y,e],r=[b,y,e],s=[b,y,c],P=[a,f,c],Q=[a,f,e],R=[b,f,e],S=[b,f,c];
    this.quad(q,r,R,Q,col,.96);this.quad(s,p,P,S,col,.67);
    this.quad(p,q,Q,P,col,.78);this.quad(r,s,S,R,col,.65);
    this.quad(Q,R,S,P,cap||col,cap?1:1.13);
    if(base)this.quad(p,s,r,q,col,.58);
  }
  beam(a,b,w,col){
    const d=norm(sub(b,a)),u=mul(norm(cross(d,Math.abs(d[1])>.94?[1,0,0]:[0,1,0])),w/2),v=cross(u,d);
    const sides=[add(u,v),sub(v,u),mul(add(u,v),-1),sub(u,v)];
    for(let i=0;i<4;i++){const p=sides[i],q=sides[(i+1)%4];this.quad(add(a,p),add(a,q),add(b,q),add(b,p),col,[1,.79,.68,1.04][i])}
  }
  drum(x,y,z,r,h,col,top=r,n=8){
    let p=[x+r,y,z],q=[x+top,y+h,z];
    for(let i=1;i<=n;i++){
      const t=i*2*Math.PI/n,a=Math.cos(t),b=Math.sin(t);
      let P=[x+a*r,y,z+b*r],Q=[x+a*top,y+h,z+b*top];
      this.quad(p,P,Q,q,col,.84+b*.14-a*.055);if(top)this.tri([x,y+h,z],q,Q,col,1.14);
      p=P;q=Q;
    }
  }
  // Reshape everything drawn since `start`.
  bend(start,to){for(let i=start;i<this.n;i+=STRIDE){const p=to(this.raw[i],this.raw[i+2]);this.raw[i]=p[0];this.raw[i+2]=p[1]}}
  turn(start,x,z,angle=0,sx=1,sz=1){const c=Math.cos(angle),s=Math.sin(angle);this.bend(start,(u,v)=>[x+u*sx*c-v*sz*s,z+u*sx*s+v*sz*c])}
  done(){this.buffer=this.raw.slice(0,this.n);this.raw=null;return this}
}
const C={road:0x475566,path:0xd6d6c8,kerb:0xeceada,park:0x85b956,rail:0x364f62,red:0xe4583b,white:0xfff7e9,yellow:0xffb52d,blue:0x30bbcb,glass:0x357899,water:0x458faa,ink:0x233d53};
const stateColors={changed:0xfa9d2c,retired:0xef8e34,added:0x17cc99,rebuilt:0x0ac59a,deleted:0xea6744};
function colorHex(val){return '#'+val.toString(16).padStart(6,'0')}
function ring(m,x,y,z,w,d,c,s=.26){
  for(let a of [-1,1]){m.box(x+a*w/2,y,z,s,s,d,c);m.box(x,y,z+a*d/2,w,s,s,c)}
}
function interior(m,x,z){
  const y=.3;
  m.box(x,y,z,11.8,.35,10.7,0xb39979,0xf0d4ad);
  for(let j=-4;j<=4;j++)m.rect(x,.665,z+j,11.8,.028,0xc5a077);
  for(let side of [-1,1]){
    m.box(x+side*5.78,.65,z,.28,1.64,10.65,0x81b6bf,0xf8fcf1);
    m.box(x,.65,z+side*5.24,11.8,side>0?.54:2.4,.29,0x6c939f,0xf8fcf1);
  }
  for(let j=-4;j<=4;j+=2)m.box(x+j,.92,z-5.03,1.54,1.73,.17,0x345c78,0xadddef);
  for(let k of [-1,1]){
    m.box(x,.68,z+k*3.14,.2,2.35,4.1,0xdad1b8,0xffffff);
    m.box(x+k*4.15,.68,z,3.5,2.1,.19,0xc6c4ad,0xffffff);
    for(let r of [-1,1]){
      const u=x+k*2.95,v=z+r*2.56;
      m.rect(u,.69,v,3.6,3.8,r===k?0x518790:0xbab8a6);
      for(let a of [-1.13,1.13])m.box(u+a,.72,v,.17,.92,1.3,C.ink);
      m.box(u,1.6,v,2.86,.16,1.55,0xa46746,0xf5ecd1);
      m.box(u,1.77,v-.24,.15,.42,.15,C.ink);
      m.box(u,2.04,v-.24,1.26,.84,.16,C.ink);
      m.box(u,2.12,v-.145,1.12,.67,.04,0x62d9dc);
      m.box(u,1.77,v+.35,.82,.06,.33,C.rail);
      m.drum(u+.92,1.78,v+.22,.13,.26,C.red);
      m.box(u,.96,v+1.32,1.17,.35,1,C.ink);m.box(u,1.3,v+1.8,1.23,1.03,.2,0x2e6d81);
      m.box(u,1.3,v+1.21,.75,.8,.5,k>0?C.red:C.blue);
      m.drum(u,2.06,v+1.19,.34,.55,0xcb8761);m.drum(u,2.52,v+1.19,.38,.22,0x57362e);
      m.drum(x+5*k,.68,z+r*4.5,.36,.6,0xd66939,.5);
      m.drum(x+5*k,1.24,z+r*4.5,.56,1,0x4b9c59,.29);
    }
  }
  ring(m,x,.67,z,12,10.88,C.yellow,.23);
}
function demolition(m,x,z){
  m.rect(x,.29,z,11.7,11.7,0xbb9872);
  for(let i=0;i<15;i++)m.box(x-4.2+(i*37%84)*.1,.29,z-4+i*23%9,1.1,i%3*.44+.46,1.36,[0x9d7e69,0x9ba5a3,0xd99b70][i%3]);
  for(let i=-1;i<=1;i++)m.box(x+i*4,.3,z+5.5,2.8,.55,.4,C.red,C.white);
  const a=x+3,b=z-3;
  for(let side of [-1,1])m.box(a+side*.65,.3,b,.21,12,.42,C.yellow);
  for(let i=0;i<9;i++)m.beam([a-.61,.4+i*1.28,b],[a+.61,1.7+i*1.28,b],.16,C.yellow);
  m.box(a-2,12,b,14,.7,1.1,0xffb52d);m.box(a+.2,11,b+1,1.64,1.57,1.2,C.glass,C.yellow);
  m.box(x-3,5,z-3,.09,7,.09,C.rail);
}
function car(m,x,z,tint){
  if(city.carriage){city.carriage(m,x,z,tint);return}
  if(city.real){realCar(m,x,z,tint);return}
  m.box(x,.2,z,2.3,.5,1.05,tint);
  m.box(x-.1,.7,z,1.3,.42,.92,C.ink,tint);
  if(tint===city.cabs[0])m.box(x-.1,1.12,z,.4,.14,.26,C.white);
}
// Hull, decks and a widening wake. Heading is an angle on the water.
function boat(m,x,z,k,turn=0,tint=0xd9792f){
  const start=m.n;
  if(city.real)realBoat(m,k,tint);else{
  m.box(0,-2.06,0,9*k,k*.95,3*k,tint,C.white);m.tri([4.5*k,-1.15*k,-1.5*k],[4.5*k,-1.15*k,1.5*k],[6.4*k,-1.05*k,0],tint);
  m.tri([4.5*k,-2.06,1.5*k],[6.4*k,-1.05*k,0],[4.5*k,-1.12*k,1.5*k],tint);m.tri([4.5*k,-2.06,-1.5*k],[4.5*k,-1.12*k,-1.5*k],[6.4*k,-1.05*k,0],tint,.8);
  m.box(-.3*k,-2.06+k*.95,0,6.6*k,k*.85,2.4*k,0xe9e4d8,C.white);m.box(-.3*k,-2.06+k*1.1,0,6.7*k,k*.42,2.44*k,0x2f3d48);
  m.box(.7*k,-2.06+k*1.8,0,3*k,k*.7,1.9*k,0xe9e4d8,C.white);m.box(-1.6*k,-2.06+k*1.8,0,.8*k,1.1*k,.8*k,0x33383d)
  }
  if(!Mesh.baked)m.as(MAT.foam,()=>{
    for(let i=0;i<9;i++){
      const big=city.real&&k>=1,a=i/9,b=(i+1)/9,u=-3*k-a*46*k,v=-3*k-b*46*k,wide=big?2.1:1.2,p=(wide+a*5.4)*k,q=(wide+b*5.4)*k;
      m.panel([u,-1.93,-p],[u,-1.93,p],[v,-1.93,q],[v,-1.93,-q],C.white,1,1,0,1);
      for(let j=m.n-48;j<m.n;j+=8){m.raw[j+6]=(-m.raw[j]-3*k)/(46*k);if(city.real)m.raw[j+7]=m.raw[j+2]>0?1:0}
    }
  });
  m.turn(start,x,z,turn)
}
