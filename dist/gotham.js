'use strict';
// A darker city in the same plan. Streets, shores, boroughs and every rule about
// size and meaning come from New York. The stone, glass, steel and light do not.
const soot=(c,t=.45,to=0x20262d)=>blend(c,to,t);
cities.gotham=(base=>({
  ...base,name:'Gotham',landmark:'works',farSpire:true,
  // Low cloud, fog and a dull yellow break near the horizon.
  light:{
    sun:[-.6,.66,.45],flat:[[74,84,96],[17,21,29]],
    day:{sunTone:[1.02,1,1],zenith:[.05,.066,.088],horizon:[.14,.172,.21],glow:[.1,.08,.04],skyFill:[.3,.36,.45],groundFill:[.15,.145,.15],deep:[.02,.034,.043],strip:[.34,.22,.055],grade:[.74,.82,.7],air:[1,.36,.9]},
    night:{sunTone:[.24,.28,.38],zenith:[.008,.011,.018],horizon:[.036,.045,.062],glow:[0,0,0],skyFill:[.095,.115,.16],groundFill:[.06,.058,.066],deep:[.006,.011,.017],strip:[.05,.032,.008],grade:[.74,.86,1],air:[1,.34,1]}
  },
  ground:{water:0x2a3a44,land:0x3a4038,uiLand:0x3c433c,walk:0x5f6164,road:0x26292e,avenue:0x202328,line:0x77694a,quay:0x63635f,wall:0x35373a,lawn:0x363f31,path:0x5d584d,deck:0x4a4138,shed:0x6b655b,shedRoof:0x3a4346,far:0x33383a},
  lamps:{gap:7.4,tint:0xffb257,post:0x191c20},
  signal:{tint:0xffe6ae},
  eras:[
    {until:1979,name:'Gothic stone',about:'dark Gothic stone, with pointed arches, buttresses and steep roofs',tone:.55,grand:['gothic'],crowns:{steeple:60,battlement:40},
      tall:[['gothic',80],['setback',20,'gothic']],middle:[['gothic',68],['loft',32,'gothic']],low:[['gothic',55],['walkup',45,'gothic']]},
    {until:1989,name:'Dark Deco',about:'black and bronze towers that step up to a spire, with tall piers',tone:.5,grand:['setback'],crowns:{spire:65,ziggurat:35},
      tall:[['setback',78],['gothic',22,'setback']],middle:[['setback',70],['brick',30,'setback']],low:[['setback',60],['loft',40,'setback']]},
    {until:1994,name:'Brick and spires',about:'sooty brick and stone that steps back under spires, pinnacles and old water tanks',tone:.3,grand:['gothic',0,'brick'],crowns:{steeple:28,spire:20,battlement:22,tank:16,mansard:14},
      tall:[['setback',44,'brick'],['gothic',34,'brick'],['brick',22]],middle:[['setback',36,'brick'],['gothic',32,'brick'],['brick',32]],low:[['walkup',55],['loft',45]]},
    {until:2003,name:'Raw concrete',about:'heavy raw concrete, with deep fins, few windows and upper floors that hang out over the street',tone:.74,trim:0x6d7072,grand:['bunker'],crowns:{flat:80,garden:20},
      tall:[['bunker',42],['slab',32,'bunker'],['ribbon',26,'bunker']],middle:[['bunker',42],['ribbon',32,'bunker'],['slab',26,'bunker']],low:[['bunker',60],['walkup',40,'bunker']]},
    {until:2013,name:'Black glass',about:'black glass held in heavy steel frames',tone:.66,trim:0x4b4f54,grand:['framed'],
      tall:[['framed',56],['stacked',24,'framed'],['glass',20,'framed']],middle:[['framed',54],['stacked',28,'framed'],['glass',18,'framed']],low:[['framed',60],['stacked',40,'framed']]},
    {until:9999,name:'Twisted black glass',about:'the newest black glass, twisted or cut in facets',tone:.7,trim:0x6a737b,grand:['twist'],
      tall:[['twist',45],['facet',38],['stacked',17,'facet']],middle:[['twist',42],['facet',40],['stacked',18,'facet']],low:[['facet',60],['framed',40]]}
  ],
  ages:'Languages from the 1970s are Gothic stone, the 1980s are black and bronze Deco, the early 1990s are sooty brick with spires, 1995 to 2003 are raw concrete, up to 2013 is black glass in steel frames, and anything newer is twisted or faceted black glass.',
  // The same boroughs in the same order, so switching cities moves nothing.
  quarters:base.quarters.map(q=>({...q,...Object.fromEntries(['tall','middle','low'].map(s=>[s,q[s].map(([t,n])=>[{glass:'framed',curved:'gothic'}[t]||t,n])])),
    color:soot(q.color,.3),walls:q.walls.map(c=>soot(c,.42)),trim:soot(q.trim,.5,0x2a2d31),roofs:q.roofs.map(c=>soot(c,.6))})),
  bridges:{...base.bridges,finial:'stacked',trunk:{tower:0x6e675b,top:0x7d7568,band:0x8a4a32},
    paint:{through:[0x5d4032,0x3f4a50,0x6b4a34],viaduct:[0x56534c,0x484541,0x5b4a40],cantilever:[0x64432f,0x464d50,0x553a30],deck:[0x5b5c59,0x475056,0x62432f],bowstring:[0x3c4a50,0x5f4433,0x55575a],
      stone:[0x5f584c,0x514d47,0x6a6152],steel:[0x6a452f,0x56402f,0x4a4f52],lattice:[0x5c4231,0x4d443c,0x70492f],slim:[0x62676a,0x54595e,0x6b655a],double:[0x454b50,0x634130,0x50534f],fan:[0x6f767a,0x746a5a],harp:[0x6c757b,0x5b656b],twin:[0x72787b,0x606a6e]}},
  looks:{...base.looks,
    gothic:{mat:'piers',walls:[0x4c4a49,0x57534e,0x413f41,0x5f594f],trim:0x6f6a61,bay:.95,floor:1.5,corner:'pinnacle'},
    setback:{mat:'piers',walls:[0x2f3034,0x3b3833,0x29292d,0x47403a],trim:0x8a6f45,bay:.82,floor:.96,corner:'pinnacle'},
    brick:{mat:'punched',walls:[0x4d322b,0x58392f,0x3e2b28,0x5d4638],trim:0x77706a,bay:.92,floor:1.02,corner:'pinnacle'},
    bunker:{mat:'loft',walls:[0x7b7c79,0x6c6e6d,0x86847d,0x5f615e],trim:0x6d7072,bay:1.5,floor:1.5},
    framed:{mat:'bronze',walls:[0x1f262d,0x27313a,0x1a1f26],trim:0x54433a,bay:.95,floor:1.05},
    slab:{...base.looks.slab,walls:[0x25262a,0x322c29,0x2a2e33]},
    loft:{...base.looks.loft,walls:[0x575148,0x4b322b,0x454a4a,0x5b4d3f]},
    walkup:{...base.looks.walkup,walls:[0x4b302a,0x412a27,0x58443a,0x5a5046]},
    ribbon:{...base.looks.ribbon,walls:[0x6a6966,0x5d5e5f,0x72706a]},
    twist:{...base.looks.twist,mat:'bronze',walls:[0x2b3742,0x222c36,0x33414a],trim:0x7b868d},
    facet:{...base.looks.facet,mat:'bronze',walls:[0x25323d,0x2f3c46,0x1f2932],trim:0x7f8a90}},
  plain:{name:'Plain',tone:.3,grand:['loft'],tall:[['loft',100]],middle:[['loft',100]],low:[['loft',60],['walkup',40]]},
  crowns:{steeple:40,battlement:30,spire:30},
  pole:0x565c60,
  copper:[0x3a4a45,0x343f3c,0x3c403c,0x483a31,0x2b3136],
  farRows:[0x3d3634,0x46423d,0x3a3d40,0x4a443c,0x342c2a,0x3f4345],
  titles:{board:0x0b0e12,frame:0x1c2024,trim:0x9a7436,letters:0xffdc9a},
  sheets:[0xb5b7b6,0xa9adb0,0xbdbdb8,0x9fa5a8],
  gallery:{...base.gallery,name:'Pale boxes',color:0xaeb0ae,walls:[0x8d8e8c,0x7f8182,0x979792],trim:0xa3a39e,roofs:[0x55585a,0x5f6263]},
  roofs:[0x2e3033,0x3a3b3d,0x26282c,0x44433f,0x352f2c],
  trees:[0x2a3428,0x313a2b,0x38402d,0x252e25,0x40402c,0x4a3d28,0x463022,0x2c382c],
  cabs:[0x15181c,0x15181c,0x2b2f34,0x3b2421,0x454a4e,0x1c2530],
  awnings:[0x2c3a38,0x2b3442,0x4b2c27,0x3a2428]
}))(cities['new-york']);

