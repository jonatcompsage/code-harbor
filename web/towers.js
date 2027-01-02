'use strict';
// The bodies of a realistic city, after the kinds of buildings New York is made of.
// Each fills its lot up to a height and returns the front that holds the door. The
// numbers come from the file's own path, so no two are alike and none ever changes.
const {bodies,bodyKinds}=(()=>{
  const near=(r,a,b)=>a+(b-a)*r(),pick=(r,list)=>list[Math.floor(r()*list.length)],G=.24;
  const wall=(m,x,y,z,w,h,d,l,o={})=>prism(m,o.cut?cutBox(x,z,w,d,o.cut):box4(x,z,w,d),y,h,l,o);
  const cutBox=(x,z,w,d,c)=>{const a=w/2,b=d/2;return [[-a,-b+c],[-a,b-c],[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b]].map(([u,v])=>[x+u,z+v])};
  const round=(x,z,rx,rz,n,from=0,to=Math.PI*2)=>Array.from({length:n},(_,i)=>{const a=from+(to-from)*i/(to-from>6.2?n:n-1);return [x+Math.cos(a)*rx,z-Math.sin(a)*rz]});
  const spike=(m,x,y,z,h,w,c=0xc3c7c8)=>{m.drum(x,y,z,w,h*.5,c,w*.5,8);m.drum(x,y+h*.5,z,w*.42,h*.5,c,.02,6)};
  // A four or eight sided roof that runs to a point.
  const steeple=(m,x,y,z,w,d,h,c,cut=0)=>{const p=cut?cutBox(x,z,w,d,cut):box4(x,z,w,d);m.as(MAT.roof,()=>p.forEach((a,i)=>{const b=p[(i+1)%p.length];m.tri([a[0],y,a[1]],[b[0],y,b[1]],[x,y+h,z],c)}))};
  const copper=[0x6fa08e,0x5f9282,0x7cab97,0x4f7f72],gold=0xd9a63c;
  const finish={
    flat(m,x,y,z,w,d,D,r,rich){roofscape(m,x,y,z,w,d,D.main,r,rich,{tank:D.old?.55:.05,garden:r()<.2?1:0})},
    plant(m,x,y,z,w,d,D,r,rich){roofscape(m,x,y,z,w,d,D.main,r,rich,{screen:1})},
    pyramid(m,x,y,z,w,d,D,r){const k=D.peak,l=D.main;belt(m,x,y+.1,z,w,d,l.trim,.24,.12);wall(m,x,y,z,w*.82,k*.18,d*.82,D.crest);belt(m,x,y+k*.18,z,w*.82,d*.82,l.trim);steeple(m,x,y+k*.18,z,w*.84,d*.84,k*.66,D.green);for(const s of [-1,1]){m.box(x+s*w*.24,y+k*.28,z,.34,k*.12,w*.3,l.trim);m.box(x,y+k*.28,z+s*d*.24,w*.3,k*.12,.34,l.trim)}spike(m,x,y+k*.8,z,k*.2,.12,gold)},
    spire(m,x,y,z,w,d,D,r){const k=D.peak,l=D.main;let a=w,b=d,t=y;for(let i=0;i<4;i++){const h=k*[.14,.12,.1,.08][i];a*=.76;b*=.76;wall(m,x,t,z,a,h,b,D.crest,{cut:Math.min(a,b)*.16});t+=h;belt(m,x,t,z,a,b,l.trim,.1,.06)}steeple(m,x,t,z,a,b,k*.24,D.green,Math.min(a,b)*.2);spike(m,x,t+k*.2,z,k*.36,.14)},
    crown(m,x,y,z,w,d,D,r){
      // Arches over arches in bright steel, up to a needle.
      const k=D.peak,steel=0xc9cdcf;let t=y,a=Math.min(w,d)*.96;
      for(let i=0;i<5;i++){const h=k*.12,n=a*.8;for(const s of [0,1,2,3]){const c=Math.cos(s*Math.PI/2),q=Math.sin(s*Math.PI/2),at=(u,v,o)=>[x+u*c-o*q,t+v,z+u*q+o*c];for(let j=0;j<6;j++){const f=Math.PI*j/6,g=Math.PI*(j+1)/6;m.tri(at(0,0,a/2),at(Math.cos(g)*a/2,Math.sin(g)*h*1.5,a/2),at(Math.cos(f)*a/2,Math.sin(f)*h*1.5,a/2),i%2?0xaeb4b7:steel);m.quad(at(Math.cos(f)*a/2,Math.sin(f)*h*1.5,a/2),at(Math.cos(g)*a/2,Math.sin(g)*h*1.5,a/2),at(Math.cos(g)*n/2,Math.sin(g)*h*1.5,n/2),at(Math.cos(f)*n/2,Math.sin(f)*h*1.5,n/2),steel)}}m.box(x,t,z,n,h,n,steel);t+=h;a=n}
      steeple(m,x,t,z,a,a,k*.22,steel);spike(m,x,t+k*.14,z,k*.3,.12,0xd8dcde)
    },
    dome(m,x,y,z,w,d,D,r){const k=D.peak,l=D.main,R=Math.min(w,d)*.4;m.drum(x,y,z,R*1.05,k*.2,l.trim,R*1.05,16);for(let i=0;i<10;i++){const a=i*Math.PI/5;m.box(x+Math.cos(a)*R,y+k*.2,z+Math.sin(a)*R,.16,k*.16,.16,l.trim)}m.drum(x,y+k*.2,z,R*.8,k*.16,0x2a3036,R*.8,12);let t=y+k*.36,a=R*1.08;m.as(MAT.roof,()=>{for(const [b,h] of [[.93,.12],[.72,.12],[.4,.1],[.1,.05]]){m.drum(x,t,z,a,k*h,D.gilt?gold:D.green,R*1.08*b,16);t+=k*h;a=R*1.08*b}});m.drum(x,t,z,R*.16,k*.1,l.trim,R*.16,8);spike(m,x,t+k*.1,z,k*.12,.07,gold)},
    temple(m,x,y,z,w,d,D,r){const k=D.peak,l=D.main;belt(m,x,y+.1,z,w,d,l.trim,.26,.14);for(const s of [-1,1])for(const t of [-1,1])m.box(x+s*w*.4,y,z+t*d*.4,w*.12,k*.5,d*.12,l.trim);wall(m,x,y,z,w*.62,k*.6,d*.62,D.crest);belt(m,x,y+k*.6,z,w*.62,d*.62,l.trim,.2,.12);steeple(m,x,y+k*.6,z,w*.62,d*.62,k*.4,D.green)},
    mansard(m,x,y,z,w,d,D){const k=D.peak,l=D.main;belt(m,x,y+.1,z,w,d,l.trim,.26,.18);const a=box4(x,z,w*.97,d*.97),b=box4(x,z,w*.72,d*.7);prism(m,a,y,k,{...l,mat:MAT.roof,wall:D.green,roof:0x6d6c6a,recipe:0},{top:b});const n=Math.max(2,Math.floor(w/1.6));for(let i=0;i<n;i++)for(const s of [-1,1]){const u=x-w*.38+(i+.5)*w*.76/n;m.box(u,y+k*.2,z+s*d*.42,.5,k*.45,.5,l.trim,D.green);m.box(u,y+k*.26,z+s*(d*.42+.24),.3,k*.3,.06,0x1d242a)}for(const s of [-1,1])m.box(x+s*w*.3,y+k*.55,z,.5,k*.45,.9,0x84513f)},
    slant(){},bare(){}
  };
  const cap=(m,x,y,z,w,d,D,r,rich)=>{m.summit=[x,z,Math.min(w,d)];m.deck={x,y,z,w,d};finish[D.top](m,x,y,z,w,d,D,r,rich)};
  // Stone ornament on a shaft: a belt at the base, another near the top, a cornice.
  const dress=(m,x,y,z,w,d,h,l,rich)=>{belt(m,x,y+h+.1,z,w,d,l.trim,.3,.2);if(rich){belt(m,x,y+h-.9,z,w,d,l.trim,.1,.07);belt(m,x,y+h-1.9,z,w,d,l.trim,.08,.05)}};
  const bodies={
    // Terraces step back from the street as the old zoning law asked, each its own way.
    setbacks(m,h,D,r,rich){
      const l=D.main;let w=near(r,10.6,11.6),d=near(r,9.8,11),x=0,z=5.5-d/2,y=G;const base=h*near(r,.16,.32),n=h>40?5:h>26?4:h>15?3:h>9?2:1,front={x:0,z:5.5,h:base};
      wall(m,x,y,z,w,Math.min(base,2.4),d,D.base,{ground:true});y+=Math.min(base,2.4);belt(m,x,y+.05,z,w,d,l.trim,.16,.1);if(base>2.4){wall(m,x,y,z,w,base-2.4,d,l);y+=base-2.4}belt(m,x,y+.1,z,w,d,l.trim,.22,.14);
      let left=h-(y-G);
      for(let i=0;i<n;i++){
        const k=near(r,.74,.9),W=Math.max(3.6,w*k),E=Math.max(3.6,d*near(r,.74,.9)),part=i===n-1?left:left*near(r,.26,.48);
        if(rich&&w-W>1.4)for(const s of [-1,1])if(r()<.6)m.box(x+s*(w/2-.3),y,z+d*(r()-.5)*.6,.3,.34,1.2,l.trim);
        x+=(w-W)*(r()-.5)*.6;z+=(d-E)*(r()-.5)*.6;
        wall(m,x,y,z,W,part,E,l);
        // Ribs: a bay that stops short on every side.
        if(W>5&&part>3){const a=part*near(r,.6,.86);wall(m,x,y,z,W*.5,a,Math.min(d,E+.9),l);wall(m,x,y,z,Math.min(w,W+.9),a*.9,E*.46,l)}
        y+=part;left-=part;belt(m,x,y+.08,z,W,E,l.trim,.2,.08);w=W;d=E
      }
      cap(m,x,y,z,w,d,D,r,rich);return front
    },
    // A slender shaft on a broad base, under a roof with a point.
    campanile(m,h,D,r,rich){
      const l=D.main,w=near(r,10.4,11.6),d=near(r,9.6,11),z=5.5-d/2,base=clamp(h*near(r,.2,.34),3,15),s=clamp(h*.16,4.4,7.4),x=(r()-.5)*(w-s)*.5,c=z+(r()-.5)*(d-s)*.5;
      wall(m,0,G,z,w,base,d,D.base,{ground:true});dress(m,0,G,z,w,d,base,l,rich);roofscape(m,x>0?-w*.26:w*.26,G+base,z,w*.42,d*.9,l,r,rich,{tank:.5});
      const mid=(h-base)*.84;wall(m,x,G+base,c,s,mid,s,l,{cut:D.cut?s*.14:0});belt(m,x,G+base+mid,c,s,s,l.trim,.3,.24);
      if(rich)for(const a of [-1,1])for(const b of [-1,1]){m.box(x+a*s*.47,G+base+mid,c+b*s*.47,.4,.9,.4,l.trim);steeple(m,x+a*s*.47,G+base+mid+.9,c+b*s*.47,.4,.4,.9,l.trim)}
      wall(m,x,G+base+mid,c,s*.84,h-base-mid,s*.84,D.crest);belt(m,x,G+h+.05,c,s*.84,s*.84,l.trim,.2,.14);
      if(D.clock)for(const a of [0,1,2,3]){const C=Math.cos(a*Math.PI/2),S=Math.sin(a*Math.PI/2),q=s*.5+.06,y=G+base+mid-1.9;const at=(u,v)=>[x+u*C-q*S,y+v,c+u*S+q*C],R=s*.25,face=(R,o,c)=>{const p=(u,v)=>{const b=at(u,v);return [b[0]-o*S,b[1],b[2]+o*C]};for(let i=0;i<18;i++){const f=i*Math.PI/9,g=(i+1)*Math.PI/9;m.tri(p(0,0),p(Math.cos(g)*R,Math.sin(g)*R),p(Math.cos(f)*R,Math.sin(f)*R),c)}return p};face(R*1.14,0,0x3a3d3c);const p=face(R,.03,0x9f9a8a);for(const [t,l,w] of [[1.05,.82,.07],[2.5,.55,.1]])m.beam(p(0,0),p(Math.cos(t)*R*l,Math.sin(t)*R*l),w,0x17181a);for(let i=0;i<12;i++){const t=i*Math.PI/6;m.beam(p(Math.cos(t)*R*.8,Math.sin(t)*R*.8),p(Math.cos(t)*R*.93,Math.sin(t)*R*.93),.06,0x17181a)}}
      cap(m,x,G+h,c,s*.84,s*.84,D,r,rich);return {x:0,z:5.5,h:base}
    },
    // Eight tall triangles of glass: a square below, a smaller square turned above.
    prismatic(m,h,D,r,rich){
      const l=D.main,a=near(r,4.8,5.5),b=near(r,4.6,5.3),base=Math.min(4.6,h*.14),k=near(r,.6,.74);wall(m,0,G,0,a*2,base,b*2,D.base,{ground:true});
      const low=[[-a,-b],[-a,0],[-a,b],[0,b],[a,b],[a,0],[a,-b],[0,-b]],top=low.map(([x,z],i)=>i%2?[x*k*1.38*.72,z*k*1.38*.72]:[x*k*.72,z*k*.72]),q=top.map((p,i)=>i%2?p:[(top[(i+7)%8][0]+top[(i+1)%8][0])/2,(top[(i+7)%8][1]+top[(i+1)%8][1])/2]);
      prism(m,low,G+base,h-base,l,{top:q});for(let i=0;i<8;i+=2)for(const j of [(i+7)%8,(i+1)%8])m.beam([low[i][0],G+base,low[i][1]],[q[j][0],G+h,q[j][1]],.07,0xaeb8bc);
      m.deck={x:0,y:G+h,z:0,w:a,d:b};m.summit=[0,0,a];m.drum(0,G+h,0,a*.34,.9,0xb7bcbe,a*.34,14);if(h>30){m.drum(0,G+h+.9,0,a*.24,.3,0x8d9395,a*.24,12);spike(m,0,G+h+1.2,0,D.peak-1.2,.24)}else roofscape(m,0,G+h,0,a*.9,b*.9,l,r,rich,{screen:1});return {x:0,z:b,h:base}
    },
    // One clean box, on its street or back from a small plaza.
    slab(m,h,D,r,rich){
      const l=D.main,w=near(r,7.6,11.2),d=near(r,7.4,10.8),x=(r()<.5?-1:1)*(11.4-w)/2*r(),z=5.5-d/2-near(r,0,1)*(11-d)*.6,lobby=Math.min(1.9,h*.2),cut=D.cut?near(r,.5,1.4):0;
      wall(m,x,G,z,w-.9,lobby,d-.9,D.base,{ground:true});for(let i=0,n=Math.max(3,Math.round(w/1.5));i<=n;i++)for(const s of [-1,1])m.box(x-w/2+.16+i*(w-.32)/n,G,z+s*(d/2-.16),.26,lobby,.26,l.trim);
      const mech=h>24?1.1:0,at=near(r,.45,.7),H=h-lobby;
      if(mech){wall(m,x,G+lobby,z,w,H*at,d,l,{cut});m.box(x,G+lobby+H*at,z,w-.3-cut,mech,d-.3-cut,blend(l.wall,0x1a1b1d,.5));wall(m,x,G+lobby+H*at+mech,z,w,H*(1-at)-mech,d,l,{cut})}else wall(m,x,G+lobby,z,w,H,d,l,{cut});
      m.box(x,G+h-.5,z,w+.05-cut,.5,d+.05-cut,l.trim);cap(m,x,G+h,z,w-.1-cut,d-.1-cut,D,r,rich);
      if(w<9.4&&rich){const s=x>0?-1:1,u=x+s*(w/2+(11.2-w)/2);m.as(MAT.paving,()=>m.rect(u,G+.02,z,10.8-w,d*.9,0xa8a39a));for(let i=0;i<3;i++)tree(m,u,z-d*.3+i*d*.3,.62,false,G)}
      return {x,z:z+d/2,h:lobby}
    },
    // A broad slab with a lower wing beside it.
    wings(m,h,D,r,rich){
      const l=D.main,s=r()<.5?-1:1,w=near(r,6,7.4),d=10.8,x=s*(11.3-w)/2,rest=11.1-w,low=h*near(r,.3,.62),X=-s*(11.3-rest)/2,D2=near(r,7.4,10.4);
      wall(m,x,G,.1,w,h,d,l,{ground:true});wall(m,X,G,5.5-D2/2,rest,low,D2,l,{ground:true});belt(m,X,G+low+.05,5.5-D2/2,rest,D2,l.trim,.2,.06);belt(m,x,G+h+.05,.1,w,d,l.trim,.24,.06);
      roofscape(m,X,G+low,5.5-D2/2,rest-.1,D2-.1,l,r,rich,{garden:r()<.5?1:0,tank:.1});cap(m,x,G+h,.1,w-.1,d-.1,D,r,rich);return {x,z:5.5,h}
    },
    // Dark glass that follows a curve to the harbor.
    bow(m,h,D,r,rich){
      const l=D.main,s=r()<.5?-1:1,n=14,R=near(r,9.4,11),pts=[[-5.4*s,-5.2],[-5.4*s,5.3]];for(let i=0;i<=n;i++){const a=Math.PI/2*(1-i/n*near(r,1,1));pts.push([s*(-5.4+R*Math.sin(Math.PI/2*i/n+.02)*.98),-5.2+10.5*Math.cos(Math.PI/2*i/n)])}
      const p=s>0?pts:pts.slice().reverse(),lobby=Math.min(2.4,h*.2),inner=p.map(([x,z])=>[x*.94-.1*s,z*.94]);prism(m,inner,G,lobby,D.base,{ground:true});prism(m,p,G+lobby,h-lobby-.8,l);
      prism(m,inner,G+h-.8,.8,{...l,wall:l.trim,recipe:0,mat:0});m.deck={x:-2*s,y:G+h,z:-1,w:5.6,d:6};m.summit=[-2*s,-1,5];roofscape(m,-2*s,G+h,-1.2,5.6,6,l,r,rich,{screen:1});return {x:-3*s,z:5.3*.94,h:lobby}
    },
    // Granite that turns to glass as it climbs and steps in.
    tiers(m,h,D,r,rich){
      const top=D.accent,l=D.main;let w=near(r,10.4,11.4),d=near(r,9.8,10.8),y=G,z=5.5-d/2;const n=h>26?4:3,front={x:0,z:5.5,h:h*.3};
      for(let i=0;i<n;i++){const part=h*[.3,.28,.24,.18,.1][i]*(n===3?1.22:1),hh=Math.min(part,G+h-y),use=i<n/2?l:top;wall(m,0,y,z,w,hh,d,use,{ground:!i,cut:i?.5:0});y+=hh;belt(m,0,y+.04,z,w,d,l.trim,.12,.04);if(i<n-1){w-=near(r,1,1.9);d-=near(r,1,1.9)}}
      if(y<G+h-.05){wall(m,0,y,z,w,G+h-y,d,top);y=G+h}cap(m,0,y,z,w,d,D,r,rich);return front
    },
    // Houses in the sky: every few floors shift, with terraces where they do.
    jenga(m,h,D,r,rich){
      const l=D.main,w=near(r,6.4,8),d=near(r,6.4,8),n=clamp(Math.round(h/2.2),3,24),H=h/n;let y=G;
      for(let i=0;i<n;i++){const loose=i<2||i>n*.66?1:.34,x=(r()-.5)*2.6*loose,z=(r()-.5)*2.4*loose,W=w*near(r,.92,1.08),E=d*near(r,.92,1.08);wall(m,x,y,z,W,H-.1,E,l,{ground:!i});m.box(x,y+H-.1,z,W+.3,.1,E+.3,0xc9c7c0);if(rich&&loose===1)for(const s of [-1,1])m.box(x+s*(W/2+.4),y+H*.5,z+E*(r()-.5)*.6,.8,.07,1.5,0xbdbbb4);y+=H}
      cap(m,0,G+h,0,w*.9,d*.9,D,r,rich);return {x:0,z:d/2,h:H}
    },
    // Very tall, very thin, the same window all the way.
    pencil(m,h,D,r,rich){
      const l=D.main,s=clamp(h*.13,4.6,6.4),x=(r()-.5)*(11-s)*.7,z=(r()-.5)*(10.6-s)*.5,low=Math.min(4,h*.16);wall(m,-x*.3,G,.3,11,low,10.2,D.base,{ground:true});belt(m,-x*.3,G+low+.05,.3,11,10.2,l.trim,.16,.06);roofscape(m,x>0?-3:3,G+low,.3,4.4,9.6,l,r,rich,{garden:1});
      const n=Math.max(2,Math.round((h-low)/9)),H=(h-low)/n;for(let i=0;i<n;i++){wall(m,x,G+low+i*H,z,s,H-.7,s,l);m.box(x,G+low+(i+1)*H-.7,z,s-.7,.7,s-.7,0x2a2d30)}m.box(x,G+h-.7,z,s,.7,s,l.wall,l.roof);cap(m,x,G+h,z,s,s,D,r,rich);return {x:0,z:5.4,h:low}
    },
    // Steel that hangs like cloth: each corner of the outline moves as it climbs.
    ripple(m,h,D,r,rich){
      const l=D.main,n=clamp(Math.round(h/2.6),4,24),k=28,w=near(r,4.3,5),d=near(r,3.8,4.6),p1=r()*6,p2=r()*6,amp=near(r,.25,.46),low=Math.min(3,h*.15);wall(m,0,G,.2,10.8,low,10.4,D.base,{ground:true});belt(m,0,G+low+.04,.2,10.8,10.4,l.trim,.14,.05);
      const line=t=>Array.from({length:k},(_,i)=>{const a=-i*2*Math.PI/k,c=Math.cos(a),s=Math.sin(a),q=1/Math.max(Math.abs(c)**3+Math.abs(s)**3,.001)**(1/3),f=1+amp*.3*Math.sin(a*5+p1+t*4.2)*Math.sin(t*6.3+p2)+amp*.14*Math.sin(a*9+t*9);return [c*q*w*f,s*q*d*f]});
      for(let i=0;i<n;i++)prism(m,line(i/n),G+low+(h-low)*i/n,(h-low)/n,l,{top:line((i+1)/n),roof:i===n-1?l.roof:null});cap(m,0,G+h,0,w*1.3,d*1.3,D,r,rich);return {x:0,z:5.4,h:low}
    },
    // Floors that turn a little, one after another.
    twist(m,h,D,r,rich){
      const l=D.main,s=near(r,4,4.9),turn=(r()<.5?-1:1)*near(r,.5,1.3)*Math.min(1,h/26),slim=near(r,.72,.92),n=clamp(Math.round(h/1.6),4,26),low=Math.min(2.6,h*.18);wall(m,0,G,0,10.6,low,10.2,D.base,{ground:true});
      const line=t=>{const a=turn*t,k=s*(1-(1-slim)*t),c=Math.cos(a)*k,q=Math.sin(a)*k;return [[-1,-.72],[-1,.72],[-.72,1],[.72,1],[1,.72],[1,-.72],[.72,-1],[-.72,-1]].map(([x,z])=>[x*c-z*q,x*q+z*c])};
      for(let i=0;i<n;i++)prism(m,line(i/n),G+low+(h-low)*i/n,(h-low)/n,l,{top:line((i+1)/n),roof:i===n-1?l.roof:null});cap(m,0,G+h,0,s*slim*1.3,s*slim*1.3,D,r,rich);return {x:0,z:5.1,h:low}
    },
    // A sharp glass tower with a top cut at a slant.
    blade(m,h,D,r,rich){
      const l=D.main,w=near(r,7,9.4),d=near(r,6.6,9),x=(r()-.5)*(11.2-w),z=5.4-d/2,a=near(r,.6,2),lean=near(r,.84,1),s=r()<.5?-1:1,low=Math.min(3,h*.16);wall(m,0,G,.1,11.2,low,10.7,D.base,{ground:true});belt(m,0,G+low+.04,.1,11.2,10.7,l.trim,.12,.05);
      const p=cutBox(x,z,w,d,a),t=p.map(([X,Z])=>[x+(X-x)*lean+s*(1-lean)*w*.4,z+(Z-z)*lean]),fall=Math.min(5,h*.12);prism(m,p,G+low,h-low,l,{top:t,lift:p.map(([X])=>-fall*(.5+s*(X-x)/w)),roof:0x7f9098});m.deck={x,y:G+h-fall,z,w:w*.8,d:d*.8};m.summit=[x,z,w];return {x:0,z:5.45,h:low}
    },
    // Two shafts, or three, that share a base.
    bundle(m,h,D,r,rich){
      const l=D.main,n=D.count||2,low=clamp(h*.2,2.4,7),w=10.9/n-.5;wall(m,0,G,.1,11.3,low,10.6,D.base,{ground:true});belt(m,0,G+low+.06,.1,11.3,10.6,l.trim,.2,.1);let best=0,tall=0;
      for(let i=0;i<n;i++){const H=i===(D.seed%n)?h:h*near(r,.72,.95),x=(i-(n-1)/2)*(w+.5),d=near(r,5.4,8.4),z=(r()-.5)*(9.8-d);wall(m,x,G+low,z,w,H-low,d,i%2?D.accent:l,{cut:D.cut?.5:0});belt(m,x,G+H+.05,z,w,d,l.trim,.2,.08);if(H===h){best=x;tall=z;cap(m,x,G+H,z,w-.1,d-.1,D,r,rich)}else roofscape(m,x,G+H,z,w-.1,d-.1,l,r,rich,{screen:1})}
      if(h>18)m.box(0,G+low+(h-low)*.5,0,w+1,1,1.6,0x6d7376);m.summit=[best,tall,w];return {x:0,z:5.4,h:low}
    },
    // The sharp corner where an avenue cuts the grid.
    wedge(m,h,D,r,rich){
      const l=D.main,s=r()<.5?-1:1,n=6,pts=[[-5.4*s,-5.3],[-5.4*s,5.3]];for(let i=0;i<=n;i++){const a=Math.PI/2*(1-2*i/n);pts.push([s*(4.5+Math.cos(a)*1),.2+Math.sin(a)*1])}const p=s>0?pts:pts.slice().reverse(),base=Math.min(3,h*.2),out=k=>p.map(([x,z])=>[x*k,z*k]);
      prism(m,p,G,base,D.base,{ground:true});prism(m,out(1.03),G+base-.1,.2,{...l,mat:0,recipe:0,wall:l.trim,roof:l.trim});prism(m,p,G+base,h-base-1.6,l);prism(m,out(1.02),G+h-1.7,.16,{...l,mat:0,recipe:0,wall:l.trim,roof:l.trim});prism(m,p,G+h-1.6,1.6,D.crest);prism(m,out(1.07),G+h-.12,.34,{...l,mat:0,recipe:0,wall:l.trim,roof:l.roof});
      m.deck={x:-2.6*s,y:G+h+.2,z:0,w:4,d:6};m.summit=[-2.6*s,0,4];roofscape(m,-2.8*s,G+h+.2,0,4.4,6.4,l,r,rich,{tank:.5,wall:.05});return {x:-5.4*s*.2,z:3.2,h:base}
    },
    // Prewar apartments around a court, with tanks on the roof.
    court(m,h,D,r,rich){
      const l=D.main,base=Math.min(2.2,h*.25),s=near(r,3.4,4),back=near(r,4,5.4),parts=[[0,-5.4+back/2,11.3,back],[-5.65+s/2,0,s,10.9],[5.65-s/2,0,s,10.9]];
      for(const [x,z,w,d] of parts){wall(m,x,G,z,w,base,d,D.base,{ground:true});wall(m,x,G+base,z,w,h-base,d,l);belt(m,x,G+base+.05,z,w,d,l.trim,.14,.07);belt(m,x,G+h+.1,z,w,d,l.trim,.26,.14)}
      m.as(MAT.paving,()=>m.rect(0,G+.02,2.4,4,6,0x8c8778));if(rich)for(const a of [-1,1])tree(m,a*.8,3.4,.5,false,G);
      roofscape(m,0,G+h,-5.4+back/2,11,back-.2,l,r,rich,{tank:.95});for(const a of [-1,1])roofscape(m,a*(5.65-s/2),G+h,2.6,s-.2,5.2,l,r,rich,{tank:.3});m.deck={x:0,y:G+h,z:-5.4+back/2,w:11,d:back};m.summit=[0,-3,4];return {x:-5.65+s/2,z:5.45,h}
    },
    // A big plain block that fills its lot, with a street front of shops.
    block(m,h,D,r,rich){
      const l=D.main,w=near(r,10.4,11.6),d=near(r,9.8,11.1),z=5.55-d/2,base=Math.min(2.1,h*.3),notch=h>7&&r()<.6;
      wall(m,0,G,z,w,base,d,D.base,{ground:true});belt(m,0,G+base+.05,z,w,d,l.trim,.16,.09);
      if(notch){const k=near(r,.7,.86),H=(h-base)*k;wall(m,0,G+base,z,w,H,d,l);belt(m,0,G+base+H+.1,z,w,d,l.trim,.24,.16);const W=w*near(r,.6,.84),E=d*near(r,.6,.8);wall(m,0,G+base+H,z-.5,W,h-base-H,E,l);belt(m,0,G+h+.08,z-.5,W,E,l.trim,.2,.1);cap(m,0,G+h,z-.5,W-.1,E-.1,D,r,rich)}
      else{wall(m,0,G+base,z,w,h-base,d,l);dress(m,0,G+base,z,w,d,h-base,l,rich);cap(m,0,G+h,z,w-.1,d-.1,D,r,rich)}
      return {x:0,z:5.55,h:base}
    },
    // Iron fronts and brick lofts, two or three to a lot, each with its own cornice.
    lofts(m,h,D,r,rich){
      const n=D.count||2;let x=-5.7,out=null;
      for(let i=0;i<n;i++){const w=11.4/n*(i===n-1?1:near(r,.9,1.1)),W=i===n-1?5.7-x:w,H=i===D.seed%n?h:h*near(r,.78,.98),d=near(r,9.6,11),l=[D.main,D.accent,D.third][i%3],u=x+W/2,base=Math.min(1.5,H*.3);wall(m,u,G,5.5-d/2,W-.03,base,d,D.base,{ground:true});wall(m,u,G+base,5.5-d/2,W-.03,H-base,d,l);belt(m,u,G+base+.06,5.5-d/2,W,d,l.trim,.14,.08);
        m.box(u,G+H-.1,5.58,W,.46,.34,l.trim);if(rich)for(let j=0;j<5;j++)m.box(u-W*.42+j*W*.21,G+H-.34,5.62,.12,.26,.2,l.trim);roofscape(m,u,G+H,5.4-d/2,W-.1,d-.3,l,r,rich,{tank:.6});if(H===h){out={x:u,z:5.5,h:H};m.deck={x:u,y:G+H,z:0,w:W,d};m.summit=[u,0,W]}if(rich&&D.stairs&&i%2===0)escape(m,u,G+base,5.52,H-base,Math.min(2.4,W*.6));x+=W}
      return out||{x:0,z:5.5,h}
    },
    // A row of townhouses: high stoops, tall parlor windows, a heavy cornice.
    stoops(m,h,D,r,rich){
      const n=D.count||4,w=11.5/n,even=Math.min(h,near(r,4.2,5.6));let top=null;
      for(let i=0;i<n;i++){const main=i===D.seed%n,H=main?h:even*near(r,.96,1.04),x=-5.75+w*(i+.5),l=[D.main,D.accent,D.main,D.third][i%4],d=near(r,7,8);wall(m,x,G,4.1-d/2,w-.02,H,d,l);m.box(x,G+H-.16,4.2,w-.04,.4,.34,l.trim);
        // The stoop, its rails, the door and a small front garden.
        const door=x-w*.24;for(let j=0;j<5;j++)m.box(door,G,4.22+j*.2,.62,.68-j*.13,.2,blend(l.wall,0xffffff,.12));m.box(door,G+.68,4.13,.5,1,.08,pick(r,[0x2b2a28,0x3c2a20,0x23352d]));m.box(door,G+1.72,4.18,.66,.12,.2,l.trim);if(rich)m.as(MAT.leaf,()=>m.box(x+w*.24,G,4.72,w*.4,.32,.7,0x4d6237));
        roofscape(m,x,G+H,4-d/2,w-.12,d-.3,{...l,trim:l.wall},r,false,{tank:0,wall:.14});if(main)top={x,z:4.1,h:H};m.as(MAT.leaf,()=>{if(rich||i%2)m.drum(x,G,-4.4+r()*.6,.8,1.1,pickOf(city.trees,r()),.5,6)})}
      m.deck={x:top.x,y:G+h,z:0,w,d:6};m.summit=[top.x,0,w];return top
    },
    // Brick walk-ups with fire escapes over the shops.
    walkups(m,h,D,r,rich){return bodies.lofts(m,h,{...D,stairs:1,count:D.count||3},r,rich)},
    // Red towers in the shape of a cross, standing in green.
    crosses(m,h,D,r,rich){
      const l=D.main,a=near(r,3,3.6),L=near(r,8.6,10);m.as(MAT.paving,()=>m.rect(0,G+.01,0,11.6,11.2,0x56693f));for(const [w,d] of [[L,a],[a,L]]){wall(m,0,G,0,w,h,d,l,{ground:false});belt(m,0,G+h+.05,0,w,d,l.trim,.16,.05)}
      m.as(MAT.roof,()=>m.box(0,G+h,0,a*.8,1.3,a*.8,l.wall,0x77787a));roofscape(m,0,G+h,L*.34,a*.9,2.4,l,r,false,{tank:0});for(const s of [-1,1])for(const t of [-1,1])if(r()<.85)tree(m,s*near(r,3.6,4.8),t*near(r,3.4,4.8),near(r,.8,1.2),!rich,G);m.deck={x:0,y:G+h,z:0,w:a,d:a};m.summit=[0,0,a];return {x:0,z:L/2,h}
    },
    // A brick slab whose end comes down in steps, each with a terrace.
    terraces(m,h,D,r,rich){
      const l=D.main,s=r()<.5?-1:1,w=near(r,4.6,5.8),n=clamp(Math.round(h/4),3,6),L=10.6,back=near(r,.36,.5),low=h*near(r,.42,.6),base=1.3,X=s*(11.4-w)/2,z0=-5.3;
      wall(m,0,G,z0+2.2,11.4,base,4.4,D.base,{ground:true});wall(m,0,G+base,z0+2.2,11.4,h-base,4.4,l);belt(m,0,G+h+.08,z0+2.2,11.4,4.4,l.trim,.2,.05);
      const run=L-4.4,step=run/n;for(let i=0;i<n;i++){const H=h-(h-low)*(i+1)/n,z=z0+4.4+(i+.5)*step;wall(m,X,G,z,w,base,step,D.base,{ground:true});wall(m,X,G+base,z,w,H-base,step,l);for(const a of [-1,1])m.box(X+a*(w/2-.05),G+H,z,.1,.3,step,l.trim);m.box(X,G+H,z+step/2-.05,w,.3,.1,l.trim)}
      m.as(MAT.paving,()=>m.rect(-s*w/2,G+.02,2.1,11.2-w,6.4,0x5f7a42));for(let i=0;i<3;i++)tree(m,-s*near(r,1.6,4.6),near(r,0,4.6),near(r,.6,.95),!rich,G);
      cap(m,0,G+h,z0+2.2,11.3,4.3,D,r,rich);return {x:X,z:5.3,h:low}
    },
    // White brick of the 1960s with balconies and a stepped top.
    balconies(m,h,D,r,rich){
      const l=D.main,w=near(r,9.4,11.2),d=near(r,7.4,9.6),z=5.4-d/2,n=Math.max(1,Math.round(h*.82/l.floor)),H=h*.82,base=1.3;wall(m,0,G,z,w,base,d,D.base,{ground:true});wall(m,0,G+base,z,w,H-base,d,l);
      const cols=pick(r,[[-.36,.36],[-.3,0,.3],[.2],[-.4,-.1,.2]]);for(const c of cols){if(rich)for(let i=2;i<n;i++)m.box(c*w,G+i*H/n,z+d/2+.28,1.3,.3,.56,blend(l.wall,0xffffff,.2));else m.box(c*w,G+2,z+d/2+.2,1.3,H-2.6,.4,blend(l.wall,0x333a40,.35))}
      let W=w,E=d,y=G+H;for(let i=0;i<3;i++){W*=.84;E*=.84;const p=h*.06;wall(m,0,y,z-.3*i,W,p,E,l);y+=p;belt(m,0,y+.03,z-.3*i,W,E,l.trim,.08,.04)}cap(m,0,y,z-.9,W,E,D,r,rich);return {x:0,z:5.4,h:H}
    },
    // A wooden house under a pitched roof, in a garden.
    house(m,h,D,r,rich){
      const l=D.main,w=near(r,5.4,7.2),d=near(r,5.6,7.4),x=(r()-.5)*3,z=(r()-.5)*1.6,rise=near(r,1.5,2.4),H=Math.max(2,h-rise*.6),a=w/2+.25,b=d/2+.25,y=G+H;m.as(MAT.paving,()=>m.rect(0,G+.01,0,11.7,11.3,0x5f7a42));
      wall(m,x,G,z,w,H,d,l);m.as(MAT.roof,()=>{for(const s of [-1,1])m.quad([x+s*a,y-.15,z-b],[x+s*a,y-.15,z+b],[x,y+rise,z+b],[x,y+rise,z-b],l.roof)});for(const s of [-1,1])m.tri([x-w/2,y,z+s*d/2],[x+w/2,y,z+s*d/2],[x,y+rise,z+s*d/2],l.wall);
      m.box(x,G+1.15,z+d/2+.6,w*.9,.12,1.3,l.trim,l.roof);for(const s of [-.42,-.14,.14,.42])m.box(x+s*w,G,z+d/2+1.14,.1,1.2,.1,l.trim);m.box(x+w*.28,y+rise*.3,z-d*.2,.5,rise,.5,0x7d4a3a);if(r()<.5)wall(m,x-w*.5-.9,G,z-.6,2,H*.55,d*.6,l);
      for(let i=0;i<5;i++){const u=(r()<.5?-1:1)*near(r,w/2+1,5.25),v=near(r,-5.2,5.2);if(Math.abs(u-x)>w/2+.8)tree(m,u,v,near(r,.6,1.1),!rich,G)}m.deck={x,y:y+.2,z,w:w*.5,d:d*.5};m.summit=[x,z,3];return {x,z:z+d/2,h:H}
    },
    // Columns and a pediment: courts, town halls and banks.
    civic(m,h,D,r,rich){
      const l=D.main,w=near(r,9.6,11),d=near(r,8,9.4),z=-.6,H=h*.86,base=.9;for(let i=0;i<5;i++)m.box(0,G,z+d/2+1.3-i*.22,w*.86,.18*(i+1),.24,l.trim);m.box(0,G,z,w,base,d,l.trim);wall(m,0,G+base,z,w,H-base,d,l);belt(m,0,G+H+.1,z,w,d,l.trim,.4,.2);
      const n=6,c=Math.min(H-base-.5,7);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w*.14;m.drum(x,G+base,z+d/2+.8,.24,c,l.trim,.2,10)}m.box(0,G+base+c,z+d/2+.45,w*.84,.5,1.5,l.trim);const y=G+base+c+.5,a=w*.43,f=z+d/2+1.2;m.tri([-a,y,f],[a,y,f],[0,y+1.5,f],l.trim);for(const s of [-1,1])m.quad([s*a,y,f],[0,y+1.5,f],[0,y+1.5,z],[s*a,y,z],0x8a9a92);
      cap(m,0,G+H,z-.4,w*.6,d*.6,D,r,rich);return {x:0,z:z+d/2+.2,h:base+c}
    },
    // Sheds and works: big windows, saw-tooth roof, a chimney.
    works(m,h,D,r,rich){
      const l=D.main,w=11.3,d=10.4,z=.2,H=Math.max(2,h-1.4),n=4;wall(m,0,G,z,w,H,d,l,{ground:true});for(let i=0;i<n;i++){const a=-w/2+i*w/n,b=a+w/n,y=G+H;m.as(MAT.roof,()=>m.quad([a,y,z-d/2],[a,y,z+d/2],[b,y+1.4,z+d/2],[b,y+1.4,z-d/2],0x85837e));for(const s of [-1,1])m.tri([a,y,z+s*d/2],[b,y,z+s*d/2],[b,y+1.4,z+s*d/2],l.wall);m.as(MAT.loft,()=>m.panel([b,y,z+d/2],[b,y,z-d/2],[b,y+1.4,z-d/2],[b,y+1.4,z+d/2],0x8c9a9f,1,8,3,4))}
      m.drum(-4,G+H,-3.4,.5,Math.min(4.1,h*.4+2),0x8a4f3c,.34,12);m.deck={x:2,y:G+H+1,z,w:6,d:8};m.summit=[2,0,4];return {x:0,z:5.4,h:H}
    },
    // A drum of glass or stone.
    drum(m,h,D,r,rich){
      const l=D.main,R=near(r,4.4,5.2),p=round(0,0,R,R,22),low=Math.min(2.4,h*.25);prism(m,round(0,0,R*.93,R*.93,22),G,low,D.base,{ground:true});prism(m,p,G+low,h-low,l);prism(m,round(0,0,R*1.02,R*1.02,22),G+h-.2,.3,{...l,mat:0,recipe:0,wall:l.trim,roof:l.roof});m.deck={x:0,y:G+h+.1,z:0,w:R*1.2,d:R*1.2};m.summit=[0,0,R];if(D.top==='dome')finish.dome(m,0,G+h+.1,0,R*2,R*2,D,r);else roofscape(m,0,G+h+.1,0,R*1.25,R*1.25,l,r,rich,{screen:1,wall:.05});return {x:0,z:R*.95,h:low}
    },
    // A bare frame of great X braces, or arms that hold out rooms.
    braced(m,h,D,r,rich){
      const l=D.main,w=near(r,8,10),d=near(r,7.6,9.4),k=near(r,.66,.9),n=Math.max(2,Math.round(h/11)),low=box4(0,0,w,d),t=f=>low.map(([x,z])=>[x*(1-(1-k)*f),z*(1-(1-k)*f)]);prism(m,low,G,h,l,{top:t(1),ground:true});
      for(let i=0;i<n;i++){const A=t(i/n),B=t((i+1)/n),y=G+h*i/n,Y=G+h*(i+1)/n;for(let j=0;j<4;j++){const q=(j+1)%4;m.beam([A[j][0]*1.01,y,A[j][1]*1.01],[B[q][0]*1.01,Y,B[q][1]*1.01],.26,D.main.trim);m.beam([A[q][0]*1.01,y,A[q][1]*1.01],[B[j][0]*1.01,Y,B[j][1]*1.01],.26,D.main.trim);m.beam([B[j][0]*1.01,Y,B[j][1]*1.01],[B[q][0]*1.01,Y,B[q][1]*1.01],.22,D.main.trim)}}
      cap(m,0,G+h,0,w*k,d*k,D,r,rich);return {x:0,z:d/2,h:2}
    }
  };
  // Landings, rails and ladders on a wall that faces the street.
  function escape(m,x,y,z,h,w){const n=Math.min(9,Math.floor(h/1.15)),c=0x2b2b2c;for(let i=0;i<n;i++){const b=y+.5+i*h/n;m.box(x,b,z+.3,w,.05,.6,c);m.box(x,b+.42,z+.58,w,.04,.04,c);for(const s of [-1,1])m.box(x+s*w/2,b,z+.58,.04,.45,.04,c);if(i<n-1)m.beam([x-(i%2?-1:1)*w*.36,b,z+.34],[x+(i%2?-1:1)*w*.36,b+h/n,z+.34],.08,c)}}
  bodies.escape=escape;
  // For each: the skins it comes in, the tops it may wear and how much they add to
  // its height, as a share of the body with a least and a most.
  const stone=['limestone','piers','buff'],bricks=['brick','buff'],office=['grid','ribbed','gilded','black','bronze','bands','glass','granite'],glassy=['glass','pale','teal','glass'];
  const bodyKinds={
    setbacks:{in:[...stone,'piers','brick'],base:'limestone',tops:{flat:3,pyramid:2,spire:2,temple:2,crown:1},old:1},
    campanile:{in:[...stone,'limestone'],base:'limestone',tops:{pyramid:4,dome:2,spire:2,temple:2},old:1},
    prismatic:{in:['glass','pale'],base:'pale',tops:{bare:1},peak:16},slab:{in:office,base:'glass',tops:{plant:1}},wings:{in:['grid','bands','ribbed','white','granite'],base:'bands',tops:{plant:1}},
    bow:{in:['black','glass','bronze','teal'],base:'glass',tops:{bare:1},peak:2},tiers:{in:['granite','limestone'],accent:['glass','pale','teal'],base:'granite',tops:{pyramid:2,dome:1,plant:2}},jenga:{in:['glass','pale'],base:'glass',tops:{plant:1}},
    pencil:{in:['grid','ribbed','pale'],base:'limestone',tops:{plant:1,bare:1}},ripple:{in:['ribbed','pale','white'],base:'brick',tops:{plant:1}},twist:{in:glassy,base:'bands',tops:{plant:1}},blade:{in:glassy,base:'bands',tops:{bare:1},peak:1},
    bundle:{in:[...office,...glassy],accent:office,base:'bands',tops:{plant:1}},wedge:{in:['limestone','buff'],base:'limestone',tops:{bare:1},old:1,peak:3},court:{in:[...bricks,'limestone'],base:'limestone',tops:{flat:1},old:1,peak:3},
    block:{in:['limestone','buff','brick','grid','bands'],base:'limestone',tops:{flat:4,mansard:1},old:1},lofts:{in:['iron','loft','iron','limestone'],accent:['loft','iron','brick'],base:'iron',tops:{flat:1},old:1,peak:3},
    stoops:{in:['brownstone'],accent:['brownstone','brick'],base:'brownstone',tops:{bare:1},peak:1.6},walkups:{in:['brick','buff'],accent:['brick','buff','brick'],base:'iron',tops:{flat:1},old:1,peak:3},crosses:{in:['brick'],base:'brick',tops:{bare:1},peak:1.6},
    terraces:{in:['brick','buff','brick'],base:'limestone',tops:{flat:1}},
    balconies:{in:['white','white','brick'],base:'bands',tops:{flat:1}},house:{in:['siding','siding','brick'],base:'siding',tops:{bare:1},peak:1.6},civic:{in:['limestone','white'],base:'limestone',tops:{dome:2,flat:1}},works:{in:['works','loft'],base:'works',tops:{bare:1},peak:3},
    drum:{in:['glass','bands','limestone','black'],base:'glass',tops:{bare:3,dome:1},peak:2},braced:{in:['black','glass','bronze'],base:'glass',tops:{plant:1}}
  };
  return {bodies,bodyKinds}
})();
