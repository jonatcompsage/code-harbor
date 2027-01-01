'use strict';
// Bridges carry API calls. The thick one carries prompts to the model provider.
const steel={read:0x3d8f86,write:0xc9ab84,stream:0xe9edee};// landings only
// Build along X from the origin, then turn and move the result into place.
function between(m,[x1,z1],[x2,z2],make){
  const start=m.n;make(Math.hypot(x2-x1,z2-z1)||1);
  m.turn(start,x1,z1,Math.atan2(z2-z1,x2-x1))
}
function shifted(m,dx,dz,make){const start=m.n;make();if(dx||dz)m.turn(start,dx,dz)}
// The line of a bridge from shore to shore, as [x, z, height]. It rises toward
// the middle and may swing a little to one side.
function spanPoint(s,t){
  const {a,b}=s,u=b[0]-a[0],v=b[1]-a[1],L=Math.hypot(u,v)||1,q=4*t*(1-t),off=(s.curve||0)*q;
  return [a[0]+u*t-v/L*off,a[1]+v*t+u/L*off,(s.lift||0)*Math.min(1,q*1.25)**.8]
}
const spanLine=(s,n=16)=>Array.from({length:n+1},(_,i)=>spanPoint(s,i/n));

// Shared parts. Everything is drawn along X with the road at height 0, then
// raised and curved together. Piers keep their feet in the water.
function road(m,L,w,{rail=0x5b6167,depth=.7,deck=0x4b5157,top=0x4a4f55,truss=0,band=null}={}){
  const e=w/2,n=Math.max(8,Math.round(L/5)),k=L/n;
  for(let i=0;i<n;i++){
    const x=(i+.5)*k;
    m.box(x,.22-depth,0,k+.01,depth,w,deck,top);
    for(const s of [-1,1]){m.box(x,.2,s*(e-.1),k+.01,.5,.18,rail);if(band!=null)m.box(x,-depth-.02,s*(e+.03),k+.01,.34,.1,band)}
    if(i%2)m.rect(x,.262,0,2.1,.15,0xe6c56a);
    if(truss)for(const s of [-1,1]){
      m.beam([i*k,-depth-truss,s*(e-.2)],[(i+1)*k,-depth-truss,s*(e-.2)],.24,rail);
      m.beam([i*k,i%2?-depth:-depth-truss,s*(e-.2)],[(i+1)*k,i%2?-depth-truss:-depth,s*(e-.2)],.2,rail)
    }
  }
}
// A cable through a height function, with hangers down to the road.
function cable(m,x1,x2,y,z,{n=24,w=.24,tint=0x50575e,hang=0,hangTint=0x6d7479,foot=.5}={}){
  const k=(x2-x1)/n;
  for(let i=0;i<n;i++){
    const x=x1+i*k;m.beam([x,y(x),z],[x+k,y(x+k),z],w,tint);
    if(hang&&i&&i%hang===0&&y(x)>foot+.8)m.box(x,foot,z,.1,y(x)-foot,.1,hangTint)
  }
}
// Lights that show at night: a string along a cable, and red ones on a tower.
const bulbs=(m,x1,x2,y,z,tint,gap=2.6)=>m.as(MAT.lamp,()=>{const n=Math.max(2,Math.round(Math.abs(x2-x1)/gap));for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n;m.box(x,y(x)+.1,z,.26,.26,.26,tint)}});
// A city may set an ornament under them.
const finials={};
const beacon=(m,x,y,z)=>{const up=finials[city.bridges.finial]?.(m,x,y,z)||0;m.as(MAT.lamp,()=>m.box(x,y+up,z,.42,.42,.42,0xff2418))};
const footing=(m,x,w,l=3.2,tint=0x77746c)=>{m.box(x,-2.5,0,l,1.5,w+2.6,tint,0x8d897f);m.box(x,-1,0,l*.7,.7,w+1.4,tint)};
// The height of a main cable: down to the anchorage outside the towers, a sag between.
const sagging=(L,p,q,top,low,power=1.6)=>x=>x<p?.9+(top-.9)*(Math.max(0,x)/p)**power:x>q?.9+(top-.9)*(Math.max(0,L-x)/(L-q))**power:low+(top-low)*((x-(p+q)/2)/((q-p)/2))**2;
function suspension(m,L,w,p,q,top,low,{light,power=1.6,hang=1,side=1,tint,thick=.26,n=16}){
  const y=sagging(L,p,q,top,low,power),e=w/2;
  for(const s of [-1,1]){
    cable(m,0,p,y,s*e,{n:Math.ceil(n*.5),w:thick,tint,hang:side*hang});cable(m,p,q,y,s*e,{n:n+6,w:thick,tint,hang});cable(m,q,L,y,s*e,{n:Math.ceil(n*.5),w:thick,tint,hang:side*hang});
    bulbs(m,0,p,y,s*e,light);bulbs(m,p,q,y,s*e,light);bulbs(m,q,L,y,s*e,light)
  }
  return y
}
// Low arches carry the road from the shore to the first tower.
function approach(m,x1,x2,w,tint){
  const n=Math.max(2,Math.round((x2-x1)/7)),k=(x2-x1)/n;
  for(let i=0;i<n;i++)arches(m,x1+i*k,k,w*.94,tint,1.1,-.5)
}
// One masonry arch between two piers, from the water up to `y`.
function arches(m,x,l,w,tint,pier=1.4,y=-.45){
  const base=-2.4,n=8,r=(l-pier)/2,mid=x+l/2,rise=t=>base+.2+(y-.35-base)*Math.sqrt(Math.max(0,1-(t*2-1)**2));
  m.box(x,base-.1,0,pier,y-base+.1,w,tint);m.box(x+l,base-.1,0,pier,y-base+.1,w,tint);
  for(let i=0;i<n;i++){
    const a=mid-r+2*r*i/n,b=mid-r+2*r*(i+1)/n,u=rise(i/n),v=rise((i+1)/n);
    for(const s of [-1,1])m.quad([a,u,s*w/2],[b,v,s*w/2],[b,y,s*w/2],[a,y,s*w/2],tint,s>0?.96:.68);
    m.quad([a,u,-w/2],[a,u,w/2],[b,v,w/2],[b,v,-w/2],tint,.5)
  }
}
// A tower face with a pointed opening, between z1 and z2.
function pointed(m,x,z1,z2,y,foot,t,tint){
  const mid=(z1+z2)/2,n=5,spring=foot+(y-foot)*.62,high=y-.9;
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const half=(z2-z1)/2,a=mid+s*half*(1-i/n),b=mid+s*half*(1-(i+1)/n),u=spring+(high-spring)*Math.sin(i/n*1.35)/.976,v=spring+(high-spring)*Math.sin((i+1)/n*1.35)/.976;
    for(const f of [-1,1])m.quad([x+f*t/2,u,a],[x+f*t/2,v,b],[x+f*t/2,y,b],[x+f*t/2,y,a],tint,f<0?.8:.66);
    m.quad([x-t/2,u,a],[x+t/2,u,a],[x+t/2,v,b],[x-t/2,v,b],tint,.55)
  }
}

