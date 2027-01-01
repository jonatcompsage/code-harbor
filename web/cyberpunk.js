'use strict';
// A wet neon city after dark in the same plan. Like Gotham it starts from New York
// and replaces only the look: every rule about size and meaning stays. Neon is
// cyan, pink and violet. Gold, amber and green are left alone, because on this map
// they mean tested, edited and new. The ochre panels are dull paint and never lit.
const dusk=(c,t=.5,to=0x1b1e30)=>blend(c,to,t);
const neon=[0x22d8ff,0xff2e9a,0x8f6bff];
const neonOf=seed=>neon[(seed>>>3)%neon.length];
const tube=(m,x,y,z,w,h,d,tint)=>m.as(MAT.lamp,()=>m.box(x,y,z,w,h,d,tint));
cities.cyberpunk=(base=>({
  ...base,name:'Cyberpunk',landmark:'relay',crownedKinds:['hive','bunker','blockstack','belthab','bracetower','shaftblock','octagon','plantroom','coolworks'],tops:{blockstack:'rigging',belthab:'rigging',bracetower:'rigging',shaftblock:'rigging',octagon:'dishmast',plantroom:'dishmast',coolworks:'rigging'},dim:true,farSpire:true,
  scenery:'The great display, the neon, the flying traffic, the relay tower in the harbor, the light shafts and the steam are scenery.',
  // No real day. The sky glows with the light of the streets.
  light:{
    sun:[-.58,.66,.48],flat:[[42,29,64],[20,13,36]],
    day:{sunTone:[.95,.95,1.25],zenith:[.022,.022,.06],horizon:[.095,.05,.16],glow:[.1,.03,.11],skyFill:[.36,.34,.48],groundFill:[.25,.12,.27],deep:[.012,.026,.05],strip:[.3,.05,.25],grade:[1.12,.95,.9],air:[1,.34,1],rooms:[.08,.3,.37],rooms2:[.33,.1,.3],gleam:[.95,.16,.72]},
    night:{sunTone:[.26,.32,.6],zenith:[.008,.008,.024],horizon:[.055,.026,.095],glow:[0,0,0],skyFill:[.13,.13,.25],groundFill:[.12,.055,.14],deep:[.005,.012,.026],strip:[.15,.025,.12],grade:[.92,.9,1],air:[1,.34,1],rooms:[.11,.4,.5],rooms2:[.46,.13,.4],gleam:[1,.16,.75]}
  },
  police:0x20263c,ownCar:{ride:'hover',tint:0x2b3052,icon:'car',name:'hover car'},
  ground:{water:0x1d2947,land:0x2c3440,uiLand:0x2e3743,walk:0x4f5366,road:0x1f212c,avenue:0x1a1c27,line:0x3f7f96,quay:0x4a4d60,wall:0x2a2c3a,lawn:0x23403f,path:0x4d4a62,sand:0x4a465c,deck:0x38384a,shed:0x4a4c60,shedRoof:0x2a2e40,far:0x262a3a},
  lamps:{gap:7.4,tint:[0xff5cb4,0x5ce4ff],post:0x14161f},
  air:{steam:[0x9a6fb0,0x6f9fc0],smoke:[0x4c4660,0x7c7496],
    // Shafts of light from the relay tower.
    shafts:mesh=>mesh.beacon?[[-.5,-.35,0],[.35,-.6,1],[.75,.1,2]].map(([a,b,i])=>[mesh.beacon,add(mesh.beacon,[a*120,105,b*120]),7,blend(0,neon[i],.42)]):[]},
  eras:[
    {until:1979,name:'Old stone',about:'carved stone from before the neon, with new masts of light bolted to its roofs',tone:.36,grand:['palazzo'],crowns:{fins:34,halo:26,mansard:40},
      tall:[['blockstack',34,'palazzo'],['shaftblock',34,'palazzo'],['palazzo',72],['loft',28,'palazzo']],middle:[['blockstack',34,'palazzo'],['shaftblock',34,'palazzo'],['palazzo',66],['loft',34,'palazzo']],low:[['plantroom',30,'palazzo'],['coolworks',22,'palazzo'],['palazzo',64],['walkup',36,'palazzo']]},
    {until:1989,name:'Chrome Deco',about:'dark chrome towers that step up to blades of light',tone:.36,grand:['setback'],crowns:{fins:46,halo:24,spire:30},
      tall:[['bracetower',38,'setback'],['octagon',40,'setback'],['setback',78],['brick',22,'setback']],middle:[['bracetower',38,'setback'],['octagon',40,'setback'],['setback',68],['brick',32,'setback']],low:[['octagon',26,'setback'],['plantroom',28,'setback'],['setback',60],['loft',40,'setback']]},
    {until:1994,name:'Stacked homes',about:'dense stacks of small rooms, each bolted on at its own angle, over brick and concrete',tone:.24,grand:['hive'],crowns:{flat:44,pad:30,halo:26},
      tall:[['belthab',44,'hive'],['blockstack',40,'hive'],['hive',66],['setback',18,'brick'],['brick',16]],middle:[['belthab',44,'hive'],['blockstack',40,'hive'],['hive',60],['brick',24],['loft',16]],low:[['plantroom',36,'hive'],['blockstack',26,'hive'],['hive',52],['walkup',48]]},
    {until:2003,name:'Megablock',about:'concrete megablocks, with deep fins and upper floors that hang out over the street',tone:.46,trim:0x5f6478,grand:['bunker'],crowns:{pad:40,flat:60},
      tall:[['blockstack',28,'bunker'],['shaftblock',32,'bunker'],['octagon',28,'bunker'],['bunker',50],['slab',26,'bunker'],['ribbon',24,'bunker']],middle:[['blockstack',28,'bunker'],['shaftblock',32,'bunker'],['octagon',28,'bunker'],['bunker',50],['ribbon',28,'bunker'],['slab',22,'bunker']],low:[['coolworks',40,'bunker'],['plantroom',28,'bunker'],['bunker',60],['walkup',40,'bunker']]},
    {until:2013,name:'Split glass',about:'black glass slabs, split by a seam of light',tone:.46,trim:0x50566c,grand:['monolith'],
      tall:[['bracetower',60,'monolith'],['shaftblock',20,'monolith'],['monolith',60],['stacked',22,'monolith'],['glass',18,'monolith']],middle:[['bracetower',60,'monolith'],['shaftblock',20,'monolith'],['monolith',58],['stacked',24,'monolith'],['glass',18,'monolith']],low:[['bracetower',34,'monolith'],['coolworks',22,'monolith'],['monolith',62],['stacked',38,'monolith']]},
    {until:9999,name:'Ringed glass',about:'the newest glass, swelling and narrowing between rings of light',tone:.48,trim:0x6c7490,grand:['spindle'],
      tall:[['bracetower',34,'spindle'],['octagon',34,'spindle'],['belthab',28,'spindle'],['spindle',54],['twist',28],['facet',18]],middle:[['bracetower',34,'spindle'],['octagon',34,'spindle'],['belthab',28,'spindle'],['spindle',52],['twist',26],['facet',22]],low:[['octagon',34,'spindle'],['plantroom',32,'spindle'],['spindle',56],['facet',44]]}
  ],
  ages:'Languages from the 1970s are old stone with lights bolted on, the 1980s are chrome Deco, the early 1990s are stacked homes, 1995 to 2003 are concrete megablocks, up to 2013 is black glass split by light, and anything newer is ringed glass.',
  // The same boroughs in the same order, so switching cities moves nothing.
  quarters:base.quarters.map(q=>({...q,...Object.fromEntries(['tall','middle','low'].map(s=>[s,q[s].map(([t,n])=>[{glass:'monolith',curved:'spindle',brick:'hive',slab:'bunker'}[t]||t,n])])),
    color:dusk(q.color,.14,0x3a4070),walls:q.walls.map(c=>dusk(c,.16,0x232844)),trim:dusk(q.trim,.3,0x3a4060),roofs:q.roofs.map(c=>dusk(c,.6))})),
  bridges:{...base.bridges,finial:'blade',trunk:{tower:0x4c5068,top:0x5c6280,band:0xa02c74},lights:[0x22d8ff,0xff5cb4,0x8f9cff,0x4ff0e0,0xc27bff],
    paint:{through:[0x2f5c70,0x46506a,0x6a3a5c],viaduct:[0x4a4c5e,0x3c4054,0x5a4660],cantilever:[0x3a5468,0x5c3c58,0x454a60],deck:[0x505468,0x35566a,0x603e5c],bowstring:[0x33607a,0x5a3f70,0x50556c],
      stone:[0x56566a,0x484a5e,0x645c74],steel:[0x36586e,0x4c5470,0x5e3e60],lattice:[0x42485e,0x5c4260,0x335a68],slim:[0x6c7390,0x566a84,0x7a5c84],double:[0x3c4258,0x583a56,0x3a5a66],fan:[0x7c84a4,0x8a6a98],harp:[0x6c86a0,0x7a6c9c],twin:[0x7a84a2,0x6a7c9a]}},
  looks:{...base.looks,
    palazzo:{mat:'punched',walls:[0x6c6878,0x5e5c70,0x77707e],trim:0x8a8496,bay:1.15,floor:1.32},
    setback:{mat:'piers',walls:[0x3c4258,0x4a506a,0x30354a],trim:0x8890aa,bay:.82,floor:.96,corner:'neon'},
    brick:{mat:'punched',walls:[0x5a3c48,0x4c3644,0x664650],trim:0x6f6a80,bay:.92,floor:1.02,corner:'neon'},
    hive:{mat:'punched',walls:[0x565468,0x4c5c6c,0x66505e,0x5e5e6c],trim:0x6a6c80,bay:1.05,floor:1.15},
    ...Object.fromEntries(['blockstack','belthab','bracetower','shaftblock','octagon','plantroom','coolworks'].map(k=>[k,{mat:'ribbon',walls:[0x6e6c7c,0x646474,0x78707c],trim:0x5f6478,bay:1.3,floor:1.5}])),
    bunker:{mat:'loft',walls:[0x5c6074,0x50546a,0x686a7c],trim:0x5f6478,bay:1.5,floor:1.5},
    monolith:{mat:'bronze',walls:[0x262c42,0x1f2438,0x30304c],trim:0x50566c,bay:.95,floor:1.05},
    spindle:{mat:'bronze',walls:[0x30405c,0x3a3a60,0x2a4a60],trim:0x6c7490,bay:.95,floor:1.05},
    glass:{...base.looks.glass,mat:'bronze',walls:[0x2c3c58,0x343458]},stacked:{...base.looks.stacked,mat:'bronze',walls:[0x303a56,0x3a3658]},
    slab:{...base.looks.slab,walls:[0x262838,0x302c40]},curved:{...base.looks.curved,walls:[0x4c5068,0x565470]},
    ribbon:{...base.looks.ribbon,walls:[0x585c70,0x4e5268,0x62627a]},
    loft:{...base.looks.loft,walls:[0x54505e,0x5a4450,0x46505e]},
    walkup:{...base.looks.walkup,walls:[0x5a404c,0x4c4654,0x5e5462]},
    twist:{...base.looks.twist,mat:'bronze',walls:[0x2e4462,0x3c3a66,0x2a5068],trim:0x7c86a8},
    facet:{...base.looks.facet,mat:'bronze',walls:[0x2c3e5c,0x38365c,0x2c4c60],trim:0x7c86a8}},
  plain:{name:'Plain',tone:.3,grand:['loft'],tall:[['loft',100]],middle:[['loft',100]],low:[['loft',60],['walkup',40]]},
  rises:{rigging:11,dishmast:9.5,fins:9.4,halo:5.6,pad:4.4},
  sails:{frame:0x50566c,cloth:[0x39405a,0x4a5274],light:0x22d8ff},roofKit:['','skylight','solar'],extra:'cyberpunk',
  crowns:{fins:30,halo:30,pad:40},
  pole:0x7c86a8,
  dust:0x6c6e86,
  rail:{steel:0x2c3044,deck:0x23263a,body:0x3c4260,roof:0x1c2030,lines:[0x22d8ff,0xff2e9a,0x8f6bff,0x4ff0e0,0xc27bff]},
  freight:[0x2c3c58,0x583a56,0x35566a,0x46506a,0x54406a,0x1f2438],
  copper:[0x3a4a5e,0x4a3e5c,0x34525c,0x443c50,0x2e3448],
  farRows:[0x2e3046,0x383450,0x2a3a4c,0x40344a,0x252a40,0x343e54],
  titles:{board:0x0a0c16,frame:0x1c2030,trim:0xff2e9a,letters:0xbdf4ff},
  sheets:[0xc4c8dc,0xb4bcd4,0xccc8dc,0xacb6cc],
  gallery:{...base.gallery,name:'Pale boxes',color:0xb8bcd0,walls:[0x8c90a6,0x7e849c,0x9896ac],trim:0xa4a8bc,roofs:[0x4c5064,0x565a70]},
  roofs:[0x232636,0x2e3144,0x1e2030,0x38384c,0x2c2838],
  trees:[0x1f4a48,0x285450,0x2c4460,0x1c403e,0x3c3a66,0x4c3460,0x34345c,0x24504a],
  cabs:[0x1a1e2e,0x23d0f0,0x2c3044,0xc0287c,0x3c4260,0x161826],
  awnings:[0x1c5a70,0x6a2458,0x3c3474,0x244a5c],
  // One building in the whole city carries the great display.
  stage:placeDisplay,
  // Lanes of flying traffic over open water, under a typical code building. One lane
  // has one speed, so nobody runs into the car ahead. Cars shrink away at the ends.
  sky(m,world){
    const {from,to,at,turn}=skyway(world),low=lowOf(world),r=randomStream(2077),long=to-from,gap=Math.max(1,long*3/2600);r();
    const bodies=[0x2c3044,0x1a1e2e,0x3c4260,0x54406a].map(tint=>bodyOfCraft(b=>flyingCar(b,0,0,0,1,tint)));
    for(const [lane,share,speed] of [[.14,.34,9],[.48,.46,-12],[.82,.4,7.5]])for(let x=0;x<long-9;x+=(9+r()*17)*gap){
      if(r()<.28)continue;const go=Math.sign(speed),start=x;
      craft(m,pickOf(bodies,r()),t=>{
        const d=((start+speed*t)%long+long)%long,X=from+d;
        return [X,low*(share+.05*Math.sin(X*.05)),at(X,lane),turn(X,lane,go),clamp(Math.min(d,long-d)/8,.001,1)]
      })
    }
  }
}))(cities['new-york']);
// A blade sign that stands out from the front wall, between door and stairs.
extras.cyberpunk=(m,lot,front)=>{
  if(lot.file.retired)return;
  if(lot.display){greatDisplay(m,lot.display);if(lot.display.side===0)return}
  const {file,design,body:h}=lot,{seed}=design,foot=lot.shop||lot.grand?6.1:3.4,tall=Math.min(front.h-foot-.6,3+h*.24,13);
  if(file.style==='Strategy'||tall<2.4||seed%5===0)return;
  const tint=neonOf(seed),x=front.x+.46,z=front.z+.1,y=.3+foot;
  m.box(x,y,z+.52,.2,tall,1,0x10121c);for(const s of [-.5,.5])m.box(x,y+tall*(.5+s*.7),z+.1,.12,.12,.3,0x2a2e40);
  // Marks like writing, the same for the same file.
  const n=Math.max(2,Math.floor(tall/.95)),k=tall/n;
  for(let i=0;i<n;i++){const b=(seed>>(i%11))&7,c=y+i*k+k*.16;for(const s of [-1,1]){tube(m,x+s*.12,c,z+.52,.04,.12,.7,tint);if(b&1)tube(m,x+s*.12,c,z+.24,.04,k*.62,.12,tint);if(b&2)tube(m,x+s*.12,c+k*.3,z+.56,.04,.12,.56,tint);if(b&4)tube(m,x+s*.12,c,z+.8,.04,k*.62,.12,tint)}}
};

