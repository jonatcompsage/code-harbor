'use strict';
// More bodies for each kind of code, so that files of one kind look related and
// not the same. A family says one thing in several ways: threads are always
// shafts that meet, lists are always equal parts in a pile. `forms` in
// newyork.js names the families. Which one of its family a file gets follows
// from its place, and the city gives the walls, the roofs and the ornaments.
const edged=(look,k=.4)=>({...look,wall:blend(look.wall,look.trim,k)});
const darker=(look,k=.3)=>({...look,wall:blend(look.wall,0x14181c,k)});
// A hall at the street that carries something else.
function podium(m,look,h,w=11,d=9.9,z=.05){block(m,0,.3,z,w,h,d,edged(look),{ground:true});cornice(m,0,.4+h,z,w,d,look.trim,.3,.16)}
// A pitched roof in the city's own way.
function houseRoof(m,design,x,y,z,w,d,rise,rich,along=false){
  const {look}=design,tint=pickOf(city.copper,(variantOf(m,97,x*10|0)+.5)/97);
  if(city.arches&&!along)gableRoof(m,x,y,z,w,d,rise,tint,look.wall,look.trim,rich);else pitched(m,x,y,z,w,d,rise,tint,look.wall,look.trim,along,rich)
}
// A row of low green on a ledge. It stays green, since amber means an edit.
const hedge=(m,x,y,z,w,d,h=.5)=>m.as(MAT.leaf,()=>m.box(x,y,z,w,h,d,city.trees[variantOf(m,4,5)]));
// Posts at the corners of a wall.
function quoins(m,x,y,z,w,d,h,t,tint){for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*(w/2-t*.3),y,z+b*(d/2-t*.3),t,h,t,tint)}
// A ball of plates.
function globe(m,x,y,z,R,tint,n=12){let a=.3,b=0;for(const t of [.1,.22,.36,.5,.64,.78,.9,1]){const c=t<1?Math.sin(Math.PI*t)*R:.05,e=R*(1-Math.cos(Math.PI*t));m.drum(x,y+b,z,a,e-b,tint,c,n);a=c;b=e}}
Object.assign(shapes,{
  // ---------- Threads: shafts that run side by side and meet ----------
  // Two towers with bridges between them.
  twins(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,base=Math.min(4,h*.24),z=-.35,d=6.4+r()*1.4,k=.84+.13*r(),round=variantOf(m,3,2)===0,low=h*k;
    podium(m,look,base);
    for(const [s,H] of [[side,h],[-side,low]]){
      const x=s*3.15;if(round)prism(m,circle(x,z,2.55,12),.3+base,H-base,look);else{block(m,x,.3+base,z,4.5,H-base,d,look);quoins(m,x,.3+base,z,4.5,d,H-base,.34,look.trim)}
    }
    const n=h>30?3:h>13?2:1;
    for(let i=0;i<n;i++){const y=base+(low-base)*(n>1?.34+.3*i:.55);block(m,0,y,z,2.6,1.5,2.4,{...edged(look,.6),bay:.8});for(const t of [0,1.5])m.box(0,y+t-.08,z,2.7,.2,2.7,look.trim);if(rich)for(const s of [-1,1])m.beam([s*1.05,y-1.5,z],[s*.1,y-.05,z],.24,look.trim)}
    const w=round?4:4.5,e=round?4:d;ledge(m,design,-side*3.15,.3+low,z,w,e,2);sideRoof(m,design,-side*3.15,.4+low,z,w,e,r,rich,.6);
    ledge(m,design,side*3.15,.3+h,z,w,e);roofTop(m,design,side*3.15,.4+h,z,w,e,r,rich);return {x:0,z:5,h:base}
  },
  // Nine shafts tied in one bundle. They stop at different floors.
  bundle(m,h,design,r,rich){
    const {look}=design,w=3.5,d=3.2,lead=[0,1,2,4][Math.floor(r()*4)],tops=Array.from({length:9},(_,i)=>h*(i===lead?1:(i>5?.34:.5)+.11*Math.floor(r()*4)));
    const at=i=>[(i%3-1)*w,(Math.floor(i/3)-1)*d+.15];
    tops.forEach((H,i)=>{const [x,z]=at(i);block(m,x,.3,z,w,H,d,i%2?edged(look,.22):look,{ground:true});if(i!==lead)parapet(m,x,.3+H,z,w,d,look.trim,.4);if(city.crowned&&i!==lead&&i%2===0)pinnacle(m,x+(i%3-1)*(w/2-.3),.3+H,z+(Math.floor(i/3)-1)*(d/2-.3),.9,look.trim);if(rich||i>5)for(const a of [-1,1])m.box(x+a*(w/2-.02),.3,z+d/2,.22,H,.22,look.trim)});
    // Belts where all of them meet.
    for(const t of h>16?[.16,.33]:[.3])m.box(0,.3+h*t,.15,w*3+.24,.55,d*3+.24,darker(look,.45).wall);
    const second=tops.map((H,i)=>[i===lead?0:H,i]).sort((a,b)=>b[0]-a[0])[0][1],[u,v]=at(second);sideRoof(m,design,u,.3+tops[second],v,w,d,r,rich,.5);
    const [x,z]=at(lead);ledge(m,design,x,.3+h,z,w,d,4);roofTop(m,design,x,.4+h,z,w,d,r,rich);return {x:0,z:.15+d*1.5,h:tops[7]}
  },
  // ---------- Classes: a house for each one ----------
  // A row of narrow houses, each with its own color and roof line.
  rowhouses(m,h,design,r,rich){
    const {look}=design,n=clamp(design.units,2,4),w=11/n,lead=Math.floor(r()*n),z=.05,tones=[look.wall,blend(look.wall,look.trim,.5),blend(look.wall,0x1c2024,.22),blend(look.wall,0xffffff,city.crowned?.08:.2)];let front,top;
    for(let i=0;i<n;i++){
      const x=-5.5+w*(i+.5),H=i===lead?h:h*(.62+.28*r()),d=9.9-(i%2)*.8,own={...look,wall:tones[(i+lead)%4],bay:look.bay*(.85+.3*r())},rise=Math.min(w*.62,h*.3);
      block(m,x,.3,z-(9.9-d)/2,w-.14,H,d,own,{ground:true});m.box(x,.3+Math.min(3,H*.4),z-(9.9-d)/2,w-.05,.2,d+.14,look.trim);
      if(i===lead){front={x,z:z+d/2-(9.9-d)/2,h:H};top=[x,H,z-(9.9-d)/2,w-.14,d]}
      else{houseRoof(m,{...design,look:own},x,.3+H,z-(9.9-d)/2,w-.5,d-.5,rise,rich);m.box(x,.3,z-(9.9-d)/2+d/2+.06,1,1.9,.12,0x1f2a31);if(rich)m.box(x+w*.3,.3+H,z-2.6,.5,rise+.5,.7,0x6a4a3c)}
    }
    const [x,H,Z,W,D]=top;ledge(m,design,x,.3+H,Z,W,D);roofTop(m,design,x,.4+H,Z,W,D,r,rich);front.x=clamp(front.x,-3.2,3.2);return front
  },
  // A main house between two wings.
  campus(m,h,design,r,rich){
    const {look}=design,n=clamp(design.units,2,4),c=4.6+r()*.5,w=(11-c)/2,low=h*(.5+.18*r()),odd=.8+.3*r(),own=edged(look,.45);
    for(const s of [-1,1]){
      const H=Math.min(h*.86,s>0?low:low*odd),x=s*(c/2+w/2);block(m,x,.3,-.5,w+.1,H,8.4,own,{ground:true});m.box(x,.3+H*.5,-.5,w+.2,.2,8.6,look.trim);
      if(H<9)houseRoof(m,{...design,look:own},x,.3+H,-.5,w-.2,8.1,Math.min(2.2,H*.4),rich);else{ledge(m,design,x,.3+H,-.5,w,8.4,2);sideRoof(m,design,x,.4+H,-.5,w,8.4,r,rich,.5)}
    }
    block(m,0,.3,.1,c,h,9.9,look,{ground:true});quoins(m,0,.3,.1,c,9.9,h,.5,look.trim);
    if(n>2)for(const s of [-1,1]){m.box(s*(c/2+w/2),.3,4.2,w*.7,Math.min(2.6,low*.5),1.2,own.wall,look.roof);if(n<4)break}
    ledge(m,design,0,.3+h,.1,c,9.9);roofTop(m,design,0,.4+h,.1,c,9.9,r,rich);return {x:0,z:5.05,h}
  },
  // ---------- Functional code: every floor changes the one before ----------
  // A shaft with a sloping shoulder on one side, on both, or to the street.
  wedge(m,h,design,r,rich){
    const {look}=design,kind=variantOf(m,3,3),side=r()<.5?-1:1,base=Math.min(3.4,h*.24),H=h-base,cut=H*(.3+.3*r()),y=.3+base,z=.1,d=8.8;
    podium(m,look,base);
    const slope=(x,w,Z,D,lift)=>{prism(m,box4(x,Z,w,D),y,H*.97,look,{lift});const p=box4(x,Z,w,D);for(let i=0;i<4;i++){const j=(i+1)%4;m.beam([p[i][0],y+H*.97+lift[i],p[i][1]],[p[j][0],y+H*.97+lift[j],p[j][1]],.24,look.trim)}};
    let X=0,W=4.6,Z=z,D=d;
    if(kind===0){X=side*2.6;W=5;const w=5.2;slope(X-side*(W/2+w/2),w,z,d-.5,side>0?[-cut,-cut,0,0]:[0,0,-cut,-cut])}
    else if(kind===1)for(const s of [-1,1])slope(s*(W/2+1.5),3,z,d-.5,s>0?[0,0,-cut,-cut]:[-cut,-cut,0,0]);
    else{W=9.4;D=4.6;Z=z-2;slope(0,8.8,Z+D/2+2,4,[0,-cut,-cut,0])}
    block(m,X,y,Z,W,H,D,kind===1?edged(look,.25):look);quoins(m,X,y,Z,W,D,H,.3,look.trim);
    ledge(m,design,X,.3+h,Z,W,D);roofTop(m,design,X,.4+h,Z,W,D,r,rich);return {x:0,z:5,h:base}
  },
  // Oval floors whose middle sways from side to side on the way up.
  sway(m,h,design,r,rich){
    const {look}=design,base=Math.min(3,h*.24),H=h-base,n=clamp(Math.round(H/2.4),3,16),turns=(.5+.6*r())*(r()<.5?-1:1),a=4.5,slim=.12+.14*r(),sides=rich?12:8;
    const at=t=>circle(0,0,1,sides).map(([x,z])=>[x*a*(1-slim*t)+Math.sin(t*turns*6.283)*.95,.05+z*(4.3-slim*3*t)]);
    podium(m,look,base);for(let i=0;i<n;i++){const y=.3+base+H*i/n,low=at(i/n),top=at((i+1)/n);prism(m,low,y,H/n,look,{top,roof:i===n-1?look.roof:null});if(i%2===0||rich)prism(m,low.map(([x,z])=>[x*1.035,z*1.035]),y-.12,.24,{...look,mat:0,wall:look.trim},{roof:look.trim})}
    const X=Math.sin(turns*6.283)*.95,u=a*(1-slim)*1.36,v=(4.3-slim*3)*1.36;if(city.perch&&h>9)perches[city.perch](m,0,.4+base,.05,10.6,9.6,look,1,2);
    roofTop(m,design,X,.3+h,.05,u,v,r,rich);m.deck.pts=at(1);return {x:0,z:5,h:base}
  },
  // A great stair. Each step hands on to a higher one.
  stair(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,n=h>20?4:3,last=4.4,w=(11-last)/(n-1),turned=variantOf(m,2,4);
    for(let i=0;i<n;i++){
      const end=i===n-1,W=end?last:w,x=side*(end?5.5-last/2:-5.5+w*(i+.5)),H=end?h:h*(.24+.66*i/(n-1)),d=turned?9.9-i*.5:9.6;
      block(m,x,.3,.1,W,H,d,i%2?edged(look,.3):look,{ground:true});
      if(!end){parapet(m,x,.3+H,.1,W,d,look.trim,.45);if(!city.crowned)hedge(m,x,.3+H,.1+d/2-.55,W-.6,.5);else if(city.perch&&i===n-2&&H>6)perches[city.perch](m,x,.4+H,.1,W,d,look,.9,2);m.beam([x-side*w*.5,.3+H,.1+d/2+.06],[x+side*w*.5,.3+h*(.24+.66*(i+1)/(n-1))*.985,.1+d/2+.06],.2,look.trim)}
      else{ledge(m,design,x,.3+h,.1,W,d);roofTop(m,design,x,.4+h,.1,W,d,r,rich)}
    }
    return {x:0,z:5,h:h*.45}
  },
  // Square blocks on one another, each given a turn.
  turned(m,h,design,r,rich){
    const {look}=design,base=Math.min(3,h*.22),H=h-base,n=h>34?5:h>18?4:3,step=(r()<.5?-1:1)*(.26+.3*r()),s=3.75;podium(m,look,base);let pts;
    for(let i=0;i<n;i++){
      const a=step*i,k=s*(1-.05*i),y=.3+base+H*i/n,c=Math.cos(a),q=Math.sin(a);pts=box4(0,0,2,2).map(([x,z])=>[(x*c-z*q)*k,.05+(x*q+z*c)*k]);
      prism(m,pts,y,H/n-.3,i%2?edged(look,.35):look);prism(m,pts.map(([x,z])=>[x*1.04,z*1.04]),y+H/n-.3,.3,{...look,mat:0,wall:look.trim},{roof:look.trim})
    }
    if(city.perch&&h>9)perches[city.perch](m,0,.4+base,.05,10.6,9.6,look,1,2);
    const u=s*(1-.05*(n-1))*1.42;roofTop(m,design,0,.3+h,.05,u,u,r,rich);m.deck.pts=pts;return {x:0,z:5,h:base}
  },
  // ---------- Maps and sets: equal places, some of them taken ----------
  // Glass rooms pushed out of the wall, a place for each key.
  pods(m,h,design,r,rich){
    const {look}=design,base=Math.min(3.2,h*.26),w=8.2,d=7.6,z=-.2,H=h-base,rows=clamp(Math.round(H/3.6),1,9),step=H/rows,cell=w/3,glass={...look,mat:MAT.curtain,wall:blend(0x6f9db2,look.wall,city.crowned?.55:.25),bay:1.1,floor:1.2};
    podium(m,look,base);block(m,0,.3+base,z,w,H,d,darker(look,.18));
    const room=(x,Z,W,D,y)=>{block(m,x,y+.2,Z,W-.3,step-.95,D-.3,glass);for(const t of [.06,step-.75])m.box(x,y+t,Z,W,.2,D,look.trim);for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*(W/2-.1),y+.06,Z+b*(D/2-.1),.2,step-.65,.2,look.trim)};
    for(let j=0;j<rows;j++){
      const y=.3+base+j*step;
      for(const s of [-1,1])for(let i=0;i<3;i++){if(r()<.42)continue;const o=.7+r()*.9;room((i-1)*cell,z+s*(d/2+o/2-.1),cell-.24,o,y)}
      for(const s of [-1,1])for(let i=0;i<2;i++){if(r()<.5)continue;const o=.6+r()*.7;room(s*(w/2+o/2-.1),z+(i-.5)*d/2,o,d/2-.5,y)}
    }
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:0,z:5,h:base}
  },
  // A honeycomb over the front and back, with some cells filled.
  comb(m,h,design,r,rich){
    const {look}=design,w=10.2,d=8.9,R=clamp(h/9,.95,2),dx=R*1.5,dy=R*1.732,cols=Math.floor((w/2-R)/dx),rows=Math.max(1,Math.floor((h-1)/dy)),pale=blend(look.trim,0xffffff,city.crowned?.05:.15);
    block(m,0,.3,0,w-.3,h,d-.5,darker(look,.16),{ground:true});quoins(m,0,.3,0,w,d,h,.4,pale);m.box(0,.3+h-.6,0,w+.1,.5,d+.1,pale);
    for(const s of [-1,1])for(let i=-cols;i<=cols;i++)for(let j=0;j<rows;j++){
      const x=i*dx,y=.7+(j+.5)*dy+(i&1?dy/2:0),z=s*(d/2-.08);if(y+dy/2>h||s>0&&y-dy/2<2.6&&Math.abs(x)<2.4)continue;
      const p=k=>[x+Math.cos(k*Math.PI/3)*R,y+Math.sin(k*Math.PI/3)*R,z];
      // A wall between two cells is drawn once.
      for(let k=0;k<6;k++)if(k<3||!j||k===3&&i===-cols||k===5&&i===cols)m.beam(p(k),p(k+1),.24,pale);
      if(r()<.28){const t=blend(look.trim,[look.wall,0xd9cdb4,0x6f8794][(i+j+20)%3],.6);for(let k=0;k<4;k++)s>0?m.tri(p(0),p(k+1),p(k+2),t):m.tri(p(0),p(k+2),p(k+1),t,.8)}
    }
    for(const s of [-1,1])for(let y=2.4;y<h-1;y+=dy*1.5)m.box(s*(w/2-.1),y,0,.24,.24,d-.6,pale);
    ledge(m,design,0,.3+h,0,w,d);roofTop(m,design,0,.4+h,0,w,d,r,rich);return {x:0,z:d/2,h}
  },
  // ---------- Lists, stacks and queues: equal parts, one after another ----------
  // Equal floors that reach out past the glass, with green on some of them.
  decks(m,h,design,r,rich){
    const {look}=design,n=clamp(Math.round(h/2.8),2,15),step=h/n,w=10.6,d=9.6,out=n>3?1+Math.floor(r()*(n-2)):-1,side=r()<.5?-1:1,band=Math.min(1,step*.38),glass={...darker(look,.25),floor:Math.max(.8,step-band)};
    for(let i=0;i<n;i++){
      const y=.3+i*step,x=i===out?side*.75:0;block(m,x*.5,y,-.1,w-1.5,step-band,d-1.5,glass,{ground:!i});m.box(x,y+step-band,0,w,band,d,i%2?look.wall:edged(look,.3).wall,look.trim);
      if(i<n-1&&!city.crowned&&(i*7+design.seed)%3)hedge(m,x+side*(i%2?1.8:-1.6),y+step,d/2-.45,4.6,.5,.42);else if(i<n-1&&city.crowned)for(const a of [-1,1])m.box(x+a*(w/2-.25),y+step,d/2-.25,.34,.7,.34,look.trim)
    }
    for(const a of [-1,1])m.box(a*(w/2-.6),.3,d/2-.6,.5,step-band,.5,look.trim);if(city.perch&&out>1)perches[city.perch](m,side*.75,.3+(out+1)*step,0,w-.5,d,look,.9,2);
    ledge(m,design,0,.3+h,0,w-.2,d);roofTop(m,design,0,.4+h,0,w-.2,d,r,rich);return {x:0,z:d/2-.68,h:step-band}
  },
  // Equal crates in courses, like bricks, with one pulled out.
  crates(m,h,design,r,rich){
    const {look}=design,n=clamp(Math.round(h/3.4),2,11),step=h/n,d=8.8,out=Math.floor(r()*n),tones=[look.wall,edged(look,.45).wall,darker(look,.2).wall];
    for(let i=0;i<n;i++){
      const y=.3+i*step,cuts=i%2?[-5.2,-1.75,1.75,5.2]:[-5.2,0,5.2];
      for(let j=1;j<cuts.length;j++){const a=cuts[j-1],b=cuts[j],pull=i===out&&j===1&&i>0?.7:0;block(m,(a+b)/2,y,pull,b-a-.16,step-.18,d,{...look,wall:tones[(i+j)%3]},{ground:!i});if(rich)for(const q of [a+.25,b-.25])m.box(q,y,pull+d/2+.02,.16,step-.18,.1,look.trim)}
      m.box(0,y+step-.18,0,10,.18,d-.5,0x24282c)
    }
    ledge(m,design,0,.3+h,0,10.3,d);roofTop(m,design,0,.4+h,0,10.3,d,r,rich);return {x:n%2?0:0,z:d/2,h:step}
  },
  // ---------- Trees and graphs: one trunk, many branches ----------
  // Rooms held out from a trunk, first on one side and then on the other.
  boughs(m,h,design,r,rich){
    const {look}=design,base=Math.min(3.2,h*.25),w=4.6,d=5.6,z=-.2,n=clamp(Math.round(h/6.5),2,6),side=r()<.5?-1:1,H=h-base,own=edged(look,.3);podium(m,look,base);
    block(m,0,.3+base,z,w,H,d,look);quoins(m,0,.3+base,z,w,d,H,.36,look.trim);
    for(let i=0;i<n;i++){
      const s=i%2?-side:side,y=.3+base+H*(.1+.78*i/n),t=Math.min(3.4,H/n*.8),W=3.1-i*.16,D=5-i*.3,x=s*(w/2+W/2-.1),Z=z+(i%3-1)*.7;
      block(m,x,y,Z,W,t,D,own);m.box(x,y+t,Z,W+.16,.2,D+.16,look.trim);m.beam([s*w/2,y-Math.min(1.6,H*.1),Z],[x+s*W*.3,y+.05,Z],.34,look.trim);if(city.crowned){for(const q of [-1,1])pinnacle(m,x+s*(W/2-.2),y+t+.2,Z+q*(D/2-.2),.55,look.trim)}else if(rich)roofGarden(m,x,y+t+.2,Z,W,D,r)
    }
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:0,z:5,h:base}
  },
  // A trunk whose arms part in two, and in two again, under the top floors.
  canopy(m,h,design,r,rich){
    const {look}=design,base=Math.min(3,h*.22),w=4.4+r()*.6,top=h*(.3+.14*r()),y=.3+h-top,arm=Math.min(h*.24,6),z=0,W=10.4,D=9.4;podium(m,look,base,10.4,9.6);
    block(m,0,.3+base,z,w,y-.3-base,w,look);
    for(const a of [-1,1])for(const b of [-1,1]){
      const from=[a*w/2,y-arm,z+b*w/2],mid=[a*(w/2+1.3),y-arm*.45,z+b*(w/2+1.1)];m.beam(from,mid,.6,look.trim);m.beam(mid,[a*(W/2-.4),y,z+b*(w/2)],.42,look.trim);m.beam(mid,[a*w/2,y,z+b*(D/2-.4)],.42,look.trim);if(rich)m.beam(mid,[a*(W/2-.5),y,z+b*(D/2-.5)],.34,look.trim)
    }
    m.box(0,y-.1,z,W+.2,.4,D+.2,look.trim);block(m,0,y+.3,z,W,top-.3,D,edged(look,.15));if(city.perch&&h>9)perches[city.perch](m,0,y+.3,z,W,D,look,1,2);
    ledge(m,design,0,.3+h,z,W,D);roofTop(m,design,0,.4+h,z,W,D,r,rich);return {x:0,z:4.85,h:base}
  },
  // ---------- Data models: records kept in order ----------
  // Shelves of records with their spines to the street.
  bookcase(m,h,design,r,rich){
    const {look}=design,w=10.2,d=8.6,z=-.2,rows=clamp(Math.round(h/3.4),2,8),step=h/rows,board=blend(look.trim,look.wall,.2),inks=[look.wall,edged(look,.6).wall,darker(look,.35).wall,blend(look.wall,0x6f8794,.4),blend(look.wall,0xd9cdb4,.4)];
    block(m,0,.3,z,w-.5,h,d-.9,look,{ground:true});for(let i=0;i<=rows;i++)m.box(0,.3+i*step-(i?.26:0),z,w,.26,d,board);for(const a of [-1,1])m.box(a*(w/2-.17),.3,z,.34,h,d,board);
    for(const s of [1,-1])for(let i=s>0?1:0;i<rows;i++)for(let x=-w/2+.5;x<w/2-.9;){
      const t=(rich?.55:1)+r()*.55,H=(step-.5)*(.66+.3*r());if(r()>.12)m.box(x+t/2,.3+i*step,z+s*(d/2-.38),t-.07,H,.5,inks[Math.floor(r()*5)]);if(rich&&r()<.3)m.box(x+t/2,.3+i*step+H*.7,z+s*(d/2-.1),t-.2,.16,.06,board);x+=t
    }
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:0,z:z+d/2,h:step}
  },
  // Cards in a file, each higher than the one in front, with a tab on top.
  cards(m,h,design,r,rich){
    const {look}=design,n=h>12?5:4,back=3.6,t=(9.7-back)/(n-1),side=r()<.5?-1:1,w=10.4;
    for(let i=0;i<n;i++){
      const end=i===n-1,d=end?back:t,z=end?-4.85+back/2:4.95-t*(i+.5),H=end?h:h*(.3+.5*i/(n-1)),own=i%2?edged(look,.5):look;
      block(m,0,.3,z,w,H,d-.12,own,{ground:true});m.box(0,.3+H-.16,z,w+.12,.2,d,look.trim);
      if(!end){const x=side*(-3.4+6.8*i/(n-2)),k=Math.min(1.5,h*.1);m.box(x,.3+H,z,2.9,k,d*.6,own.wall,look.trim);m.box(x,.3+H+k*.3,z+d*.3+.03,1.9,k*.34,.06,blend(look.trim,0xffffff,.5))}
      else{ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich)}
    }
    return {x:0,z:4.95,h:h*.3}
  },
  // ---------- Queries: much goes in, and little comes out ----------
  // Wide at the top, with a narrow way through at the street.
  funnel(m,h,design,r,rich){
    const {look}=design,w=4.8+r()*.8,low=h*(.3+.1*r()),mid=h*(.2+.08*r()),W=11,d=8.6,stone=edged(look);
    block(m,0,.3,0,w,low,d,stone,{ground:true});for(let i=-2;i<=2;i++)m.box(i*w*.17,.3,d/2+.06,.18,low*.72,.14,0x3a3e42);
    prism(m,box4(0,0,w,d),.3+low,mid,look,{top:box4(0,0,W,d+.9),roof:null});for(const s of [-1,1])for(const q of [-1,1]){m.beam([s*w/2,.3+low,q*d/2],[s*W/2,.3+low+mid,q*(d+.9)/2],.4,look.trim);if(h>8)m.beam([s*(w/2+1.9),.3,q*(d/2-.6)],[s*(w/2+1.2),.3+low+mid*.5,q*(d/2-.3)],.4,look.trim)}
    m.box(0,.3+low-.16,0,w+.3,.34,d+.3,look.trim);m.box(0,.2+low+mid,0,W+.2,.4,d+1.1,look.trim);block(m,0,.3+low+mid,0,W,h-low-mid,d+.9,look);
    ledge(m,design,0,.3+h,0,W,d+.9);roofTop(m,design,0,.4+h,0,W,d+.9,r,rich);return {x:0,z:d/2+.12,h:low}
  },
  // Gates between piers, each raised as far as it lets things by.
  sluice(m,h,design,r,rich){
    const {look}=design,n=3,w=11,pier=1.5,gap=(w-pier*(n+1))/n,z=2.4,d=5,H=h*(.62+.14*r()),stone=edged(look),iron=blend(look.trim,0x3a3e42,.6);
    block(m,0,.3,-2.4,w,h,4.9,look,{ground:true});
    for(let i=0;i<=n;i++){const x=-w/2+pier/2+i*(pier+gap);block(m,x,.3,z,pier,H,d,stone,{ground:true});if(city.crowned)pinnacle(m,x,.3+H,z+d/2-.5,.9,look.trim);else m.box(x,.3+H,z,pier+.2,.3,d+.2,look.trim)}
    for(let i=0;i<n;i++){const x=-w/2+pier+gap/2+i*(pier+gap),up=Math.min(H*.6,1+H*.5*r()),t=Math.max(1,(H-up)*(.4+.3*r()));m.box(x,.3+up,z+d/2-1.3,gap,t,.5,iron,look.trim);for(let y=.8;y<t;y+=1.1)m.box(x,.3+up+y,z+d/2-1,gap,.18,.14,look.trim);if(rich)for(const s of [-1,1])m.box(x+s*gap*.3,.3+up+t,z+d/2-1.3,.12,Math.max(.1,H-up-t),.12,iron);m.box(x,.3+H-.5,z+d/2-1.3,gap+.2,.4,1.1,look.trim)}
    ledge(m,design,0,.3+h,-2.4,w,4.9);roofTop(m,design,0,.4+h,-2.4,w,4.9,r,rich);return {x:-w/2+pier+gap+pier/2,z:z+d/2,h:H}
  },
  // ---------- Databases: round, with dark bands ----------
  // Three thick platters on one spindle.
  platters(m,h,design,r,rich){
    const {look}=design,n=h>24?4:3,step=h/n,R=4.85,sides=rich?16:12,pale=edged(look,.5);
    for(let i=0;i<n;i++){const y=.3+i*step,gap=Math.min(1.1,step*.2),q=R-i*.12;prism(m,circle(0,0,q,sides),y,step-gap,i%2?pale:look,{ground:!i});m.drum(0,y+step-gap-.22,0,q+.16,.26,look.trim,q+.16,sides);if(i<n-1)m.drum(0,y+step-gap,0,q*.8,gap,0x24282c,q*.8,sides);for(let j=0;j<5;j++){const a=1.05+j*.26;m.box(Math.cos(a)*(q+.03),y+.3,Math.sin(a)*(q+.03),.3,.3,.2,look.trim)}}
    block(m,0,.3,4,4.4,Math.min(2.6,h*.4),2,pale,{ground:true});if(city.perch&&h>9)perches[city.perch](m,0,.3+h,0,R*1.4,R*1.4,look,1,4);
    roofTop(m,design,0,.3+h,0,R*1.38,R*1.38,r,rich);return {x:0,z:5,h:Math.min(2.6,h*.4)}
  },
  // A round hall with ribs, and a smaller round on top of it.
  rotunda(m,h,design,r,rich){
    const {look}=design,low=h*(.54+.14*r()),R=5,q=3.3+r()*.5,sides=rich?16:12,pale=edged(look,.5);
    m.drum(0,.3,0,R+.45,.5,look.trim,R+.45,sides);prism(m,circle(0,0,R-.3,sides),.8,low-.5,look,{ground:true});for(let j=0;j<sides;j++){const a=(j+.5)*2*Math.PI/sides;m.box(Math.cos(a)*(R-.15),.8,Math.sin(a)*(R-.15),.42,low-.9,.42,pale.wall)}
    for(const t of h>14?[.34,.68]:[.5])m.drum(0,.3+low*t,0,R-.2,.4,0x2b2f33,R-.2,sides);m.drum(0,.1+low,0,R+.25,.45,look.trim,R+.25,sides);
    prism(m,circle(0,0,q,sides),.5+low,h-low-.2,pale);for(let y=low+2;y<h-1;y+=2.6)m.drum(0,y,0,q+.06,.3,0x2b2f33,q+.06,sides);m.drum(0,.1+h,0,q+.2,.3,look.trim,q+.2,sides);
    if(city.perch&&h>9)perches[city.perch](m,0,.5+low,0,R*1.42,R*1.42,look,1,4);roofTop(m,design,0,.4+h,0,q*1.4,q*1.4,r,rich);return {x:0,z:R,h:low}
  },
  // ---------- Caches: a full tank close at hand ----------
  // A bulb of a tank on one stem, over its house.
  cistern(m,h,design,r,rich){
    const {look}=design,w=10,d=9.4,tank=clamp(h*.5,2.6,15),body=h-tank,z=-1.5,R=Math.min(3.3,tank*.62),y=.4+body,iron=city.crowned?0x4a4f54:blend(0xa9b4ba,look.trim,.3),n=rich?14:10,stem=tank*.42;
    block(m,0,.3,.1,w,body,d,look,{ground:true});ledge(m,design,0,.3+body,.1,w,d);parapet(m,0,y,.1,w,d,look.trim);
    m.drum(0,y,z,R*.5,stem,look.wall,R*.34,n);if(rich)for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;m.beam([Math.cos(a)*R*.9,y,z+Math.sin(a)*R*.9],[Math.cos(a)*R*.34,y+stem,z+Math.sin(a)*R*.34],.2,0x33373a)}
    m.drum(0,y+stem,z,R*.36,tank*.16,iron,R,n);m.drum(0,y+stem+tank*.16,z,R,tank*.2,iron,R,n);m.drum(0,y+stem+tank*.24,z,R+.06,.2,0x2c2f32,R+.06,n);m.drum(0,y+stem+tank*.36,z,R,tank*(city.crowned?.42:.16),0x45494c,.05,n);
    return tankRoof(m,design,w,body,z)
  },
  // Round tanks in cradles, side by side on the roof.
  orbs(m,h,design,r,rich){
    const {look}=design,w=10.2,d=9.4,R=clamp(h*.17,1.15,2.45),body=h-R*2.3,z=-1.7,iron=city.crowned?0x4a4f54:blend(0xb9c1c4,look.trim,.25);
    block(m,0,.3,.1,w,body,d,look,{ground:true});ledge(m,design,0,.3+body,.1,w,d);parapet(m,0,.4+body,.1,w,d,look.trim);
    for(const s of [-1,1]){const x=s*2.5;for(const a of [-1,1])for(const b of [-1,1])m.beam([x+a*R*.7,.3+body,z+b*R*.7],[x+a*R*.66,.3+body+R*1.25,z+b*R*.66],.24,0x33373a);globe(m,x,.3+body+R*.3,z,R,iron,rich?12:8);m.drum(x,.3+body+R*1.22,z,R*1.04,.18,0x2c2f32,R*1.04,rich?12:8)}
    m.box(0,.3+body+R*1.2,z,5,.24,.24,0x33373a);return tankRoof(m,design,w,body,z)
  },
  // ---------- Screens: a front to look at ----------
  // A picture house: one great screen, a canopy with its name, and a tall fin.
  marquee(m,h,design,r,rich){
    const {look}=design,w=10.4,d=8.8,z=-.3,side=r()<.5?-1:1,line=blend(look.trim,0xffffff,city.crowned?.2:.45),base=Math.min(3.4,h*.36),f=z+d/2,H=h-base-.9;
    block(m,0,.3,z,w,h,d,look,{ground:true});const sw=w*.72,sh=Math.min(H,sw*.72),x=-side*w*.1,rows=Math.max(1,Math.floor(H/(sh+.6)));
    for(let i=0;i<Math.min(rows,4);i++){const y=.3+base+.5+i*(sh+.6);m.box(x,y,f+.1,sw,sh,.3,0x22272b);m.box(x,y+sh*.1,f+.24,sw*.9,sh*.8,.1,blend([0xb7cbd6,0x9fb8c4,0xc4cfd2][i%3],look.wall,city.crowned?.5:.15));m.box(x-sw*.2,y+sh*.2,f+.3,sw*.34,sh*.3,.08,line);m.box(x+sw*.2,y+sh*.6,f+.3,sw*.3,sh*.12,.08,line)}
    m.box(0,.3+base-.7,f+.55,w*.9,.7,1.3,line,look.trim);for(let i=-4;i<=4;i++)m.box(i*w*.1,.3+base-.52,f+1.22,.5,.34,.08,look.wall);
    m.box(side*(w/2-.5),.3+base,f+.4,.7,h-base,1,look.trim);if(rich)for(let y=base+1;y<h-.6;y+=1.2)m.box(side*(w/2-.5),.3+y,f+.92,.46,.6,.08,line);
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:0,z:f,h:base}
  },
  // Windows of a desktop, each with its bar, one partly over another.
  panes(m,h,design,r,rich){
    const {look}=design,w=10.2,d=8.6,z=-.35,f=z+d/2,line=blend(look.trim,0xffffff,city.crowned?.22:.5),low=Math.min(2.6,h*.3),n=h>26?5:h>12?4:3,H=h-low;
    block(m,0,.3,z,w,h,d,look,{ground:true});
    for(const s of [1,-1])for(let i=0;i<n;i++){
      const pw=w*(.42+.18*r()),ph=Math.min(H*.62,H/n*1.45),x=(i%2?-1:1)*(w/2-pw/2)*(.55+.45*r()),y=.3+low+(H-ph)*(i/(n-1)),out=.14+.14*(i%3),q=s>0?f:z-d/2;
      m.box(x,y,q+s*out/2,pw,ph,out+.06,blend([0xb7cbd6,0x8fb0c2,0xd3d8d8][(i+design.seed)%3],look.wall,city.crowned?.5:.2));const e=q+s*(out+.07);m.box(x,y+ph-.5,e,pw+.1,.5,.16,line);for(let k=0;k<3;k++)m.box(x-pw/2+.35+k*.36,y+ph-.36,e+s*.1,.2,.2,.06,look.wall);
      if(rich&&s>0)for(let k=0;k<3;k++){const v=y+ph-1.1-k*.62;if(v>y+.2)m.box(x-pw*.08*k,v,e,pw*(.74-.16*k),.22,.1,line)}
    }
    for(const a of [-1,1])for(const k of [.33,.66])m.box(a*(w/2+.05),.3+h*k,z,.2,.3,d,line);
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:0,z:f,h:low}
  },
  // ---------- Tests ----------
  // A school: two wings of classrooms, and a bell tower with a flag.
  school(m,h,design,r,rich){
    const {look}=design,low=h*(.4+.1*r()),t=4.2,z=0,d=8.6,stone=edged(look),w=11;
    block(m,0,.3,z,w,low,d,look,{ground:true});m.box(0,.3+low*.5,z,w+.16,.2,d+.16,look.trim);
    if(low<12)for(const s of [-1,1])houseRoof(m,design,s*(t/2+(w-t)/4),.3+low,z,(w-t)/2-.3,d-.4,Math.min(2.6,low*.5),rich);else{cornice(m,0,.4+low,z,w,d,look.trim,.3,.16);parapet(m,0,.4+low,z,w,d,look.trim,.5)}
    const q=2.8,bell=Math.min(3.4,h*.24);block(m,0,.3,q,t,h-bell,t,stone,{ground:true});cornice(m,0,.4+h-bell,q,t,t,look.trim,.3,.2);
    // The bell hangs in an open loft.
    quoins(m,0,.3+h-bell,q,t,t,bell,.6,stone.wall);m.drum(0,.3+h-bell*.72,q,.95*Math.min(1,bell/3),bell*.42,0x6f5a3c,.3,8);m.box(0,.1+h,q,t+.2,.3,t+.2,look.trim);
    ledge(m,design,0,.3+h,q,t,t);roofTop(m,design,0,.4+h,q,t,t,r,rich);
    const x=(r()<.5?-1:1)*4.7,top=Math.min(h+2,low+6.5);m.box(x,.3+low,z+d/2-.6,.13,top-low,.13,0x9aa3a8);m.quad([x,top-.2,z+d/2-.6],[x+(x>0?-1.7:1.7),top-.4,z+d/2-.3],[x+(x>0?-1.7:1.7),top-1.3,z+d/2-.3],[x,top-1.2,z+d/2-.6],city.awnings[1]);m.quad([x,top-1.2,z+d/2-.6],[x+(x>0?-1.7:1.7),top-1.3,z+d/2-.3],[x+(x>0?-1.7:1.7),top-.4,z+d/2-.3],[x,top-.2,z+d/2-.6],city.awnings[1],.8);
    return {x:0,z:q+t/2,h:h-bell}
  },
  // A tower in a test rig, with a frame around it and walkways to reach it.
  testrig(m,h,design,r,rich){
    const {look}=design,w=6.6,d=6.2,W=10.6,D=9.4,z=.1,base=Math.min(2.4,h*.2),H=h*.9,iron=blend(look.trim,city.crowned?0x3a3f44:0xa8553a,.45),n=Math.max(1,Math.round(H/6.5)),step=(H-base)/n;podium(m,look,base,11,9.8);
    block(m,0,.3+base,z,w,h-base,d,look);for(const a of [-1,1])for(const b of [-1,1])m.box(a*W/2,.3+base,z+b*D/2,.42,H-base,.42,iron);
    for(let i=0;i<n;i++){
      const y=.3+base+i*step,t=y+step;for(const s of [-1,1]){m.box(0,t-.16,z+s*D/2,W,.26,.3,iron);m.box(s*W/2,t-.16,z,.3,.26,D,iron);m.beam([-W/2,y,z+s*D/2],[W/2,t,z+s*D/2],.2,iron);if(rich)m.beam([W/2,y,z+s*D/2],[-W/2,t,z+s*D/2],.2,iron);m.beam([s*W/2,y,z-D/2],[s*W/2,t,z+D/2],.2,iron)}
      const s=i%2?1:-1;m.box(s*(w/2+(W-w)/4),t-.3,z,(W-w)/2,.16,d*.8,0x6a6f73);m.box(0,t-.3,z+(d/2+(D-d)/4),w*.8,.16,(D-d)/2,0x6a6f73)
    }
    ledge(m,design,0,.3+h,z,w,d);roofTop(m,design,0,.4+h,z,w,d,r,rich);return {x:0,z:4.95,h:base}
  },
  // A laboratory: a hall with flues, and a round room for the trials.
  lab(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=5.6,x=side*(5.45-w/2),R=2.75,X=-side*2.75,H=h*(.52+.14*r()),z=0,stone=edged(look,.5);
    block(m,x,.3,z,w,h,9.8,look,{ground:true});for(const t of h>14?[.3,.62]:[.5])m.box(x,.3+h*t,z,w+.16,.24,9.96,look.trim);
    block(m,X,.3,-2.2,5.4,H*.7,5.2,stone,{ground:true});parapet(m,X,.3+H*.7,-2.2,5.4,5.2,look.trim,.35);prism(m,circle(X,2.05,R,12),.3,H,stone,{ground:true});m.drum(X,.2+H,2.05,R+.16,.3,look.trim,R+.16,12);
    if(city.crowned)m.as(MAT.roof,()=>m.drum(X,.5+H,2.05,R,Math.min(4,H*.6),pickOf(city.copper,r()),.05,12));else m.as(MAT.roof,()=>{m.drum(X,.5+H,2.05,R,1,pickOf(city.copper,r()),R*.8,12);m.drum(X,1.5+H,2.05,R*.8,.8,look.roof,.3,12)});
    for(let i=0;i<(rich?4:2);i++)m.drum(X-1.8+i*1.2,.3+H*.7,-3.6,.24,Math.min(h-H*.7,2.4+i*.5),0x8f9699,.24,6);
    ledge(m,design,x,.3+h,z,w,9.8);roofTop(m,design,x,.4+h,z,w,9.8,r,rich);return {x,z:4.9,h}
  },
  // ---------- Setup and settings ----------
  // A works with a crane that is always building.
  craneworks(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=6.4,x=side*(5.4-w/2),low=h*(.36+.14*r()),X=-side*3.6,z=-1.2,iron=city.crowned?0x4b4438:0x9c4f3a,top=h+1.2;
    block(m,x,.3,0,w,h,9.6,look,{ground:true});for(const s of [-1,1])m.box(x+s*(w/2-.1),.3,0,.4,h,9.8,look.trim);
    block(m,X+side*.6,.3,1.9,4.2,low,5.9,edged(look),{ground:true});parapet(m,X+side*.6,.3+low,1.9,4.2,5.9,look.trim,.4);m.box(X+side*.6,.3,4.9,2.6,Math.min(2.6,low*.7),.14,0x30373c);
    // The mast, its jib over the yard, and the load.
    for(const a of [-1,1])for(const b of [-1,1])m.box(X+a*.5,.3,z-1.8+b*.5,.16,top,.16,iron);const n=clamp(Math.round(top/2.4),2,14);for(let i=0;i<n;i++){const y=.3+i*top/n,t=y+top/n;for(const b of [-1,1])m.beam([X-.5,i%2?y:t,z-1.8+b*.5],[X+.5,i%2?t:y,z-1.8+b*.5],.1,iron);if(rich)for(const a of [-1,1])m.beam([X+a*.5,i%2?y:t,z-2.3],[X+a*.5,i%2?t:y,z-1.3],.1,iron)}
    m.box(X,.2+top,z-1.8,1.5,.3,1.5,iron);m.beam([X,.6+top,z-3.6],[X,.6+top,4.6],.34,iron);m.beam([X,2.2+top,z-1.8],[X,.7+top,3.4],.12,0x2c2f31);m.beam([X,2.2+top,z-1.8],[X,.7+top,z-3.4],.12,0x2c2f31);m.box(X,.5+top,z-1.8,.5,1.8,.5,iron);m.box(X,-.4+top,z-3.5,1.1,1,1,0x6c6f70);
    const drop=Math.max(1,(top-low)*.5);m.box(X,.5+top-drop,3.2,.08,drop,.08,0x2c2f31);m.box(X,-.3+top-drop,3.2,1.5,.8,1.5,blend(look.trim,look.wall,.4));
    ledge(m,design,x,.3+h,0,w,9.6);roofTop(m,design,x,.4+h,0,w,9.6,r,rich);return {x,z:4.85,h}
  },
  // A depot with wide doors under a round roof, and its office tower.
  depot(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,t=4.2,x=side*(5.4-t/2),W=6.7,X=-side*(5.5-W/2),low=Math.min(h*.6,Math.max(1.8,h*.42)),rise=Math.min(2.4,h*.2),n=rich?10:6,tint=pickOf(city.copper,r());
    block(m,X,.3,0,W,low,9.7,edged(look),{ground:true});const p=i=>{const a=Math.PI*i/n,u=Math.cos(a);return [X+u*W/2,.3+low+(city.arches?ogive(u)*1.5:Math.sin(a))*rise]};
    for(let i=0;i<n;i++){const [a,b]=p(i),[c,e]=p(i+1);m.as(MAT.roof,()=>m.quad([a,b,-4.95],[a,b,4.95],[c,e,4.95],[c,e,-4.95],tint,.8+.04*i));for(const s of [-1,1]){m.tri([X,.3+low,s*4.84],[a,b,s*4.84],[c,e,s*4.84],edged(look).wall);m.beam([a,b,s*4.9],[c,e,s*4.9],.26,look.trim)}}
    for(let i=0;i<2;i++){const u=X+(i-.5)*W*.46,k=Math.min(3,low*.76);m.box(u,.3,4.9,W*.36,k,.14,0x3a4247);for(let y=.7;y<k;y+=.5)m.box(u,y,4.98,W*.36,.06,.06,0x59636a);m.box(u,.3+k,4.95,W*.42,.24,.3,look.trim)}
    block(m,x,.3,0,t,h,8.2,look,{ground:true});quoins(m,x,.3,0,t,8.2,h,.4,look.trim);ledge(m,design,x,.3+h,0,t,8.2);roofTop(m,design,x,.4+h,0,t,8.2,r,rich);return {x,z:4.1,h}
  },
  // ---------- Commands and scripts: ready to run ----------
  // A fire station: wide doors below, and a lookout.
  firehouse(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,t=3.5,low=h*(.46+.12*r()),w=7.3,X=-side*(5.5-w/2),x=side*(5.5-t/2),stone=edged(look,.55),doors=city.crowned?0x4b2a26:0x8f3a2d,k=Math.min(3.1,low*.62);
    block(m,X,.3,0,w,low,9.9,look,{ground:true});cornice(m,X,.4+low,0,w,9.9,look.trim,.4,.24);m.box(X,.5+k,0,w+.14,.24,10.04,look.trim);
    for(const s of [-1,1]){const u=X+s*w*.235;m.box(u,.3,4.97,w*.38,k,.12,doors);for(const a of [-.3,0,.3])m.box(u+a*w*.36,.3+k*.56,5.04,w*.08,k*.26,.06,0xb9c6cb);for(const a of [-1,1])m.box(u+a*w*.2,.3,5.03,.2,k+.2,.2,look.trim)}
    if(low<11)houseRoof(m,design,X,.4+low,0,w-.5,9.4,Math.min(2.4,low*.4),rich,variantOf(m,2,6)===1);else parapet(m,X,.4+low,0,w,9.9,look.trim,.5);
    const gap=Math.min(2.4,h*.18);block(m,x,.3,2.9,t,h-gap,t+.4,stone,{ground:true});m.box(x,.2+h-gap,2.9,t+.7,.3,t+1.1,look.trim);quoins(m,x,.3+h-gap,2.9,t,t+.4,gap,.4,look.trim);m.box(x,.3+h-gap,2.9,t*.5,gap,t*.5,0x24282c);m.box(x,.1+h,2.9,t+.5,.3,t+.9,look.trim);
    block(m,x,.3,-2,t,low*.7,5.6,look,{ground:true});ledge(m,design,x,.3+h,2.9,t,t+.4,h>9?4:2);roofTop(m,design,x,.4+h,2.9,t,t+.4,r,rich);return {x,z:5,h:h-gap}
  },
  // A windmill. It does its work each time it is set going.
  windmill(m,h,design,r,rich){
    const {look}=design,base=Math.min(3.6,h*.3),H=h-base,z=-.3,R=3.9,q=2.35,n=8,{frame:wood,cloth}=city.sails||{frame:city.crowned?0x3c352c:0x6e5136,cloth:city.sheets},hub=h-Math.min(2.6,H*.24),arm=Math.min(5.6,hub-1.2),f=z+3.5;podium(m,look,base);
    const at=k=>circle(0,z,k,n);prism(m,at(R),.3+base,H,look,{top:at(q)});for(const t of [.33,.66]){const k=R+(q-R)*t;m.drum(0,.3+base+H*t,z,k+.12,.24,look.trim,k+.12,n)}
    if(H>6){const k=R+(q-R)*.1;m.drum(0,.4+base+H*.1,z,k+.9,.2,wood,k+.9,n)}
    // Four sails of lattice, caught at some point of their turn.
    const turn=.2+variantOf(m,7,8)*.2;m.beam([0,hub,z+q-.3],[0,hub,f+.5],.5,wood);m.box(0,hub-.35,f+.4,.7,.7,.4,look.trim);
    for(let i=0;i<4;i++){const a=turn+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[c*u-s*v,hub+s*u+c*v,f+.35];m.beam(p(0,0),p(arm,0),.2,wood);m.beam(p(arm*.22,.95),p(arm,.95),.1,wood);for(let k=0;k<(rich?6:3);k++){const u=arm*(.22+.78*k/(rich?5:2));m.beam(p(u,0),p(u,.95),.09,wood)}m.quad(p(arm*.22,.05),p(arm,.05),p(arm,.9),p(arm*.22,.9),cloth[i%2]);m.quad(p(arm*.22,.9),p(arm,.9),p(arm,.05),p(arm*.22,.05),cloth[i%2],.8);if(city.sails)m.as(MAT.lamp,()=>m.beam(p(arm*.22,1),p(arm,1),.13,city.sails.light))}
    ledge(m,design,0,.3+h,z,q*1.42,q*1.42,2);roofTop(m,design,0,.4+h,z,q*1.42,q*1.42,r,rich);return {x:0,z:5,h:base}
  },
  // ---------- Web routes: every request comes in here ----------
  // A railway station: a hall with great arched windows between two towers.
  station(m,h,design,r,rich){
    const {look}=design,low=h*(.44+.1*r()),t=3,stone=edged(look),W=11-t*2,z=0,side=r()<.5?-1:1,f=4.75,glass=blend(0x7f9eab,look.wall,city.crowned?.6:.2),other=h*(.7+.2*r());
    block(m,0,.3,z-.15,W+.4,low,9.5,stone,{ground:true});const R=Math.min(W*.36,low*.36),b=.3+low*.34,n=rich?10:6;
    for(const q of low>11?[0,1]:[0]){const y=b+q*(R*2.1),p=i=>{const a=Math.PI*i/n,u=Math.cos(a);return [u*R,y+(city.arches?ogive(u):Math.sin(a))*R,f+.06]};if(y+R>low)break;m.quad([-R,y-(q?R*.7:low*.1),f+.04],[R,y-(q?R*.7:low*.1),f+.04],[R,y,f+.04],[-R,y,f+.04],glass);for(let i=0;i<n;i++){m.tri([0,y,f+.05],p(i),p(i+1),glass,1.06);m.beam(p(i),p(i+1),.28,look.trim)}for(const u of [-.5,0,.5])m.box(u*R,y-(q?R*.7:low*.1),f+.08,.12,R*.8+(q?R*.7:low*.1),.08,look.trim)}
    if(low<14)houseRoof(m,{...design,look:stone},0,.3+low,z-.15,W,9.2,Math.min(2.6,low*.4),rich,true);else parapet(m,0,.3+low,z-.15,W+.4,9.5,look.trim,.5);
    for(const s of [-side,side]){const H=s===side?h:other,x=s*(5.5-t/2);block(m,x,.3,z,t,H,9.9,look,{ground:true});for(const k of [.3,.6])m.box(x,.3+H*k,z,t+.14,.22,10.04,look.trim);ledge(m,design,x,.3+H,z,t,9.9,2);if(s===side)roofTop(m,design,x,.4+H,z,t,9.9,r,rich);else sideRoof(m,design,x,.4+H,z,t,9.9,r,rich,.6)}
    return {x:0,z:f,h:low*.3}
  },
  // Four arms that meet at a tower, with a door at the end of each.
  junction(m,h,design,r,rich){
    const {look}=design,w=4.6,low=h*(.36+.12*r()),far=h*(.5+.2*r()),stone=edged(look);
    for(const [x,z,W,D,H] of [[0,0,11,w,low],[0,0,w,10.1,far]]){block(m,x,.3,z,W,H,D,W>D?stone:look,{ground:true});cornice(m,x,.4+H,z,W,D,look.trim,.3,.16)}
    for(const s of [-1,1]){m.box(s*5.5,.3,0,.14,Math.min(2.4,low*.7),1.8,0x1f2a31);m.box(s*5.45,.3+Math.min(2.6,low*.76),0,.5,.24,2.6,look.trim);if(low<9)houseRoof(m,{...design,look:stone},s*4,.4+low,0,2.8,w-.4,Math.min(1.8,low*.4),rich,true);if(!city.crowned)for(const q of [-1,1])tree(m,s*4.1,q*4.1,.75+r()*.35,!rich,.3);else for(const q of [-1,1])pinnacle(m,s*5.1,.4+low,q*(w/2-.3),.7,look.trim)}
    const t=w+1.5;block(m,0,.3,0,t,h,t,look,{ground:true});quoins(m,0,.3,0,t,t,h,.5,look.trim);ledge(m,design,0,.3+h,0,t,t);roofTop(m,design,0,.4+h,0,t,t,r,rich);return {x:0,z:5.05,h:far}
  },
  // ---------- Plain code: more of each age, for New York ----------
  // Dark glass that narrows upward in a frame of great crosses.
  braced(m,h,design,r,rich){
    const {look}=design,w=9.8,d=9,k=.58+.14*r(),base=Math.min(3,h*.2),H=h-base,z=.2,n=h>34?4:h>18?3:h>9?2:1,steel=blend(look.trim,look.wall,.2);podium(m,look,base,10.6,9.6);
    const at=t=>box4(0,z,w*(1-(1-k)*t),d*(1-(1-k)*t));prism(m,at(0),.3+base,H,look,{top:at(1)});
    for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n),y=.3+base+H*i/n,Y=y+H/n,o=p=>[p[0]*1.012,z+(p[1]-z)*1.012];for(let j=0;j<4;j++){const q=(j+1)%4,A=o(a[j]),B=o(a[q]),C=o(b[j]),D=o(b[q]);m.beam([A[0],y,A[1]],[D[0],Y,D[1]],.26,steel);m.beam([B[0],y,B[1]],[C[0],Y,C[1]],.26,steel);m.beam([A[0],y,A[1]],[C[0],Y,C[1]],.34,steel);m.beam([C[0],Y,C[1]],[D[0],Y,D[1]],.3,steel)}}
    roofTop(m,design,0,.3+h,z,w*k,d*k,r,rich);return {x:0,z:4.85,h:base}
  },
  // A narrow prow toward one street corner, and a wide back.
  flatiron(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,pts=[[-5.3,-4.8],[-5.3,4.2],[-4.5,5],[-1.2,5],[5,-3.4],[5.3,-4.1],[4.7,-4.8]],use=s>0?pts:pts.map(([x,z])=>[-x,z]).reverse(),base=Math.min(4.2,h*.26),grow=k=>use.map(([x,z])=>[x*k,z*k]),bands=(y,t,k)=>prism(m,grow(k),y,t,{...look,mat:0,wall:look.trim},{roof:look.trim});
    prism(m,use,.3,base,edged(look,.5),{ground:true});bands(.3+base,.34,1.03);prism(m,grow(.985),.64+base,h-base-.34,look);if(h>12)bands(.3+h*.72,.26,1.01);bands(h-.2,.5,1.06);
    if(rich)for(let i=0;i<use.length;i++){const [x,z]=use[i];m.box(x*.985,.64+base,z*.985,.24,h-base-.6,.24,look.trim)}
    roofTop(m,design,-s*2.2,.3+h,-1.4,5.2,5.4,r,rich);return {x:-s*2.9,z:5,h:base}
  },
  // Bands of glass that widen toward a broad hat.
  capstone(m,h,design,r,rich){
    const {look}=design,base=Math.min(3.6,h*.26),H=h-base,n=h>28?4:h>12?3:2,z=.05;podium(m,look,base,9.6,9);
    for(let i=0;i<n;i++){const y=.3+base+H*i/n,a=7.4+2.4*i/n,b=7.4+2.4*(i+.84)/n;prism(m,box4(0,z,a,a-.5),y,H/n-.5,look,{top:box4(0,z,b,b-.5)});m.box(0,y+H/n-.5,z,b+.7,.5,b+.2,look.trim)}
    roofTop(m,design,0,.3+h,z,10,9.4,r,rich);return {x:0,z:4.55,h:base}
  },
  // Two thin blades with slanting tops, over a low office block.
  blades(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,low=Math.min(8,h*.3),z=-.3,w=3.9,d=7.6,k=.78+.1*r(),cut=Math.min(5,h*.14);block(m,0,.3,.05,11,low,9.8,edged(look,.35),{ground:true});cornice(m,0,.4+low,.05,11,9.8,look.trim,.3,.16);
    for(const [s,H] of [[-side,h*k],[side,h]]){const x=s*2.2;if(s===side){block(m,x,.3+low,z-1.4,w,h-low,d-2.8,look);prism(m,box4(x,z+d/2-1.4,w,2.8),.3+low,h-low,look,{lift:[0,-cut,-cut,0]})}else{const lift=side>0?[-cut,-cut,0,0]:[0,0,-cut,-cut];prism(m,box4(x,z+.8,w,d-1.2),.3+low,H-low,edged(look,.3),{lift})}m.box(x-s*w/2,.3+low,z+.2,.24,H-low-cut,d-1,look.trim)}
    if(rich)roofGarden(m,-side*4.7,.4+low,0,1.4,8,r);roofTop(m,design,side*2.2,.3+h,z-1.4,w,d-2.8,r,rich);return {x:0,z:4.95,h:low}
  },
  // A house with dormers, bay windows and a chimney.
  gablehouse(m,h,design,r,rich){
    const {look}=design,w=9.2+r()*1.2,d=8.8,z=.3,x=(r()-.5)*(10.8-w),side=r()<.5?-1:1,bay=Math.min(h*.8,h-1);block(m,x,.3,z,w,h,d,look,{ground:true});
    for(const t of h>7?[.36,.7]:[.5])m.box(x,.3+h*t,z,w+.16,.18,d+.16,look.trim);prism(m,[[x+side*w*.27-1.5,4.6],[x+side*w*.27-.9,5.35],[x+side*w*.27+.9,5.35],[x+side*w*.27+1.5,4.6]],.3,bay,{...edged(look,.5),bay:.9},{ground:true});
    if(rich)for(let y=3.2;y<h-1;y+=2.8){m.box(x-side*w*.24,y,z+d/2+.3,2.6,.14,.7,look.trim);hedge(m,x-side*w*.24,y+.14,z+d/2+.4,2.3,.3,.3)}
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return {x:x-side*w*.22,z:z+d/2,h}
  },
  // Glass held in one great frame that is open at the top.
  frameup(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=7.6,x=side*(5.4-w/2),d=8.6,z=.2,t=.8,frame=edged(look,.6).wall,low=Math.min(h*.34,6),H=h*.88;
    block(m,x,.3,z,w-t*2,H,d-.5,look,{ground:true});for(const s of [-1,1])m.box(x+s*(w/2-t/2),.3,z,t,h,d,frame);m.box(x,.3+h-t,z,w,t,d,frame);m.box(x,.3+h-t-.3,z+d/2-.3,w,.3,.6,frame);for(let y=5;y<H-2;y+=5)m.box(x,y,z,w-t*1.8,.34,d-.3,look.trim);
    const W=11-w;block(m,x-side*(w/2+W/2),.3,.6,W,low,8,edged(look,.35),{ground:true});parapet(m,x-side*(w/2+W/2),.3+low,.6,W,8,look.trim,.4);if(rich)roofGarden(m,x-side*(w/2+W/2),.3+low,.6,W,7.6,r);
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return {x,z:z+d/2-.2,h:H}
  }
});
// The open part of a roof with a tank on it, with room for parts in front.
function tankRoof(m,design,w,body,z){
  m.summit=[0,z,3];m.deck={x:0,y:.4+body,z:3.2,w:w*.8,d:2.6};
  const n=design.onRoof.length;for(let i=0;i<n;i++)m.spots.push({x:(i-(n-1)/2)*w*.9/n,y:.4+body,z:3.3,k:clamp(w*.9/n/2.6,.5,.95)});return {x:0,z:4.8,h:body}
}
Object.assign(crowns,{
  // A broad hipped hat with a little house on top.
  hat(m,{scale:s,look},x,y,z,w,d,tint){
    m.box(x,y,z,w+.9,.4,d+.9,look.trim);m.as(MAT.roof,()=>prism(m,box4(x,z,w+.5,d+.5),y+.4,2.8*s,{...look,mat:0,wall:tint,roof:tint},{top:box4(x,z,w*.34,d*.34)}));
    m.box(x,y+.4+2.8*s,z,w*.24,1.1*s,d*.24,look.wall);const p=box4(x,z,w*.34,d*.34),b=y+.4+3.9*s;m.as(MAT.roof,()=>{for(let i=0;i<4;i++)m.tri([p[i][0],b,p[i][1]],[p[(i+1)%4][0],b,p[(i+1)%4][1]],[x,b+1.7*s,z],tint,.8+.07*i)})
  },
  // A pitched roof, with dormers and a chimney.
  gables(m,{scale:s,look},x,y,z,w,d,tint){
    const rise=Math.min(4.6*s+1,5.4*s),along=variantOf(m,2,7)===1;pitched(m,x,y+.1,z,w-.5,d-.5,rise,tint,look.wall,look.trim,along,true);
    if(along)for(const a of [-.26,.26]){m.box(x+a*w,y+.3,z+d*.3,1.7,rise*.5,d*.24,look.wall);pitched(m,x+a*w,y+.3+rise*.5,z+d*.3,1.7,d*.24,rise*.2,tint,look.wall,look.trim,false,false)}
    else{m.as(MAT.sign,()=>m.box(x,y+rise*.28,z+d/2-.28,1.2,rise*.26,.12,0x33444e));m.box(x,y+rise*.24,z+d/2-.26,1.5,.14,.2,look.trim)}
    m.box(x+w*.28,y,z-d*.2,.9,rise+.9,.9,0x7a4a3a,0x4a4038)
  }
});