// Bridge designs, by name. `rise` is the height the API's depth calls for.
const designs={
  // Reads only: arches and trusses.
  through(m,{L,w,rise,paint,light}){
    road(m,L,w,{rail:paint});
    const p=L*.15,q=L*.85,h=rise*.82,e=w/2+.1,n=18,y=t=>-1.7+(h+1.7)*4*t*(1-t),low=t=>y(t)-(.6+1.1*Math.abs(t*2-1)),X=t=>p+(q-p)*t;
    for(const s of [-1,1]){
      for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n;
        m.beam([X(a),y(a)+.9,s*e],[X(b),y(b)+.9,s*e],.46,paint);m.beam([X(a),low(a)+.9,s*e],[X(b),low(b)+.9,s*e],.34,paint);
        m.beam([X(a),(i%2?y:low)(a)+.9,s*e],[X(b),(i%2?low:y)(b)+.9,s*e],.2,paint);
        if(i&&low(a)>.3)m.box(X(a),.3,s*e,.13,low(a)+.6,.13,0xb7c2c0)
      }
      m.as(MAT.lamp,()=>{for(let i=0;i<=n*2;i++)m.box(X(i/n/2),y(i/n/2)+1.25,s*e,.26,.26,.26,light)})
    }
    for(let i=4;i<n-3;i+=2)if(y(i/n)>3.4)m.beam([X(i/n),y(i/n)+.9,-e],[X(i/n),y(i/n)+.9,e],.3,paint);
    for(const x of [p,q])footing(m,x,w,4,0x8d877b);
    approach(m,0,p-1.5,w,0x9d9585);approach(m,q+1.5,L,w,0x9d9585)
  },
  viaduct(m,{L,w,paint,light}){
    road(m,L,w,{rail:blend(paint,0xffffff,.25),depth:.5,deck:paint});
    const n=Math.max(5,Math.round(L/11)),k=L/n;
    for(let i=0;i<n;i++){arches(m,i*k,k,w,paint,1.9);if(i)for(const s of [-1,1])m.box(i*k,-2.5,s*(w/2+.2),1.5,3.3,.7,blend(paint,0x5b5348,.2),blend(paint,0xffffff,.3))}
    for(const s of [-1,1]){m.as(MAT.lamp,()=>{for(let i=0;i<=n;i++)m.box(i*k,2.5,s*w/2,.4,.4,.4,light)});for(let i=0;i<=n;i++)m.box(i*k,.6,s*w/2,.13,1.9,.13,0x3a3f43)}
  },
  // Peaks over the piers and a dip between them, with no hanging cables.
  cantilever(m,{L,w,rise,paint,light}){
    road(m,L,w,{rail:paint,depth:.5});
    const peaks=L>90?[.13,.37,.63,.87]:[.24,.76],h=rise*.72,e=w/2,n=Math.round(L/4),k=L/n;
    const y=x=>{const d=Math.min(...peaks.map(p=>Math.abs(x/L-p)))*L;return x<.6||x>L-.6?.9:1.9+(h-1.9)*Math.max(0,1-d/(L*(L>90?.125:.24)))**1.35};
    for(const s of [-1,1]){
      for(let i=0;i<n;i++){const a=i*k,b=a+k;m.beam([a,y(a),s*e],[b,y(b),s*e],.42,paint);m.beam([a,i%2?y(a):.4,s*e],[b,i%2?.4:y(b),s*e],.24,paint);if(i)m.box(a,.3,s*e,.2,y(a)-.3,.2,paint)}
      bulbs(m,0,L,y,s*e,light,3)
    }
    for(const p of peaks){
      const x=p*L;footing(m,x,w,3,0x8a7f70);
      for(const s of [-1,1]){m.box(x,-1,s*e,.95,h+1,.8,paint);m.drum(x,h,s*e,.5,2.2,paint,.06,6);beacon(m,x,h+2.2,s*e)}
      m.beam([x,h-.3,-e],[x,h-.3,e],.5,paint);m.beam([x,h*.6,-e],[x,h-.4,e],.24,paint);m.beam([x,h*.6,e],[x,h-.4,-e],.24,paint)
    }
  },
  // The arch sits under the road.
  deck(m,{L,w,paint,light}){
    road(m,L,w,{rail:blend(paint,0x30363a,.35),deck:paint});
    const n=L>100?3:2,l=L/n,e=w/2-.3;
    for(let i=0;i<n;i++){
      const x0=i*l,y=t=>-2.6+1.95*4*t*(1-t);
      for(const s of [-1,1])for(let j=0;j<14;j++){const a=j/14,b=(j+1)/14;m.beam([x0+a*l,y(a),s*e],[x0+b*l,y(b),s*e],.5,paint);if(j&&y(a)<-1)m.box(x0+a*l,y(a),s*e,.26,-.4-y(a),.26,paint)}
      if(i)footing(m,x0,w,3.4,0x8d877b)
    }
    for(const s of [-1,1]){m.as(MAT.lamp,()=>{for(let x=2;x<L;x+=3)m.box(x,-.42,s*(w/2+.12),.3,.2,.1,light)});for(let x=5;x<L;x+=10){m.box(x,.5,s*w/2,.12,2,.12,0x3a3f43);m.as(MAT.lamp,()=>m.box(x,2.5,s*w/2,.32,.24,.32,0xe8eef0))}}
  },
  bowstring(m,{L,w,rise,paint,light}){
    road(m,L,w,{rail:paint});
    const n=clamp(Math.round(L/38),2,4),e=w/2;
    for(let i=0;i<n;i++){
      const l=L/n,x0=i*l,h=rise*(i%2?.4:.56),y=t=>.3+h*4*t*(1-t);
      for(const s of [-1,1]){
        for(let j=0;j<12;j++)m.beam([x0+j/12*l,y(j/12),s*e],[x0+(j+1)/12*l,y((j+1)/12),s*e],.58,paint);
        for(let j=1;j<11;j++)m.beam([x0+j/12*l,y(j/12),s*e],[x0+(j+(j%2?.9:-.9))/12*l,.35,s*e],.13,0xc4cac8);
        m.as(MAT.lamp,()=>{for(let j=1;j<14;j++)m.box(x0+j/14*l,y(j/14)+.4,s*e,.26,.26,.26,light)})
      }
      for(const t of [.36,.5,.64])if(y(t)>3)m.beam([x0+t*l,y(t),-e],[x0+t*l,y(t),e],.36,paint);
      if(i)footing(m,x0,w,2.8,0x8d877b)
    }
  },
  // Reads and writes: towers and hanging cables.
  stone(m,{L,w,rise,paint,light}){
    const p=L*.25,q=L*.75,e=w/2,dark=blend(paint,0x3f3224,.3);
    road(m,L,w,{rail:0x7a4636,deck:0x6b3e31,truss:.75});
    const leg=1.5,t=2.9,mid=w>4.4;
    for(const x of [p,q]){
      m.box(x,-2.5,0,5.4,1.5,w+6,dark);m.box(x,-1,0,4.4,1.1,w+4.6,paint);
      const spots=mid?[-e-.75,0,e+.75]:[-e-.75,e+.75];
      for(const z of spots)m.box(x,-1,z,t,rise+.6,z?leg:1.05,paint);
      for(let i=1;i<spots.length;i++)pointed(m,x,spots[i-1]+(spots[i-1]?leg/2:.52),spots[i]-(spots[i]?leg/2:.52),rise-.5,.3,t*.86,paint);
      m.box(x,rise-.5,0,t+.5,.6,w+3.9,dark);m.box(x,rise+.1,0,t+.15,.9,w+3.3,paint);m.box(x,rise+1,0,t+.7,.45,w+4.1,blend(paint,0xffffff,.18));
      for(const s of [-1,1])beacon(m,x,rise+1.5,s*e)
    }
    const y=suspension(m,L,w,p,q,rise+.4,1.7,{light,tint:0x6a5846});
    // Straight stays cross the hangers and make a net.
    for(const x of [p,q])for(const s of [-1,1])for(let i=1;i<=6;i++)for(const d of [-1,1])m.beam([x,rise-.2,s*e],[x+d*L*.034*i,.5,s*e],.09,0x8c8478);
    approach(m,0,p*.62,w,dark);approach(m,L-p*.62,L,w,dark)
  },
  steel(m,{L,w,rise,paint,light}){
    const p=L*.23,q=L*.77,e=w/2+.35;
    road(m,L,w,{rail:paint,deck:blend(paint,0x20262c,.4),truss:1.15});
    for(const x of [p,q]){
      footing(m,x,w,4.4,0x8c8678);
      for(const s of [-1,1]){
        m.box(x,-1,s*e,1.5,rise*.5+1,1.1,paint);m.box(x,rise*.5,s*e,1.15,rise*.5,.9,paint);
        m.box(x,rise,s*e,1.7,.45,1.4,blend(paint,0xffffff,.25));m.drum(x,rise+.45,s*e,.52,.9,paint,.42,8);m.drum(x,rise+1.35,s*e,.34,.9,0xc9b58a,.05,8);beacon(m,x,rise+2.3,s*e)
      }
      for(let i=0;i<4;i++){const a=rise*(.2+.2*i),b=a+rise*.17;m.box(x,b,0,.8,.45,w+.6,paint);for(const [u,v] of [[a,b],[b,a]])m.beam([x,u,-e],[x,v,e],.28,paint)}
      m.box(x,rise-.7,0,1,.9,w+.7,paint)
    }
    suspension(m,L,w,p,q,rise+.2,1.5,{light,tint:0x4d6578})
  },
  // Open lattice legs and straight side spans that carry no hangers.
  lattice(m,{L,w,rise,paint,light}){
    const p=L*.29,q=L*.71,e=w/2+.3;
    road(m,L,w,{rail:paint,depth:.6,truss:.6});
    for(const x of [p,q]){
      footing(m,x,w,4.8,0x7d7a72);
      for(const s of [-1,1]){
        for(const [a,b] of [[-1,-.35],[1,-.35],[-1,.35],[1,.35]])m.beam([x+a*1.25,-1,s*e+b],[x+a*.42,rise,s*e+b],.26,paint);
        for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,g=t=>1.25-.83*t;m.beam([x-g(a),-1+(rise+1)*a,s*(e+.35)],[x+g(b),-1+(rise+1)*b,s*(e+.35)],.15,paint);m.beam([x+g(a),-1+(rise+1)*a,s*(e+.35)],[x-g(b),-1+(rise+1)*b,s*(e+.35)],.15,paint)}
        m.box(x,rise,s*e,1.5,.4,1.3,paint);beacon(m,x,rise+.45,s*e)
      }
      for(const f of [.36,.68,.97])m.box(x,rise*f,0,1,.6,w+.5,paint)
    }
    for(let k=1;k<4;k++)for(const x of [p*k/4,L-p*k/4])for(const s of [-1,1])m.box(x,-2.5,s*(e-.4),.7,2.4,.6,paint);
    suspension(m,L,w,p,q,rise+.1,2.3,{light,power:1,side:0,tint:0x5a5f64,thick:.32})
  },
  // Tall pale towers near the shores, one rounded opening, a very long span.
  slim(m,{L,w,rise,paint,light}){
    const p=L*.155,q=L*.845,e=w/2+.4,h=rise*1.18,n=8;
    road(m,L,w,{rail:blend(paint,0x59636a,.35),depth:.42,deck:blend(paint,0x59636a,.45)});
    for(const x of [p,q]){
      footing(m,x,w,3.4,0x9a9890);
      for(const s of [-1,1])m.box(x,-1,s*e,1.15,h+1,.85,paint);
      m.box(x,h-1.5,0,1.15,1.5,w+.4,paint);m.box(x,-.95,0,1.1,.55,w,paint);
      // The top corners round into the crossbeam.
      const R=Math.min(e-.4,2.4);
      for(const s of [-1,1])for(let i=0;i<n;i++){const a=i/n*Math.PI/2,b=(i+1)/n*Math.PI/2,P=t=>[h-1.5-R+R*Math.sin(t),s*(e-.42-R+R*Math.cos(t))];const [u,z]=P(a),[v,y]=P(b);for(const f of [-1,1])m.quad([x+f*.57,u,z],[x+f*.57,v,y],[x+f*.57,h-1.4,y],[x+f*.57,h-1.4,z],paint,f<0?.86:.7)}
      m.as(MAT.sign,()=>{for(const s of [-1,1])for(const f of [-1,1])m.box(x+f*.6,.4,s*e,.06,h*.8,.5,blend(paint,light,.18))});
      for(const s of [-1,1])beacon(m,x,h+.1,s*e)
    }
    suspension(m,L,w,p,q,h,1.2,{light,power:1.25,tint:0xaab4b8,thick:.2,n:22})
  },
  // Two decks for the busiest APIs.
  double(m,{L,w,rise,paint,light}){
    const p=L*.22,q=L*.78,e=w/2+.7,h=rise*1.08+2;
    road(m,L,w,{rail:paint,depth:.4,deck:blend(paint,0x20262c,.35)});
    const n=Math.round(L/4.2),k=L/n,up=x=>2.5*Math.min(1,Math.min(x,L-x)/(L*.12));
    for(let i=0;i<n;i++){
      const a=i*k,b=a+k,u=up(a),v=up(b);
      m.quad([a,u+.3,-w/2],[a,u+.3,w/2],[b,v+.3,w/2],[b,v+.3,-w/2],0x50565c);m.quad([a,u,-w/2],[b,v,-w/2],[b,v,w/2],[a,u,w/2],0x3a4046,.6);
      for(const s of [-1,1]){m.quad([a,u,s*w/2],[b,v,s*w/2],[b,v+.8,s*w/2],[a,u+.8,s*w/2],paint,s>0?.95:.7);if(u>1)m.beam([a,i%2?.3:u,s*w/2],[b,i%2?v:.3,s*w/2],.24,paint)}
    }
    for(const x of [p,q]){
      footing(m,x,w+1,5.6,0x8c8678);
      for(const s of [-1,1]){m.box(x,-1,s*e,2.4,h+1,1.5,paint);m.box(x,h,s*e,2.9,.6,2,blend(paint,0xffffff,.25));m.box(x,h+.6,s*e,1.5,1,1,paint);beacon(m,x,h+1.7,s*e)}
      for(const f of [.44,.72,.95]){m.box(x,h*f,0,1.7,1.1,w+.6,paint)}
      for(const [a,b] of [[.5,.7],[.78,.93]])for(const t of [-1,1])m.beam([x,h*a,-t*e],[x,h*b,t*e],.4,paint)
    }
    for(const o of [0,.7])suspension(m,L,w+.6+o,p,q,h,3.7,{light,tint:0x4a525a,hang:o?0:1,thick:.32})
  },
  // Streaming: masts and straight stays.
  fan(m,{L,w,rise,paint,light}){
    const x=L*.44,h=rise*1.35,e=w/2;
    road(m,L,w,{rail:light,depth:.6,deck:0x5d666c});footing(m,x,w+2,4,0x9a9890);
    for(const s of [-1,1]){m.beam([x,-1.5,s*(e+1.1)],[x,h*.6,s*.45],1.1,paint);for(let i=1;i<=9;i++)for(const [d,far] of [[-1,x],[1,L-x]]){const to=x+d*far*.1*i;m.beam([x,h*(.62+.035*i),s*.25],[to,.45,s*e],.14,0xb9dde4);if(i%2)m.as(MAT.lamp,()=>m.beam([x,h*(.62+.035*i),s*.27],[to,.45,s*e],.1,light))}}
    m.box(x,h*.58,0,1.15,h*.42,1.15,paint);m.drum(x,h,0,.4,1.6,paint,.06,8);beacon(m,x,h+1.7,0)
  },
  // One leaning pair of poles with parallel cables.
  harp(m,{L,w,rise,paint,light}){
    const e=w/2,h=rise*1.15,x=L*.36,lean=h*.22;
    road(m,L,w,{rail:light,depth:.6,deck:0x5d666c});footing(m,x,w+1,4.4,0x9a9890);
    for(const s of [-1,1]){
      m.beam([x+1,-1.5,s*(e+.3)],[x-lean,h,s*(e+.3)],1.05,paint);beacon(m,x-lean,h+.2,s*(e+.3));
      for(let i=2;i<=10;i++){const t=i/10,at=[x+1-(lean+1)*(t*(h+1.5))/(h+1.5),-1.5+t*(h+1.5),s*(e+.3)];m.beam(at,[x+(L-x)*.09*i,.45,s*e],.14,0xb9dde4);if(i%3===1)m.beam(at,[x-x*.095*i,.45,s*e],.14,0xb9dde4);if(i%2)m.as(MAT.lamp,()=>m.beam(at,[x+(L-x)*.09*i,.45,s*e],.1,light))}
    }
    m.beam([x-lean*.55,h*.6,-e],[x-lean*.55,h*.6,e],.5,paint)
  },
  twin(m,{L,w,rise,paint,light}){
    const e=w/2,h=rise*1.05;
    road(m,L,w,{rail:light,depth:.6,deck:0x5d666c});
    for(const x of [L*.26,L*.74]){
      footing(m,x,w+1,3.6,0x9a9890);
      for(const s of [-1,1])m.beam([x,-1.5,s*(e+.5)],[x,h*.5,s*(e+.2)],.95,paint),m.beam([x,h*.5,s*(e+.2)],[x,h,s*.3],.85,paint);
      m.box(x,h*.5,0,.9,.6,w+.6,paint);beacon(m,x,h+.3,0);
      for(const s of [-1,1])for(let i=1;i<=6;i++)for(const d of [-1,1]){const to=x+d*L*.038*i;m.beam([x,h*(.52+.075*i),s*.3],[to,.45,s*e],.13,0xb9dde4);if(i%2)m.as(MAT.lamp,()=>m.beam([x,h*(.52+.075*i),s*.32],[to,.45,s*e],.09,light))}
    }
  }
};
function spanMesh(m,s){
  const {a,b,width:w,rise,style='stone',api}=s,start=m.n,L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const light=s.light??city.bridges.lights[0];
  designs[style](m,{L,w,rise,paint:s.paint??city.bridges.paint[style][0],light});
  // Amber lanterns along the rail mean its code can reach a model.
  if(api?.llm)for(const k of [-1,1])for(let x=4;x<L-2;x+=8){m.box(x,.6,k*(w/2+.12),.13,1.2,.13,0x3a3f43);m.as(MAT.glow,()=>m.box(x,1.75,k*(w/2+.12),.5,.5,.5,0xffb84d))}
  const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  for(let i=start;i<m.n;i+=STRIDE){
    const x=m.raw[i],y=m.raw[i+1],z=m.raw[i+2],p=spanPoint(s,clamp(x/L,0,1)),q=spanPoint(s,clamp(x/L,.01,.99)+.01),o=spanPoint(s,clamp(x/L,.01,.99)-.01);
    const du=q[0]-o[0],dv=q[1]-o[1],l=Math.hypot(du,dv)||1,over=x<0?x:x>L?x-L:0;
    m.raw[i]=p[0]+u*over-dv/l*z;m.raw[i+1]=y+p[2]*clamp((y+2.5)/1.5,0,1);m.raw[i+2]=p[1]+v*over+du/l*z
  }
  glimmer(m,s,light)
}
// Its lights on the water at night. By day the water hides them.
function glimmer(m,s,light){
  m.as(MAT.shimmer,()=>{
    const pts=spanLine(s,12),far=clamp((s.gap||60)*.5,3,8+s.width);
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[c,d]=pts[i],L=Math.hypot(c-a,d-b)||1,nx=-(d-b)/L*far,nz=(c-a)/L*far;
      for(const k of [-1,1]){
        const p=[a,-1.72,b],q=[c,-1.72,d],r=[c+nx*k,-1.72,d+nz*k],t=[a+nx*k,-1.72,b+nz*k];
        m.tri(p,q,r,light,1,[0,0,0,0,1,0]);m.tri(r,t,p,light,1,[1,0,1,0,0,0])
      }
    }
  })
}
// An API with no caller on the map ends at a landing.
function dockMesh(m,{a,out,width:w,api}){
  const L=11+Math.min(16,api.endpoints.length*1.3);
  between(m,a,[a[0]+out[0]*L,a[1]+out[1]*L],()=>{
    m.box(L/2,-.4,0,L,.6,w*.8,0x8a6748,0xb58b66);
    for(let x=2;x<=L;x+=4)for(const s of [-1,1])m.box(x,-2.1,s*w*.4,.4,2.9,.4,0x504d48);
    for(const s of [-1,1])m.box(L-1,.2,s*w*.34,.5,4.2,.5,steel[api.kind]);
    m.box(L-1,4.2,0,.6,1,w*.8,steel[api.kind])
  })
}
function trunkMesh(m,{a,b,width:w,rise,land}){
  const T=city.bridges.trunk;
  between(m,a,b,L=>{
    const edge=w/2,first=land,p=first+(L-first)*.24,q=first+(L-first)*.76;
    m.box(L/2,-1.1,0,L,1.4,w,0x39434f,0x4e5966);
    for(const s of [-1,1]){m.box(L/2,.3,s*edge,L,1.1,.75,T.band);m.rect(L/2,.325,s*w*.25,L,.4,0xffb84d)}
    for(let x=3;x<L;x+=5.2)for(const s of [-.36,0,.36])m.rect(x,.33,s*w,2.4,.2,0xffe2ae);
    for(const x of [p,q]){
      for(const s of [-1,1]){
        m.box(x,-3,s*(edge+.6),4.6,rise+3,3,T.tower,T.top);
        finials[city.bridges.finial]?.(m,x,rise,s*(edge+.6));
        for(const y of [rise*.36,rise*.72,rise-.6])m.box(x,y,s*(edge+.6),5.3,1,3.7,T.band)
      }
      for(const y of [rise*.44,rise*.84])m.box(x,y,0,3.6,3.2,w,T.tower,T.top);
      m.box(x,-3,0,7.5,2.7,w+7,0x5d6b78)
    }
    const y=t=>t<p?1.5+(rise-1)*(Math.max(0,t-first*.4)/(p-first*.4))**1.6:t>q?1.5+(rise-1)*(Math.max(0,L-t)/(L-q))**1.6:3+(rise-2.5)*((t-(p+q)/2)/((q-p)/2))**2;
    const n=44,step=L/n;
    for(const s of [-1,1])for(const lane of [.2,1.3])for(let i=0;i<n;i++){
      const x=i*step;
      m.beam([x,y(x),s*(edge+lane)],[x+step,y(x+step),s*(edge+lane)],.56,0x3d4a57);
      if(lane<1&&y(x)>2.2)m.box(x,1.2,s*(edge+lane),.24,y(x)-1.2,.24,0x66727d)
    }
  })
}
// Layered dark rock with the provider's models standing along the road.
function bedrock(m,world,items,trunk){
  const {x,z,length,deep}=world.bed,rand=randomStream(7331),cx=x+length/2,start=m.n;
  const outline=k=>Array.from({length:18},(_,i)=>{const t=i*Math.PI/9,wob=1+.09*Math.sin(i*2.7)+.05*Math.sin(i*1.3+1);return [cx+Math.cos(t)*length*.54*k*wob,Math.sin(t)*deep*k*wob]});
  const layer=(k,y,h,tint,cap)=>{
    const p=outline(k);
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];
      m.quad([a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]],[b[0],y,b[1]],tint,.74+.26*Math.max(0,Math.sin((i+.5)*Math.PI/9)));
      m.tri([cx,y+h,0],[a[0],y+h,a[1]],[b[0],y+h,b[1]],cap)}
  };
  layer(1.12,-2.1,.75,0x3c4552,0x525d6a);layer(1.06,-1.4,.8,0x4a5461,0x606b78);layer(1,-.62,.82,0x56616e,0x7a8490);
  // Basalt columns around the far edge.
  for(let i=0;i<64;i++){
    const t=Math.PI*(1.02+.96*rand())+(i%5===0?Math.PI*.55:0),k=.83+rand()*.15;
    const px=cx+Math.cos(t)*length*.54*k,pz=Math.sin(t)*deep*k;
    if(Math.abs(pz)<trunk.width*.5+3)continue;
    m.drum(px,.1,pz,1.9+rand()*1.5,2+rand()*(pz<0?9:3.4),[0x4b5562,0x5c6673,0x6b7480][i%3],undefined,6)
  }
  m.box(x+length*.47,.16,0,length*.9,.12,trunk.width*.62,0x3f4955,0x4e5966);
  m.turn(start,0,z);
  for(const p of items){
    m.box(p.x,.2,(p.z+z)*.5,3.4,.13,Math.abs(p.z-z),0xb4a58a,0xd9b678);
    const from=m.n,k=landmarkScale(world),wide=Math.max(k,.62);shifted(m,p.x,p.z,()=>monument(m,p.model));
    for(let i=from;i<m.n;i+=STRIDE){m.raw[i]=p.x+(m.raw[i]-p.x)*wide;m.raw[i+1]*=k;m.raw[i+2]=p.z+(m.raw[i+2]-p.z)*wide}
  }
}
// One landmark per model family. Plinth steps count the major version and each
// flag is a job the code gives that model.
function monument(m,model){
  const steps=clamp(model.major,1,7),y0=.25+steps*.62;
  for(let i=0;i<steps;i++)m.box(0,.25+i*.62,0,21-i*1.15,.62,21-i*1.15,0xb9b3a6,i%2?0xe9e2d4:0xd9d1c1);
  const clay=0xcc6b49,cream=0xf6ecdc,gold=0xffbe4f;
  if(model.kind==='opus'||model.kind==='fable'){
    // A grand organ: ranks of pipes rising to a central spire.
    m.box(0,y0,0,13,5.5,13,clay,cream);ring(m,0,y0+5.5,0,13,13,cream,.5);
    for(const [r,n,h,w] of [[5.4,16,17,1.05],[3.6,10,26,1.15],[1.8,6,33,1.2]])for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,k=h*(.8+.2*Math.abs(Math.cos(a*2)));
      m.drum(Math.cos(a)*r,y0+5.5,Math.sin(a)*r,w*.62,k,i%2?0xe0875f:0xc05f3e,w*.62,7);m.drum(Math.cos(a)*r,y0+5.5+k,Math.sin(a)*r,w*.7,.7,gold,.3,7)
    }
    m.drum(0,y0+5.5,0,1.1,34,cream,.5,8);m.drum(0,y0+39.5,0,.9,3,gold,.05,8)
  }else if(model.kind==='sonnet'){
    // Fourteen columns, one for each line.
    const spots=[];for(let i=0;i<5;i++)spots.push([-6+i*3,-4.6],[-6+i*3,4.6]);for(const z of [-1.55,1.55])spots.push([-6,z],[6,z]);
    for(const [x,z] of spots){m.drum(x,y0,z,.78,10,cream,.64,8);m.box(x,y0+10,z,1.8,.55,1.8,clay)}
    m.box(0,y0,0,8,8.5,5,0xdb8a68,cream);m.box(0,y0+10.55,0,15.4,1.3,12.4,cream,0xe5d7c2);
    m.box(0,y0+11.85,0,9.6,1.1,8.6,clay,cream);m.drum(0,y0+12.95,0,3.9,2.7,clay,3.3,12);m.drum(0,y0+15.65,0,3.3,2.2,clay,1.2,12);m.drum(0,y0+17.85,0,.5,2,gold,.1,8)
  }else if(model.kind==='haiku'){
    // Three storeys in the proportions five, seven, five.
    let y=y0;[5,7,5].forEach((h,i)=>{const w=11-i*2.6;m.box(0,y,0,w-2.4,h*.72,w-2.4,cream);for(const s of [-1,1])m.box(s*(w/2-1.2),y,0,.35,h*.72,w-2.4,clay);y+=h*.72;m.drum(0,y,0,w*.78,h*.3,clay,w*.34,4);y+=h*.28});
    m.drum(0,y,0,.34,2.4,gold,.05,6)
  }else if(model.kind==='embed'){
    // A field of vectors.
    m.box(0,y0,0,16,.5,16,0x26394c,0x31495f);
    const r=randomStream(streetSeed(model.key));
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){const h=1+r()*r()*10;m.box(-6.8+i*1.7,y0+.5,-6.8+j*1.7,1.05,h,1.05,[0x35c0d0,0x4a9fe0,0x7f8cf0,0xffb84d][Math.floor(r()*3.35)])}
  }else{
    const tint=[0x3aa57e,0x5b7fe0,0x9a6bd8,0xd8a13a][streetSeed(model.key.split('-')[0])%4];
    m.drum(0,y0,0,6.4,2.4,0x33414e,6.4,6);m.drum(0,y0+2.4,0,5.2,18,tint,3.6,6);m.drum(0,y0+20.4,0,3.6,6,tint,.2,6)
  }
  [...model.roles].slice(0,8).forEach((role,i)=>{
    const x=-8.6+i*2.46,z=10.9;
    m.box(x,.25,z,.16,5.6,.16,0x2b3946);m.box(x+.86,4.1,z,1.6,1.5,.12,[0xffbe4f,0x35c0d0,0xf0785a,0x7f8cf0][i%4])
  })
}
function overlay(m,item){
  // Outline of the selected bridge or landmark.
  if(item.model){ring(m,item.x,.9,item.z,22.4,22.4,0xffeb79,.6);return}
  const to=item.b||[item.a[0]+item.out[0]*14,item.a[1]+item.out[1]*14];
  if(!item.style){between(m,item.a,to,L=>{for(const s of [-1,1])m.box(L/2,.95,s*(item.width/2+.55),L,.5,.5,0xffeb79)});return}
  const line=spanLine(item,24),off=item.width/2+.55;
  for(let i=1;i<line.length;i++){const [a,b,h]=line[i-1],[c,d,k]=line[i],l=Math.hypot(c-a,d-b)||1,u=-(d-b)/l*off,v=(c-a)/l*off;for(const s of [-1,1])m.beam([a+u*s,h+1.1,b+v*s],[c+u*s,k+1.1,d+v*s],.5,0xffeb79)}
}
