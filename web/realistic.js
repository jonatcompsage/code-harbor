'use strict';
// A realistic city in the light of a low sun. New York gives it its kinds of
// buildings, and the code of a project decides how they mix.
cities.realistic=(base=>({
  ...base,name:'New New York',real:true,landmark:'keepsake',
  ownCar:{ride:'taxi',tint:0xe3a019,icon:'car',name:'yellow cab'},
  cabs:[0xe3a019,0xe3a019,0x1b1d20,0xc9ccce,0x8d9296,0xe2e2de,0x24303f,0x17181a,0x6b2622,0x54595c],
  trees:[0x3f5a2b,0x4a6530,0x38532a,0x55702f,0x466029,0x5d7434,0x40592c,0x6a7232,0x35502b,0x8a7a34,0x94662c,0x4d6a30],
  ground:{...base.ground,land:0x4f5b36,uiLand:0x4f5b36,walk:0x8d8b86,road:0x3b3d40,avenue:0x35373a,line:0xb9a24e,quay:0x8f8b83,wall:0x55524c,lawn:0x4c6030,path:0x9b9284,far:0x5c5f58},
  lamps:{gap:7.5,post:0x34383b,tint:0xffdca6,make:(...a)=>streetLamp(...a)},
  light:{
    sun:[-.86,.28,.43],
    day:{sunTone:[4.9,3,1.62],groundFill:[.07,.06,.062],deep:[.008,.02,.032],mist:[.25,.29,.4],hazeBlue:.55,lamps:.12,
      skyNear:[1.35,.72,.36],skyFar:[.6,.42,.42],skyBand:[.72,.55,.48],skyMid:[.34,.42,.56],skyTop:[.1,.19,.37],sunGlow:[1.7,.85,.34],cloudLit:[1.1,.72,.52],cloudDark:[.3,.31,.42],skyMix:[.8,1,0],
      develop:[.72,.06,1.04],shadows:[.004,.006,.016],wind:[.83,.56,1],
      zenith:[.13,.27,.47],horizon:[.62,.55,.55],glow:[1,.46,.18],skyFill:[.25,.33,.49]},
    night:{sunTone:[.16,.2,.32],groundFill:[.035,.03,.034],deep:[.003,.006,.012],mist:[.03,.036,.062],hazeBlue:.5,lamps:1,
      skyNear:[.085,.07,.09],skyFar:[.05,.06,.1],skyBand:[.04,.05,.09],skyMid:[.016,.024,.05],skyTop:[.005,.009,.024],sunGlow:[.03,.035,.05],cloudLit:[.06,.06,.08],cloudDark:[.02,.024,.04],skyMix:[.6,.1,.7],
      develop:[1.35,.11,1],shadows:[.008,.01,.02],wind:[.83,.56,.8],
      zenith:[.012,.02,.05],horizon:[.06,.085,.15],glow:[.05,.05,.09],skyFill:[.1,.13,.22]},
    // Cool, even daylight, so that gold windows can only mean tested code.
    survey:{sun:[-.5,.78,.38],sunTone:[1.5,1.5,1.5],groundFill:[.2,.2,.2],deep:[.02,.035,.045],mist:[.62,.66,.7],hazeBlue:.6,
      skyNear:[.8,.84,.88],skyFar:[.74,.79,.85],skyBand:[.72,.78,.85],skyMid:[.62,.7,.8],skyTop:[.5,.6,.74],sunGlow:[.1,.1,.1],cloudLit:[.85,.87,.9],cloudDark:[.66,.7,.76],skyMix:[.9,0,0],develop:[.8,.03,1],shadows:[0,0,0],wind:[.83,.56,.8],
      zenith:[.5,.6,.7],horizon:[.7,.75,.8],glow:[0,0,0],skyFill:[.4,.45,.5]}
  }
}))(cities['new-york']);
// Five characters that a district can have. Each is a mix of bodies by height, as
// [body, share]. `suits` lists what the code of a district is for, best match first.
cities.realistic.quarters=[
  {name:'Manhattan',color:0xb9ab92,walls:[0xb9ab92],trim:0xd0c6b2,roofs:[0x8f8d88],suits:['logic','shared','ai','api'],
    tall:[['setbacks',20],['campanile',10],['prismatic',4],['slab',15],['bow',5],['tiers',6],['jenga',5],['pencil',7],['ripple',4],['twist',4],['blade',7],['bundle',6],['wedge',4],['braced',3]],
    middle:[['block',22],['setbacks',20],['court',12],['slab',12],['wings',10],['wedge',6],['lofts',10],['tiers',4],['drum',2]],low:[['lofts',34],['walkups',28],['block',24],['stoops',6],['civic',5]]},
  {name:'Brooklyn',color:0x8d5543,walls:[0x8d5543],trim:0xb39a80,roofs:[0x77746f],suits:['screens','logic','docs'],
    tall:[['campanile',10],['blade',14],['pencil',12],['setbacks',14],['slab',10],['balconies',12],['bundle',8],['court',8]],middle:[['works',16],['court',18],['block',20],['lofts',22],['setbacks',8],['wings',8]],low:[['stoops',46],['lofts',22],['works',14],['walkups',14],['civic',3]]},
  {name:'Queens',color:0xa88e6c,walls:[0xa88e6c],trim:0xc8bb9f,roofs:[0xb5b6b5],suits:['jobs','api','screens','logic'],
    tall:[['blade',18],['slab',16],['balconies',22],['twist',8],['crosses',8],['bundle',12]],middle:[['court',28],['balconies',22],['block',22],['wings',12],['works',10]],low:[['walkups',38],['stoops',14],['house',18],['block',18],['works',12]]},
  {name:'The Bronx',color:0xb3653f,walls:[0xb3653f],trim:0xcdb48f,roofs:[0x8b8984],suits:['data','shared','ai'],
    tall:[['crosses',30],['terraces',26],['balconies',24],['court',10],['setbacks',8]],middle:[['court',34],['terraces',26],['block',20],['crosses',16]],low:[['walkups',50],['stoops',18],['court',16],['block',12]]},
  {name:'Staten Island',color:0x93a394,walls:[0x93a394],trim:0xe0dccf,roofs:[0x6a5a50],suits:['tests','docs','tools'],
    tall:[['balconies',40],['crosses',30],['court',20]],middle:[['court',26],['block',30],['civic',16],['balconies',20],['drum',5]],low:[['house',62],['stoops',10],['civic',8],['block',14]]}
];
cities.realistic.gallery={...cities.realistic.quarters[0],name:'White boxes',color:0xdedbd1,suits:[]};
// What the code is built from leans toward some of the bodies.
const realKin={threads:['bundle','twist'],objects:['wings','court','lofts'],functional:['ripple','twist','blade'],map:['pencil','slab','braced'],list:['jenga','tiers','terraces'],tree:['setbacks','bundle'],models:['block','court'],queries:['wedge','tiers'],database:['drum','works'],cache:['drum','bow'],screens:['slab','prismatic','balconies'],tests:['civic','block'],setup:['works'],commands:['walkups','campanile'],routes:['wedge','lofts']};
function realDesign(id,h,style,quarter,grand,era,made){
  const r=randomStream(id*2654435+97);r();r();
  const size=h>=city.heights.tall?'tall':h>=city.heights.middle?'middle':'low',kin=realKin[made?.main]||[],year=era?.until||2000,aged=year<1995,late=year>2003;
  // Old languages lean to masonry and new ones to glass and steel.
  const mix=(quarter[size]||cities.realistic.quarters[0][size]).filter(([k])=>bodies[k]).map(([k,n])=>[k,n*(kin.includes(k)?3:1)*(bodyKinds[k].old?aged?2.4:late?.6:1:aged?.45:late?1.7:1)]);
  const type=style==='Factory'&&size!=='tall'?'works':grand&&size==='tall'&&r()<.45?weighted([['campanile',3],['setbacks',3],['prismatic',late?4:1]],r()):weighted(mix,r()),kind=bodyKinds[type];
  const wear=list=>skins[pickOf(list,r())](r),main=wear(kind.in),grandTop=(grand||h>32)&&kind.tops.flat?{...kind.tops,flat:.4}:kind.tops;
  let top=weighted(Object.entries(grandTop),r());if(h<16&&!['flat','bare','plant','mansard','dome'].includes(top))top=kind.tops.flat?'flat':'temple';if(style==='Observer')top='bare';
  const pointed={pyramid:.24,spire:.34,crown:.36,dome:.2,temple:.16,mansard:.1}[top],peak=pointed?clamp(h*pointed,top==='mansard'?2:3.4,top==='spire'||top==='crown'?17:11):kind.peak&&type!=='prismatic'?kind.peak:type==='prismatic'&&h>30?kind.peak:3.4;
  const D={real:true,type,look:main,main,base:wear([kind.base]),accent:wear(kind.accent||kind.in),third:wear(kind.accent||kind.in),crest:{...main},top,peak,crown:style==='Observer'?Math.max(peak,11):peak,green:pickOf([0x6fa08e,0x5f9282,0x7cab97,0x8a7a5e,0x55606a],r()),gilt:r()<.3,
    old:!!kind.old,cut:r()<.35,clock:type==='campanile'&&r()<.5,count:type==='stoops'?3+Math.floor(r()*3):type==='lofts'||type==='walkups'?2+Math.floor(r()*2):2+(r()<.3?1:0),
    scale:clamp(h/34,.5,1.2),seed:id*31+7,parts:[],patterns:[],onRoof:[],units:made?.units||0};
  // The base belongs to the building: the same stone, or close to it.
  if(kind.old&&!['lofts','walkups'].includes(type)&&r()<.6)D.base={...D.base,wall:blend(D.base.wall,main.wall,.5)};
  return D
}
function realBuilding(m,lot,coverage,rich){
  const {file,body:h,design}=lot,r=randomStream(design.seed),start=m.n;m.seed=design.seed;m.own=1+design.seed%4093;
  m.cover=coverage?{tested:lot.cover,top:h}:null;m.deck=m.paint=null;m.spots=[];m.summit=[0,0,4];
  const front=bodies[design.type](m,h,design,r,rich);
  if(file.style==='Observer')antennas.mast(m,design.seed,...m.summit,h);else antennas.dress(m,lot,rich,start);
  m.cover=null;serviceRoof(m,lot);if(lot.title)roofSign(m,lot.title);
  const own=['stoops','house','civic'].includes(design.type),door=clamp(front.x,-4.4,4.4),z=front.z;
  if(lot.shop){const x=clamp(front.x,-1.4,1.4);if(x!==front.x)m.box(x,.3,z-1.1,8.2,2.6,2.2,design.look.wall,design.look.roof);shopFront(m,lot.shop,x,z)}
  else if(!own){
    // A way in under a canopy, and awnings over the shops.
    m.box(door,.24,z+.03,1.1,1.25,.08,0x16191b);m.box(door,1.5,z+.42,1.7,.1,.84,h>14?0x3a3c3e:pickOf(city.awnings,r()));
    if(rich&&h<16)for(const s of [-1,1]){const x=door+s*3;if(Math.abs(x)<4.7&&r()<.75){const c=pickOf(city.awnings,r());m.quad([x-.95,1.12,z+.72],[x+.95,1.12,z+.72],[x+.95,1.5,z+.03],[x-.95,1.5,z+.03],c);m.box(x,1.02,z+.7,1.9,.1,.03,c)}}
  }
  // Every branch in the code is a landing of the fire escape.
  if(file.branches&&design.old&&front.h>4&&!lot.shop)bodies.escape(m,clamp(front.x+2.4,-4,4),1.7,z,Math.min(front.h-1.8,file.branches*1.15),2);
  m.seed=null;m.own=0
}