// The great display: one moving picture, several floors tall, on one building. It is
// scenery. It goes where the opening view sees it best, and stays there while the code
// changes unless a much better wall comes up.
const displayShape=1.7;// height over width
const displayWalls=[[0,1],[-1,0],[1,0],[0,-1]];// front, sides and back, in the lot's own directions
function displayOn(lot,side,front){
  const {file,body:h,services}=lot,[a,b]=displayWalls[side],across=a?lot.sz:lot.sx;
  // Service colors keep the top of the wall. On the front the stairs, which count
  // branches, and the banner stay clear as well.
  const edges=Math.min(4,(services||[]).filter(s=>!s.open).length),top=.3+h-(edges?edges*.98+.5:.7);
  const foot=lot.shop&&front.h>7?4.6:1,n=Math.min(file.branches||0,11),stairs=n?foot+n*clamp((front.h-foot-.1)/n,.55,2.3)+.9:0;
  const low=side?2.4:Math.max(lot.shop||lot.grand?7.6:5.9,stairs),tall=Math.min(top-low,10*across*displayShape);
  return tall<2?null:{side,a,b,y:top-tall,tall,wide:tall/displayShape/across,out:side?6.05:Math.max(5.95,front.z+.5)}
}
function placeDisplay(lots,world){
  // A scene may be drawn in several goes. The choice is made once.
  if(world.staged===lots)return;world.staged=lots;
  for(const l of lots)l.display=null;
  // Toward the eye in the opening view.
  const to=[-.392,.471,.791],solid=lots.filter(l=>l.file&&l.height>3);
  const spots=solid.filter(l=>!l.stack&&!l.copy&&!l.file.retired&&shapes[l.design?.type]&&!['Strategy','Factory'].includes(l.file.style));
  const clear=(p,own)=>!solid.some(l=>{
    if(l===own)return false;
    const c=Math.cos(l.turn||0),s=Math.sin(l.turn||0),x=p[0]-l.x,z=p[2]-l.z,o=[x*c+z*s,p[1],z*c-x*s],d=[to[0]*c+to[2]*s,to[1],to[2]*c-to[0]*s],half=[5.6*l.sx,0,5.3*l.sz];let lo=0,hi=1e9;
    for(const i of [0,1,2]){const q=Math.abs(d[i])<1e-8?1e-8:d[i],u=((i===1?l.base||0:-half[i])-o[i])/q,v=((i===1?l.height:half[i])-o[i])/q;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}
    return hi>lo
  });
  const flat={monolith:1,hive:1,bunker:1,slab:1,brick:1,loft:1,ribbon:1,glass:1};let best=null,kept=null;
  for(const l of spots.sort((a,b)=>b.body-a.body||(a.path<b.path?-1:1)).slice(0,60)){
    const trial=new Mesh();trial.spots=[];trial.seed=l.design.seed;const front=shapes[l.design.type](trial,l.body,l.design,randomStream(l.design.seed),false),c=Math.cos(l.turn||0),s=Math.sin(l.turn||0);
    for(let side=0;side<4;side++){
      const d=displayOn(l,side,front);if(!d)continue;
      const facing=((d.a*c-d.b*s)*to[0]+(d.a*s+d.b*c)*to[2])/Math.hypot(to[0],to[2]);if(facing<.3)continue;
      let seen=0;
      for(const i of [-.4,0,.4])for(const j of [.08,.36,.64,.92]){
        const k=i*d.wide,u=(d.a*d.out+d.b*k)*l.sx,v=(d.b*d.out-d.a*k)*l.sz;
        if(clear([l.x+u*c-v*s,d.y+d.tall*j,l.z+u*s+v*c],l))seen++
      }
      const score=d.tall**2*facing*(.02+(seen/12)**2)*(flat[l.design.type]||.7),spot={l,d,score};
      if(!best||score>best.score)best=spot;
      if(world.display===l.path+side)kept=spot
    }
  }
  if(!best)return;
  const pick=kept&&kept.score>best.score*.6?kept:best;world.display=pick.l.path+pick.d.side;pick.l.display=pick.d
}
function greatDisplay(m,{a,b,y,tall,wide,out}){
  // `u` runs to the right as you face the wall, and `v` out from it.
  const at=(u,Y,v)=>[a*v+b*u,Y,b*v-a*u],slab=(u,Y,v,w,h,d,tint)=>m.box(a*v+b*u,Y,b*v-a*u,a?d:w,h,a?w:d,tint),w=wide/2;
  slab(0,y-.25,(out+2.6)/2-.06,wide+.5,tall+.5,out-2.6,0x14161f);
  for(const k of [0,.5,1])slab(0,y-.2+k*(tall+.2),out-.3,wide+.8,.2,.5,0x2c3044);
  for(const k of [-1,1])tube(m,...at(k*(w+.2),y-.1,out-.02),.09,tall+.2,.09,neon[0]);
  const p=at(-w,y,out),q=at(w,y,out),P=at(-w,y+tall,out),Q=at(w,y+tall,out),e=displayShape;
  m.as(MAT.screen,()=>{m.tri(p,q,Q,0xffeaf4,1,[-1,-e,1,-e,1,e]);m.tri(Q,P,p,0xffeaf4,1,[1,e,-1,e,-1,-e])})
}
// A flying car. White in front, pink behind, blue underneath.
function flyingCar(m,x,y,z,go,tint){
  m.box(x,y,z,2.1,.42,.95,tint);m.box(x-go*.1,y+.42,z,1.05,.34,.8,0x0e1420);
  tube(m,x+go*1.07,y+.12,z,.08,.16,.8,0xdff4ff);tube(m,x-go*1.07,y+.12,z,.08,.16,.8,0xff2e9a);tube(m,x,y-.08,z,1.5,.07,.6,0x22d8ff)
}
// A level ring of light with `n` sides.
function glowRing(m,x,y,z,r,tint,w=.16,n=14){
  m.as(MAT.lamp,()=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;m.beam([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],w,tint)}})
}
// Strips of light along a ledge.
corners.neon=(m,x,y,z,w,d,look)=>{
  const tint=neonOf(look.wall);
  m.as(MAT.lamp,()=>{for(const s of [-1,1]){m.box(x,y+.06,z+s*(d/2+.1),w+.2,.12,.1,tint);m.box(x+s*(w/2+.1),y+.06,z,.1,.12,d+.2,tint)}})
};
// The kit of the concrete high-rises: stained slabs, ochre panels, steel lattice,
// fans, pipes and dishes.
const grime={slab:0x86808e,rust:0x74483c,ochre:0x9a7430,steel:0x3c4664,dark:0x171a26,pipe:0x5a5560,dish:0x8890a4};
const slabLook=(look,k=.38,to=0)=>({...look,mat:MAT.ribbon,wall:blend(blend(grime.slab,look.wall,k),grime.rust,to),bay:1.5,floor:1.7});
// Points on a wall: `side` 0 is the front, then left, back and right.
const onWall=(x,z,w,d,side)=>(u,y,v=0)=>side===0?[x+u,y,z+d/2+v]:side===1?[x-w/2-v,y,z+u]:side===2?[x-u,y,z-d/2-v]:[x+w/2+v,y,z-u];
// Crossed steel on the four walls of a box, `rows` crosses high.
function crossed(m,x,y,z,w,h,d,rows,tint,t=.24,sides=[0,1,2,3],cols=1){
  for(const side of sides){const at=onWall(x,z,w,d,side),W=side%2?d:w;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=-W/2+W*i/cols,b=a+W/cols,lo=y+h*j/rows,hi=y+h*(j+1)/rows;m.beam(at(a,lo,.08),at(b,hi,.08),t,tint);m.beam(at(b,lo,.08),at(a,hi,.08),t,tint)}
    for(let j=0;j<=rows;j++)m.beam(at(-W/2,y+h*j/rows,.08),at(W/2,y+h*j/rows,.08),t,tint)}
}
// A frustum from one box to another.
const taper=(m,x,y,z,w,d,h,W,D,look,roof=null)=>prism(m,box4(x,z,w,d),y,h,{...look,mat:MAT.plain},{top:box4(x,z,W,D),roof});
// Fans in a row on a front wall, and ribs of pipe.
function fanRow(m,x,y,z,n,k=.7){
  m.box(x,y,z+.12,n*k+.1,k+.1,.3,0x4a4650);
  for(let i=0;i<n;i++){const a=x+(i-(n-1)/2)*k,c=y+k/2+.05,r=k*.4,p=j=>[a+Math.cos(j*Math.PI/4)*r,c+Math.sin(j*Math.PI/4)*r,z+.29];for(let j=0;j<8;j++)m.tri([a,c,z+.29],p(j),p(j+1),j%2?grime.dark:0x39405a)}
}
function ribs(m,x,y,z,w,n=3,up=false){for(let i=0;i<n;i++)if(up)m.box(x+(i-(n-1)/2)*.34,y,z+.2,.2,w,.24,i%2?grime.pipe:0x6e6a72);else m.box(x,y+i*.32,z+.2,w,.19,.24,i%2?grime.pipe:0x6e6a72)}
// One pipe with bends, flat against a wall.
function duct(m,points,r=.17){for(let i=1;i<points.length;i++){m.beam(points[i-1],points[i],r*2,0x77707a);const p=points[i];m.box(p[0],p[1]-r*1.2,p[2],r*2.4,r*2.4,r*2.4,grime.pipe)}}
// Bits bolted to the front of a slab: a dark slot, a stain and one machine.
function fittings(m,x,y,z,w,h,r){
  const s=r()<.5?-1:1,k=Math.floor(r()*4);m.box(x+s*w*.22,y+h*.62,z+.03,w*.36,.2,.08,grime.dark);m.box(x-s*w*.2,y+h*.2,z+.02,w*.08,h*.66,.06,blend(grime.slab,grime.rust,.6));
  if(h<1.6)return;if(k===0)fanRow(m,x-s*w*.24,y+h*.3,z,3,Math.min(.7,h*.3));else if(k===1)ribs(m,x+s*w*.2,y+h*.16,z,w*.3);else if(k===2)ribs(m,x-s*w*.3,y+h*.2,z,h*.6,3,true);else m.box(x+s*w*.1,y+h*.12,z+.03,.5,h*.76,.08,grime.ochre)
}
function railing(m,x,y,z,w,d,rich){
  for(const t of rich?[.4,.8]:[.7])for(const s of [-1,1]){m.box(x,y+t,z+s*d/2,w,.07,.07,grime.pipe);m.box(x+s*w/2,y+t,z,.07,.07,d,grime.pipe)}
  const n=rich?5:2;for(let i=0;i<=n;i++)for(const s of [-1,1])m.box(x-w/2+w*i/n,y,z+s*d/2,.08,.84,.08,grime.pipe)
}
// A dish on a short post, looking up and out. `way` is its heading.
function saucer(m,x,y,z,r,way){
  const c=Math.cos(way),s=Math.sin(way),n=10,b=y+r*1.1,p=i=>{const a=i*2*Math.PI/n,u=Math.cos(a)*r,v=Math.sin(a)*r;return [x+c*(r*.35-v*.5)-s*u,b+v*.84+r*.3,z+s*(r*.35-v*.5)+c*u]};
  m.box(x,y,z,.14,r*1.2,.14,grime.pipe);for(let i=0;i<n;i++){m.tri([x,b,z],p(i),p(i+1),i%2?grime.dish:0xa0a4b4);m.tri([x,b,z],p(i+1),p(i),0x50566a,.8)}m.beam([x,b,z],[x+c*r*.8,b+r*.6,z+s*r*.8],.08,grime.pipe)
}
// A cable that hangs between two points.
function slack(m,a,b,drop,n=5){let was=a;for(let i=1;i<=n;i++){const t=i/n,now=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-drop*4*t*(1-t),a[2]+(b[2]-a[2])*t];m.beam(was,now,.06,0x9a98a8);was=now}}
// A lattice mast.
function trellis(m,x,y,z,w,h,tint=grime.pipe){
  for(const a of [-1,1])for(const b of [-1,1])m.box(x+a*w/2,y,z+b*w/2,.12,h,.12,tint);const n=Math.max(1,Math.round(h/(w*1.3)));crossed(m,x,y,z,w,h,w,n,tint,.09,n>9?[0,3]:[0,1,2,3])
}
// A billboard with marks like writing, half worn away.
function hoarding(m,x,y,z,w,h,seed){
  const tint=seed%2?0xb8326c:0x2f86a4;m.box(x,y,z,w+.24,h+.24,.16,grime.dark);m.as(MAT.sign,()=>m.box(x,y+.12,z+.06,w,h,.14,tint));
  for(let i=0;i<4;i++)m.box(x-w*.36+w*.24*i,y+.12+h*((seed>>i)%3)*.3,z+.08,w*.16,h*.3,.14,grime.rust);tube(m,x,y+h*.52,z+.17,w*.62,h*.1,.06,0xffe6f2);tube(m,x-w*.08,y+h*.34,z+.17,w*.4,h*.06,.06,0xffe6f2)
}
// An outline with its corners cut off.
const chamfer=(x,z,w,d,c)=>{const a=w/2,b=d/2;return [[x-a+c,z-b],[x-a,z-b+c],[x-a,z+b-c],[x-a+c,z+b],[x+a-c,z+b],[x+a,z+b-c],[x+a,z-b+c],[x+a-c,z-b]]};
// The way in stands in front of a sloping foot.
function porch(m,h,look,w=4.4){const H=Math.min(3.3,h*.5);block(m,0,.3,4,w,H,2.1,{...slabLook(look),mat:MAT.loft},{ground:true});m.box(0,.3+H,4,w+.3,.22,2.3,grime.steel);return {x:0,z:5.05,h:H}}
Object.assign(crowns,{
  // A tall antenna and a small lattice mast with a dish, joined by slack cables.
  rigging(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,s=seed%2?1:-1,c=slabLook(look).wall,k=Math.min(1.3,T*.14);parapet(m,x,y,z,w,d,blend(c,grime.rust,.2),.5);
    m.box(x+s*w*.16,y,z-d*.08,w*.42,k,d*.44,c,0x5c5a68);for(let i=0;i<3;i++)m.box(x+s*w*(.04+.12*i),y+k,z-d*.08,w*.07,.3,d*.34,0x6e6a76);
    const X=x+s*w*.2,Z=z-d*.1,U=x-s*w*.34,V=z+d*.24,a=y+T*.96,b=y+T*.46;m.drum(X,y+k,Z,.2,T*.46,grime.pipe,.16,6);m.box(X,y+T*.5,Z,.36,T*.12,.36,0x8c8690);m.drum(X,y+T*.6,Z,.1,T*.36,0x9a6a60,.03,5);tube(m,X,a-.1,Z,.16,.16,.16,0xff2e9a);
    trellis(m,U,y,V,.55,T*.36);m.box(U,y+T*.36,V,.08,T*.1,.08,grime.pipe);saucer(m,x-s*w*.14,y,z+d*.32,Math.min(.85,w*.11),1.2-s*.5);
    for(const q of [.1,.2])slack(m,[X,a-T*q,Z],[U,b-T*q*.3,V],T*(.1+q*.5));for(const q of [-1,1])slack(m,[X,a-T*.12,Z],[x+q*(w/2-.15),y+.9,z-d/2+.15],T*.1,4);for(const q of [-1,1])m.box(x+q*(w/2-.15),y,z-d/2+.15,.09,1,.09,grime.pipe)
  },
  // A mast with curved reflectors in pairs, and three small ones on top.
  dishmast(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,c=slabLook(look).wall,k=T*.14,wide=Math.min(1.7,w*.24);parapet(m,x,y,z,w,d,blend(c,grime.rust,.2),.5);block(m,x,y,z,w*.56,k,d*.56,{...look,mat:MAT.plain,wall:c});block(m,x+w*.06,y+k,z,w*.32,k*.9,d*.34,{...look,mat:MAT.plain,wall:blend(c,grime.dark,.25)});
    if(w>4)fanRow(m,x-w*.1,y+.1,z+d*.28,2,Math.min(.6,k*.7));const X=x+w*.06,b=y+k*1.9;m.drum(X,b,z,.17,T-k*1.9,grime.pipe,.09,6);
    const plate=(a,Y,u,h,q)=>{for(const [i,t] of [[-1,.9],[0,1.05],[1,.84]]){const l=a+(i-.5)*u/3,e=l+u/3,f=v=>z+q*(.3+.16*Math.abs(v-a)/u*2);m.quad([l,Y,f(l)],[e,Y,f(e)],[e,Y+h,f(e)+q*.12],[l,Y+h,f(l)+q*.12],0x7f90b4,t);m.quad([e,Y,f(e)-q*.06],[l,Y,f(l)-q*.06],[l,Y+h,f(l)+q*.06],[e,Y+h,f(e)+q*.06],0x5a6484,t*.9)}};
    for(let i=0;i<3;i++){const Y=b+T*(.12+.16*i);m.box(X,Y+T*.03,z,wide*2.1,.1,.1,grime.pipe);for(const s of [-1,1])for(const q of [-1,1])plate(X+s*wide*.62,Y,wide,T*.085,q)}
    for(let i=0;i<3;i++)plate(X+(i%2?.14:-.14),b+T*(.59+.065*i),wide*.5,T*.045,1);tube(m,X,y+T-.12,z,.14,.14,.14,seed%2?neon[0]:neon[1])
  },
  // Upright blades with a lit edge, the tallest in the middle.
  fins(m,{scale:s,look,seed},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim);const u=Math.min(w,7),v=Math.min(d,7),glow=neonOf(seed);
    m.box(x,y,z,u*.62,1.5*s,v*.6,look.wall,tint);
    for(let i=-2;i<=2;i++){
      const h=(8.8-Math.abs(i)*2.2)*s,a=x+i*u*.15,t=.2;
      for(const q of [-t,t])m.quad([a+q,y,z-v*.34],[a+q,y,z+v*.34],[a+q,y+h*.8,z+v*.12],[a+q,y+h,z-v*.2],tint,.9);
      m.quad([a-t,y,z+v*.34],[a+t,y,z+v*.34],[a+t,y+h*.8,z+v*.12],[a-t,y+h*.8,z+v*.12],tint);m.quad([a-t,y,z-v*.34],[a+t,y,z-v*.34],[a+t,y+h,z-v*.2],[a-t,y+h,z-v*.2],tint,.7);
      m.as(MAT.lamp,()=>m.beam([a,y+h*.8,z+v*.13],[a,y+h,z-v*.2],.22,glow))
    }
  },
  // A ring of light held over the roof.
  halo(m,{scale:s,look,seed},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim);const r=Math.min(w,d)*.44,glow=neonOf(seed),b=y+3.4*s;
    m.drum(x,y,z,r*.56,1.4*s,look.wall,r*.5,10);m.drum(x,y+1.4*s,z,r*.3,3.6*s,tint,.1,8);
    for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,c=Math.cos(a),q=Math.sin(a);m.beam([x+c*r*.5,y+.9*s,z+q*r*.5],[x+c*r,b,z+q*r],.16,look.trim)}
    m.drum(x,b-.14,z,r*1.02,.16,0x171a28,r*1.02,14);glowRing(m,x,b+.12,z,r,glow,.26*Math.max(.7,s));glowRing(m,x,y+1.44*s,z,r*.52,glow,.12,10)
  },
  // A landing pad on a stem, with a car on it.
  pad(m,{scale:s,look,seed},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim);const r=Math.min(w,d)*.4,b=y+2*s;
    m.drum(x,y,z,r*.42,1.3*s,look.wall,r*.34,9);m.drum(x,y+1.3*s,z,r*.34,.7*s,tint,r,12);m.drum(x,b,z,r,.22,0x3a3e52,r,12);glowRing(m,x,b+.16,z,r,neonOf(seed),.14,12);glowRing(m,x,b+.25,z,r*.5,0xdff4ff,.07,10);
    if(seed%3)flyingCar(m,x,b+.5,z,seed%2?1:-1,0x3c4260)
  }
});
// Slabs piled up with no two edges in line, from y to y+h.
function slabPile(m,y,h,z,look,r,rich,w=8.3,d=7.7){
  const n=Math.max(1,Math.round(h/2.9)),t=h/n;let last=null;
  for(let i=0;i<n;i++){
    const W=w+(r()-.5)*1.5,D=d+(r()-.5)*1.1,x=(r()-.5)*1.3,Z=z+(r()-.5)*.7,b=y+t*i,H=t-.22,skin=slabLook(look,.38,r()*.16);block(m,x,b+.22,Z,W,H,D,skin);m.box(0,b,z,w*.9,.26,d*.9,grime.dark);
    m.box(x,b+t-.16,Z,W+.16,.16,D+.16,blend(skin.wall,grime.dark,.3));if(rich||i%2)fittings(m,x,b+.2,Z+D/2,W,H,r);
    // A pod hangs out at one side.
    if(r()<.42){const s=r()<.5?-1:1,o=1.3+r()*.5,X=x+s*(W/2+o/2-.1);if(Math.abs(X)+o/2<6.2){block(m,X,b+.5,Z+(r()-.5)*3,o,H*.72,2.6,{...skin,bay:1.1});if(rich)m.box(X,b+.3,Z,o*.7,.24,1.8,grime.pipe)}}
    if(last&&rich&&i%3===1){const a=last.x+1.5,c=x-1.2,f=Math.max(last.z,Z+D/2)+.3;duct(m,[[a,b-t*.6,f],[a,b+.1,f],[c,b+.1,f],[c,b+t*.55,f]])}
    last={x,z:Z+D/2}
  }
}
// An ochre storey behind crossed steel, between corner posts.
function ochreStage(m,y,h,z,w,d,look,rich){
  const c=slabLook(look).wall;m.box(0,y,z,w-.5,h,d-.5,grime.ochre);for(let i=1;i<(rich?h/.45:0);i++)m.box(0,y+i*.45,z,w-.44,.06,d-.44,0x6e5226);
  for(const a of [-1,1])for(const b of [-1,1])m.box(a*w/2,y,z+b*d/2,.7,h,.7,c);crossed(m,0,y+.1,z,w-.5,h-.2,d-.5,1,grime.steel,.2,[0,1,2,3],2)
}
Object.assign(shapes,{
  // Stained slabs in a loose pile, between two ochre stages on flared feet.
  blockstack(m,h,design,r,rich){
    const {look}=design,z=.05,c=slabLook(look),f=Math.min(1.5,h*.13),t=h>7?Math.min(4,h*.15):0,up=h>14?t:0,e=Math.min(.8,h*.05);
    taper(m,0,.3,z,10.9,9.9,f,8.6,8,c,c.wall);let y=.3+f;if(t){ochreStage(m,y,t,z,7.5,7.1,look,rich);y+=t;taper(m,0,y,z,7.6,7.2,e,9.4,8.8,c,c.wall);if(rich)for(const k of [.3,.7])m.box(0,y-e*k-.2,z,8.1,.16,7.7,grime.pipe);y+=e}
    const top=.3+h-(up?up+e*2:0);slabPile(m,y,top-y,z,look,r,rich);
    if(up){taper(m,0,top,z,9,8.4,e,7.4,7,c,c.wall);ochreStage(m,top+e,up,z,7.3,6.9,look,rich);taper(m,0,top+e+up,z,7.4,7,e-.25,9.4,8.8,c);m.box(0,.05+h,z,9.5,.25,8.9,c.wall)}
    if(rich)railing(m,0,.3+h,z,9,8.4,true);roofTop(m,design,0,.3+h,z,8.6,8,r,rich);return porch(m,h,look)
  },
  // Homes in piled slabs, parted by belts of ochre and glass, with a lattice up one side.
  belthab(m,h,design,r,rich){
    const {look}=design,z=.05,c=slabLook(look),f=Math.min(3.2,h*.16),belts=h>34?3:h>15?2:1,b=Math.min(3,h*.15),mid=(h-f-belts*b)/belts,s=r()<.5?-1:1;
    block(m,0,.3,z,7.8,f,7.4,{...c,mat:MAT.loft},{ground:true});for(const a of [-3.9,-1.3,1.3,3.9])for(const q of [-1,1])m.box(a,.3,z+q*3.85,.5,f,.5,c.wall);if(rich)for(let i=0;i<3;i++)m.box(0,.3+f*.56+i*.4,z,8.6,.17,8.2,i%2?grime.pipe:0x6e6a72);
    let y=.3+f;for(let i=0;i<belts;i++){
      slabPile(m,y,mid,z,look,r,rich,8.1,7.5);y+=mid;const e=b*.16,k=b*.24;taper(m,0,y,z,7.8,7.4,e,9.2,8.6,c,c.wall);
      for(const t of [e,b-e-k]){prism(m,chamfer(0,z,9.7,9,.9),y+t,k,{...look,mat:MAT.plain,wall:c.wall});for(const q of [-1,1]){m.box(0,y+t+.12,z+q*4.5,7.2,k-.24,.12,grime.ochre);m.box(q*4.85,y+t+.12,z,.12,k-.24,6.6,grime.ochre)}}
      prism(m,chamfer(0,z,8.9,8.2,.8),y+e+k,b-2*e-2*k,{...look,bay:.8},{roof:null});if(rich)for(let j=-4;j<=4;j++)m.box(j,y+e+k,z+4.14,.2,b-2*e-2*k,.2,c.wall);taper(m,0,y+b-e,z,9.2,8.6,e,8.2,7.8,c,c.wall);y+=b
    }
    if(h>9)trellis(m,s*5.35,.3+f,1.6,.9,(h-f)*.86);roofTop(m,design,0,.3+h,z,8.2,7.8,r,rich);return porch(m,h,look)
  },
  // Dark glass in a cage of great crosses, with an ochre plant floor half way up.
  bracetower(m,h,design,r,rich){
    const {look}=design,w=9,d=8.5,z=.05,c=slabLook(look).wall,f=Math.min(2.6,h*.14),glass={...look,mat:MAT.bronze,wall:blend(0x27324e,look.wall,.35),bay:.9,floor:1.05},H=h-f,t=h>12?Math.min(4.6,H*.13):0,low=t?H*.46:H-.5,steel=0x4c5a84;
    block(m,0,.3,z,w-.6,f,d-.6,{...look,mat:MAT.loft,wall:blend(c,grime.dark,.3)},{ground:true});
    // Buttresses splay out at the foot.
    for(const side of [0,1,2,3]){const at=onWall(0,z,w-.6,d-.6,side),W=side%2?d:w,n=rich?6:4;for(let i=0;i<=n;i++){const u=-W/2+.3+i*(W-.6)/n;if(side===0&&Math.abs(u)<1.7)continue;m.beam(at(u,.3,1),at(u,.3+f,.3),.42,c)}}
    const stage=(y,k)=>{if(k<.6)return;block(m,0,y,z,w,k,d,glass);const rows=Math.max(1,Math.round(k/8));crossed(m,0,y+.1,z,w,k-.2,d,rows,steel,.36);for(const a of [-1,1])for(const b of [-1,1])m.box(a*w/2,y,z+b*d/2,.46,k,.46,steel);if(rich)for(const q of [0,1,2,3]){const at=onWall(0,z,w,d,q);for(const u of [-.3,-.1,.1,.3]){const p=at(u*(q%2?d:w),y,.04);m.box(p[0],y,p[2],.16,k,.16,blend(steel,grime.dark,.35))}}};
    const y=.3+f;m.box(0,y-.1,z,w+.5,.34,d+.5,c);stage(y+.2,low-.2);
    if(t){const b=y+low;m.box(0,b,z,w-.1,t,d-.1,grime.ochre);if(rich)for(let i=1;i<t/.5;i++)m.box(0,b+i*.5,z,w-.04,.07,d-.04,0x6e5226);crossed(m,0,b+.1,z,w-.1,t-.2,d-.1,1,steel,.26,[0,1,2,3],2);for(const k of [0,t])m.box(0,b+k-.15,z,w+.5,.34,d+.5,c);stage(b+t+.15,H-low-t-1.1)}
    const k=Math.min(.95,H*.1);m.box(0,.3+h-k,z,w+.3,k,d+.3,blend(c,grime.steel,.3));if(rich)for(const [a,n] of [[-2.7,3],[2.2,4]])fanRow(m,a,.3+h-k+.1,z+d/2+.12,n,Math.min(.65,k*.7));
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:f}
  },
  // A windowless slab split by an open lift shaft, on a stepped base.
  shaftblock(m,h,design,r,rich){
    const {look,seed}=design,s=r()<.5?-1:1,z=-.1,c=slabLook(look),base=Math.min(h*.3,11),n=base>6?3:base>3?2:1,plain={...c,floor:2.6,bay:2.4};taper(m,0,.3,z,11.4,10.2,Math.min(.7,h*.08),10.4,9.5,c,c.wall);
    for(let i=0;i<n;i++){const y=.3+base*i/n,t=base/n,W=10.2-i*.35;block(m,0,y,z,W,t,9.3-i*.3,c,{ground:!i});m.box(0,y+t-.24,z,W+.4,.26,9.7-i*.3,blend(c.wall,grime.rust,.2));if(i&&rich)fittings(m,0,y,z+4.65-i*.15,W,t,r)}
    // Two piers and a back wall leave the shaft open to the street.
    const y=.3+base,H=h-base,w=7.4,d=7.4,x=-s*.9,gap=1.9,p=(w-gap)/2;for(const q of [-1,1])block(m,x+q*(gap/2+p/2),y,z,p,H,d,plain);block(m,x,y,z-.8,gap+.1,H,d-1.6,{...plain,mat:MAT.plain,wall:grime.dark});const cap=Math.min(2.6,H*.14);block(m,x,.3+h-cap,z,w+.04,cap,d+.04,{...plain,mat:MAT.plain});
    const rows=Math.max(1,Math.round((H-cap)/2.3));crossed(m,x,y,z,gap,H-cap,d-.3,rows,grime.steel,.2,[0]);for(let i=1;i<rows;i+=2)m.box(x,y+(H-cap)*i/rows,z+d/2-.9,gap,.2,1,0x50566c);tube(m,x,y+(H-cap)*(.2+.5*r()),z+d/2-.85,1.1,1,.9,0xbdeeff);
    for(let i=1;i<H/3;i++)m.box(x,y+i*3,z,w+.06,.07,d+.06,blend(c.wall,grime.dark,.4));if(H>12)m.box(x,y+H*.5,z,w+.5,.32,d+.5,grime.ochre);
    // A lower wing with a billboard, and a lattice tower behind it.
    const X=x+s*(w/2+1.15),k=H*.24;block(m,X,y,z+1,2.3,k,4.8,plain);if(k>1.6){hoarding(m,X,y+k,z+3.1,2,Math.min(2.4,k*.5),seed);fanRow(m,X,y+k*.5,z+3.4,2,.7)}if(H>7){trellis(m,X,y+k*.1,z-2.2,1.5,H*.58,0x5e5a68);m.box(X,y+H*.68,z-2.2,2.1,.3,2.1,c.wall);saucer(m,X,y+H*.68+.3,z-2.2,.7,s>0?.3:2.8)}
    if(rich)for(let i=0;i<Math.min(3,H/8);i++){const a=y+H*(.12+.28*i);duct(m,[[x-s*(w/2+.22),a,z+1],[x-s*(w/2+.22),a+H*.2,z+1],[x-s*(w/2+.22),a+H*.2,z-1.4]])}
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return porch(m,h,look)
  },
  // Eight sides of close windows, belted in ochre, with heavy louvred collars.
  octagon(m,h,design,r,rich){
    const {look}=design,z=.05,c=slabLook(look),plain={...look,mat:MAT.plain,wall:c.wall},glass={...look,mat:look.mat===MAT.bronze?MAT.bronze:MAT.piers,wall:blend(0x5a5c70,look.wall,.4),bay:.72,floor:1.25},ring=(y,t,w,k=1.5)=>prism(m,chamfer(0,z,w,w*.94,k),y,t,plain);
    const belt=(y,t,w)=>{ring(y,t,w);for(const q of [-1,1]){m.box(0,y+t*.16,z+q*w*.47,w*.6,t*.68,.14,grime.ochre);m.box(q*w*.5,y+t*.16,z,.14,t*.68,w*.55,grime.ochre)}};
    const f=Math.min(2.8,h*.16);prism(m,chamfer(0,z,10.9,10,1.7),.3,f*.35,plain,{top:chamfer(0,z,10.2,9.5,1.6)});prism(m,chamfer(0,z,9.6,9,1.5),.3+f*.35,f*.65,{...c,mat:MAT.loft});let y=.3+f;const H=h-f-(h>12?2.6:.9),n=Math.max(1,Math.round(H/7.5)),t=H/n,b=Math.min(.85,t*.16);
    for(let i=0;i<n;i++){
      belt(y,b,9.9);prism(m,chamfer(0,z,8.9,8.4,1.4),y+b,t-b,glass,{roof:null});
      // A collar swells out of every second stage. The others have a lattice in front.
      if(i%2&&t>4){const a=y+t*.62,k=t*.34;prism(m,chamfer(0,z,8.9,8.4,1.4),a,k*.24,plain,{top:chamfer(0,z,10.2,9.6,1.6),roof:null});prism(m,chamfer(0,z,10.2,9.6,1.6),a+k*.24,k*.52,plain,{roof:null});prism(m,chamfer(0,z,10.2,9.6,1.6),a+k*.76,k*.24,plain,{top:chamfer(0,z,9,8.5,1.4)});for(let j=-4;j<=4;j+=rich?1:2)for(const q of [-1,1])m.box(j*.76,a+k*.2,z+q*4.86,.2,k*.6,.24,blend(c.wall,grime.dark,.45))}
      else if(t>4){m.box(0,y+b,z+4.2,1.7,t-b,.14,i?grime.dark:grime.ochre);crossed(m,0,y+b,z,1.6,t-b,8.6,Math.max(1,Math.round((t-b)/1.7)),grime.pipe,.13,[0])}
      y+=t
    }
    if(h>12){belt(y,.7,10);ring(y+.7,.25,9.2);belt(y+.95,.7,10);ring(y+1.65,.25,9.2);belt(y+1.9,.7,10);if(rich)fanRow(m,2.5,y+1,z+4.78,3,.55)}else belt(y,.9,9.8);
    roofTop(m,design,0,.3+h,z,7.6,7.2,r,rich);m.deck.pts=['bare','flat'].includes(design.top)?chamfer(0,z,9,8.5,1.4):undefined;return porch(m,h,look,3.8)
  },
  // A cabin of stained concrete with its machines on the outside and a rail on top.
  plantroom(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,z=.1,w=10,d=9.3,c=slabLook(look,.38,.06),body=chamfer(0,z,w,d,.8),n=Math.max(1,Math.round(h/5)),t=h/n;m.box(0,.3,z,w+.3,.26,d+.3,grime.dark);
    for(let i=0;i<n;i++){const y=.3+t*i;prism(m,body,y,t,{...c,mat:MAT.plain},{ground:!i});const k=Math.min(1,t*.24);prism(m,chamfer(0,z,w+.06,d+.06,.82),y+t*.52,k,{...look,bay:1.2,floor:1},{roof:null});for(const q of [0,k])prism(m,chamfer(0,z,w+.3,d+.3,.9),y+t*.52+q-.1,.2,{...look,mat:MAT.plain,wall:grime.steel});
      const e=z+d/2;if(t>2.6){ribs(m,s*3.4,y+t*.1,e,t*.36,4,true);fanRow(m,-s*3.3,y+t*.12,e,3,Math.min(.8,t*.2));if(rich){ribs(m,-s*3,y+t*.82,e,2.4,2);duct(m,[[-s*4.2,y+t*.46,e+.3],[-s*1.9,y+t*.46,e+.3],[-s*1.9,y+t*.9,e+.3],[s*1.4,y+t*.9,e+.3]])}}}
    m.box(s*(w/2+.35),.3,z-1.5,.9,Math.min(2.4,h*.4),2.4,0x5c5a64);if(rich)m.box(s*(w/2+.1),.3+h*.46,z+1.8,.12,h*.2,1.4,grime.ochre);railing(m,0,.3+h,z,w-.3,d-.3,rich);
    roofTop(m,design,0,.3+h,z,w-1,d-1,r,rich);return {x:0,z:5.05,h:h*.5}
  },
  // Cooling works: blocks in a row in a sloping basin, between two tapered stacks.
  coolworks(m,h,design,r,rich){
    const {look,seed}=design,s=r()<.5?-1:1,z=.1,c=slabLook(look,.38,.08),g=h*.66,k=h-g;block(m,0,.3,z,10.8,g,9.7,c,{ground:true});for(let i=1;i<g/2.6;i++)m.box(0,.3+i*2.6,z,10.9,.08,9.8,blend(c.wall,grime.dark,.4));taper(m,0,.3+g,z,11,9.9,Math.min(.8,k*.4),10.2,9.1,c,0x4c4a58);
    const n=rich?6:4;for(let i=0;i<n;i++)m.box(-s*(4.3-i*6/n),.3+g,z+2.2,6/n-.24,k*.72,3.4,blend(0x8e8a96,c.wall,.5),0x77737f);for(let i=0;i<3;i++)m.box(s*3.4,.5+g+i*k*.22,z+2.4,2,k*.15,2.8,i%2?grime.pipe:0x6e6a72);
    block(m,s*.9,.3+g,z-2.4,6.4,k,4.2,c);for(const [X,Z,t] of [[-s*4.1,-2.9,2.2],[s*4.5,-3.6,1.2]]){taper(m,X,.3+g*.3,Z,2.2,2.2,h+t-g*.3,1.1,1.1,c,grime.dark);for(const q of [.45,.68,.9]){const W=2.2-1.1*q+.1;m.box(X,.3+g*.3+(h+t-g*.3)*q,Z,W,.1,W,blend(c.wall,grime.dark,.5))}}m.flue=[-s*4.1,h+2.6,-2.9];
    if(g>3.4)hoarding(m,-s*3,.3+g*.5,5.02,3,Math.min(2.2,g*.4),seed);if(g>2.4)fanRow(m,s*3.4,.3+g*.55,z+4.85,3,Math.min(.8,g*.2));if(rich)m.box(s*1.9,.3+g*.3,4.97,.5,g*.6,.12,grime.ochre);
    roofTop(m,design,s*.9,.3+h,z-2.4,6.4,4.2,r,rich);return {x:0,z:5.05,h:g}
  },
  // A core with rooms bolted to it, no two rows alike.
  hive(m,h,design,r,rich){
    const {look}=design,w=8.5,d=7.9,z=.1,base=Math.min(3.4,h*.3),tones=[look.wall,blend(look.wall,0x3c5468,.4),blend(look.wall,0x6a4058,.4),blend(look.wall,look.trim,.5)];
    block(m,0,.3,z,10.2,base,9.7,{...look,mat:MAT.loft,bay:1.5,floor:1.5},{ground:true});m.box(0,.3+base-.12,z,10.4,.2,9.9,look.trim);
    block(m,0,.3+base,z,w,h-base,d,look);
    const deep=rich?2.3:Math.max(3.2,(h-base)/6),rows=Math.max(1,Math.floor((h-base-.3)/deep)),tall=(h-base)/rows;
    for(let j=0;j<rows;j++){
      const y=.3+base+j*tall;
      for(const c of [-1,1])for(let i=0;i<3;i++){
        const a=r(),out=.5+r()*.75,u=w/3-.16,H=tall*(.72+.2*r());if(a<.2)continue;
        block(m,(i-1)*w/3+(r()-.5)*.2,y,z+c*(d/2+out/2-.1),u,H,out,{...look,wall:pickOf(tones,r())});
        if(rich&&a>.84)tube(m,(i-1)*w/3,y+H+.03,z+c*(d/2+out-.06),u*.8,.1,.1,neonOf(design.seed+i+j*8))
      }
      for(const c of [-1,1])for(let i=0;i<2;i++){const out=.45+r()*.7;if(r()<.24)continue;block(m,c*(w/2+out/2-.1),y,z+(i-.5)*d/2,out,tall*(.72+.2*r()),d/2-.3,{...look,wall:pickOf(tones,r())})}
      // Cooling units and a drain up one corner.
      if(rich&&r()<.6)m.box((r()-.5)*w*.7,y+.3,z+d/2+1.2,.6,.5,.3,0x8a8fa2)
    }
    m.box(-w/2-.2,.3+base,z+d/2+.1,.24,h-base,.24,0x2a2e3e);
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:z+4.85,h:base}
  },
  // Two black slabs with light in the gap between them.
  monolith(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,a=5.2+r()*.9,b=9.9-a,gap=.7,x=-side*(5.4-a/2),X=side*(5.4-b/2),d=9.5,z=.25,low=h*(.72+.16*r()),glow=neonOf(seed),seam=x+side*(a/2+gap/2);
    m.box(0,.3,z,11.2,.5,10,look.trim);
    // The taller slab leans its front edge back a little at the top.
    const foot=box4(x,z,a,d),top=foot.map(([u,v])=>[u,v>z?v-Math.min(1.6,h*.04):v]);prism(m,foot,.8,h-.5,look,{top,ground:true});
    block(m,X,.8,z-.3,b,low-.5,d-.9,look,{ground:true});parapet(m,X,.3+low,z-.3,b,d-.9,look.trim,.4);
    m.box(seam,.8,z-.4,gap+.1,low-1.2,d-2.4,0x0c0e18);for(const c of [-1,1])tube(m,seam,1.4,z-.4+c*(d/2-1.16),gap*.34,low-2.2,.1,glow);
    for(const t of h>18?[.34,.67]:[.55])tube(m,x,.8+h*t,z+d/2-Math.min(1.6,h*.04)*t+.02,a*.96,.13,.1,glow);
    if(rich)roofGarden(m,X,.3+low,z-.3,b,d-1.4,r);
    roofTop(m,design,x,.3+h,z-Math.min(.8,h*.02),a-.1,d-Math.min(1.6,h*.04)-.1,r,rich);m.deck.pts=top;return {x,z:z+d/2,h}
  },
  // Rings of light where the glass swells and narrows.
  spindle(m,h,design,r,rich){
    const {look,seed}=design,n=h>30?5:h>16?4:h>8?3:2,base=Math.min(2.6,h*.2),H=h-base,glow=neonOf(seed),sides=rich?12:8,z=.1;
    block(m,0,.3,z,10.6,base,9.7,{...city.looks.ribbon,mat:MAT.ribbon,wall:look.trim,roof:look.roof},{ground:true});if(rich)for(const a of [-1,1])tree(m,a*4.7,-4,.5,true,.3+base);
    const wide=[4.5];for(let i=1;i<=n;i++)wide.push(i===n?3.1+r()*.4:i%2?3.3+r()*.5:4.1+r()*.5);
    for(let i=0;i<n;i++){
      const y=.3+base+H*i/n;prism(m,hoop(0,z,wide[i],sides),y,H/n,look,{top:hoop(0,z,wide[i+1],sides),roof:i===n-1?look.roof:null});
      if(i){m.drum(0,y-.26,z,wide[i]*1.05,.5,0x1a1d2c,wide[i]*1.05,sides);glowRing(m,0,y,z,wide[i]*1.07,glow,.2,sides)}
    }
    const u=wide[n]*1.36;roofTop(m,design,0,.3+h,z,u,u,r,rich);m.deck={x:0,y:.3+h,z,w:u,d:u,pts:hoop(0,z,wide[n],sides)};return {x:0,z:z+4.85,h:base}
  }
});
// A dark blade on each bridge tower.
finials.blade=(m,x,y,z)=>{m.box(x,y,z,1.1,.3,1.1,0x2a2e40);m.box(x,y+.3,z,.5,1.9,.16,0x50566c);m.drum(x,y+2.2,z,.1,1,0x7c86a8,.03,5);return 3.1};
// A relay tower on a platform in the harbor, with rings of light. It is scenery.
landmarks.relay=(m,x,z)=>{
  for(const a of [-1,1])for(const b of [-1,1])m.drum(x+a*8,-2.4,z+b*8,1.3,3,0x3a3e52,1.3,8);
  m.drum(x,.2,z,12.6,.9,0x34384c,12.6,12);glowRing(m,x,.9,z,12.7,neon[0],.2,12);
  const steel={...city.looks.bunker,mat:MAT.bronze,wall:0x2a3048,roof:0x23283a,bay:1.1,floor:1.2};
  let y=1.1,r=7.4;for(const h of [2.6,2.4,2.2]){prism(m,hoop(x,z,r,8),y,h,steel,{top:hoop(x,z,r*.84,8)});y+=h;glowRing(m,x,y+.05,z,r*.85,neon[1],.16,8);r*=.68}
  m.drum(x,y,z,1.3,8.6,0x454b64,.34,8);glowRing(m,x,y+2.4,z,3.4,neon[0],.24,16);glowRing(m,x,y+4.4,z,2.5,neon[2],.2,14);glowRing(m,x,y+6.2,z,1.7,neon[1],.18,12);
  for(const [h,q] of [[2.4,3.4],[4.4,2.5],[6.2,1.7]])for(let i=0;i<3;i++){const a=i*2*Math.PI/3+h;m.beam([x,y+h,z],[x+Math.cos(a)*q,y+h,z+Math.sin(a)*q],.1,0x50566c)}
  for(const [a,b] of [[-9,4],[8.4,-5.4]]){m.box(x+a,1.1,z+b,3,.9,2.2,0x3c4058);flyingCar(m,x+a,2.3,z+b,1,0x54406a)}
  tube(m,x,y+8.6,z,.3,.5,.3,0xdff4ff);m.relay=[x,y+9,z];return []
};