// A post with a pointed top, for corners and buttresses. It is 3.1 high.
function pinnacle(m,x,y,z,k,tint,tip=tint){
  m.box(x,y,z,.62*k,1.1*k,.62*k,tint);m.box(x,y+1.1*k,z,.86*k,.16*k,.86*k,tip);m.drum(x,y+1.26*k,z,.4*k,1.84*k,tint,.03,4)
}
corners.pinnacle=(m,x,y,z,w,d,look)=>{for(const a of [-1,1])for(const b of [-1,1])pinnacle(m,x+a*(w/2-.3),y,z+b*(d/2-.3),.62,look.trim)};
// A window or door with a pointed head, on a wall that faces `s` along z.
function lancet(m,x,y,z,w,h,tint,s=1){
  const top=y+h*.66,q=z+s*.05;m.box(x,y,z,w,h*.66,.08,tint);
  m.tri([x-w/2,top,q],[x+w/2,top,q],[x+w*.3,top+h*.2,q],tint);m.tri([x-w/2,top,q],[x+w*.3,top+h*.2,q],[x-w*.3,top+h*.2,q],tint);m.tri([x-w*.3,top+h*.2,q],[x+w*.3,top+h*.2,q],[x,y+h,q],tint)
}
Object.assign(crowns,{
  // A steep roof with a finial, dormers and a pinnacle on each corner.
  steeple(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);
    const u=Math.min(w,7)*.8,v=Math.min(d,7)*.8,b=y+1.3*s,top=b+10*s,p=box4(x,z,u*1.04,v*1.04);
    m.box(x,y,z,u,1.3*s,v,look.wall);
    m.as(MAT.roof,()=>{for(let i=0;i<4;i++)m.tri([p[i][0],b,p[i][1]],[p[(i+1)%4][0],b,p[(i+1)%4][1]],[x,top,z],tint,.8+.06*i)});
    for(const a of [-1,1]){m.box(x,b,z+a*v*.38,u*.24,2.1*s,v*.2,look.trim);lancet(m,x,b+.3*s,z+a*v*.49,u*.14,1.5*s,0x0e1216,a);m.box(x+a*u*.38,b,z,u*.2,2.1*s,v*.24,look.trim)}
    for(const a of [-1,1])for(const c of [-1,1])pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.2*s,look.trim);
    m.drum(x,top-.9*s,z,.34*s,.5*s,look.trim,.5*s,6);m.drum(x,top-.4*s,z,.16*s,2.4*s,0x15181b,.03,5)
  },
  // A walled roof with a lantern house and taller corner posts.
  battlement(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim,.7);
    for(const a of [-1,1])for(let i=-2;i<=2;i++){m.box(x+a*(w/2-.14),y+.7,z+i*d/5.4,.28,.5,d/11,look.trim);m.box(x+i*w/5.4,y+.7,z+a*(d/2-.14),w/11,.5,.28,look.trim)}
    for(const a of [-1,1])for(const c of [-1,1])pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.35*s,look.trim);
    const u=Math.min(w,d)*.34;m.drum(x,y,z,u,1.5*s,look.wall,u,8);m.as(MAT.roof,()=>m.drum(x,y+1.5*s,z,u*1.1,2.6*s,tint,.05,8))
  }
});
Object.assign(shapes,{
  // A stone tower held up by stepped buttresses, with arches at the street.
  gothic(m,h,design,r,rich){
    const {look}=design,w=9.6+r()*.9,d=9.5,z=5.05-d/2,x=(r()-.5)*(10.9-w),base=Math.min(5.4,h*.34),stone=blend(look.wall,look.trim,.35),dark=0x0f1317;
    block(m,x,.3,z,w,base,d,{...look,mat:MAT.plain,wall:stone},{ground:true});cornice(m,x,.35+base,z,w,d,look.trim,.3,.14);
    for(const a of [-1,0,1]){lancet(m,x+a*w*.29,.3,5.08,w*(a?.17:.24),base*.82,dark);if(rich)lancet(m,x+a*w*.29,.3+base*.2,z-d/2-.03,w*.15,base*.6,dark,-1)}
    const rest=h-base,first=h>16?rest*(.5+.16*r()):rest,W=w-1.5,D=d-1.5,y=.3+base;
    block(m,x,y,z,W,first,D,look);
    for(const a of [-1,1])for(const c of [-1,1]){
      const u=x+a*(w/2-.5),v=z+c*(d/2-.5);
      m.box(u,y,v,1,first*.52,1,stone);m.box(u-a*.16,y+first*.52,v-c*.16,.72,first*.34,.72,stone);pinnacle(m,u-a*.16,y+first*.86,v-c*.16,Math.min(.9,.22+first*.05),look.trim)
    }
    // Thin ribs between the corners.
    for(const a of [-.25,.25])for(const c of [-1,1]){m.box(x+a*W,y,z+c*D/2,.3,first*.94,.34,stone);if(rich)m.box(x+c*W/2,y,z+a*D,.34,first*.94,.3,stone)}
    let u=W,v=D,top=y+first;
    if(h>16){
      u=W*(.66+.12*r());v=D*(.66+.12*r());cornice(m,x,top+.1,z,W,D,look.trim,.4,.16);block(m,x,top,z,u,rest-first,v,look);
      for(const a of [-1,1])for(const c of [-1,1]){m.beam([x+a*(W/2+.1),top-first*.1,z+c*(D/2+.1)],[x+a*u/2,top+(rest-first)*.42,z+c*v/2],.34,stone);m.box(x+a*(u/2-.1),top,z+c*(v/2-.1),.5,rest-first,.5,stone)}
      top+=rest-first
    }
    roofTop(m,design,x,top,z,u,v,r,rich);return {x,z:5.05,h:base+first}
  },
  // Dark glass inside a frame of columns, beams and crossed braces.
  framed(m,h,design,r,rich){
    const {look}=design,w=8.6+r()*1.6,d=9.3,z=5.05-d/2,x=(r()-.5)*(10.9-w),slim=h>22?.86:1,cut=h>22?h*(.55+.15*r()):h,steel=blend(look.trim,pickOf([0x6b4630,0x2a3036,0x5f6a70,0x3c4c4a],r()),.6);
    const stage=(y,W,D,part,ground)=>{
      block(m,x,y,z,W-.5,part,D-.5,look,{ground});
      const n=Math.max(1,Math.round(part/8)),k=part/n;
      for(const a of [-1,1])for(const c of [-1,1])m.box(x+a*(W/2-.22),y,z+c*(D/2-.22),.56,part,.56,steel);
      for(let i=0;i<=n;i++)for(const c of [-1,1]){const t=Math.min(y+part-.3,y+i*k);if(!i&&ground)continue;m.box(x,t,z+c*(D/2-.2),W,.34,.3,steel);m.box(x+c*(W/2-.2),t,z,.3,.34,D,steel)}
      for(let i=ground?1:0;i<n;i++)for(const c of [-1,1]){
        const a=y+i*k+.2,b=y+(i+1)*k,f=z+c*(D/2-.12),g=x+c*(W/2-.12);
        for(const s of [-1,1]){m.beam([x-s*W*.45,a,f],[x+s*W*.45,b,f],.26,steel);if(rich||h>20)m.beam([g,a,z-s*D*.45],[g,b,z+s*D*.45],.26,steel)}
      }
    };
    stage(.3,w,d,cut,true);if(cut<h)stage(.3+cut,w*slim,d*slim,h-cut,false);
    roofTop(m,design,x,.3+h,z,w*(cut<h?slim:1)-.3,d*(cut<h?slim:1)-.3,r,rich);return {x,z:5.05,h:cut}
  },
  // Raw concrete. The upper floors hang out past the shaft that carries them.
  bunker(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=7.2+r()*.8,d=8.2,z=.55,x=side*(5.3-w/2)*.6,low=h*(.5+.14*r()),over=h>9?h*(.24+.08*r()):0,plain={...look,mat:MAT.plain},pale=blend(look.wall,look.trim,.4);
    block(m,x,.3,z,w,low,d,look,{ground:true});
    // Deep upright fins on the shaft.
    for(let i=-2;i<=2;i++)for(const c of [-1,1])m.box(x+i*w*.23,.3+Math.min(2.4,low*.3),z+c*(d/2+.14),.34,low-Math.min(2.4,low*.3),.42,pale);
    let y=.3+low,u=w,v=d;
    if(over){
      u=10.5;v=9.9;m.box(0,y,.1,u,.7,v,pale);block(m,0,y+.7,.1,u-.3,over-.7,v-.3,look);
      for(const c of [-1,1])for(let i=-3;i<=3;i++)m.box(i*1.55,y+.7,.1+c*(v/2-.1),.24,over-.7,.26,pale);y+=over;u*=.66;v*=.7;
      block(m,-side*1.1,y,-.2,u,.3+h-y,v,look)
    }else block(m,x,y,z,u,.3+h-y,v,look);
    // A blank stair tower up one side.
    const t=Math.min(h,low+over+.2);prism(m,box4(side*4.9,-3.6,1.7,2.6),.3,t,plain,{ground:true});
    roofTop(m,design,over?-side*1.1:x,.3+h,over?-.2:z,u,v,r,rich);return {x,z:z+d/2+.3,h:low}
  }
});
// Stacked drums and a spike, on top of bridge towers.
finials.stacked=(m,x,y,z)=>{
  const c=0x3d3129,g=0x6e5435;
  m.box(x,y,z,1.25,.34,1.25,c);m.drum(x,y+.34,z,.4,.6,g,.6,8);m.drum(x,y+.94,z,.72,.22,c,.72,8);m.drum(x,y+1.16,z,.5,.5,g,.2,8);m.drum(x,y+1.66,z,.3,.34,c,.3,8);m.drum(x,y+2,z,.2,1.5,g,.03,6);return 3.3
};
// An old brick works on a rock in the harbor. It is scenery.
landmarks.works=(m,x,z)=>{
  const brick=0x57382f,dark=0x3b2a26,tops=[];
  m.drum(x,-2,z,14.5,2.1,0x3a3c3b,13,12);m.drum(x,.1,z,12.6,.25,0x4a4a45,12.3,12);
  const hall=(a,b,w,h,d)=>{
    block(m,x+a,.3,z+b,w,h,d,{...city.looks.brick,mat:MAT.punched,wall:brick,roof:0x2c2e30,bay:1.3,floor:1.7},{ground:true});
    const n=Math.max(2,Math.round(w/3)),k=w/n;
    for(let i=0;i<n;i++){const p=x+a-w/2+i*k,y=.3+h;m.as(MAT.roof,()=>m.quad([p,y,z+b+d/2],[p,y,z+b-d/2],[p+k,y+1.5,z+b-d/2],[p+k,y+1.5,z+b+d/2],0x33373a));m.box(p+k-.06,y,z+b,.12,1.5,d,0x6c7c80);for(const s of [-1,1])m.tri([p,y,z+b+s*d/2],[p+k,y,z+b+s*d/2],[p+k,y+1.5,z+b+s*d/2],brick,.85)}
  };
  hall(-3.4,2.4,10,4,6.4);hall(4.6,-3,8,5.6,7);hall(-4.6,-5,6,3.2,5);
  for(const [a,b,h,r] of [[-7.6,-1.4,15,.95],[.4,-1.8,18,1.1],[8.6,2.6,13,.85]]){m.box(x+a,.3,z+b,r*2.7,2,r*2.7,dark);m.drum(x+a,2.3,z+b,r,h-2.3,brick,r*.66,9);m.drum(x+a,h-.9,z+b,r*.86,.5,dark,r*.86,9);tops.push([x+a,h,z+b])}
  return tops
};

