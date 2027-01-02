'use strict';
// Everything that sends and receives in the realistic city. A file that publishes or
// subscribes carries a tall mast or a cell tower, and no two are alike. Other roofs
// carry small antennas and short cell towers, which only add variety and have no red
// light on top. Cell towers also stand in parks.
const antennas=(()=>{
  const near=(r,a,b)=>a+(b-a)*r(),pick=(r,list)=>list[Math.floor(r()*list.length)],made=(m,k,draw)=>{const was=m.recipe;m.recipe=Mesh.detailed?k:0;draw();m.recipe=was};
  const PAINT=1,STEEL=3,pole=0x8f9598,dark=0x3a3e42;
  // Two paints for a tower, in turn from the ground up, and one for what hangs on it.
  const coats=[[0xa82a1c,0xe2dfd6],[0xa82a1c,0xe2dfd6],[0xc4541c,0xe6e2d8],[0x8a9093,0x8a9093],[0xd0d1cd,0xd0d1cd],[0x2c3135,0x2c3135],[0x3f5a4b,0x3f5a4b],[0x3f5f7e,0x3f5f7e],[0x703a26,0x703a26],[0xc4961f,0x3a3d3f],[0x2f6d73,0xd8d8d0],[0x8c2f2a,0x8c2f2a]];
  const shells=[0xe4e4df,0xe4e4df,0xc9cdce,0xa8987a,0x767c81,0x46688c,0x474d4d,0xa3502f,0xc79a35,0x5f7d5c,0x8f3430,0x2f6f78];
  let quiet=false;
  // A flat board that looks along `a`, tipped down by `tip`, with its middle at c.
  function board(m,c,a,w,h,t,col,tip=0){
    const C=Math.cos(a),S=Math.sin(a),k=Math.cos(tip),q=Math.sin(tip),f=[C*k,-q,S*k],u=[C*q,k,S*q],s=[-S,0,C],at=(i,j,l)=>[0,1,2].map(n=>c[n]+s[n]*i*w/2+u[n]*j*h/2+f[n]*l*t/2),p=(l)=>[at(-1,-1,l),at(1,-1,l),at(1,1,l),at(-1,1,l)],A=p(1),B=p(-1);
    m.quad(...A,col);m.quad(...B,col,.7);for(let i=0;i<4;i++){const j=(i+1)%4;m.quad(A[i],A[j],B[j],B[i],col,.85)}
  }
  // A bowl or a drum that looks along `a`, tipped up by `up`. Each ring is [radius, how far forward].
  function turned(m,c,a,up,rings,col,n=10){
    const C=Math.cos(a),S=Math.sin(a),k=Math.cos(up),q=Math.sin(up),f=[C*k,q,S*k],u=[-C*q,k,-S*q],s=[-S,0,C],at=(r,o,i)=>{const t=i*2*Math.PI/n,x=Math.cos(t)*r,y=Math.sin(t)*r;return [0,1,2].map(j=>c[j]+s[j]*x+u[j]*y+f[j]*o)};
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const [r,o]=rings[j-1],[R,O]=rings[j],a1=at(r,o,i),a2=at(r,o,i+1),b1=at(R,O,i),b2=at(R,O,i+1);if(r>.001)m.tri(a1,a2,b2,col,.9);if(R>.001)m.tri(b2,b1,a1,col,1)}
    return f
  }
  const out=(c,a,d,y=0)=>[c[0]+Math.cos(a)*d,c[1]+y,c[2]+Math.sin(a)*d];
  // The kinds. Each stands on or hangs from the point c, looks along `a`, and is about k tall.
  const kinds={
    // One straight rod that reaches every way.
    omni(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.06,k*.22,dark,.06,6);made(m,PAINT,()=>m.drum(c[0],c[1]+k*.22,c[2],.055,k*.78,tint,.045,6))},
    // A boom with rods across it, as for television.
    yagi(m,c,a,k,tint){
      const top=[c[0],c[1]+k,c[2]],s=a+Math.PI/2,L=.95;m.beam(c,top,.06,pole);made(m,STEEL,()=>{m.beam(out(top,a,-L*.45),out(top,a,L*.9),.045,tint);for(let i=0;i<6;i++){const q=out(top,a,-L*.42+i*L*.25),w=.44-i*.045;m.beam(out(q,s,-w),out(q,s,w),.032,tint)}})
    },
    // A tall panel on a pole, with the radio behind it.
    panel(m,c,a,k,tint){m.beam(c,[c[0],c[1]+k,c[2]],.07,pole);const y=k*.62;made(m,PAINT,()=>board(m,out(c,a,.16,y),a,.26,k*.7,.1,tint,.07));board(m,out(c,a,-.13,y*.8),a,.2,.32,.13,0xb9bcba)},
    // Three panels that share the circle between them.
    sectors(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.05,k,pole,.05,6);for(let i=0;i<3;i++){const b=a+i*Math.PI*2/3;m.beam([c[0],c[1]+k*.72,c[2]],out(c,b,.3,k*.72),.04,pole);made(m,PAINT,()=>board(m,out(c,b,.34,k*.66),b,.24,k*.62,.09,tint,.06))}},
    // A wide flat box whose face is full of small elements.
    mimo(m,c,a,k,tint){
      m.beam(c,[c[0],c[1]+k,c[2]],.08,pole);const y=k*.68,C=out(c,a,.2,y),s=a+Math.PI/2;made(m,PAINT,()=>board(m,C,a,.58,.74,.16,tint));
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){const p=out(out(C,a,.086),s,(i-1.5)*.13,(j-1.5)*.16),u=.035,v=.05;const q=(x,z)=>[p[0]-Math.sin(a)*x,p[1]+z,p[2]+Math.cos(a)*x];m.quad(q(-u,-v),q(u,-v),q(u,v),q(-u,v),0x80868a)}
      for(const i of [-.15,0,.15])m.beam(out(C,s,i,-.36),[c[0],c[1]+.05,c[2]],.03,0x17181a)
    },
    // A deep drum with a cover, aimed at another tower.
    microwave(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.06,k,pole,.06,6);const R=Math.min(.46,k*.36);made(m,PAINT,()=>turned(m,out(c,a,.08,k*.68),a,0,[[R*.4,0],[R,.12],[R,.34],[0,.4]],tint,12))},
    // An open bowl that looks at the sky, its feed held out on arms.
    dish(m,c,a,k,tint){
      const R=Math.min(.72,k*.5),up=.6,y=Math.max(R*.8,k*.55),C=out(c,a,0,y);m.drum(c[0],c[1],c[2],.1,y,pole,.07,6);let f;made(m,STEEL,()=>{f=turned(m,C,a,up,[[0,0],[R*.55,R*.09],[R,R*.3]],tint,14)});
      const tip=C.map((v,i)=>v+f[i]*R*.95);for(const s of [-1,1])m.beam(out(C,a+s*Math.PI/2,R*.85,R*.1),tip,.03,dark);m.box(tip[0],tip[1]-.05,tip[2],.11,.11,.11,0xd7d8d5)
    },
    // A coil around a rod.
    helix(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.09,.14,dark,.09,6);m.beam(c,[c[0],c[1]+k*.95,c[2]],.035,0xd9dbd8);const n=22,at=i=>[c[0]+Math.cos(a+i*1.05)*.15,c[1]+.16+(k-.2)*i/n,c[2]+Math.sin(a+i*1.05)*.15];made(m,STEEL,()=>{for(let i=0;i<n;i++)m.beam(at(i),at(i+1),.034,tint)})},
    // Crossbars on a pole, one over the other.
    dipole(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.05,k,pole,.04,6);made(m,STEEL,()=>{for(const f of k>1.5?[.62,.8,.98]:[.97]){const q=[c[0],c[1]+k*f,c[2]];m.beam(out(q,a,-.5),out(q,a,.5),.045,tint);m.box(q[0],q[1]-.05,q[2],.11,.1,.11,dark)}})},
    // Small gold patches on a board.
    patch(m,c,a,k){m.beam(c,[c[0],c[1]+k*.7,c[2]],.06,pole);const C=out(c,a,.05,k*.72);board(m,C,a,.52,.42,.04,0x8c8468,-.5);made(m,STEEL,()=>{for(const s of [-1,1])board(m,out(C,a+Math.PI/2,s*.12),a,.18,.3,.07,0xc89a4c,-.5)})},
    // A can on a pole, for one street.
    smallcell(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.05,k*.55,pole,.05,6);made(m,PAINT,()=>{m.drum(c[0],c[1]+k*.5,c[2],.15,k*.42,tint,.15,10);m.drum(c[0],c[1]+k*.92,c[2],.15,k*.08,tint,.05,10)});board(m,out(c,a,.2,k*.42),a,.16,.26,.1,0xa7abab)},
    // A little dome that tells the time from space.
    gps(m,c,a,k,tint){m.drum(c[0],c[1],c[2],.04,.34,pole,.04,6);made(m,PAINT,()=>{m.drum(c[0],c[1]+.34,c[2],.15,.07,tint,.16,10);m.drum(c[0],c[1]+.41,c[2],.16,.1,tint,.05,10)})},
    // Thin whips of different lengths on one rail.
    whips(m,c,a,k,tint){const s=a+Math.PI/2;m.beam(out(c,s,-.55,.3),out(c,s,.55,.3),.05,dark);for(let i=0;i<4;i++){const q=out(c,s,-.5+i*.33);m.beam(q,[q[0],q[1]+k*(.55+.45*Math.abs(Math.sin(i*2.3+a))),q[2]],.035,i%2?tint:0xd9dbd8)}},
  };
  // Makes what was drawn since `from` larger or smaller around the point c.
  const shrink=(m,from,c,k,wide=k)=>{for(let i=from;i<m.n;i+=STRIDE){m.raw[i]=c[0]+(m.raw[i]-c[0])*wide;m.raw[i+1]=c[1]+(m.raw[i+1]-c[1])*k;m.raw[i+2]=c[2]+(m.raw[i+2]-c[2])*wide}};
  const names=Object.keys(kinds),beacon=(m,x,y,z,k=.13)=>quiet||m.as(MAT.glow,()=>m.drum(x,y,z,k,k*1.7,0xff4a34,k,6));
  // An open frame of `n` legs that narrows from a to b, painted in two colors by turns.
  function lattice(m,x,y,z,h,a,b,n,steps,coat,w=.1){
    const at=(f,i)=>{const t=i*2*Math.PI/n+Math.PI/4,r=a+(b-a)*f;return [x+Math.cos(t)*r,y+h*f,z+Math.sin(t)*r]};
    for(let s=0;s<steps;s++){const f=s/steps,g=(s+1)/steps,c=coat[Math.floor(s*7/steps)%2];for(let i=0;i<n;i++){m.beam(at(f,i),at(g,i),w,c);m.beam(at(g,i),at(g,i+1),w*.6,c);m.beam(at(f,i+s%2),at(g,i+1-s%2),w*.55,c)}}
  }
  // What a cell tower carries at one height: panels on three sides, and the radios behind.
  function crown(m,x,y,z,R,a,tint,per,k){
    for(let i=0;i<3;i++){
      const b=a+i*Math.PI*2/3,c=[x,y,z],mid=out(c,b,R),s=b+Math.PI/2,w=R*.82;for(const h of [-.3,.3])m.beam(out(mid,s,-w,h*k),out(mid,s,w,h*k),.05,pole);m.beam(c,mid,.07,pole);
      for(let j=0;j<per;j++){const q=out(mid,s,per>1?(j/(per-1)-.5)*1.75*w:0);made(m,PAINT,()=>board(m,out(q,b,.1),b,.22,1.15*k,.1,tint,.05));if(j%2===0)board(m,out(q,b,-.1,-.12),b,.17,.3*k,.12,0xa9adac)}
    }
  }
  const platform=(m,x,y,z,R)=>{m.drum(x,y,z,R,.07,0x777c7e,R,12);for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI/3,p=[x+Math.cos(a)*R,y,z+Math.sin(a)*R],q=[x+Math.cos(b)*R,y+.42,z+Math.sin(b)*R];m.beam(p,[p[0],y+.42,p[2]],.04,pole);m.beam([p[0],y+.42,p[2]],q,.04,pole)}};
  // Dishes, drums and boxes at odd heights on a tower, and something at its foot.
  function hang(m,r,x,y,z,h,wide,tint,n){
    for(let i=0;i<n;i++){const f=near(r,.25,.74),a=r()*6.283,c=out([x,y+h*f,z],a,wide(f));if(r()<.6)made(m,PAINT,()=>turned(m,c,a,0,[[.1,0],[.36,.1],[.36,.3],[0,.35]],pick(r,shells),12));else made(m,STEEL,()=>turned(m,c,a,.08,[[0,.05],[.28,.1],[.5,.24]],tint,12))}
    m.box(x+.95,y,z+.7,.7,.62,.5,pick(r,[0xb7b9b4,0x8e938e,0x6d7a6b]),0x8a8d8a);kinds.gps(m,[x+.95,y+.62,z+.7],0,.5,0xe6e6e1)
  }
  // The tall ones, each about h high and never wider than 1.5 from its middle.
  const towers={
    lattice(m,r,x,y,z,h,coat,tint){const a=near(r,.95,1.3);lattice(m,x,y,z,h*.88,a,.2,r()<.5?3:4,6,coat);m.beam([x,y+h*.88,z],[x,y+h,z],.09,coat[1]);hang(m,r,x,y,z,h*.88,f=>a+(.2-a)*f,tint,3);beacon(m,x,y+h-.05,z)},
    cell(m,r,x,y,z,h,coat,tint){const a=near(r,.85,1.15),n=r()<.6?3:4,t=r()*6.283;lattice(m,x,y,z,h*.9,a,.3,n,6,coat);crown(m,x,y+h*.86,z,.72,t,tint,3,1);if(r()<.6)crown(m,x,y+h*.67,z,.74,t+.5,pick(r,shells),2,.85);hang(m,r,x,y,z,h*.6,f=>a+(.5-a)*f,tint,2);kinds.omni(m,[x,y+h*.9,z],0,h*.1,tint);beacon(m,x+.22,y+h*.9,z,.1)},
    monopole(m,r,x,y,z,h,coat,tint){const t=r()*6.283;made(m,PAINT,()=>{for(let i=0;i<4;i++)m.drum(x,y+h*.92*i/4,z,.3-.045*i,h*.23,coat[i%2],.3-.045*(i+1),10)});platform(m,x,y+h*.82,z,.62);crown(m,x,y+h*.89,z,.74,t,tint,3,1);if(r()<.55){platform(m,x,y+h*.58,z,.6);crown(m,x,y+h*.65,z,.72,t+1,pick(r,shells),2,.9)}hang(m,r,x,y,z,h*.5,()=>.25,tint,1+Math.floor(r()*2));beacon(m,x,y+h*.95,z)},
    guyed(m,r,x,y,z,h,coat,tint){lattice(m,x,y,z,h*.9,.2,.2,3,10,coat,.07);for(const f of [.45,.85])for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.3;m.beam([x,y+h*f,z],out([x,y,z],a,1.45),.028,0x6d7274)}for(let i=0;i<3;i++){const q=out([x,y,z],i*Math.PI*2/3+.3,1.45);m.box(q[0],y,q[2],.22,.16,.22,0x85837d)}kinds.dipole(m,[x,y+h*.86,z],r()*3,h*.13,tint);hang(m,r,x,y,z,h*.8,()=>.2,tint,2);beacon(m,x,y+h*.99,z,.1)},
    // For radio and television: rings of bars around a tube, as on the tallest towers.
    broadcast(m,r,x,y,z,h,coat,tint){made(m,PAINT,()=>{m.drum(x,y,z,.62,h*.16,coat[0],.5,12);m.drum(x,y+h*.16,z,.34,h*.4,coat[1],.3,10);m.drum(x,y+h*.56,z,.22,h*.26,coat[0],.17,8);m.drum(x,y+h*.82,z,.09,h*.18,coat[1],.03,6)});for(let i=0;i<6;i++){const q=[x,y+h*(.2+i*.055),z];for(let j=0;j<4;j++){const a=j*Math.PI/2+i*.4,p=out(q,a,.62);m.beam(out(q,a,.3),p,.04,pole);made(m,STEEL,()=>m.beam([p[0],p[1]-.2,p[2]],[p[0],p[1]+.2,p[2]],.07,tint))}}for(let i=0;i<4;i++)board(m,out([x,y+h*.68,z],i*Math.PI/2,.28),i*Math.PI/2,.3,h*.2,.09,tint);beacon(m,x+.5,y+h*.16,z,.1);beacon(m,x,y+h-.1,z)},
    needle(m,r,x,y,z,h,coat,tint){const n=5;made(m,STEEL,()=>{for(let i=0;i<n;i++)m.drum(x,y+h*i/n,z,.42*(1-i/n)+.05,h/n,coat[i%2],.42*(1-(i+1)/n)+.03,10)});for(let i=1;i<n;i++){const R=.42*(1-i/n)+.24;m.drum(x,y+h*i/n,z,R,.1,tint,R,12)}for(let i=0;i<3;i++){const a=i*2.1+r();kinds.panel(m,out([x,y,z],a,.95),a,near(r,1.4,2.2),pick(r,shells))}beacon(m,x,y+h-.15,z,.11)},
    // A cell tower dressed up as a pine.
    pine(m,r,x,y,z,h,coat,tint){m.drum(x,y,z,.26,h*.95,0x6a5138,.13,10);crown(m,x,y+h*.8,z,.5,r()*6,0x4d6145,2,.9);const green=pick(r,[0x3c5430,0x466038,0x35502f]);for(let i=0;i<30;i++){const f=.34+.64*i/30,a=i*2.4,L=1.4*(1.06-f)+.42,p=[x,y+h*f,z],q=out(p,a,L,.12);m.beam(p,q,.05,0x6a5138);for(const s of [-1,1]){const e=out(out(p,a,L*.45,.1),a+s*1.57,.3),g=out(p,a,L*1.08,-.12);m.tri(out(p,a,.14,.16),e,g,green);m.tri(out(p,a,.2,-.08),g,e,green,.8)}}beacon(m,x,y+h*.95,z,.09)}
  };
  const tall=Object.keys(towers);
  // The mast of a file that publishes or subscribes, on a low house for its machines.
  function mast(m,seed,x,z,w,h){
    const r=randomStream(seed*48271+11);r();r();const k=clamp(w/7.5,.5,.85),y=.24+h,kind=weighted([['lattice',3],['cell',5],['monopole',4],['guyed',3],['broadcast',3],['needle',2],['pine',1]],r());
    m.box(x,y,z,3.2*k,.5,3.2*k,pick(r,[0x5d5853,0x77797a,0x8d8a82,0x4d5256]),0x77726c);towers[kind](m,r,x,y+.5,z,near(r,8.6,10.6),pick(r,coats),pick(r,shells));return kind
  }
  // Small ones at the corners of a roof. They keep clear of signs and service colors.
  function dress(m,lot,rich,start){
    const D=lot.design,d=m.deck,r=randomStream(D.seed*69621+5);r();r();if(!d||lot.services?.length||lot.file.style==='Observer'||(m.n-start)/STRIDE/3>5000)return;
    const top=lot.body+D.crown+2.3,tint=()=>pick(r,shells);
    if(D.type==='house'){if(r()<.5){const c=[d.x,d.y,d.z-d.d*.5],k=Math.min(near(r,2.7,3.3),top-d.y);kinds[pick(r,['yagi','yagi','dish','whips'])](m,c,r()*6.283,k,pick(r,[0xb9bdbf,0x8f9598,0xd9dbd8]))}return}
    if(!['flat','plant'].includes(D.top)||d.pts||d.w<1.6||d.d<1.6||r()>(lot.body>24?.85:lot.body>11?.7:.5))return;
    const wall=.3,K=lot.body>24?2:lot.body>11?1.55:1.15,corners=[[-1,-1],[1,-1],[-1,1],[1,1]].filter(([,j])=>!lot.title||j<0),turn=Math.floor(r()*4),n=Math.min(corners.length,1+Math.floor(r()*(rich?3.4:2)));
    // One company's panels are often on every corner of a roof. Otherwise each is another kind.
    const same=r()<.3?pick(r,['panel','sectors','mimo']):null,shell=tint();
    for(let i=0;i<n;i++){
      const [s,t]=corners[(i+turn)%corners.length],kind=same||pick(r,names),inset=Math.min((kind==='dish'||kind==='yagi'||kind==='whips'||kind==='dipole'?.9:.48)*K,d.w/2,d.d/2),c=[d.x+s*Math.max(0,d.w/2-inset),d.y+(wall>.3?wall:0),d.z+t*Math.max(0,d.d/2-inset)];
      // A short cell tower on some of the higher roofs.
      if(!i&&lot.body>14&&d.w>3.4&&d.d>3.4&&r()<.24){const q=[d.x+s*(d.w/2-1.6),d.y,d.z+t*(d.d/2-1.6)];quiet=true;const at=m.n,h=near(r,8,10),f=Math.min(1,near(r,4.6,6)/h,(top-d.y)/h);towers[pick(r,['cell','monopole','lattice','needle','cell'])](m,r,...q,h,pick(r,coats),shell);quiet=false;shrink(m,at,q,f,Math.max(f,.8));continue}
      const at=m.n,k=Math.min({omni:near(r,1.4,3),yagi:near(r,1.3,2.4),dish:near(r,1.1,1.6),whips:near(r,1.6,3.2),dipole:near(r,1.3,2.6),helix:near(r,1.2,2),gps:.5}[kind]||near(r,1.2,1.9),(top-d.y)/K-.12);
      if(k>.4)kinds[kind](m,c,same?Math.atan2(t,s):r()*6.283,k,same?shell:tint());shrink(m,at,c,K)
    }
  }
  // On the ground, behind a fence, among trees.
  function onGround(m,seed,x,z,y=.25){
    const r=randomStream(seed*16807+3);r();r();const kind=pick(r,['cell','cell','monopole','monopole','pine','guyed','lattice']);
    m.as(MAT.paving,()=>m.box(x,y-.06,z,3.1,.1,3.1,0x8d8b84));for(const s of [-1,1]){for(const h of [.35,.8]){m.beam([x-1.5,y+h,z+s*1.5],[x+1.5,y+h,z+s*1.5],.03,0x6f7476);m.beam([x+s*1.5,y+h,z-1.5],[x+s*1.5,y+h,z+1.5],.03,0x6f7476)}for(const t of [-1,0,1]){m.beam([x+t*1.5,y,z+s*1.5],[x+t*1.5,y+.85,z+s*1.5],.05,0x6f7476);if(!t)m.beam([x+s*1.5,y,z],[x+s*1.5,y+.85,z],.05,0x6f7476)}}
    towers[kind](m,r,x,y,z,near(r,9,13),pick(r,coats),pick(r,shells));return kind
  }
  return {kinds,towers,mast,dress,onGround}
})();
