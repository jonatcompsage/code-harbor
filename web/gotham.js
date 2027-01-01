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
  police:0x1c222a,ownCar:{ride:'night',tint:0x171a20,icon:'bat',name:'Batmobile'},
  ground:{water:0x2a3a44,land:0x3a4038,uiLand:0x3c433c,walk:0x5f6164,road:0x26292e,avenue:0x202328,line:0x77694a,quay:0x63635f,wall:0x35373a,lawn:0x363f31,path:0x5d584d,sand:0x55534b,deck:0x4a4138,shed:0x6b655b,shedRoof:0x3a4346,far:0x33383a},
  lamps:{gap:7.4,tint:0xffb257,post:0x191c20},
  signal:{tint:0xffe6ae},
  eras:[
    {until:1979,name:'Gothic stone',about:'dark carved stone: cathedrals with two towers, and towers on stepped buttresses',tone:.55,grand:['cathedral',0,'gothic'],crowns:{steeple:28,lantern:16,gable:14,battlement:10,broach:20,coronet:14,bellcote:12},
      tall:[['gothic',28],['cathedral',26,'gothic'],['campanile',20,'gothic'],['trident',16,'gothic'],['spired',12,'gothic']],middle:[['cathedral',24,'gothic'],['gothic',22],['abbey',22,'gothic'],['sanctum',18,'gothic'],['campanile',16,'gothic'],['chapel',14,'gothic']],low:[['chapel',28,'gothic'],['manor',24,'gothic'],['abbey',26,'gothic'],['sanctum',18,'gothic'],['campanile',14,'gothic']]},
    {until:1989,name:'Black and bronze Gothic',about:'black stone with bronze edges, stepping up through rows of pinnacles to a spire',tone:.5,grand:['spired',0,'setback'],crowns:{lantern:30,steeple:20,thorns:18,coronet:20,broach:18,hipped:10},
      tall:[['spired',38,'setback'],['trident',30,'setback'],['gothic',22,'setback'],['campanile',14,'setback']],middle:[['spired',30,'setback'],['trident',24,'setback'],['sanctum',20,'setback'],['gothic',18,'setback'],['manor',14,'setback']],low:[['manor',32,'setback'],['chapel',24,'setback'],['sanctum',24,'setback'],['trident',20,'setback']]},
    {until:1994,name:'Brick Gothic',about:'sooty brick with pale stone edges: steep gables, rose windows, buttresses and slate spires',tone:.3,grand:['cathedral',0,'brick'],crowns:{steeple:24,gable:22,lantern:10,battlement:10,bellcote:18,hipped:20,broach:12},
      tall:[['crowstep',26,'brick'],['gothic',22,'brick'],['cathedral',22,'brick'],['campanile',18,'brick'],['spired',14,'brick']],middle:[['crowstep',28,'brick'],['cathedral',20,'brick'],['gothic',16,'brick'],['abbey',18,'brick'],['campanile',14,'brick'],['manor',16,'brick']],low:[['crowstep',30,'brick'],['manor',28,'brick'],['chapel',24,'brick'],['abbey',20,'brick']]},
    {until:2003,name:'Concrete Gothic',about:'raw concrete cast in tall ribs that climb to a point like organ pipes, or in a fortress that hangs out over the street',tone:.74,trim:0x6d7072,grand:['ribs',0,'bunker'],crowns:{battlement:28,steeple:20,gable:16,hipped:16,bellcote:12,coronet:14},
      tall:[['ribs',32,'bunker'],['keep',30,'bunker'],['bunker',22],['gothic',16,'bunker']],middle:[['ribs',26,'bunker'],['keep',28,'bunker'],['bunker',20],['sanctum',14,'bunker'],['gothic',12,'bunker']],low:[['keep',34,'bunker'],['bunker',26],['chapel',24,'bunker'],['manor',16,'bunker']]},
    {until:2013,name:'Iron and glass Gothic',about:'black glass in an iron frame of pointed arches, under iron spires and steep glass roofs',tone:.66,trim:0x4b4f54,grand:['framed'],crowns:{thorns:30,gable:24,steeple:14,lantern:14,coronet:16,broach:10},
      tall:[['framed',34],['trident',26,'framed'],['spired',20,'framed'],['cathedral',20,'framed']],middle:[['framed',32],['sanctum',24,'framed'],['cathedral',22,'framed'],['abbey',22,'framed']],low:[['chapel',28,'framed'],['framed',28],['abbey',24,'framed'],['sanctum',20,'framed']]},
    {until:9999,name:'Thorns of glass',about:'the newest black glass, drawn up into clusters of thorns or twisted around iron ribs',tone:.7,trim:0x6a737b,grand:['spiral',0,'twist'],crowns:{thorns:36,steeple:20,broach:16,lantern:14,coronet:14},
      tall:[['spiral',26,'twist'],['thorn',30,'facet'],['trident',24,'facet'],['campanile',20,'facet']],middle:[['spiral',20,'twist'],['thorn',30,'facet'],['trident',20,'facet'],['sanctum',18,'facet'],['campanile',12,'facet']],low:[['thorn',36,'facet'],['chapel',24,'facet'],['sanctum',22,'facet'],['abbey',18,'facet']]}
  ],
  ages:'Every building in Gotham is Gothic, and its material shows the age of the language. The 1970s are dark carved stone, the 1980s black stone with bronze edges, the early 1990s sooty brick, 1995 to 2003 raw concrete ribs, up to 2013 iron and black glass, and anything newer is thorns of glass.',
  // The same boroughs in the same order, so switching cities moves nothing.
  quarters:base.quarters.map(q=>({...q,...Object.fromEntries(['tall','middle','low'].map(s=>[s,q[s].map(([t,n])=>[{glass:'framed',curved:'thorn',setback:'spired',stacked:'cathedral',slab:'ribs',palazzo:'gothic',loft:'manor',walkup:'chapel',brick:'cathedral',ribbon:'bunker',twist:'spiral',facet:'thorn'}[t]||t,n])])),
    color:soot(q.color,.3),walls:q.walls.map(c=>soot(c,.42)),trim:soot(q.trim,.5,0x2a2d31),roofs:q.roofs.map(c=>soot(c,.6))})),
  bridges:{...base.bridges,finial:'stacked',trunk:{tower:0x6e675b,top:0x7d7568,band:0x8a4a32},
    paint:{through:[0x5d4032,0x3f4a50,0x6b4a34],viaduct:[0x56534c,0x484541,0x5b4a40],cantilever:[0x64432f,0x464d50,0x553a30],deck:[0x5b5c59,0x475056,0x62432f],bowstring:[0x3c4a50,0x5f4433,0x55575a],
      stone:[0x5f584c,0x514d47,0x6a6152],steel:[0x6a452f,0x56402f,0x4a4f52],lattice:[0x5c4231,0x4d443c,0x70492f],slim:[0x62676a,0x54595e,0x6b655a],double:[0x454b50,0x634130,0x50534f],fan:[0x6f767a,0x746a5a],harp:[0x6c757b,0x5b656b],twin:[0x72787b,0x606a6e]}},
  looks:{...base.looks,
    gothic:{mat:'piers',walls:[0x4c4a49,0x57534e,0x413f41,0x5f594f],trim:0x6f6a61,bay:1.15,floor:1.5,corner:'pinnacle'},
    setback:{mat:'piers',walls:[0x2f3034,0x3b3833,0x29292d,0x47403a],trim:0x8a6f45,bay:1.05,floor:1.3,corner:'pinnacle'},
    brick:{mat:'punched',walls:[0x4d322b,0x58392f,0x3e2b28,0x5d4638],trim:0x77706a,bay:1.1,floor:1.45,corner:'pinnacle'},
    bunker:{mat:'loft',walls:[0x7b7c79,0x6c6e6d,0x86847d,0x5f615e],trim:0x6d7072,bay:1.5,floor:1.9,corner:'pinnacle'},
    framed:{mat:'bronze',walls:[0x1f262d,0x27313a,0x1a1f26],trim:0x54433a,bay:1.9,floor:1.3,corner:'pinnacle'},
    loft:{...base.looks.loft,walls:[0x575148,0x4b322b,0x454a4a,0x5b4d3f],corner:'pinnacle'},
    walkup:{...base.looks.walkup,walls:[0x4b302a,0x412a27,0x58443a,0x5a5046],corner:'pinnacle'},
    ribbon:{...base.looks.ribbon,mat:'punched',walls:[0x6a6966,0x5d5e5f,0x72706a],corner:'pinnacle'},
    twist:{...base.looks.twist,mat:'bronze',walls:[0x2b3742,0x222c36,0x33414a],trim:0x7b868d,bay:1.7,floor:1.3,corner:'pinnacle'},
    facet:{...base.looks.facet,mat:'bronze',walls:[0x25323d,0x2f3c46,0x1f2932],trim:0x7f8a90,bay:1.7,floor:1.3,corner:'pinnacle'}},
  plain:{name:'Plain',tone:.3,grand:['gothic',0,'loft'],tall:[['gothic',100,'loft']],middle:[['manor',100,'loft']],low:[['manor',60,'loft'],['chapel',40,'loft']]},
  // Every shape has a Gothic roof. The numbers are how far each rises.
  forms:{...base.forms,functional:['spiral',...base.forms.functional.filter(k=>!['curved','twist'].includes(k))]},spare:{spiral:'thorn'},perch:'beasts',
  crowned:true,soar:1.4,roofKit:['','skylight','chimney'],crowns:{steeple:30,battlement:20,gable:20,broach:16,hipped:14},rises:{steeple:14,battlement:4.6,gable:7.4,lantern:12.5,thorns:13,broach:13,coronet:9.2,bellcote:8.4,hipped:8},arches:true,extra:'gothic',
  pole:0x565c60,
  copper:[0x4d6a62,0x45605c,0x3f4a50,0x5c4436,0x34434c,0x53625a],
  farRows:[0x3d3634,0x46423d,0x3a3d40,0x4a443c,0x342c2a,0x3f4345],
  titles:{board:0x0b0e12,frame:0x1c2024,trim:0x9a7436,letters:0xffdc9a},
  sheets:[0xb5b7b6,0xa9adb0,0xbdbdb8,0x9fa5a8],
  gallery:{...base.gallery,name:'Pale boxes',color:0xaeb0ae,walls:[0x8d8e8c,0x7f8182,0x979792],trim:0xa3a39e,roofs:[0x55585a,0x5f6263]},
  roofs:[0x2e3033,0x3a3b3d,0x26282c,0x44433f,0x352f2c],
  trees:[0x2a3428,0x313a2b,0x38402d,0x252e25,0x40402c,0x4a3d28,0x463022,0x2c382c],
  dust:0x8d8a84,
  rail:{steel:0x2c3237,deck:0x3a332d,body:0x3a424a,roof:0x2a3036,lines:[0xd9992f,0xb8452f,0x3f8f8a,0x8a6bb0,0xc9b26a]},
  freight:[0x33444f,0x5a322b,0x3d4a3a,0x6a5632,0x4a4f55,0x3c3550],
  cabs:[0x15181c,0x15181c,0x2b2f34,0x3b2421,0x454a4e,0x1c2530],
  awnings:[0x2c3a38,0x2b3442,0x4b2c27,0x3a2428]
}))(cities['new-york']);
// The material each shape comes in, unless its era names another.
for(const [shape,look] of Object.entries({cathedral:'gothic',chapel:'gothic',manor:'gothic',spired:'setback',ribs:'bunker',spiral:'twist',thorn:'facet',keep:'bunker',campanile:'gothic',abbey:'gothic',crowstep:'brick',sanctum:'gothic',trident:'setback'}))cities.gotham.looks[shape]=cities.gotham.looks[look];