// The signal. A lamp on a roof throws it on the cloud beyond the city. It is
// bright while the snapshot on screen has changes, and then the beam rises from
// the borough with the most changed files. With no changes it is dim.
function signalFor(lots,changes){
  const code=lots.filter(l=>l.file&&!l.stack);if(!code.length)return null;
  const tallest=list=>list.reduce((a,b)=>b.height>a.height?b:a),by=new Map(),changed=new Set(changes.map(c=>c.path));
  for(const l of lots)if(changed.has(l.path)&&l.borough)by.set(l.borough,(by.get(l.borough)||0)+1);
  const best=[...by].sort((a,b)=>b[1]-a[1]||(a[0].key<b[0].key?-1:1)).find(([b])=>code.some(l=>l.borough===b));
  const lot=tallest(best?code.filter(l=>l.borough===best[0]):code.filter(l=>l.isle===code[0].isle));
  return {lot,borough:best?.[0]||null,files:best?.[1]||0}
}
// Beam, cloud, smoke and street steam, all turned to face the viewer.
function airMesh(view,{signal,at,smoke,steam}){
  const m=new Mesh(),puffs=[],{right,up,eye}=view,LIT=MAT.glow+16,PUFF=MAT.glow+32,MARK=MAT.glow+48;
  const sheet=(p,w,h,tint,mat)=>{const u=mul(right,w),v=mul(up,h),c=(a,b)=>add(p,add(mul(u,a),mul(v,b)));m.mat=mat;m.tri(c(-1,-1),c(1,-1),c(1,1),tint,1,[-1,-1,1,-1,1,1]);m.tri(c(1,1),c(-1,1),c(-1,-1),tint,1,[1,1,-1,1,-1,-1])};
  for(const [x,y,z] of smoke)for(let i=0;i<7;i++){const t=i/6;puffs.push([[x+t*t*13+t*3,y+.8+t*11,z-t*5],1+t*4.6,.9+t*3.4,blend(0x6d7076,0x8d949c,t)])}
  for(const [x,y,z] of steam)for(let i=0;i<3;i++)puffs.push([[x+i*.7,y+.6+i*1.3,z-i*.3],1+i*.7,.9+i*.6,0xa9adb0]);
  if(at)for(const [a,b,w,h] of [[0,.05,2.3,1.25],[-1.5,-.25,1.7,.8],[1.6,-.1,1.9,.85],[.5,.7,1.6,.7],[-.7,-.75,1.5,.55]])puffs.push([add(at.p,add(mul(right,a*at.r),mul(up,b*at.r))),w*at.r,h*at.r,signal.borough?0x5c6670:0x444d57,1]);
  const far=p=>{const d=sub(p,eye);return dot(d,d)};
  for(const [p,w,h,tint] of puffs.sort((a,b)=>(b[4]||0)-(a[4]||0)||far(b[0])-far(a[0])))sheet(p,w,h,tint,PUFF);
  if(at&&signal){
    const glow=signal.borough?1:.56,tint=blend(0,city.signal.tint,Math.min(1,glow)),{lot}=signal,o=[lot.x,lot.body+1,lot.z],way=sub(at.p,o);
    sheet(at.p,at.r*1.4,at.r*1.4,tint,MARK);
    const side=norm(cross(way,sub(add(o,mul(way,.5)),eye))),wide=t=>.5+(at.r*.8-.5)*t,n=14,beam=blend(0,city.signal.tint,glow*.6);m.mat=LIT;
    for(let i=0;i<n;i++){
      const s=i/n,t=(i+1)/n,c=(k,a)=>add(add(o,mul(way,k)),mul(side,a*wide(k)));
      m.tri(c(s,-1),c(s,1),c(t,1),beam,1,[-1,s,1,s,1,t]);m.tri(c(t,1),c(t,-1),c(s,-1),beam,1,[1,t,-1,t,-1,s])
    }
  }
  m.mat=0;m.blend=m.dynamic=true;return m.done()
}