// ---------- Gothic parts ----------
// A post with a pointed top, for corners and buttresses. It is 3.1 high. A
// building has one kind: a plain point, a point with buds up its edges, an
// obelisk, or an open lantern.
function pinnacle(m,x,y,z,k,tint,tip=tint){
  const kind=variantOf(m,4,21);
  if(kind===2){m.box(x,y,z,.7*k,.5*k,.7*k,tip);m.drum(x,y+.5*k,z,.44*k,1.9*k,tint,.26*k,4);m.drum(x,y+2.4*k,z,.26*k,.7*k,tip,.02,4);return}
  if(kind===3){m.box(x,y,z,.62*k,.8*k,.62*k,tint);for(const a of [-1,1])m.box(x+a*.22*k,y+.8*k,z,.14*k,.8*k,.5*k,tint);m.box(x,y+1.6*k,z,.84*k,.14*k,.84*k,tip);m.drum(x,y+1.74*k,z,.42*k,1.36*k,tint,.03,6);return}
  m.box(x,y,z,.62*k,1.1*k,.62*k,tint);m.box(x,y+1.1*k,z,.86*k,.16*k,.86*k,tip);m.drum(x,y+1.26*k,z,.4*k,1.84*k,tint,.03,4);
  if(kind===1)for(const t of [.3,.62]){const a=.5*k*(1-t),h=y+(1.26+1.84*t)*k;m.box(x,h,z,a*2+.16*k,.13*k,.13*k,tip);m.box(x,h,z,.13*k,.13*k,a*2+.16*k,tip)}
}
const fourCorners=[[-1,1],[1,1],[1,-1],[-1,-1]];
// On a flat roof. They stay clear of a colored roof, its emblem and a sign.
corners.pinnacle=(m,x,y,z,w,d,look,top)=>{for(const [a,b] of fourCorners)pinnacle(m,x+a*(w/2-.25),y,z+b*(d/2-.25),top==='bare'?1.45:Math.min(1.3,.5+w*.1),look.trim)};
// A thin three-sided bar. Small parts far up need no more.
function spar(m,a,b,t,tint){
  const w=norm(sub(b,a)),u=mul(norm(cross(w,Math.abs(w[1])>.8?[1,0,0]:[0,1,0])),t*.62),v=cross(w,u),at=(p,i)=>add(p,add(mul(u,Math.cos(i*2.094)),mul(v,Math.sin(i*2.094))));
  for(let i=0;i<3;i++)m.quad(at(a,i),at(b,i),at(b,i+1),at(a,i+1),tint,[1,.72,.86][i])
}
// Rings along a back, as [place, height, half width, half height], joined into a body.
function beastBody(m,spine,tint,pale){
  const ring=([u,v,a,b])=>Array.from({length:6},(_,i)=>{const t=i*Math.PI/3+Math.PI/6;return [u,v+Math.sin(t)*b,Math.cos(t)*a]});let was=ring(spine[0]);
  for(const at of spine.slice(1)){const now=ring(at);for(let i=0;i<6;i++)m.quad(was[i],now[i],now[(i+1)%6],was[(i+1)%6],i<3?pale:tint,[.94,1.06,.94,.7,.52,.7][i]);was=now}
}
const beastEyes=(m,u,v,w,t=.1)=>m.as(MAT.glow,()=>{for(const q of [-1,1])m.box(u,v,q*w,t,t*.9,t,0xffa63d)});
// The beasts of Gotham, all in the same worn stone and with the same eyes. Each
// crouches on a ledge and leans out along u. v is up and q is to the side.
const beastKinds=[
  // A winged beast with horns.
  function horned(m,{tint,dark,pale,fine}){
    beastBody(m,[[-.72,.36,.2,.24],[-.38,.5,.42,.44],[.1,.78,.38,.38],[.52,1.02,.44,.36],[.86,1.1,.24,.24],[1.14,1.16,.32,.3],[1.44,1.04,.2,.16],[1.74,.96,.11,.09]],tint,pale);
    // Lower jaw, brow, and a tail over the edge behind.
    m.tri([1.2,.9,-.17],[1.2,.9,.17],[1.66,.7,0],dark);m.tri([1.2,.9,.17],[1.14,.76,0],[1.66,.7,0],tint,.7);m.tri([1.2,.9,-.17],[1.66,.7,0],[1.14,.76,0],tint,.7);
    if(fine){spar(m,[-.7,.34,0],[-1.12,.62,.22],.16,tint);spar(m,[-1.12,.62,.22],[-1.3,1.05,.1],.1,tint)}
    beastEyes(m,1.36,1.13,.15);
    for(const q of [-1,1]){
      // Folded hind leg, then a fore leg with its claws over the edge.
      spar(m,[-.42,.44,q*.4],[.1,.52,q*.62],.34,tint);spar(m,[.1,.52,q*.62],[-.16,.06,q*.56],.2,tint);if(fine)spar(m,[-.16,.08,q*.56],[.3,.05,q*.6],.15,dark);
      spar(m,[.5,.96,q*.34],[.74,.5,q*.48],.24,tint);spar(m,[.74,.5,q*.48],[.86,.03,q*.34],.18,tint);if(fine)for(const t of [-.1,.04])spar(m,[.84,.04,q*.34+t],[1.06,-.24,q*.34+t],.07,dark);
      // Horns and ears.
      spar(m,[1.08,1.38,q*.18],[.92,1.72,q*.34],.11,dark);if(fine)spar(m,[.92,1.72,q*.34],[1.02,1.98,q*.3],.06,dark);m.tri([1.02,1.3,q*.28],[.84,1.24,q*.28],[.78,1.5,q*.58],tint,.85);
      // A bat's wing: an arm, three fingers and a scalloped edge.
      const root=[.3,1.08,q*.26],wrist=[.42,2.15,q*.86],tips=[[-.2,2.62,q*1.36],[-.78,1.9,q*1.5],[-.92,1.12,q*1.12]],dips=[[-.3,2.05,q*1.24],[-.66,1.42,q*1.14],[-.5,.86,q*.6]];
      spar(m,root,wrist,.16,tint);tips.forEach((p,i)=>{if(fine||!i)spar(m,wrist,p,.08,dark);m.tri(wrist,p,dips[i],tint,[1.08,.92,.78][i]);m.tri(wrist,dips[i],i<2?tips[i+1]:root,tint,[1,.84,.66][i])})
    }
  },
  // A lean hound that stretches its neck over the street.
  function hound(m,{tint,dark,pale,fine}){
    beastBody(m,[[-.8,.5,.2,.26],[-.4,.66,.36,.4],[.16,.72,.3,.3],[.5,.84,.4,.42],[.84,1.06,.22,.26],[1.1,1.28,.24,.24],[1.34,1.28,.22,.2],[1.7,1.16,.11,.1]],tint,pale);
    m.tri([1.24,1.1,-.16],[1.24,1.1,.16],[1.66,.9,0],dark);m.tri([1.24,1.1,.16],[1.2,.96,0],[1.66,.9,0],tint,.7);m.tri([1.24,1.1,-.16],[1.66,.9,0],[1.2,.96,0],tint,.7);beastEyes(m,1.42,1.34,.14);
    if(fine){spar(m,[-.8,.5,0],[-1.2,.9,0],.12,tint);spar(m,[-1.2,.9,0],[-1.1,1.4,.1],.08,tint)}
    for(const q of [-1,1]){
      spar(m,[-.5,.6,q*.34],[-.1,.4,q*.56],.32,tint);spar(m,[-.1,.4,q*.56],[-.4,.04,q*.5],.17,tint);spar(m,[.5,.74,q*.36],[.62,.3,q*.42],.26,tint);spar(m,[.62,.3,q*.42],[1,-.02,q*.36],.16,tint);if(fine)spar(m,[1,0,q*.36],[1.2,-.2,q*.36],.1,dark);
      // Ears laid back, and ribs.
      m.tri([1.16,1.42,q*.1],[1.08,1.36,q*.26],[.72,1.78,q*.34],tint,.9);m.tri([1.08,1.36,q*.26],[1.16,1.42,q*.1],[.72,1.78,q*.34],dark);if(fine)for(let i=0;i<3;i++)spar(m,[-.2+i*.2,.94,q*.2],[-.14+i*.2,.58,q*.36],.06,dark)
    }
    for(let i=0;i<(fine?5:3);i++)spar(m,[-.5+i*.3,.98+(i>2?.14:0),0],[-.62+i*.3,1.26+(i>2?.16:0),0],.1,dark)
  },
  // A great raptor with its wings half open.
  function raptor(m,{tint,dark,pale,fine}){
    beastBody(m,[[-.5,.5,.2,.2],[-.16,.74,.4,.42],[.24,1.06,.44,.44],[.56,1.46,.3,.3],[.82,1.72,.3,.3],[1.1,1.7,.2,.2]],tint,pale);
    // A hooked beak under a heavy brow.
    m.tri([1.08,1.86,-.14],[1.08,1.86,.14],[1.56,1.56,0],dark);for(const q of [-1,1])m.tri([1.08,1.86,q*.14],[1.06,1.54,q*.1],[1.56,1.56,0],dark,.8);m.tri([1.4,1.64,-.06],[1.4,1.64,.06],[1.48,1.34,0],dark,.7);beastEyes(m,1.06,1.74,.2);
    for(const q of [-1,1]){
      spar(m,[.1,.7,q*.26],[.34,.3,q*.34],.3,tint);spar(m,[.34,.3,q*.34],[.5,.04,q*.34],.16,dark);if(fine)for(const t of [-.14,0,.14])spar(m,[.5,.05,q*.34+t*.5],[.86,-.14,q*.34+t],.08,dark);
      // Feathers in a fan, longest at the top.
      const root=[.2,1.3,q*.36],bend=[.1,2.1,q*.9];spar(m,root,bend,.2,tint);let was=[.02,2.56,q*1.3];for(let i=1;i<=5;i++){const t=i/5,now=[-.1-.62*t,2.56-1.9*t,q*(1.3-.34*t)],low=[was[0]-.06,was[1]-.5,was[2]];m.tri(bend,was,low,tint,1.06-.1*i);m.tri(bend,low,now,i%2?tint:pale,.98-.1*i);if(fine)spar(m,bend,was,.06,dark);was=now}m.tri(bend,was,root,tint,.6)
    }
    for(const t of [-.3,0,.3])m.tri([-.46,.6,t*.5-.12],[-.46,.6,t*.5+.12],[-1.2,.2,t*1.3],tint,.8)
  },
  // An imp that sits with its chin on its hands, its wings folded.
  function imp(m,{tint,dark,pale,fine}){
    beastBody(m,[[-.5,.3,.3,.28],[-.24,.56,.44,.44],[.02,1.02,.4,.4],[.26,1.42,.36,.3]],tint,pale);beastBody(m,[[.2,1.72,.2,.26],[.46,1.78,.36,.36],[.76,1.72,.3,.28],[1,1.62,.16,.14]],tint,pale);
    beastEyes(m,.98,1.78,.17,.11);m.box(.9,1.46,0,.14,.07,.34,dark);
    for(const q of [-1,1]){
      // Knees drawn up, and arms that rest on them.
      spar(m,[-.2,.4,q*.36],[.66,.9,q*.5],.32,tint);spar(m,[.66,.9,q*.5],[.6,.06,q*.46],.22,tint);spar(m,[.58,.06,q*.46],[1,-.02,q*.5],.18,dark);spar(m,[.1,1.3,q*.44],[.66,.96,q*.6],.2,tint);spar(m,[.66,.96,q*.6],[.8,1.5,q*.2],.17,tint);
      // Big ears, short horns, and wings like a closed cloak.
      m.tri([.5,1.9,q*.3],[.5,1.6,q*.34],[.34,2.1,q*.96],tint,.95);m.tri([.5,1.6,q*.34],[.5,1.9,q*.3],[.34,2.1,q*.96],dark);spar(m,[.56,2.04,q*.16],[.48,2.5,q*.22],.13,dark);
      m.tri([.1,1.6,q*.3],[-.5,2.3,q*.3],[-.66,.1,q*.5],tint,.86);m.tri([-.5,2.3,q*.3],[.1,1.6,q*.3],[-.66,.1,q*.5],dark,.9);if(fine)spar(m,[.1,1.6,q*.3],[-.5,2.3,q*.3],.12,tint)
    }
    if(fine){spar(m,[-.5,.3,.1],[-.9,.1,.4],.12,tint);spar(m,[-.9,.1,.4],[-.8,-.3,.7],.08,dark)}
  },
  // The long neck of a dragon, a spout for the rain.
  function serpent(m,{tint,dark,pale,fine}){
    beastBody(m,[[-.7,.2,.4,.36],[-.2,.44,.46,.46],[.2,.9,.36,.36],[.42,1.44,.28,.3],[.74,1.86,.24,.24],[1.1,1.9,.26,.24],[1.36,1.76,.24,.2],[1.72,1.6,.13,.1]],tint,pale);
    m.tri([1.2,1.62,-.18],[1.2,1.62,.18],[1.68,1.3,0],dark);m.tri([1.2,1.62,.18],[1.14,1.46,0],[1.68,1.3,0],tint,.7);m.tri([1.2,1.62,-.18],[1.68,1.3,0],[1.14,1.46,0],tint,.7);beastEyes(m,1.36,1.9,.17);
    for(const q of [-1,1]){
      // A frill behind the jaw, and small webbed wings.
      for(let i=0;i<3;i++){const a=.5+i*.5;m.tri([1,1.94-i*.1,q*.2],[.96,1.8-i*.12,q*.22],[.56,1.9+Math.cos(a)*.5,q*(.3+Math.sin(a)*.42)],i%2?pale:tint,.95);m.tri([.96,1.8-i*.12,q*.22],[1,1.94-i*.1,q*.2],[.56,1.9+Math.cos(a)*.5,q*(.3+Math.sin(a)*.42)],dark)}
      const root=[-.1,.8,q*.36],arm=[-.3,1.7,q*.9];spar(m,root,arm,.14,tint);for(const [a,b,t] of [[[-.66,1.9,q*1.3],[-.66,1.3,q*1.1],1],[[-.92,1.1,q*1.1],[-.6,.7,q*.6],.8]]){m.tri(arm,a,b,tint,t);m.tri(a,arm,b,dark)}
      spar(m,[.1,.5,q*.4],[.56,.26,q*.56],.24,tint);spar(m,[.56,.26,q*.56],[.8,-.16,q*.5],.15,dark)
    }
    const back=[[-.4,.88],[-.02,1.1],[.1,1.56],[.36,2],[.72,2.22]];for(let i=0;i<back.length;i+=fine?1:2){const [u,v]=back[i];m.tri([u+.1,v-.1,-.07],[u+.1,v-.1,.07],[u-.24,v+.3,0],dark);m.tri([u+.1,v-.1,.07],[u-.12,v-.2,0],[u-.24,v+.3,0],dark,.7)}
  },
  // A hooded watcher in a stone cloak.
  function watcher(m,{tint,dark,pale,fine}){
    beastBody(m,[[-.44,.2,.5,.34],[-.2,.74,.56,.6],[.08,1.3,.5,.5],[.34,1.76,.36,.36]],tint,pale);
    // The hood, with nothing in it but eyes.
    const rim=[[.9,1.44,-.26],[.96,1.86,-.32],[.84,2.28,0],[.96,1.86,.32],[.9,1.44,.26]],back=[.1,2.1,0];for(let i=1;i<5;i++)m.tri(rim[i-1],rim[i],back,i<3?tint:pale,[.8,1,1.05,.86][i-1]);m.tri(rim[0],back,[.1,1.5,-.3],tint,.7);m.tri(rim[4],[.1,1.5,.3],back,tint,.8);for(let i=1;i<4;i++)m.tri([.7,1.8,0],rim[i],rim[i+1],0x0b0d10);m.tri([.7,1.8,0],rim[0],rim[1],0x0b0d10);beastEyes(m,.82,1.8,.12);
    for(const q of [-1,1]){
      // Folds of the cloak, and one hand on the edge.
      m.tri([.34,1.6,q*.36],[.2,.02,q*.8],[.8,.02,q*.3],tint,q>0?1:.9);m.tri([.34,1.6,q*.36],[-.5,.02,q*.74],[.2,.02,q*.8],tint,.8);m.tri([.34,1.6,q*.36],[.8,.02,q*.3],[.72,1.1,0],pale,.95);if(fine)spar(m,[.34,1.5,q*.4],[.3,.1,q*.78],.1,dark);spar(m,[.5,1.1,q*.3],[1,.14,q*.36],.2,tint);spar(m,[1,.14,q*.36],[1.16,-.14,q*.36],.13,dark)
    }
    m.tri([.8,.02,-.3],[.8,.02,.3],[.72,1.1,0],dark)
  }
];
// One of them on a ledge. It faces `way`, and is about two and a half units from
// tail to nose.
function gargoyle(m,x,y,z,way,k=1.1,tint=0x85877f,fine=true,kind=variantOf(m,beastKinds.length,22)){
  const start=m.n,dark=blend(tint,0x0d1013,.55),pale=blend(tint,0xffffff,.12),c=Math.cos(way)*k,s=Math.sin(way)*k;
  m.box(.16,-.42,0,1.5,.42,.9,dark,tint);beastKinds[kind](m,{tint,dark,pale,fine});
  for(let i=start;i<m.n;i+=STRIDE){const u=m.raw[i],v=m.raw[i+2];m.raw[i]=x+u*c-v*s;m.raw[i+1]=y+m.raw[i+1]*k;m.raw[i+2]=z+u*s+v*c}
}
// Beasts on the corners of a ledge, the two toward the street first.
function beasts(m,x,y,z,w,d,look,k=1.1,n=4){
  // Larger higher up, as far as the lot allows, so they read from a few blocks away.
  k=Math.max(.4,Math.min(k*1.35*clamp(y/22,1,1.6),(6.7-Math.abs(x)-w/2)/1.34,(7.1-z-d/2)/1.34,(6.5+z-d/2)/1.34));
  // A building keeps to one kind, or to two that take turns. They turn their heads a little.
  const tint=blend(look.trim,0x9a9c94,.6),count=beastKinds.length,one=variantOf(m,count,22),two=variantOf(m,3,23)?one:(one+1+variantOf(m,count-1,24))%count;
  fourCorners.slice(0,n).forEach(([a,b],i)=>gargoyle(m,x+a*(w/2-.15),y,z+b*(d/2-.15),Math.atan2(b,a)+(variantOf(m,5,25+i)-2)*.09,k,tint,b>0,i%2?two:one))
}
perches.beasts=beasts;
// A window or door with a pointed head, on a wall that faces `s` along z.
function lancet(m,x,y,z,w,h,tint,s=1){
  const top=y+h*.66,q=z+s*.05;m.box(x,y,z,w,h*.66,.08,tint);
  m.tri([x-w/2,top,q],[x+w/2,top,q],[x+w*.3,top+h*.2,q],tint);m.tri([x-w/2,top,q],[x+w*.3,top+h*.2,q],[x-w*.3,top+h*.2,q],tint);m.tri([x-w*.3,top+h*.2,q],[x+w*.3,top+h*.2,q],[x,y+h,q],tint)
}
// A church door: nested pointed arches under a steep little gable.
function portal(m,x,y,z,w,h,stone,trim){
  const kind=variantOf(m,3,26);
  // Two doors under one arch, or one deep arch.
  if(kind===1){lancet(m,x,y,z+.05,w,h,stone);lancet(m,x,y,z+.14,w*.84,h*.9,blend(stone,0x0d1013,.45));for(const s of [-1,1])lancet(m,x+s*w*.2,y,z+.22,w*.32,h*.62,0x0c0f12);m.drum(x,y+h*.64,z+.2,w*.1,.16,trim,w*.1,6);m.box(x,y,z+.26,w*.07,h*.6,.12,trim)}
  else{lancet(m,x,y,z+.05,w,h,stone);lancet(m,x,y,z+.14,w*.76,h*.87,blend(stone,0x0d1013,.45));lancet(m,x,y,z+.22,w*.52,h*.74,0x0c0f12)}
  // A square head with a row of small points, in place of the gable.
  if(kind===2){m.box(x,y+h,z+.14,w*1.2,.3,.34,trim);for(let i=-2;i<=2;i++)m.drum(x+i*w*.26,y+h+.3,z+.14,.16,i%2?.5:.9,trim,.02,4);for(const s of [-1,1])m.box(x+s*w*.58,y,z+.14,.2,h,.3,trim);return}
  const a=y+h*.68,b=y+h*1.38;for(const s of [-1,1])m.beam([x+s*w*.62,a,z+.16],[x,b,z+.16],.24,trim);
  m.drum(x,b-.1,z+.16,.16,.8,trim,.02,4)
}
// The curve of a pointed arch, from 0 at the edge to 1 in the middle.
const ogive=u=>Math.sqrt(Math.max(0,4-(1+Math.abs(u))**2))/1.7320508;
function archRib(m,x,y,z,w,h,t,tint,side=false){
  const at=u=>side?[x,y+h*ogive(u),z+u*w/2]:[x+u*w/2,y+h*ogive(u),z],marks=[-1,-.72,-.4,0,.4,.72,1];
  for(let i=1;i<marks.length;i++)m.beam(at(marks[i-1]),at(marks[i]),t,tint)
}
// A wheel of stained glass in a stone rim. Gold is left out, since gold means tested.
const stained=[[0x274a86,0x7a2338],[0x1f5f66,0x2b3f7c],[0x6e2338,0x43306f],[0x2a4f80,0x1f5f66]];
function rose(m,x,y,z,R,stone,s=1){
  const n=12,q=z+s*.1,glass=stained[Math.floor(Math.abs(x*7.3+R*31+y*3.1))%4],p=(k,rad,o=0)=>[x+Math.cos(k*2*Math.PI/n)*rad,y+Math.sin(k*2*Math.PI/n)*rad,q+s*o];
  for(let i=0;i<n;i++){
    m.quad(p(i,R,.1),p(i+1,R,.1),p(i+1,R*1.24,.1),p(i,R*1.24,.1),stone,1.15);m.quad(p(i,R*1.24),p(i+1,R*1.24),p(i+1,R*1.24,.1),p(i,R*1.24,.1),stone,.8);
    m.as(MAT.lamp,()=>{m.tri(p(i+.5,R*.3),p(i+.16,R*.94),p(i+.84,R*.94),glass[i%2]);m.tri([x,y,q-s*.02],p(i,R),p(i+1,R),blend(glass[1-i%2],0x0b0e14,.72))})
  }
  // Spokes, a cross of four lobes, or a star of two triangles.
  const kind=variantOf(m,3,27);
  if(kind===1){for(let i=0;i<4;i++){const a=i*3,c=p(a,R*.5,.06);for(let j=0;j<6;j++){const u=j*Math.PI/3,v=u+Math.PI/3,o=w=>[c[0]+Math.cos(w)*R*.42,c[1]+Math.sin(w)*R*.42,c[2]];m.beam(o(u),o(v),R*.09,stone)}}return}
  if(kind===2){for(let i=0;i<2;i++)for(let j=0;j<3;j++)m.beam(p(i*2+j*4+1,R,.06),p(i*2+j*4+5,R,.06),R*.1,stone);return}
  for(let i=0;i<n;i+=2)m.beam([x,y,q+s*.06],p(i,R,.06),R*.1,stone);
  m.drum(x,y-R*.16,q,R*.16,R*.32,stone,R*.16,6)
}
// A steep roof with its ridge along z, a wall in each gable and spikes on the ridge.
function gableRoof(m,x,y,z,w,d,h,tint,wall,trim,spikes=true){
  const l=x-w/2-.15,r=x+w/2+.15,f=z+d/2,b=z-d/2,t=y+h;
  m.as(MAT.roof,()=>{m.quad([l,y-.1,b],[l,y-.1,f],[x,t,f],[x,t,b],tint,.95);m.quad([r,y-.1,f],[r,y-.1,b],[x,t,b],[x,t,f],tint,.8)});
  for(const [q,s] of [[f,1],[b,-1]]){m.tri([x-w/2,y,q-s*.05],[x+w/2,y,q-s*.05],[x,t-.15,q-s*.05],wall,s>0?1:.75);for(const a of [-1,1])m.beam([x+a*(w/2+.12),y-.1,q],[x,t,q],.2,trim);m.drum(x,t-.1,q,.17,1,trim,.02,4)}
  if(spikes)for(let i=1;i<5;i++)m.box(x,t-.05,b+d*i/5,.07,.46,.07,trim)
}
// A pointed roof on four sides.
function spirelet(m,x,y,z,w,d,h,tint,trim){
  const p=box4(x,z,w,d);m.as(MAT.roof,()=>{for(let i=0;i<4;i++)m.tri([p[i][0],y,p[i][1]],[p[(i+1)%4][0],y,p[(i+1)%4][1]],[x,y+h,z],tint,.78+.07*i)});
  m.drum(x,y+h-.5,z,.13,.24,trim,.22,5);m.drum(x,y+h-.3,z,.07,1.1,trim,.02,4)
}
// A stepped buttress with a pinnacle, and an arch that leans on the wall behind it.
function flyer(m,x,z,h,to,stone,trim,k=.7){
  m.box(x,.3,z,.95,h*.6,.85,stone);m.box(x,.3+h*.6,z,.66,h*.4,.62,stone);pinnacle(m,x,.3+h,z,k,trim);
  const [X,Y,Z]=to,mid=[x+(X-x)*.5,.3+h*.78+(Y-h*.78)*.62,z+(Z-z)*.5];m.beam([x,.3+h*.78,z],mid,.34,stone);m.beam(mid,[X,Y,Z],.34,stone)
}
Object.assign(crowns,{
  // A steep slate spire with dormers and a pinnacle on each corner.
  steeple(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);
    const u=Math.min(w,7)*.8,v=Math.min(d,7)*.8,b=y+1.3*s,top=b+10*s,p=box4(x,z,u*1.04,v*1.04);
    m.box(x,y,z,u,1.3*s,v,look.wall);
    m.as(MAT.roof,()=>{for(let i=0;i<4;i++)m.tri([p[i][0],b,p[i][1]],[p[(i+1)%4][0],b,p[(i+1)%4][1]],[x,top,z],tint,.8+.06*i)});
    for(const a of [-1,1]){m.box(x,b,z+a*v*.38,u*.24,2.1*s,v*.2,look.trim);lancet(m,x,b+.3*s,z+a*v*.49,u*.14,1.5*s,0x0e1216,a);m.box(x+a*u*.38,b,z,u*.2,2.1*s,v*.24,look.trim)}
    for(const [a,c] of fourCorners)pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.2*s,look.trim);
    m.drum(x,top-.9*s,z,.34*s,.5*s,look.trim,.5*s,6);m.drum(x,top-.4*s,z,.16*s,2.4*s,0x15181b,.03,5)
  },
  // A walled roof with a small spire and tall corner posts.
  battlement(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim,.7);
    for(const a of [-1,1])for(let i=-2;i<=2;i++){m.box(x+a*(w/2-.14),y+.7,z+i*d/5.4,.28,.5,d/11,look.trim);m.box(x+i*w/5.4,y+.7,z+a*(d/2-.14),w/11,.5,.28,look.trim)}
    for(const [a,c] of fourCorners)pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.5*s,look.trim);
    const u=Math.min(w,d)*.34;m.drum(x,y,z,u,1.5*s,look.wall,u,8);m.as(MAT.roof,()=>m.drum(x,y+1.5*s,z,u*1.1,2.9*s,tint,.05,8))
  },
  // A steep roof with a wheel window in its front gable.
  gable(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.3,.16);
    gableRoof(m,x,y+.1,z,w*.94,d*.94,6.1*s,tint,look.wall,look.trim);rose(m,x,y+2.1*s,z+d*.47,Math.min(w*.17,1.3*s),look.trim);
    for(const [a,c] of fourCorners)pinnacle(m,x+a*(w/2-.25),y,z+c*(d/2-.25),1.1*s,look.trim)
  },
  // An open eight-sided lantern of thin posts under a tall point.
  lantern(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim,.6);const R=Math.min(w,d)*.36,H=3.8*s;
    m.drum(x,y,z,R*1.08,.7*s,look.trim,R*1.08,8);m.drum(x,y+.7*s,z,R*.5,H,0x0f1317,R*.5,8);
    for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;m.box(x+Math.cos(a)*R,y+.7*s,z+Math.sin(a)*R,.3,H,.3,look.trim)}
    m.drum(x,y+.7*s+H,z,R*1.16,.4*s,look.trim,R*1.16,8);m.as(MAT.roof,()=>m.drum(x,y+1.1*s+H,z,R*1.05,6*s,tint,.06,8));
    m.drum(x,y+6.8*s+H,z,.1,1.7*s,look.trim,.02,4);for(const [a,c] of fourCorners)pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.3*s,look.trim)
  },
  // An eight-sided spire that grows out of a square foot, with openings in it.
  broach(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);const R=Math.min(w,d,8)*.46,top=12.4*s,b=y+.9*s;m.box(x,y,z,R*2,.9*s,R*2,look.wall);
    m.as(MAT.roof,()=>{m.drum(x,b,z,R*1.02,top-.9*s,tint,.06,8);for(const [a,c] of fourCorners){const u=[x+a*R,b,z+c*R],e=[x+a*R*.34,b+3.4*s,z+c*R*.34];m.tri(u,[x+a*R*.2,b,z+c*R],e,tint,.9);m.tri([x+a*R,b,z+c*R*.2],u,e,tint,.75);m.tri([x+a*R*.2,b,z+c*R],u,e,tint,.9);m.tri(u,[x+a*R,b,z+c*R*.2],e,tint,.75)}});
    for(const q of [-1,1]){lancet(m,x,b+.5*s,z+q*R*.9,R*.4,2.6*s,0x0e1216,q);m.box(x+q*R*.84,b+.5*s,z,.3,1.7*s,R*.34,look.trim)}for(const t of [.34,.66])m.drum(x,b+(top-.9*s)*t,z,R*(1-t)*1.06,.2*s,look.trim,R*(1-t)*1.02,8);
    for(const [a,c] of fourCorners)pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.1*s,look.trim)
  },
  // Flying ribs that carry a small spire in the air, like a crown.
  coronet(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim,.7);const u=w/2-.5,v=d/2-.5,H=4.6*s;
    for(const [a,c] of fourCorners){const p=t=>[x+a*u*(1-t),y+1.4*s+H*Math.sin(t*1.57)*.8,z+c*v*(1-t)];m.box(x+a*u,y,z+c*v,.7,1.6*s,.7,look.trim);for(let i=0;i<4;i++)m.beam(p(i/4),p((i+1)/4),.38*Math.max(.7,s),look.trim);pinnacle(m,x+a*u,y+1.5*s,z+c*v,1.1*s,look.trim)}
    m.drum(x,y+1.1*s+H*.8,z,.9*s,1.3*s,look.trim,.7*s,8);m.as(MAT.roof,()=>m.drum(x,y+2.4*s+H*.8,z,.9*s,3.4*s,tint,.04,8))
  },
  // A tall wall with its bells hung in two arches.
  bellcote(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim,.6);const W=Math.min(w*.8,5.4),t=Math.min(1.5,d*.3),H=4*s,stone=blend(look.wall,look.trim,.5);
    m.box(x,y,z,W,1.2*s,t,stone);for(const a of [-1,0,1])m.box(x+a*(W/2-.3),y+1.2*s,z,.6,H*.72,t,stone);m.box(x,y+1.2*s+H*.72,z,W,H*.18,t,stone);
    for(const a of [-1,1]){const u=x+a*W*.25;for(const q of [-1,1])archRib(m,u,y+1.2*s+H*.36,z+q*t/2,W*.4,H*.34,.16,look.trim);m.drum(u,y+1.2*s+H*.22,z,.55*s,.9*s,0x6a5538,.2*s,8)}
    gableRoof(m,x,y+1.2*s+H*.9,z,W,t+.3,2.2*s,tint,stone,look.trim,false);for(const [a,c] of fourCorners)pinnacle(m,x+a*(w/2-.3),y,z+c*(d/2-.3),1.3*s,look.trim)
  },
  // A very steep hipped roof with a ridge of iron, and tall chimneys.
  hipped(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.4,.24);const H=6.2*s,p=box4(x,z,w*.94,d*.94),L=d*.16,a=[x,y+H,z-L],b=[x,y+H,z+L];
    m.as(MAT.roof,()=>{m.quad([p[0][0],y,p[0][1]],[p[1][0],y,p[1][1]],b,a,tint,.92);m.tri([p[1][0],y,p[1][1]],[p[2][0],y,p[2][1]],b,tint,1);m.quad([p[2][0],y,p[2][1]],[p[3][0],y,p[3][1]],a,b,tint,.8);m.tri([p[3][0],y,p[3][1]],[p[0][0],y,p[0][1]],a,tint,.72)});
    for(let i=0;i<4;i++)m.drum(x,y+H-.1,z-L+i*L*2/3,.1,i%3?.8*s:1.7*s,0x15181b,.02,4);for(const q of [-1,1]){m.box(x+q*w*.3,y,z-q*d*.1,.9*s,H*1.04,.9*s,look.wall,look.trim);const g=Math.min(1.6,w*.2);m.box(x-q*w*.2,y+.2,z+q*d*.34,g,H*.3,d*.2,look.trim);lancet(m,x-q*w*.2,y+.3,z+q*d*.441,g*.6,H*.28,0x0e1216,q);spirelet(m,x-q*w*.2,y+.2+H*.3,z+q*d*.34,g,d*.2,H*.22,tint,look.trim)}
  },
  // Iron spikes crowding around a tall one.
  thorns(m,{scale:s,look},x,y,z,w,d,tint){
    const iron=blend(look.trim,0x14181c,.35),u=Math.min(w,d);parapet(m,x,y,z,w,d,look.trim,.5);
    m.drum(x,y,z,u*.25,12.6*s,iron,.03,5);m.drum(x,y+5*s,z,u*.17,.3*s,look.trim,u*.17,6);
    for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,k=i%2?.62:1,R=u*(i%2?.3:.42);m.drum(x+Math.cos(a)*R*w/u*.96,y,z+Math.sin(a)*R*d/u*.96,u*.085,(4.2+3.4*k)*s,i%2?look.trim:iron,.02,4)}
  }
});
// ---------- Gothic shapes ----------
Object.assign(shapes,{
  // A tower held up by stepped buttresses, with a church door at the street.
  gothic(m,h,design,r,rich){
    const {look}=design,w=9.4+r()*.8,d=9.5,z=5.05-d/2,x=(r()-.5)*(10.6-w),base=Math.min(6,h*.34),stone=blend(look.wall,look.trim,.4);
    block(m,x,.3,z,w,base,d,{...look,wall:stone,mat:MAT.plain});cornice(m,x,.35+base,z,w,d,look.trim,.3,.14);
    portal(m,x,.3,5.06,w*.34,base*.78,stone,look.trim);for(const a of [-1,1]){lancet(m,x+a*w*.31,.3+base*.16,5.08,w*.13,base*.62,0x0f1317);lancet(m,x+a*w*.31,.3+base*.16,z-d/2-.03,w*.15,base*.6,0x0f1317,-1)}
    const rest=h-base,first=h>16?rest*(.5+.16*r()):rest,W=w-1.5,D=d-1.5,y=.3+base;
    block(m,x,y,z,W,first,D,look);if(first>5)rose(m,x,y+Math.min(first*.3,3.4),z+D/2,Math.min(1.7,first*.16),look.trim);
    for(const [a,c] of fourCorners){
      const u=x+a*(w/2-.5),v=z+c*(d/2-.5);
      m.box(u,y,v,1,first*.52,1,stone);m.box(u-a*.16,y+first*.52,v-c*.16,.72,first*.34,.72,stone);pinnacle(m,u-a*.16,y+first*.86,v-c*.16,Math.min(1.3,.3+first*.07),look.trim)
    }
    for(const a of [-.25,.25])for(const c of [-1,1]){m.box(x+a*W,y,z+c*D/2,.3,first*.94,.34,stone);if(rich)m.box(x+c*W/2,y,z+a*D,.34,first*.94,.3,stone)}
    let u=W,v=D,top=y+first;
    if(h>16){
      u=W*(.66+.12*r());v=D*(.66+.12*r());cornice(m,x,top+.1,z,W,D,look.trim,.4,.16);block(m,x,top,z,u,rest-first,v,look);
      for(const [a,c] of fourCorners){m.beam([x+a*(W/2+.1),top-first*.1,z+c*(D/2+.1)],[x+a*u/2,top+(rest-first)*.42,z+c*v/2],.34,stone);m.box(x+a*(u/2-.1),top,z+c*(v/2-.1),.5,rest-first,.5,stone)}
      beasts(m,x,top+.15,z,W,D,look,1.15);top+=rest-first
    }else if(h>8)beasts(m,x,y+.1,z,w,d,look,.85,2);
    roofTop(m,design,x,top,z,u,v,r,rich);return {x,z:5.05,h:base+first*.5}
  },
  // Two front towers, a gable with a wheel window between them, and a tower over
  // the crossing that carries the roof. Flying buttresses lean on its sides.
  cathedral(m,h,design,r,rich){
    const {look}=design,w=3+r()*.5,u=6+r()*.9,v=6.2,z=-1.7,stone=blend(look.wall,look.trim,.4),tint=pickOf(city.copper,r()),H=h*(.6+.1*r()),odd=r()<.45?.84:1,a=5.15-w/2,gap=10.3-2*w,wall=H*(h>20?.5:.6),peak=Math.min(4.6,gap*.95);
    block(m,0,.3,z,u,h,v,look,{ground:true});for(const [p,q] of fourCorners)m.box(p*(u/2-.1),.3,z+q*(v/2-.1),.62,h,.62,stone);
    block(m,0,.3,2.9,gap+.4,wall,4.3,{...look,mat:MAT.plain,wall:stone});
    gableRoof(m,0,.3+wall,2.6,gap+.2,4.8,peak,tint,stone,look.trim);portal(m,0,.3,5.07,gap*.62,Math.min(4.6,wall*.62),stone,look.trim);
    rose(m,0,.3+wall+(wall>6?-.9:peak*.28),5.06,Math.min(gap*.3,1.5),look.trim);
    for(const s of [-1,1]){
      const k=s>0?H*odd:H;block(m,s*a,.3,5.05-w/2,w,k,w,look,{ground:true});cornice(m,s*a,.4+k,5.05-w/2,w,w,look.trim,.34,.16);
      for(const [p,q] of fourCorners){m.box(s*a+p*(w/2-.02),.3,5.05-w/2+q*(w/2-.02),.44,k*.9,.44,stone);pinnacle(m,s*a+p*(w/2-.1),.3+k,5.05-w/2+q*(w/2-.1),.5,look.trim)}
      spirelet(m,s*a,.3+k,5.05-w/2,w*.86,w*.86,Math.min(h-k+1,w*2.3),tint,look.trim);
      if(h>11){const g=blend(look.trim,0x8f9189,.55);gargoyle(m,s*(a+w/2-.1),.45+k*.72,5,Math.atan2(1,s),.95,g)}
      const n=rich||h>18?3:2,f=Math.min(h*.5,h-4);for(let i=0;i<n;i++)flyer(m,s*5,z-v/2+.6+i*(v-1.2)/(n-1),f*.8,[s*u/2,.3+f,z-v/2+.6+i*(v-1.2)/(n-1)],stone,look.trim,.62)
    }
    if(h>14)beasts(m,0,.3+h*.86,z,u+.3,v+.3,look,1.1);
    roofTop(m,design,0,.3+h,z,u,v,r,rich);return {x:0,z:5.07,h:wall}
  },
  // Ribs run up every face and break into pinnacles wherever the tower steps in.
  spired(m,h,design,r,rich){
    const {look}=design,D=9.6,stone=blend(look.wall,look.trim,.45),n=h>34?4:h>20?3:2;
    let w=9.9+r()*.7,d=D,y=.3,left=h,x=0,z=5.05-D/2,front=0;
    for(let i=0;i<n;i++){
      const part=i===n-1?left:left*(i?.38+.1*r():.34+.12*r());
      block(m,x,y,z,w,part,d,look,{ground:!i});front||=part;
      const ribs=w>7?[-.5,-.17,.17,.5]:[-.5,0,.5];
      for(const a of ribs)for(const s of [-1,1]){
        const end=Math.abs(a)===.5,t=end?.66:.4;m.box(x+a*(w-.1),y,z+s*(d/2+.02),t,part,t,stone);if(!end)m.box(x+s*(w/2+.02),y,z+a*(d-.1),t,part,t,stone);
        if(i<n-1){pinnacle(m,x+a*(w-.1),y+part,z+s*(d/2+.02),end?1.15:.62,look.trim);if(!end)pinnacle(m,x+s*(w/2+.02),y+part,z+a*(d-.1),.62,look.trim)}
      }
      if(!i){portal(m,x,.3,5.12,w*.3,Math.min(4.8,part*.6),stone,look.trim);if(part>7)rose(m,x,y+part*.72,z+d/2,Math.min(1.5,part*.13),look.trim)}
      y+=part;left-=part;
      if(i<n-1){cornice(m,x,y+.08,z,w,d,look.trim,.3,.14);if(i===(n>2?1:0))beasts(m,x,y-part*.16,z,w+.3,d+.3,look,1.1);const k=.74+.08*r();z-=d*(1-k)*.12;w*=k;d*=.76+.06*r()}
    }
    roofTop(m,design,x,y,z,w,d,r,rich);return {x,z:5.07,h:front}
  },
  // A nave under a steep roof, with a bell tower at one side of its front.
  chapel(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,t=4+r()*.5,x=side*(5.05-t/2),q=5.05-t/2,w=10.2-t,X=-side*(5.2-w/2),eave=Math.max(1.5,h*.4),peak=Math.min(h*.56,w*.98),stone=blend(look.wall,look.trim,.4),tint=pickOf(city.copper,r());
    block(m,X,.3,.1,w,eave,9.4,look,{ground:true});gableRoof(m,X,.3+eave,.1,w,9.5,peak,tint,look.wall,look.trim);
    lancet(m,X,.35,4.86,w*.3,Math.min(2.6,eave*.95),0x0f1317);rose(m,X,.3+eave+peak*.3,4.86,Math.min(w*.16,peak*.2),look.trim);
    for(let i=0;i<4;i++){const b=-4.1+i*2.7;m.box(X-side*(w/2+.12),.3,b,.5,eave*.86,.55,stone);pinnacle(m,X-side*(w/2+.12),.3+eave*.86,b,.5,look.trim)}
    block(m,x,.3,q,t,h,t,look,{ground:true});
    for(const [a,c] of fourCorners){m.box(x+a*(t/2-.05),.3,q+c*(t/2-.05),.58,h*.84,.58,stone)}
    if(h>5)for(const s of [-1,1])for(const a of [-.2,.2])lancet(m,x+a*t,.3+h*.68,q+s*(t/2+.02),t*.2,Math.min(2.4,h*.24),0x0f1317,s);
    if(h>6.5)beasts(m,x,.3+h*.9,q,t+.2,t+.2,look,.8,2);
    roofTop(m,design,x,.3+h,q,t,t,r,rich);return {x,z:5.05,h}
  },
  // A tall house with steep front gables, chimneys and a stair tower in the middle.
  manor(m,h,design,r,rich){
    const {look}=design,w=10.3,d=8.4,z=5.05-d/2,eave=h*.5,peak=Math.min(h*.42,4.9),stone=blend(look.wall,look.trim,.4),tint=pickOf(city.copper,r()),t=3.6+r()*.6,q=5.05-d*.62;
    block(m,0,.3,z,w,eave,d,look,{ground:true});
    for(const s of [-1,1]){gableRoof(m,s*w*.27,.3+eave,z,w*.46,d,peak,tint,look.wall,look.trim,rich);lancet(m,s*w*.27,.3+eave*.9,5.08,.9,Math.min(2.2,peak*.7),0x0f1317);m.box(s*(w/2-.1),.3,5,.5,eave,.5,stone);pinnacle(m,s*(w/2-.1),.3+eave,5,.6,look.trim)}
    block(m,0,.3,q,t,h,t,look);for(const [a,c] of fourCorners)m.box(a*(t/2-.05),.3+eave,q+c*(t/2-.05),.44,h-eave,.44,stone);
    for(const s of [-1,1]){const k=Math.min(h*.98,eave+peak+1.3);m.box(s*(w/2-.7),.3+eave*.9,z-d*.3,.9,k-eave*.9,.9,stone,look.trim);for(const a of [-.2,.2])m.drum(s*(w/2-.7)+a,.3+k,z-d*.3,.15,.6,0x4a3a33,.12,6)}
    if(h>6)beasts(m,0,.3+h*.9,q,t+.2,t+.2,look,.8,2);
    roofTop(m,design,0,.3+h,q,t,t,r,rich);return {x:0,z:5.05,h:eave}
  },
  // Cast ribs climb from both sides to the tower in the middle.
  ribs(m,h,design,r,rich){
    const {look}=design,pale=blend(look.wall,look.trim,.3),c=4.1+r()*.6,d=8,z=.3,n=4,step=(5.3-c/2)/n,fall=.11+.05*r();
    block(m,0,.3,z,c,h,d,look,{ground:true});
    for(const s of [-1,1])for(let i=0;i<n;i++){
      const x=s*(c/2+step*(i+.5)),k=h*(1-fall*(i+1)-.012*i*i),t=step*.78,D=d+1.2-i*.75,f=z+D/2,b=z-D/2;
      m.box(x,.3,z,t,k,D,i%2?blend(pale,0x14181c,.14):pale);
      // Each rib ends in a point.
      const e=Math.min(1.9,.5+h*.05);m.as(MAT.roof,()=>{m.quad([x-t/2,.3+k,b],[x-t/2,.3+k,f],[x,.3+k+e,f],[x,.3+k+e,b],pale,1);m.quad([x+t/2,.3+k,f],[x+t/2,.3+k,b],[x,.3+k+e,b],[x,.3+k+e,f],pale,.82)});
      m.tri([x-t/2,.3+k,f],[x+t/2,.3+k,f],[x,.3+k+e,f],pale);m.tri([x+t/2,.3+k,b],[x-t/2,.3+k,b],[x,.3+k+e,b],pale,.8);
      m.box(x+s*step*.45,.3,z,step*.24,h*(1-fall*(i+2)-.012*(i+1)**2)*.97,D-.9,0x1d2125)
    }
    for(const s of [-1,1])m.box(s*(c/2-.1),.3,z+d/2+.25,.5,h,.8,pale);
    portal(m,0,.3,z+d/2+.1,c*.7,Math.min(4.6,h*.36),pale,look.trim);if(h>10)rose(m,0,.3+h*.62,z+d/2,Math.min(1.25,c*.27),pale);
    if(h>9)beasts(m,0,.3+h*.9,z,c+.4,d+1.2,look,1);
    roofTop(m,design,0,.3+h,z,c,d,r,rich);return {x:0,z:z+d/2+.1,h}
  },
  // Dark glass inside an iron frame of pointed arches, one tier on another.
  framed(m,h,design,r,rich){
    const {look}=design,w=8.8+r()*1.3,d=9.2,z=5.05-d/2,x=(r()-.5)*(10.5-w),slim=h>20?.8:1,cut=h>20?h*(.55+.15*r()):h,iron=blend(look.trim,pickOf([0x6b4630,0x4a5258,0x5f6a70,0x3c4c4a],r()),.6);
    const stage=(y,W,D,part,ground)=>{
      block(m,x,y,z,W-.5,part,D-.5,look,{ground});
      const n=Math.max(1,Math.round(part/9)),k=part/n;
      for(const [a,c] of fourCorners){m.box(x+a*(W/2-.22),y,z+c*(D/2-.22),.62,part,.62,iron);if(part===h-cut||cut<h)pinnacle(m,x+a*(W/2-.22),y+part,z+c*(D/2-.22),ground?1.2:.9,iron)}
      for(let i=0;i<n;i++)for(const c of [-1,1]){
        const a=y+i*k,f=z+c*(D/2-.12),g=x+c*(W/2-.12);
        archRib(m,x,a+k*.42,f,W-.6,k*.54,.34,iron);if(rich||h>18)archRib(m,g,a+k*.42,z,D-.6,k*.54,.32,iron,true);
        for(const s of [-1,1]){archRib(m,x+s*W*.23,a+k*.1,f,W*.42,k*.5,.2,iron);if(rich)archRib(m,g,a+k*.1,z+s*D*.23,D*.42,k*.5,.2,iron,true)}
        m.box(x,a+.05,f,.2,k*.52,.22,iron);m.box(x,a+k-.18,f,W,.3,.3,iron);m.box(g,a+k-.18,z,.3,.3,D,iron);
        if(k>4&&!i&&ground&&c>0)rose(m,x,a+k*.7,f+.02,Math.min(1.25,k*.14),iron)
      }
    };
    stage(.3,w,d,cut,true);if(cut<h){beasts(m,x,.4+cut,z,w,d,look,1.15,2);stage(.3+cut,w*slim,d*slim,h-cut,false)}else if(h>7)beasts(m,x,.3+h*.86,z,w,d,look,.95,2);
    roofTop(m,design,x,.3+h,z,w*(cut<h?slim:1)-.3,d*(cut<h?slim:1)-.3,r,rich);return {x,z:5.05,h:cut}
  },
  // A concrete fortress. The upper floors hang out on brackets past the shaft.
  bunker(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=7.4+r()*.8,d=8.2,z=.55,x=side*(5.3-w/2)*.6,low=h*(.5+.14*r()),over=h>9?h*(.22+.08*r()):0,pale=blend(look.wall,look.trim,.4);
    block(m,x,.3,z,w,low,d,look,{ground:true});
    for(let i=-2;i<=2;i++)for(const c of [-1,1]){if(c>0&&!i)continue;m.box(x+i*w*.23,.3,z+c*(d/2+.14),.4,low,.5,pale)}
    portal(m,x,.3,z+d/2+.06,w*.34,Math.min(4.2,low*.6),pale,look.trim);
    let y=.3+low,u=w,v=d;
    if(over){
      u=10.3;v=9.7;
      // Brackets, then a wall walk with pointed corners.
      for(let i=-3;i<=3;i++)for(const c of [-1,1])m.tri([i*1.45-.2,y+.05,.1+c*(v/2-.1)],[i*1.45+.2,y+.05,.1+c*(v/2-.1)],[i*1.45,y-1.5,.1+c*(v/2-.9)],pale);
      m.box(0,y,.1,u,.7,v,pale);block(m,0,y+.7,.1,u-.3,over-.7,v-.3,look);
      for(const c of [-1,1])for(let i=-3;i<=3;i++){m.box(i*1.55,y+.7,.1+c*(v/2-.1),.28,over-.7,.3,pale);m.box(i*1.55,y+over,.1+c*(v/2-.16),.8,.62,.34,pale)}
      for(const [a,c] of fourCorners)pinnacle(m,a*(u/2-.3),y+over,.1+c*(v/2-.3),1.25,look.trim);beasts(m,0,y+.72,.1,u-.2,v-.2,look,.95);
      y+=over;u*=.6;v*=.64;block(m,0,y,-.3,u,.3+h-y,v,look);for(const [a,c] of fourCorners)m.box(a*(u/2-.1),y,-.3+c*(v/2-.1),.5,.3+h-y,.5,pale)
    }else{block(m,x,y,z,u,.3+h-y,v,look);if(h>6)beasts(m,x,.3+h*.9,z,u,v,look,.85,2)}
    roofTop(m,design,over?0:x,.3+h,over?-.3:z,u,v,r,rich);return {x,z:z+d/2+.06,h:low}
  },
  // Every floor turns a little, and iron ribs wind up the corners into spikes.
  spiral(m,h,design,r,rich){
    const {look}=design,s=3.7+r()*.3,turn=(r()<.5?-1:1)*(.7+r()*.6)*Math.min(1,h/24),slim=.7+.1*r(),base=Math.min(4.4,h*.32),n=clamp(Math.round(h/2),3,14),H=h-base,iron=blend(look.trim,0x1a1f24,.3),stone=blend(look.wall,look.trim,.4);
    block(m,0,.3,.1,10.2,base,9.7,{...look,mat:MAT.plain,wall:stone});cornice(m,0,.4+base,.1,10.2,9.7,look.trim,.3,.14);
    portal(m,0,.3,4.98,3.4,base*.76,stone,look.trim);for(const a of [-1,1]){lancet(m,a*3.4,.5,5,1.3,base*.72,0x0f1317);lancet(m,a*3.4,.5,-4.8,1.3,base*.72,0x0f1317,-1)}
    for(const [a,c] of fourCorners)pinnacle(m,a*4.8,.3+base,.1+c*4.55,1.25,look.trim);
    const ring=t=>{const a=turn*t,k=s*(1-(1-slim)*t),c=Math.cos(a)*k,q=Math.sin(a)*k;return [[-1,-.75],[-1,.75],[-.75,1],[.75,1],[1,.75],[1,-.75],[.75,-1],[-.75,-1]].map(([x,z])=>[x*c-z*q,x*q+z*c])};
    for(let i=0;i<n;i++){
      const a=ring(i/n),b=ring((i+1)/n),y=.3+base+H*i/n;prism(m,a,y,H/n,look,{top:b,roof:i===n-1?look.roof:null});
      for(let k=0;k<8;k+=2)m.beam([a[k][0]*1.03,y,a[k][1]*1.03],[b[k][0]*1.03,y+H/n,b[k][1]*1.03],.34,iron)
    }
    ring(1).forEach(([x,z],k)=>{if(k%2===0)m.drum(x*1.02,.3+h,z*1.02,.26,Math.min(4,1.4+h*.07),iron,.02,4)});
    if(h>9)beasts(m,0,.42+base,.1,10,9.5,look,.95,2);
    const u=s*slim*1.35;roofTop(m,design,0,.3+h,0,u,u,r,rich);m.deck={x:0,y:.3+h,z:0,w:u,d:u,pts:ring(1)};return {x:0,z:4.98,h:base}
  },
  // A bundle of glass blades around the one that carries the roof.
  thorn(m,h,design,r,rich){
    const {look}=design,base=Math.min(3.6,h*.3),stone=blend(look.wall,look.trim,.45),iron=blend(look.trim,0x1a1f24,.25),u=4.6+r()*.5,H=h-base;
    block(m,0,.3,.1,10.3,base,9.6,{...look,mat:MAT.plain,wall:stone});cornice(m,0,.4+base,.1,10.3,9.6,look.trim,.3,.14);
    portal(m,0,.3,4.94,3.2,base*.78,stone,look.trim);for(const a of [-1,1])lancet(m,a*3.4,.5,4.96,1.3,base*.72,0x0f1317);
    const blade=(x,z,w,k,lx,lz)=>{
      // Six sides, leaning in and cut to a point.
      const pts=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+.3;return [x+Math.cos(a)*w,z+Math.sin(a)*w]}),body=k*.66,top=pts.map(([a,b])=>[x+lx*.6+(a-x)*.74,z+lz*.6+(b-z)*.74]);
      prism(m,pts,.3+base,body,look,{top});const tip=[x+lx,.3+base+k,z+lz];
      for(let i=0;i<6;i++){const a=top[i],b=top[(i+1)%6];m.tri([a[0],.3+base+body,a[1]],[b[0],.3+base+body,b[1]],tip,look.wall,.9+.1*(i%3));if(i%2===0)m.beam([a[0],.3+base+body,a[1]],tip,.13,iron)}
    };
    const mid=box4(0,-.2,u,u);prism(m,mid,.3+base,H,look,{top:mid.map(([x,z])=>[x*.86,-.2+(z+.2)*.86])});
    for(const [a,c] of fourCorners)m.beam([a*u/2,.3+base,-.2+c*u/2],[a*u*.43,.3+h,-.2+c*u*.43],.3,iron);
    const n=6,o=r()*6;for(let i=0;i<n;i++){const a=i*2*Math.PI/n+.5,k=H*(.5+.4*((i*.618+o)%1)),x=Math.cos(a)*3.55,z=.1+Math.sin(a)*3.3;blade(x,z,1.35,k,-Math.cos(a)*1,-Math.sin(a)*1)}
    if(h>8)beasts(m,0,.42+base,.1,10.1,9.4,look,.95);
    roofTop(m,design,0,.3+h,-.2,u*.86,u*.86,r,rich);return {x:0,z:4.94,h:base}
  }
});
Object.assign(shapes,{
  // A castle keep: thick walls, round turrets that hang at its corners, and slits for windows.
  keep(m,h,design,r,rich){
    const {look}=design,w=8.4+r()*.6,d=8,z=.3,stone=blend(look.wall,look.trim,.35),low=Math.min(5,h*.3),n=rich?10:7,up=h*(.52+.1*r());
    prism(m,box4(0,z,w+1.6,d+1.5),.3,low,{...look,mat:MAT.plain,wall:stone},{top:box4(0,z,w,d),roof:null});block(m,0,.3+low,z,w,h-low,d,look);portal(m,0,.3,z+d/2+.64,w*.32,Math.min(4.4,low+1),stone,look.trim);
    for(const [a,c] of fourCorners){const x=a*(w/2),q=z+c*(d/2),H=h-up;m.drum(x,.3+up-1.6,q,.2,1.6,stone,1.25,n);prism(m,hoop(x,q,1.25,n),.3+up,H*.84,{...look,bay:1.1},{roof:null});m.drum(x,.2+up+H*.84,q,1.45,.3,look.trim,1.45,n);m.as(MAT.roof,()=>m.drum(x,.5+up+H*.84,q,1.5,Math.min(4,H*.3+1),design.look.roof,.04,n))}
    for(let i=-3;i<=3;i++)for(const c of [-1,1])m.box(i*w*.12,h-.2,z+c*(d/2+.04),.5,.9,.4,look.trim);beasts(m,0,.3+up*.96,z,w-1,d+.3,look,.9,2);
    roofTop(m,design,0,.3+h,z,w-1.6,d-1.6,r,rich);return {x:0,z:z+d/2+.64,h:low}
  },
  // A slim tower that stands by its hall, with open arches near the top.
  campanile(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,t=4.6,x=side*(5.1-t/2),q=2.6,low=h*(.3+.1*r()),W=10.3-t,X=-side*(5.2-W/2),stone=blend(look.wall,look.trim,.4),tint=pickOf(city.copper,r()),loft=Math.min(6,h*.24);
    block(m,X,.3,-.1,W,low,9.6,look,{ground:true});if(low<12)gableRoof(m,X,.3+low,-.1,W,9.6,Math.min(W*.9,h*.34),tint,look.wall,look.trim);else{parapet(m,X,.3+low,-.1,W,9.6,look.trim,.6);beasts(m,X,.4+low,-.1,W,9.6,look,.8,2)}
    rose(m,X,.3+low*.64,4.72,Math.min(1.3,low*.18),look.trim);block(m,x,.3,q,t,h-loft,t,look,{ground:true});for(const [a,c] of fourCorners)m.box(x+a*(t/2-.1),.3,q+c*(t/2-.1),.6,h,.6,stone);
    // The bell loft: dark inside, with two arches on each face.
    const y=.3+h-loft;m.box(x,y,q,t-.9,loft,t-.9,0x0f1215);m.box(x,y-.2,q,t+.5,.34,t+.5,look.trim);for(const s of [-1,1]){for(const a of [-.22,.22])archRib(m,x+a*t,y+loft*.42,q+s*t/2,t*.42,loft*.5,.24,look.trim);m.box(x,y,q+s*(t/2-.1),.3,loft*.9,.3,stone);m.box(x+s*(t/2-.1),y,q,.3,loft*.9,.3,stone)}m.box(x,.1+h,q,t+.4,.3,t+.4,look.trim);
    if(h>6)beasts(m,x,y-.1,q,t+.2,t+.2,look,.9,4);portal(m,x,.3,q+t/2+.06,t*.56,Math.min(4,h*.34),stone,look.trim);roofTop(m,design,x,.3+h,q,t,t,r,rich);return {x,z:q+t/2+.06,h:h-loft}
  },
  // Two long wings and a stout square tower where they cross.
  abbey(m,h,design,r,rich){
    const {look}=design,low=Math.min(13,h*(.4+.1*r())),w=5.2,stone=blend(look.wall,look.trim,.4),tint=pickOf(city.copper,r()),t=5.6,rise=Math.min(4,h*.24),z=-.6;
    block(m,0,.3,.1,w,low,9.7,look,{ground:true});block(m,0,.3,z,10.8,low*.9,w-.4,look,{ground:true});gableRoof(m,0,.3+low,.1,w,9.7,rise,tint,look.wall,look.trim);
    for(const s of [-1,1]){const p=[s*5.5,z],e=.3+low*.9;m.as(MAT.roof,()=>{for(const q of [-1,1]){m.quad([0,e,z+q*(w/2)],[p[0],e,z+q*(w/2)],[p[0],e+rise*.9,z],[0,e+rise*.9,z],tint,q>0?1:.75);m.quad([p[0],e,z+q*(w/2)],[0,e,z+q*(w/2)],[0,e+rise*.9,z],[p[0],e+rise*.9,z],tint,q>0?1:.75)}});m.tri([s*5.4,e,z-w/2+.2],[s*5.4,e,z+w/2-.2],[s*5.4,e+rise*.86,z],look.wall);m.tri([s*5.4,e,z+w/2-.2],[s*5.4,e,z-w/2+.2],[s*5.4,e+rise*.86,z],look.wall);for(const q of [-1,1]){m.box(s*5.2,.3,z+q*(w/2+.1),.6,low*.8,.8,stone);pinnacle(m,s*5.2,.3+low*.8,z+q*(w/2+.1),.6,look.trim);m.box(s*(w/2+.15),.3,2.6+q*1.4,.6,low*.74,.5,stone)}}
    portal(m,0,.3,4.98,w*.5,Math.min(4.2,low*.6),stone,look.trim);if(low>5)rose(m,0,.3+low*.82,4.98,Math.min(1.3,low*.14),look.trim);
    block(m,0,.3+low*.6,z,t,h-low*.6,t,look);for(const [a,c] of fourCorners)m.box(a*(t/2-.05),.3+low*.6,z+c*(t/2-.05),.66,h-low*.6,.66,stone);if(h>8)beasts(m,0,.3+h*.88,z,t+.3,t+.3,look,1);
    roofTop(m,design,0,.3+h,z,t,t,r,rich);return {x:0,z:4.98,h:low}
  },
  // Gables that climb in steps, and a front full of tall windows.
  crowstep(m,h,design,r,rich){
    const {look}=design,n=h>16?2:1,w=10.2/n,d=9.2,z=.3,stone=blend(look.wall,look.trim,.5),peak=Math.min(w*.6,h*.3),lead=r()<.5?0:1,tint=pickOf(city.copper,r());
    for(let i=0;i<n;i++){
      const x=-5.1+w*(i+.5),top=i===lead||n===1,H=top?h:h*(.72+.14*r()),e=top?H:H-peak;block(m,x,.3,z,w-.1,e,d,look,{ground:true});
      // The steps stand in front of the roof, at the street.
      const front=(y,k)=>{for(let j=0;j<4;j++){const W=(w-.1)*(1-j*.24);m.box(x,y+k*j/4,z+d/2-.2,W,k/4+.1,.6,stone,look.trim)}pinnacle(m,x,y+k,z+d/2-.2,.5,look.trim)};
      if(!top){gableRoof(m,x,.3+e,z-.3,w-.3,d-.6,peak*.9,tint,look.wall,look.trim,rich);front(.3+e,peak)}
      for(const a of [-.3,0,.3])lancet(m,x+a*w*.9,.3+Math.min(5,e*.45),z+d/2+.03,w*.14,Math.min(3.4,e*.3),0x0f1317);for(const a of [-1,1])m.box(x+a*(w/2-.25),.3,z+d/2,.44,e,.5,stone);if(e>9)beasts(m,x,.3+e*.84,z,w-.3,d,look,.8,2);
      if(top)roofTop(m,design,x,.3+H,z,w-.1,d,r,rich)
    }
    const x=n>1?(lead?2.55:-2.55):0;portal(m,x,.3,z+d/2+.16,2.6,Math.min(4,h*.4),stone,look.trim);return {x,z:z+d/2+.16,h:h*.7}
  },
  // An eight-sided hall of ribs, ringed by chapels at its foot.
  sanctum(m,h,design,r,rich){
    const {look}=design,R=4.5,low=Math.min(8,h*.34),stone=blend(look.wall,look.trim,.45),tint=pickOf(city.copper,r()),n=8,at=k=>circle(0,0,k,n).map(([x,z])=>[x*Math.cos(.3927)-z*Math.sin(.3927),x*Math.sin(.3927)+z*Math.cos(.3927)]);
    for(let i=0;i<n;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);if(i%2===0||rich){m.drum(c*R*.92,.3,s*R*.86,1.3,low*.8,stone,1.3,6);m.as(MAT.roof,()=>m.drum(c*R*.92,.3+low*.8,s*R*.86,1.42,low*.34,tint,.05,6))}}
    prism(m,at(R*.97),.3,h*.62,look,{ground:true});prism(m,at(R*.97),.3+h*.62,h*.1,{...look,mat:MAT.plain,wall:stone},{top:at(R*.78)});prism(m,at(R*.78),.3+h*.72,h*.28,look);
    for(const [x,z] of at(R)){m.box(x*.98,.3,z*.98,.62,h*.62,.62,stone);pinnacle(m,x*.98,.3+h*.62,z*.98,.9,look.trim);m.beam([x*.96,.3+h*.6,z*.96],[x*.76,.3+h*.82,z*.76],.28,stone)}
    portal(m,0,.3,5,2.8,Math.min(4.2,low*.9),stone,look.trim);block(m,0,.3,4.3,3.4,Math.min(4,low*.84),1.3,{...look,mat:MAT.plain,wall:stone});if(h>9)beasts(m,0,.3+h*.56,0,R*1.5,R*1.5,look,1);
    roofTop(m,design,0,.3+h,0,R*1.08,R*1.08,r,rich);m.deck.pts=at(R*.78);return {x:0,z:5,h:low}
  },
  // Three shafts in a row, the tallest in the middle, each under a point.
  trident(m,h,design,r,rich){
    const {look}=design,w=4.3,t=3.1,low=h*(.66+.12*r()),odd=.9+.1*r(),stone=blend(look.wall,look.trim,.45),tint=pickOf(city.copper,r()),base=Math.min(4.4,h*.3);
    block(m,0,.3,.1,10.6,base,9.7,{...look,mat:MAT.plain,wall:stone},{ground:true});cornice(m,0,.4+base,.1,10.6,9.7,look.trim,.3,.14);portal(m,0,.3,4.98,3,base*.8,stone,look.trim);for(const a of [-1,1])lancet(m,a*3.4,.5,4.97,1.4,base*.7,0x0f1317);
    for(const s of [-1,1]){const H=s>0?low:low*odd,x=s*3.65,k=Math.min((h-H)*.9+1.4,t*2.2);block(m,x,.3+base,-.4,t,H-base,6.4,look);for(const q of [-1,1])for(const a of [-1,1])m.box(x+a*(t/2-.05),.3+base,-.4+q*3.15,.4,H-base,.4,stone);for(const q of [-1,1])spirelet(m,x,.3+H,-.4+q*1.6,t*.9,3,k,tint,look.trim);if(h>12&&rich)archRib(m,s*2,.3+H*.6,2.86,1.6,H*.1,.2,look.trim)}
    block(m,0,.3+base,-.2,w,h-base,7.4,look);for(const [a,c] of fourCorners)m.box(a*(w/2-.02),.3+base,-.2+c*3.65,.56,h-base,.56,stone);if(h>10)rose(m,0,.3+base+(h-base)*.56,3.52,Math.min(1.5,h*.07),look.trim);if(h>8)beasts(m,0,.3+h*.9,-.2,w+.3,7.6,look,1);
    roofTop(m,design,0,.3+h,-.2,w,7.4,r,rich);return {x:0,z:4.98,h:base}
  }
});
// The buildings every city shares for a design pattern get pointed corners too.
extras.gothic=(m,lot,front)=>{
  const {file,body:h,design:{look}}=lot;if(file.retired)return;
  if(file.style==='Strategy'){
    for(let j=-1;j<=1;j++){const top=3.4+Math.max(3,h-3.4-Math.abs(j)*1.6-(j>0?1:0));for(const a of [-1.4,1.4])for(const c of [-3.8,2.6])pinnacle(m,j*3.77+a,top,c,.72,look.trim);archRib(m,j*3.77,3.5,2.86,3,2.6,.26,look.trim)}
    beasts(m,0,3.5,.05,11,9.8,look,.9,2)
  }else if(file.style==='Factory'){
    for(const s of [-1,1]){pinnacle(m,s*5.3,Math.max(1.3,h-1.9),4.8,.8,look.trim);pinnacle(m,s*5.3,Math.max(1.3,h-1.9),-4.4,.8,look.trim)}
    for(let i=-1;i<=1;i++)lancet(m,i*3.5,.8,5.05,1.5,Math.max(1.4,Math.min(5,h*.5)),0x0f1317);if(h>7)beasts(m,0,Math.max(1.5,h*.66),.2,11,9.6,look,.85,2)
  }
};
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
function airMesh(view,{signal,at,smoke,steam,shafts}){
  const m=new Mesh(),puffs=[],{right,up,eye}=view,LIT=MAT.glow+16,PUFF=MAT.glow+32,MARK=MAT.glow+48;
  const sheet=(p,w,h,tint,mat)=>{const u=mul(right,w),v=mul(up,h),c=(a,b)=>add(p,add(mul(u,a),mul(v,b)));m.mat=mat;m.tri(c(-1,-1),c(1,-1),c(1,1),tint,1,[-1,-1,1,-1,1,1]);m.tri(c(1,1),c(-1,1),c(-1,-1),tint,1,[1,1,-1,1,-1,-1])};
  for(const [x,y,z] of smoke)for(let i=0;i<7;i++){const t=i/6;puffs.push([[x+t*t*13+t*3,y+.8+t*11,z-t*5],1+t*4.6,.9+t*3.4,blend(...(city.air?.smoke||[0x6d7076,0x8d949c]),t)])}
  const vapor=city.air?.steam||[0xa9adb0];
  steam.forEach(([x,y,z],k)=>{for(let i=0;i<3;i++)puffs.push([[x+i*.7,y+.6+i*1.3,z-i*.3],1+i*.7,.9+i*.6,vapor[k%vapor.length]])});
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
  // Shafts of light that lean into the sky. They are scenery.
  for(const [o,tip,wide,tint] of shafts||[]){
    const way=sub(tip,o),side=norm(cross(way,sub(add(o,mul(way,.5)),eye))),c=(k,a)=>add(add(o,mul(way,k)),mul(side,a*(.3+wide*k))),n=8;m.mat=LIT;
    for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n;m.tri(c(s,-1),c(s,1),c(t,1),tint,1,[-1,s,1,s,1,t]);m.tri(c(t,1),c(t,-1),c(s,-1),tint,1,[1,t,-1,t,-1,s])}
  }
  m.mat=0;m.blend=m.dynamic=true;return m.done()
}
