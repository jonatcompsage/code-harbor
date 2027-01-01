'use strict';
// A city of brass, brick and boilers in the same plan. Like Gotham it starts from
// New York and replaces only the look: every rule about size and meaning stays.
// Brass is decoration. Gold windows still mean tested code, so rooms here are lit
// in pale gaslight green.
const patina=(c,t=.3,to=0x6b4a2c)=>blend(c,to,t);
const brass={bright:0xb98a45,dull:0x8a6434,copper:0xa05a38,iron:0x34302e,verdigris:0x3a7f92,teal:0x429db8,cream:0xefe3c6};
cities.steampunk=(base=>({
  ...base,name:'Steampunk',landmark:'aerodrome',crownedKinds:['mill','boiler','tenement','brick','gasworks','turreted','gabled','contraption','rookery','observatory','conservatory','wheelhouse','engineworks','gatehouse','minster','clockhouse','vat','alehouse','forge','stackworks','stairtower','villa','emporium'],tops:{rookery:'lookout',observatory:'ribbed',conservatory:'glazed',wheelhouse:'greatwheel',engineworks:'engine',gatehouse:'spires',minster:'steep',clockhouse:'slate',vat:'lid',alehouse:'drumroof',forge:'canvas',stackworks:'flues',stairtower:'cone',villa:'steep',emporium:'greatcog'},tallest:'rookery',farStack:0x4a3229,
  scenery:'The airships, the balloons, the aerodrome in the harbor, the turning gears, the smoke and the steam are scenery.',
  // Low sun through coal smoke.
  light:{
    sun:[-.72,.52,.46],flat:[[196,160,112],[38,31,30]],
    day:{sunTone:[2.35,1.6,.92],zenith:[.3,.25,.165],horizon:[.7,.51,.27],glow:[.9,.42,.12],skyFill:[.34,.31,.27],groundFill:[.22,.17,.13],deep:[.03,.058,.052],grade:[.84,1,.26],air:[.5,.42,.34],rooms:[.17,.27,.2],hood:[.34,.55,0]},
    night:{sunTone:[.34,.32,.36],zenith:[.016,.016,.022],horizon:[.1,.068,.042],glow:[.04,.02,0],skyFill:[.14,.125,.13],groundFill:[.085,.068,.058],deep:[.009,.018,.02],grade:[.92,.96,1],air:[.8,.32,.7],rooms:[.18,.3,.22],hood:[.34,.4,0]}
  },
  police:0x27343c,ownCar:{ride:'steamer',tint:0x7c3a24,icon:'car',name:'steam carriage'},
  ground:{water:0x4f6f66,land:0x5b5a38,uiLand:0x605f3e,walk:0x8a7a66,road:0x4b423b,avenue:0x423a34,line:0x9a7a48,quay:0x86705a,wall:0x57483c,lawn:0x5d6332,path:0x9c8258,sand:0xa48c5e,deck:0x6e4f35,shed:0x8a5a42,shedRoof:0x4d6a60,far:0x6a5f45},
  lamps:{gap:7.4,tint:0xffd9a0,post:0x2c2622,make:gasLamp},
  carriage:steamCarriage,farTower:farSpires,
  air:{smoke:[0x5b5048,0xa08f7c],steam:[0xd8cdbb]},
  eras:[
    {until:1979,name:'Guildhall stone',about:'carved stone guildhalls with arches at the street, under clock towers and red tiles',tone:.5,grand:['palazzo'],crowns:{belfry:34,cupola:28,minarets:16,tiles:14,clock:8},
      tall:[['rookery',100,'palazzo']],middle:[['clockhouse',44,'palazzo'],['minster',40,'palazzo'],['observatory',40,'palazzo'],['stairtower',34,'palazzo'],['contraption',46,'palazzo'],['gabled',40],['turreted',30,'palazzo'],['palazzo',30]],low:[['clockhouse',44,'palazzo'],['minster',40,'palazzo'],['observatory',40,'palazzo'],['stairtower',34,'palazzo'],['forge',34,'palazzo'],['contraption',36,'palazzo'],['gabled',46],['turreted',28,'palazzo'],['palazzo',26]]},
    {until:1989,name:'Brass Deco',about:'stepped towers with brass piers, topped by brass globes and spires',tone:.42,grand:['setback'],crowns:{orrery:46,spire:28,ziggurat:26},
      tall:[['rookery',100,'setback']],middle:[['observatory',40,'setback'],['emporium',44,'setback'],['gatehouse',38,'setback'],['vat',26,'setback'],['contraption',46,'setback'],['setback',56],['gabled',26],['tenement',18,'setback']],low:[['observatory',40,'setback'],['emporium',44,'setback'],['vat',26,'setback'],['forge',34,'setback'],['contraption',36,'setback'],['setback',44],['gabled',34],['tenement',22,'setback']]},
    {until:1994,name:'Brick mills',about:'burgundy brick mills and tall houses with furnaces up the side, brass portholes and outside pipes',tone:.26,grand:['mill',0,'brick'],crowns:{cupola:30,tiles:22,vault:20,engine:16,stacks:12},
      tall:[['rookery',100,'brick']],middle:[['stackworks',42,'brick'],['alehouse',40,'brick'],['emporium',34,'brick'],['villa',34,'brick'],['engineworks',26,'brick'],['contraption',46,'mill'],['gabled',32],['tenement',28,'brick'],['mill',22,'brick'],['turreted',18,'brick']],low:[['stackworks',42,'brick'],['alehouse',40,'brick'],['emporium',34,'brick'],['villa',34,'brick'],['engineworks',26,'brick'],['forge',34,'brick'],['contraption',36,'mill'],['gabled',40],['tenement',24,'brick'],['gasworks',18,'brick'],['mill',18,'brick']]},
    {until:2003,name:'Riveted iron',about:'riveted iron boilers, banded and piped together',tone:.5,trim:0x8a6a44,grand:['boiler'],crowns:{cupola:30,retort:26,engine:22,vessel:12,stacks:10},
      tall:[['rookery',100,'boiler']],middle:[['vat',42,'boiler'],['engineworks',42,'boiler'],['wheelhouse',34,'boiler'],['gatehouse',34,'boiler'],['stackworks',30,'boiler'],['contraption',46,'boiler'],['gasworks',40,'boiler'],['boiler',26],['tenement',24,'boiler'],['ribbon',10,'boiler']],low:[['vat',42,'boiler'],['engineworks',42,'boiler'],['wheelhouse',34,'boiler'],['stackworks',30,'boiler'],['forge',34,'boiler'],['contraption',36,'boiler'],['gasworks',34,'boiler'],['gabled',26],['boiler',20],['tenement',20,'boiler']]},
    {until:2013,name:'Iron and glass',about:'glasshouses on iron ribs, each tier sloping in to the next',tone:.6,trim:0x9a8a66,grand:['glasshouse'],
      tall:[['rookery',100,'glasshouse']],middle:[['conservatory',56,'glasshouse'],['observatory',40,'glasshouse'],['villa',34,'glasshouse'],['alehouse',26,'glasshouse'],['contraption',46,'mill'],['glasshouse',66],['tenement',34,'brick']],low:[['conservatory',56,'glasshouse'],['observatory',40,'glasshouse'],['villa',34,'glasshouse'],['alehouse',26,'glasshouse'],['forge',34,'glasshouse'],['contraption',36,'mill'],['glasshouse',54],['gabled',26],['tenement',20,'brick']]},
    {until:9999,name:'Clockwork',about:'the newest towers, with glass in open brass frames and great gears on the walls',tone:.58,trim:0xb08a4e,grand:['clockwork'],
      tall:[['rookery',100,'clockwork']],middle:[['wheelhouse',42,'clockwork'],['clockhouse',40,'clockwork'],['conservatory',36,'clockwork'],['emporium',36,'clockwork'],['gatehouse',28,'clockwork'],['contraption',46],['clockwork',62],['tenement',28,'mill'],['twist',10]],low:[['wheelhouse',42,'clockwork'],['clockhouse',40,'clockwork'],['conservatory',36,'clockwork'],['emporium',36,'clockwork'],['forge',34,'clockwork'],['contraption',36],['clockwork',52],['gabled',26],['tenement',22,'mill']]}
  ],
  ages:'Languages from the 1970s are stone guildhalls with clock towers, the 1980s are brass Deco, the early 1990s are brick mills, 1995 to 2003 are riveted iron boilers, up to 2013 is iron and glass, and anything newer is clockwork in a brass frame. The tallest buildings of every age are timber houses piled up around a shaft, which keeps the material of its age.',
  // The same boroughs in the same order, so switching cities moves nothing.
  quarters:base.quarters.map(q=>({...q,...Object.fromEntries(['tall','middle','low'].map(s=>[s,q[s].map(([t,n])=>[{glass:'glasshouse',curved:'clockwork',brick:'mill'}[t]||t,n])])),
    color:patina(q.color,.16),walls:q.walls.map(c=>patina(c,.24)),trim:blend(q.trim,brass.bright,.45),roofs:q.roofs.map(c=>patina(c,.34,0x4a3c34))})),
  bridges:{...base.bridges,finial:'orb',trunk:{tower:0x8a5a42,top:0x9c6a4c,band:0xb98a45},lights:[0x8df0c4,0x6fe0e8,0xa9c8ff,0xc6f2d8,0xd0b4ff],
    paint:{through:[0x7a4a32,0x4f6b62,0x8a6434],viaduct:[0x8a5a46,0x9a8468,0x74503f],cantilever:[0x6a4634,0x59635c,0x8a5f38],deck:[0x8d7c62,0x5c7068,0x7d4a34],bowstring:[0x4d6f64,0x7d5a36,0x6e5f52],
      stone:[0x9a7d5e,0x8b7560,0xa98d68],steel:[0x7a5234,0x5d6a64,0x8c6a42],lattice:[0x6b4c38,0x7a6a58,0x54675f],slim:[0xa98c60,0x8f9a8c,0x9a6a48],double:[0x5a5048,0x7a4632,0x5f7268],fan:[0xb8975e,0x8fa090],harp:[0xa8906a,0x93a39a],twin:[0xb39a70,0x9aa79c]}},
  looks:{...base.looks,
    palazzo:{mat:'punched',walls:[0xa68c66,0x957a58,0xb39b76,0x8a6f52],trim:0xc2a878,bay:1.15,floor:1.32},
    setback:{mat:'piers',walls:[0x8a6434,0x6f4c2c,0x9a7544,0x5d4632],trim:0xb98a45,bay:.82,floor:.96,corner:'orb'},
    brick:{mat:'punched',walls:[0x7d3034,0x6b2a30,0x8c3c36,0x5e2c30],trim:0xa98a5c,bay:1,floor:1.15},
    tenement:{mat:'punched',walls:[0x7d3034,0xb08058,0x8c4632],trim:0xa98a5c,bay:1.05,floor:1.25},
    contraption:{mat:'punched',walls:[0x8a4a3a,0xa8744e,0x5f4650,0x7a5a44],trim:0xa98a5c,bay:1.1,floor:1.35},
    rookery:{mat:'punched',walls:[0x8a7f72,0x7c7468,0x95897a],trim:0xa98a5c,bay:1.1,floor:1.4},
    ...Object.fromEntries('observatory conservatory wheelhouse engineworks gatehouse minster clockhouse vat alehouse forge stackworks stairtower villa emporium'.split(' ').map(k=>[k,{mat:'punched',walls:[0x6c6f70,0x96563a,0xb07a60],trim:0x8a6a44,bay:1.1,floor:1.35}])),
    gabled:{mat:'punched',walls:[0xb89a6c,0xa88a60,0xc4a87c,0x9a8266],trim:0xa98a5c,bay:1.15,floor:1.4},
    gasworks:{mat:'punched',walls:[0x8a4a3a,0x6b3a38,0x9a5a40],trim:0xa98a5c,bay:1.1,floor:1.4},
    turreted:{mat:'punched',walls:[0x8c4a3c,0xa8744e,0x5f4650],trim:0xa98a5c,bay:1.1,floor:1.35},
    mill:{mat:'punched',walls:[0x7d3034,0x6b2a30,0x8f4434],trim:0xa98a5c,bay:1,floor:1.15},
    boiler:{mat:'punched',walls:[0x4f3f42,0x6b3434,0x44424a,0x7a4636],trim:0x8a6a44,bay:1.5,floor:1.7},
    glasshouse:{mat:'curtain',walls:[0x8fb3a0,0x7aa394,0xa6bfa6,0x6f988e],trim:0x9a8a66,bay:.9,floor:1.05},
    clockwork:{mat:'curtain',walls:[0x86a69a,0x9aa98a,0x74958c],trim:0xb08a4e,bay:1,floor:1.1,corner:'orb'},
    glass:{...base.looks.glass,walls:[0x86a898,0x769a8e]},stacked:{...base.looks.stacked,walls:[0x8fae9c,0x7d9c8c]},
    slab:{...base.looks.slab,walls:[0x4a3a2e,0x3d3835,0x5a4230]},curved:{...base.looks.curved,walls:[0x8a6a4c,0x9a805e]},
    ribbon:{...base.looks.ribbon,walls:[0x94836a,0x85735c,0xa08c6c]},
    loft:{...base.looks.loft,walls:[0x8a4a3c,0x6b3434,0xa88460,0x5a4044]},
    walkup:{...base.looks.walkup,walls:[0x7d3034,0x8a4a3a,0x6c2f30,0xa88058]},
    twist:{...base.looks.twist,walls:[0xa37a52,0x8a9a84,0xb0885a],trim:0xb98a45},
    facet:{...base.looks.facet,walls:[0x9a7a58,0x7f9a8c,0xa88658],trim:0xb98a45}},
  plain:{name:'Plain',tone:.24,grand:['loft'],tall:[['loft',100]],middle:[['loft',100]],low:[['loft',60],['walkup',40]]},
  rises:{lookout:10.5,ribbed:12.5,glazed:11.5,greatwheel:11,spires:13,steep:10.5,slate:14,lid:7.5,drumroof:9,canvas:8,flues:12,cone:12,greatcog:8.5,clock:12.4,stacks:6.4,orrery:8.2,tiles:7,vessel:8.4,vault:7,engine:8.4,retort:10.6,minarets:10.4,cupola:10.6,belfry:14},
  extra:'steampunk',roofKit:['','skylight','chimney'],windowKin:{punched:['piers','loft'],piers:['punched'],curtain:['bronze'],ribbon:['punched','loft'],loft:['punched']},
  crowns:{cupola:34,tiles:18,belfry:16,vault:16,engine:16},
  pole:0xb98a45,
  dust:0xa08c70,
  rail:{steel:0x4a3a2e,deck:0x5c432f,body:0x7a3034,roof:0x4a3c34,lines:[0xb98a45,0x367c90,0xa05a38,0x6a7a4a,0x8a4e34]},
  freight:[0x6b2a30,0x2e6c82,0x8a6434,0x4a5a40,0x5f4650,0x7a5a44],
  copper:[0x367c90,0x2e6c82,0xa05a38,0x8a4e34,0x46889a],
  farRows:[0x6e3a34,0x7d5040,0x5a4244,0x8f6e50,0x592e30,0x6e5650],
  titles:{board:0x2b1f18,frame:0x3c332c,trim:0xb98a45,letters:0xfff0cf},
  sheets:[0xe8dcc0,0xdccdac,0xf0e6cf,0xd2c6aa],
  gallery:{...base.gallery,name:'Parchment boxes',color:0xdccdae,walls:[0xc9b894,0xbaa884,0xd4c4a2],trim:0xe2d4b2,roofs:[0x85765e,0x94846a]},
  roofs:[0x574a42,0x6b5a4c,0x443c38,0x7a6856,0x5d6a60],
  trees:[0x55602c,0x66702f,0x7a7434,0x4a5a2c,0x8a6a2e,0x96562c,0x6e4a28,0x58683a],
  cabs:[0x6e2f24,0x2e2a28,0x7a5a34,0x36483f,0x8a6434,0x4a342a],
  awnings:[0x2a7890,0x8a3a2a,0x2a6280,0xa05a34],
  // Airships circle over open water, under the height of a typical code building.
  sky(m,world){
    const {from,to,at}=skyway(world),low=lowOf(world),k=clamp(low/25,.3,1.15),r=randomStream(1885),mid=(from+to)/2,long=(to-from)/2;r();
    [0xb59a6c,0x9f8458,0xc2a878,0xa8713f].forEach((tint,i)=>{
      const high=low*(.58+.12*r()),size=k*(.95+.3*r()),body=bodyOfCraft(b=>airship(b,0,0,0,1,tint)),pace=2.6/long;
      const spot=a=>{const x=mid+long*Math.cos(a);return [x,at(x,.5+.3*Math.sin(a))]};
      craft(m,body,t=>{
        const a=i*Math.PI/2+.5+t*pace,[x,z]=spot(a),[x1,z1]=spot(a-.02),[x2,z2]=spot(a+.02);
        return [x,high+.5*k*Math.sin(t*.5+i*2),z,Math.atan2(z2-z1,x2-x1),size]
      })
    })
  }
}))(cities['new-york']);
// Shapes with pipes and wheels of their own.
const unpiped=new Set(['rookery','conservatory','wheelhouse','gatehouse','minster','forge','stairtower','observatory']);
// Lanterns by the door, barrels on the pavement and a pipe up the front.
extras.steampunk=(m,lot,front,rich)=>{
  if(lot.file.retired)return;
  const {design:{seed},body:h}=lot,z=front.z;
  if(!['Strategy','Factory'].includes(lot.file.style)&&!unpiped.has(lot.design.type))plumbing(m,h,seed,rich);
  if(lot.shop||lot.grand||lot.file.style==='Strategy'||Math.abs(front.x)>1.5)return;
  const x=front.x,door=x-(h>20?0:1.2);
  for(const s of [-1,1]){m.box(door+s*1.5,2.5,z+.24,.1,.1,.5,brass.iron);m.as(MAT.lamp,()=>m.box(door+s*1.5,1.98,z+.42,.26,.44,.26,0xd6ffe4));m.box(door+s*1.5,2.4,z+.42,.36,.1,.36,brass.iron)}
  // A striped awning, where no stairs hang.
  if(!lot.file.branches&&front.h>3.4&&seed%5)for(let i=0;i<8;i++){const a=x+1.3+i*.42,t=i%2?0xe6d6b4:seed%2?0x2a7890:0x9a4230;m.quad([a,2.3,z+1.15],[a+.42,2.3,z+1.15],[a+.42,3.1,z+.06],[a,3.1,z+.06],t,1.05);m.quad([a,2.02,z+1.15],[a+.42,2.02,z+1.15],[a+.42,2.3,z+1.15],[a,2.3,z+1.15],t,.85)}
  for(let i=0;i<seed%3+1;i++)barrel(m,4.1+i*.82-(seed%2)*.3,.3,z+.5,.36,.86+(i%2)*.14);
  if(front.h>3.2&&seed%4&&Math.abs(x)<.3){const H=Math.min(front.h-.5,2.2+seed%7),X=x+4.75;upright(m,X,.3,z+.3,.17,H,seed%2?brass.copper:0x6b3a34);m.beam([X,.3+H,z+.42],[X,.3+H,z-.2],.36,brass.dull);wheelValve(m,X,.3+H*.5,z+.52,.34)}
};

// A cog that faces along z, or along x when `across` is set.
function cog(m,x,y,z,r,tint,{rate=0,...shape}={}){
  wheel(m,[x,y,z],shape.across?[0,0,1]:[1,0,0],[0,1,0],rate,()=>cogTeeth(m,x,y,z,r,tint,shape))
}
function cogTeeth(m,x,y,z,r,tint,{across=false,teeth=12,thick=.3,back=true,turn=0}){
  const at=(a,b,c)=>across?[x+c,y+b,z+a]:[x+a,y+b,z+c],n=teeth*2,p=i=>{const a=turn+i*2*Math.PI/n;return [Math.cos(a),Math.sin(a)]},t=thick/2;
  for(let i=0;i<n;i++){
    const [c,s]=p(i),[C2,S2]=p(i+1),o=i%2?r*.84:r,q=r*.6;
    for(const k of back?[-t,t]:[t])m.quad(at(c*q,s*q,k),at(c*o,s*o,k),at(C2*o,S2*o,k),at(C2*q,S2*q,k),tint,i%2?.94:1.04);
    m.quad(at(c*o,s*o,-t),at(C2*o,S2*o,-t),at(C2*o,S2*o,t),at(c*o,s*o,t),blend(tint,0x241a12,.35),.8);
    if(i%2){const w=r*.84;m.quad(at(c*w,s*w,-t),at(c*r,s*r,-t),at(c*r,s*r,t),at(c*w,s*w,t),tint,.7)}
  }
  for(let i=0;i<3;i++){const a=turn+i*Math.PI/3,c=Math.cos(a)*r*.66,s=Math.sin(a)*r*.66;m.beam(at(-c,-s,0),at(c,s,0),Math.min(.34,r*.17),tint)}
  m.box(x,y-r*.17,z,across?thick*1.5:r*.34,r*.34,across?r*.34:thick*1.5,blend(tint,0x241a12,.3))
}
// An upright pipe with flanges, and one that runs between two points.
function upright(m,x,y,z,r,h,tint=brass.copper){
  m.drum(x,y,z,r,h,tint,r,7);for(const t of [.02,.5,.94])m.drum(x,y+h*t,z,r*1.35,.2,brass.dull,r*1.35,7)
}
// A half sphere of copper or glass.
function bowl(m,x,y,z,r,h,tint,n=10){
  let a=r,b=y;for(const [k,t] of [[.9,.42],[.66,.34],[.02,.24]]){m.drum(x,b,z,a,h*t,tint,r*k,n);a=r*k;b+=h*t}
}
// A barrel with iron hoops, and a small red valve wheel.
function barrel(m,x,y,z,r,h){
  m.drum(x,y,z,r*.84,h/2,0x8a5a34,r,8);m.drum(x,y+h/2,z,r,h/2,0x7a4c2c,r*.84,8);for(const t of [.2,.72])m.drum(x,y+h*t,z,r*1.02,.07,brass.iron,r*1.02,8)
}
function wheelValve(m,x,y,z,r){
  const p=i=>[x+Math.cos(i*Math.PI/4)*r,y+Math.sin(i*Math.PI/4)*r,z];for(let i=0;i<8;i++)m.beam(p(i),p(i+1),.09,0x9c2f2c);for(let i=0;i<4;i+=2)m.beam(p(i),p(i+4),.06,0x9c2f2c)
}
// A round window in a brass rim, on a wall that faces `s` along z, or along x.
function porthole(m,x,y,z,r,s=1,across=false){
  const at=(a,b,c)=>across?[x+c*s,y+b,z+a]:[x+a,y+b,z+c*s],n=12,p=(i,k)=>[Math.cos(i*2*Math.PI/n)*r*k,Math.sin(i*2*Math.PI/n)*r*k];
  for(let i=0;i<n;i++){
    const [a,b]=p(i,1),[c,d]=p(i+1,1),[A,B]=p(i,1.26),[C2,D]=p(i+1,1.26);
    m.as(MAT.sign,()=>m.tri(at(0,0,.1),at(a,b,.1),at(c,d,.1),(i+1)%12<6?brass.teal:0x2d7590));
    m.quad(at(a,b,.24),at(c,d,.24),at(C2,D,.24),at(A,B,.24),i%3?brass.dull:brass.bright);m.quad(at(A,B,0),at(C2,D,0),at(C2,D,.24),at(A,B,.24),brass.dull,.75)
  }
  m.beam(at(-r,0,.16),at(r,0,.16),.1,brass.iron);m.beam(at(0,-r,.16),at(0,r,.16),.1,brass.iron)
}
// A roof of tiles in courses, steep up to a flat top.
function tiled(m,x,y,z,w,d,h,tint,W=w*.56,D=d*.5,rows=7){
  m.as(MAT.roof,()=>{for(let i=0;i<rows;i++){
    const a=i/rows,b=(i+1)/rows,lo=box4(x,z,w+(W-w)*a+.14,d+(D-d)*a+.14),hi=box4(x,z,w+(W-w)*b,d+(D-d)*b);
    for(let j=0;j<4;j++){const k=(j+1)%4;m.quad([lo[j][0],y+h*a,lo[j][1]],[lo[k][0],y+h*a,lo[k][1]],[hi[k][0],y+h*b,hi[k][1]],[hi[j][0],y+h*b,hi[j][1]],i%2?blend(tint,0x24161a,.42):tint,[.78,1,.9,.72][j])}
  }
  m.rect(x,y+h,z,W,D,blend(tint,0x24161a,.4))});
}
// A furnace chimney: banded iron, a swollen copper vessel and a flared cap.
function furnace(m,x,y,z,r,h,tint,swell=.5,n=10){
  m.drum(x,y,z,r*1.25,.6,brass.iron,r*1.25,n);m.drum(x,y+.6,z,r,h-.6,tint,r*.8,n);
  for(let b=y+2.4;b<y+h-1;b+=2.9)m.drum(x,b,z,r*1.1,.24,brass.dull,r*1.1,n);
  if(swell){
    const R=r*1.4,H=Math.min(R*2,h*.34),b=y+h*swell;
    m.drum(x,b,z,r,H*.28,brass.copper,R,n);m.drum(x,b+H*.28,z,R,H*.4,0x8f3a32,R,n);m.drum(x,b+H*.68,z,R,H*.32,brass.copper,r*.7,n);m.drum(x,b+H*.44,z,R*1.04,.2,brass.bright,R*1.04,n)
  }
  m.drum(x,y+h-.9,z,r*.82,.5,brass.dull,r*1.16,n);m.drum(x,y+h-.4,z,r*1.16,.4,brass.iron,r*1.1,n)
}
// A turned form: rings of a given radius and height, joined up.
function lathe(m,x,y,z,rings,tint,n=12){
  for(let i=1;i<rings.length;i++){const [r,a]=rings[i-1],[R,b]=rings[i];m.drum(x,y+a,z,r,b-a,Array.isArray(tint)?tint[(i-1)%tint.length]:tint,R,n)}
}
// A riveted boiler lying along z, or along x, with brass bands. A dial closes its end.
function lying(m,x,y,z,r,long,tint,{across=false,bands=4,face=null,n=12,hour=2}={}){
  const at=(a,b,c)=>across?[x+c,y+b,z-a]:[x+a,y+b,z+c],p=(i,k=1)=>{const a=i*2*Math.PI/n;return [Math.cos(a)*r*k,Math.sin(a)*r*k]},h=long/2;
  for(let i=0;i<n;i++){
    const [a,b]=p(i),[c,d]=p(i+1),k=.82+.24*Math.max(0,Math.sin((i+.5)*2*Math.PI/n));m.quad(at(a,b,-h),at(a,b,h),at(c,d,h),at(c,d,-h),tint,k);
    for(const s of [-1,1]){const [A,B]=p(i,.72),[C2,D]=p(i+1,.72),q=s*(h+r*.28);m.quad(at(a,b,s*h),at(c,d,s*h),at(C2,D,q),at(A,B,q),tint,.9);m.tri(at(0,0,q),at(A,B,q),at(C2,D,q),tint,1)}
    for(let j=0;j<bands;j++){const o=-h+long*(j+.5)/bands,[A,B]=p(i,1.05),[C2,D]=p(i+1,1.05);m.quad(at(A,B,o-.13),at(A,B,o+.13),at(C2,D,o+.13),at(C2,D,o-.13),brass.dull,k*1.1)}
  }
  if(face!=null)for(const s of [1,-1])if(across)dial(m,x+s*(h+r*.28),y,z,r*.6,s,true,hour,face);else if(s>0)dial(m,x,y,z+h+r*.28,r*.6,s,false,hour,face)
}
// A barrel vault of sheet metal over a hall, closed at the ends, with a dial in front.
function vaulted(m,x,y,z,w,d,rise,tint,wall,{face=brass.teal,n=8,hour=2}={}){
  const at=i=>{const a=Math.PI*i/n;return [x+Math.cos(a)*w/2,y+Math.sin(a)*rise]};
  for(let i=0;i<n;i++){
    const [a,b]=at(i),[c,e]=at(i+1);m.as(MAT.roof,()=>m.quad([a,b,z-d/2],[a,b,z+d/2],[c,e,z+d/2],[c,e,z-d/2],i%2?tint:blend(tint,0x241a1a,.16),.8+.05*i));
    for(const s of [-1,1]){m.tri([x,y,z+s*d/2],[a,b,z+s*d/2],[c,e,z+s*d/2],wall);m.beam([a,b,z+s*d/2],[c,e,z+s*d/2],.3,brass.dull)}
    m.beam([a,b+.03,z],[c,e+.03,z],.2,brass.dull)
  }
  const q=Math.min(rise*.42,w*.3);if(face!=null)dial(m,x,y+rise*.46,z+d/2,q,1,false,hour,face)
}
// A flywheel with curved weight on its rim. It turns like a cog.
function flywheel(m,x,y,z,r,{across=false,rate=.7,tint=brass.dull}={}){
  const at=(a,b,c)=>across?[x+c,y+b,z+a]:[x+a,y+b,z+c];
  wheel(m,[x,y,z],across?[0,0,1]:[1,0,0],[0,1,0],rate,()=>{
    const n=14,p=(i,k)=>{const a=i*2*Math.PI/n;return [Math.cos(a)*r*k,Math.sin(a)*r*k]};
    for(let i=0;i<n;i++){const [a,b]=p(i,1),[c,d]=p(i+1,1),[A,B]=p(i,.78),[C2,D]=p(i+1,.78);for(const s of [-.14,.14])m.quad(at(A,B,s),at(a,b,s),at(c,d,s),at(C2,D,s),tint,1);m.quad(at(a,b,-.14),at(c,d,-.14),at(c,d,.14),at(a,b,.14),blend(tint,0x241a12,.35),.9);m.quad(at(A,B,-.14),at(C2,D,-.14),at(C2,D,.14),at(A,B,.14),blend(tint,0x241a12,.35),.7)}
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;m.beam(at(0,0,0),at(Math.cos(a)*r*.8,Math.sin(a)*r*.8,0),r*.11,tint)}
    m.box(x,y-r*.14,z,across?.5:r*.28,r*.28,across?r*.28:.5,brass.bright)
  })
}
// A pipe that climbs, bends over and comes down again `reach` along x.
function hook(m,x,y,z,r,h,reach,drop,tint=brass.copper){
  upright(m,x,y,z,r,h,tint);const n=5,c=x+reach/2,q=Math.abs(reach)/2;let was=[x,y+h,z];
  for(let i=1;i<=n;i++){const a=Math.PI*i/n,now=[c-Math.cos(a)*reach/2,y+h+Math.sin(a)*q,z];m.beam(was,now,r*1.9,tint);was=now}
  m.drum(x+reach,y+h-drop,z,r,drop,tint,r,7);m.drum(x+reach,y+h-drop,z,r*1.4,.22,brass.dull,r*1.4,7)
}
// Gas lamps with a lantern on a scrolled arm.
function gasLamp(m,x,s,post,tint){
  const z=s*2.45;m.box(x,.1,z,.3,.34,.3,post);m.box(x,.4,z,.12,2.5,.12,post);m.box(x,1.9,z,.5,.07,.07,post);m.beam([x,2.3,z],[x,2.78,s*2.05],.08,post);
  m.as(MAT.lamp,()=>m.drum(x,2.14,s*1.98,.11,.38,tint,.2,5));m.drum(x,2.52,s*1.98,.25,.24,post,.04,5)
}
// A steam carriage: a high body, big back wheels and a small boiler at the front.
function steamCarriage(m,x,z,tint){
  m.box(x-.2,.55,z,1.25,.62,.78,tint);m.box(x-.3,1.17,z,.86,.44,.7,brass.iron,tint);m.box(x+.1,.42,z,2,.12,.5,brass.iron);
  m.drum(x+.72,.5,z,.28,.62,brass.copper,.28,6);m.drum(x+.72,1.12,z,.09,.6,brass.iron,.12,5);
  for(const s of [-1,1])for(const [a,r] of [[-.72,.46],[.78,.32]])for(let i=0;i<7;i++){const p=j=>[x+a+Math.cos(j*2*Math.PI/7)*r,.12+r+Math.sin(j*2*Math.PI/7)*r,z+s*.47];m.tri([x+a,.12+r,z+s*.53],p(i),p(i+1),i%2?0x4a3424:brass.dull)}
}
// Clock towers and steeples over the far city. They stay as low as its roofs must.
function farSpires(m,h,cap,X,Z,k){
  const at=Math.abs(Math.sin(X*12.9898+Z*78.233)*43758.5453)%1;if(at>.13||h<3)return;
  const w=(1.5+at*7)*Math.min(k,2.2),top=cap*(.66+at*3),body=Math.max(1,top*.72-h),b=h+body,tint=pickOf(city.farRows,at*7.6);
  m.box(0,h,0,w,body,w,tint);m.box(0,b-.1,0,w*1.22,.3,w*1.22,blend(tint,0x2a1c14,.3));
  const p=box4(0,0,w*1.15,w*1.15);for(let i=0;i<4;i++)m.tri([p[i][0],b+.2,p[i][1]],[p[(i+1)%4][0],b+.2,p[(i+1)%4][1]],[0,top,0],at<.05?0x3c5c64:0x54443c,.8+.07*i);
  // A dull dial, so that it does not glint from far away.
  if(at>.05)for(const s of [-1,1]){const c=b-w*.5,q=w*.27,u=q*.7,v=s*w*.51;m.quad([-q,c,v],[-u,c-u,v],[0,c-q,v],[u,c-u,v],0xb39a72);m.quad([u,c-u,v],[q,c,v],[u,c+u,v],[0,c+q,v],0xb39a72);m.quad([0,c+q,v],[-u,c+u,v],[-q,c,v],[u,c-u,v],0xb39a72)}
}
// A pipe through any points, with a collar at each bend and brass flanges on the way.
function run(m,points,r,tint=brass.copper){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],long=Math.hypot(...sub(b,a)),n=Math.floor(long/3.4);m.beam(a,b,r*1.8,tint);
    for(let j=1;j<=n;j++){const at=t=>add(a,mul(sub(b,a),t)),t=j/(n+1);m.beam(at(t-.12/long),at(t+.12/long),r*2.7,brass.dull)}
    if(i<points.length-1)m.drum(b[0],b[1]-r*1.2,b[2],r*1.25,r*2.4,brass.dull,r*1.25,7)
  }
}
// Pipes up the outside of a building, each bending into its wall, and on many a pair
// of great gears on an axle. They stand at the sides and back, clear of the front.
function plumbing(m,h,seed,rich){
  const r=randomStream(seed*7+13),spots=[[5.4,-4.5],[-5.4,-2.6],[5.45,2.5],[-5.45,3],[-5.4,-4.9],[5.4,-.6]],n=Math.min(h<7?2:rich?4:2,6),from=seed%6;r();
  for(let i=0;i<n;i++){
    const [x,z]=spots[(from+i*(from%2?1:5))%6],k=.17+.25*r(),top=.3+h*(.3+.56*r()),tint=pickOf([brass.copper,0x7a3a34,0x8a5a3a,brass.verdigris,0x4a4240],r()),low=.3+(top-.3)*(.3+.3*r());
    run(m,[[x,.2,z],[x,top,z],[x*.3,top,z*.5]],k,tint);m.drum(x,.2,z,k*1.9,.4,brass.iron,k*1.9,7);
    // A branch leaves it lower down, and one in two has a valve.
    if(top>6)run(m,[[x,low,z],[x*.3,low,z*.5]],k*.8,tint);if(rich&&i%2===0&&top>5)wheelValve(m,x,Math.min(3.4,low),z+k*1.5,k*1.7)
  }
  if(seed%2||h<5)return;
  const s=seed&4?1:-1,R=clamp(h*.085,1.1,2.6),y=.3+Math.max(R+.6,h*(.22+.3*r())),z=-1.1+r(),q=R*.56,a=.7+r()*.8,rate=s*.34;
  m.beam([0,y,z],[s*5.95,y,z],.5,brass.iron);cog(m,s*5.72,y,z,R,brass.dull,{across:true,teeth:rich?16:9,rate});
  const Y=y+Math.sin(a)*(R+q*.9),Z=z+Math.cos(a)*(R+q*.9);m.beam([0,Y,Z],[s*5.95,Y,Z],.34,brass.iron);cog(m,s*5.72,Y,Z,q,brass.copper,{across:true,teeth:rich?9:6,rate:-rate*(rich?16/9:1.5)})
}
// A ledge with a rail around it, held up by brackets.
function gallery(m,x,y,z,w,d,rich){
  m.box(x,y-.16,z,w,.26,d,0x4a3230,0x7a5a42,true);
  for(const t of [.42,.84]){for(const s of [-1,1])m.box(x+s*(w/2-.06),y+t,z,.08,.08,d,brass.dull);m.box(x,y+t,z+d/2-.06,w,.08,.08,brass.dull)}
  const n=rich?6:3;for(let i=0;i<=n;i++){const a=x-w/2+.06+i*(w-.12)/n;m.box(a,y+.1,z+d/2-.06,.1,.82,.1,brass.iron);if(rich&&i%2===0)m.beam([a,y-.2,z+d/2-.1],[a,y-1.1,z+d/2-.75],.14,brass.iron)}
  if(rich)for(const s of [-1,1])for(const t of [-.4,-.1,.2])m.box(x+s*(w/2-.06),y+.1,z+d*t,.1,.82,.1,brass.iron)
}
const hoop=(x,z,r,n=12)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)*2*Math.PI/n;return [x+Math.cos(a)*r,z+Math.sin(a)*r]});
corners.orb=(m,x,y,z,w,d,look)=>{for(const a of [-1,1])for(const b of [-1,1]){const u=x+a*(w/2-.3),v=z+b*(d/2-.3);m.box(u,y,v,.46,.7,.46,look.trim);m.drum(u,y+.7,v,.2,.3,brass.bright,.38,6);m.drum(u,y+1,v,.38,.38,brass.bright,.06,6)}};
// A clock face on a wall that faces `s` along z, or along x.
function dial(m,x,y,z,r,s,across,hour,face=brass.cream){
  const at=(a,b,c)=>across?[x+c*s,y+b,z+a]:[x+a,y+b,z+c*s],n=14,p=i=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)];
  for(let i=0;i<n;i++){const [a,b]=p(i),[c,d]=p(i+1);m.quad(at(a*r,b*r,.12),at(c*r,d*r,.12),at(c*r*1.16,d*r*1.16,.12),at(a*r*1.16,b*r*1.16,.12),brass.bright);m.as(MAT.sign,()=>m.tri(at(0,0,.1),at(a*r,b*r,.1),at(c*r,d*r,.1),face))}
  for(const [t,l,w] of [[hour,.56,.15],[hour*12,.84,.1]])m.beam(at(0,0,.17),at(Math.sin(t)*r*l,Math.cos(t)*r*l,.17),w*r,0x1d1714)
}
// The palette of the smaller works: dark iron, slate blue, copper, rose and cream.
const shade=(look,c,k=.24)=>blend(blend(c,look.wall,k),0x1e1917,.2);
const works={iron:0x3b3a3c,slate:0x364450,copper:0x96563a,rose:0xb07a60,cream:0xd9ccae,bronze:0x5c4632,aged:0x6b4e2e,worn:0x80482f};
// An arched opening with a brass rim, on a wall that faces z.
function arched(m,x,y,z,w,h,{fill=0x6f9a8a,rim=works.aged,n=8,bars=true,thick=.24}={}){
  const R=w/2,b=y+Math.max(0,h-R),p=i=>{const a=Math.PI*i/n;return [x+Math.cos(a)*R,b+Math.sin(a)*Math.min(R,h)]};
  m.as(MAT.sign,()=>{if(b>y)m.quad([x-R,y,z+.05],[x+R,y,z+.05],[x+R,b,z+.05],[x-R,b,z+.05],fill);for(let i=0;i<n;i++){const [a,c]=p(i),[d,e]=p(i+1);m.tri([x,b,z+.05],[a,c,z+.05],[d,e,z+.05],fill)}});
  for(const s of [-1,1])m.box(x+s*R,y,z+.08,thick,b-y,.24,rim);for(let i=0;i<n;i++)m.beam([...p(i),z+.1],[...p(i+1),z+.1],thick,rim);
  if(bars){m.box(x,y,z+.1,.09,h,.08,brass.iron);m.box(x,b,z+.1,w,.09,.08,brass.iron)}
}
// A dome of panels between brass ribs: glass, or sheet metal.
function ribbedDome(m,x,y,z,R,H,look,{glass=null,tint=brass.verdigris,rich=true,lantern=1.2}={}){
  const n=rich?14:10,rows=rich?5:3,at=i=>{const a=i/rows*1.38;return [R*Math.cos(a),H*Math.sin(a)/Math.sin(1.38)]};
  for(let i=0;i<rows;i++){
    const [r,a]=at(i),[q,b]=at(i+1);
    if(glass)prism(m,hoop(x,z,r,n),y+a,b-a,{...look,mat:MAT.curtain,wall:glass,bay:1.1,floor:1.2},{top:hoop(x,z,q,n),roof:null});
    else m.as(MAT.roof,()=>m.drum(x,y+a,z,r,b-a,i%2?blend(tint,0x1c1a1a,.2):tint,q,n));
    if(i)m.drum(x,y+a-.08,z,r*1.02,.18,works.aged,r*1.02,n)
  }
  for(let j=0;j<n;j+=rich?2:3){const g=-(j+.5)*2*Math.PI/n,c=Math.cos(g),t=Math.sin(g);for(let i=0;i<rows;i++){const [r,a]=at(i),[q,b]=at(i+1);m.beam([x+c*r*1.02,y+a,z+t*r*1.02],[x+c*q*1.02,y+b+.03,z+t*q*1.02],.2,works.aged)}}
  const [q,b]=at(rows),k=Math.max(q,.5);m.drum(x,y+b-.1,z,k*1.25,.24,brass.bright,k*1.25,9);m.drum(x,y+b+.1,z,k*.8,lantern*.5,0x8fc0b0,k*.8,8);m.drum(x,y+b+.1+lantern*.5,z,k*1.15,lantern*.5,works.worn,.06,9);return y+b+lantern
}
// A tank of copper plate under a round cap, banded with brass.
function tank(m,x,y,z,r,h,tint,rich){
  const n=rich?12:8;m.drum(x,y,z,r*1.06,.3,brass.iron,r*1.06,n);m.drum(x,y+.3,z,r,Math.max(.3,h-.3),tint,r,n);bowl(m,x,y+h,z,r,r*.9,tint,n);for(let b=y+Math.min(1.2,h*.5);b<y+h;b+=1.9)m.drum(x,b,z,r*1.05,.16,works.aged,r*1.05,n);m.drum(x,y+h+r*.85,z,.16,.5,brass.bright,.05,6)
}
// A slim turret under a pointed cap.
function spire(m,x,y,z,r,h,cap,look,wall,tint,rich){
  const n=rich?8:6;prism(m,hoop(x,z,r,n),y,h,{...look,wall,bay:.9},{roof:null});m.drum(x,y+h-.1,z,r*1.25,.28,works.aged,r*1.3,n);m.as(MAT.roof,()=>m.drum(x,y+h+.16,z,r*1.32,cap*.84,tint,.07,n));m.drum(x,y+h+cap*.78,z,.1,cap*.22,brass.bright,.03,5)
}
// Water that pours over an edge and down the front of a wall.
function cascade(m,x,y,z,w,h){
  const n=5;for(let i=0;i<n;i++){const a=x-w/2+w*i/n,b=a+w/n,t=i%2?0xc9dad6:0xa9c6c6;m.quad([a,y,z-.5],[a,y-.15,z+.2],[b,y-.15,z+.2],[b,y,z-.5],t);m.quad([a,y-h,z+.42],[b,y-h,z+.42],[b,y-.15,z+.2],[a,y-.15,z+.2],t,.96)}
  m.box(x,y-h,z+.35,w+.5,.14,.9,0xdce8e4)
}
// A chimney in stripes of copper and dark iron.
function striped(m,x,y,z,r,h,n=9){
  const k=Math.max(3,Math.round(h/1.1));for(let i=0;i<k;i++)m.drum(x,y+h*i/k,z,r*(1-.16*i/k),h/k,i%2?works.worn:brass.iron,r*(1-.16*(i+1)/k),n);m.drum(x,y+h-.1,z,r,.3,works.aged,r*1.25,n)
}
const ironFoot=(m,look,w,g,d,z,tint)=>{block(m,0,.3,z,w,g,d,{...look,mat:MAT.loft,wall:tint,bay:1.6,floor:1.7},{ground:true});m.box(0,.3+g-.16,z,w+.35,.3,d+.35,works.aged)};
// A pitched roof with its ridge along x, or along z. The ends are closed in `wall`.
function pitched(m,x,y,z,w,d,rise,tint,wall,timber,along,rich){
  const at=(a,b,c)=>along?[x+c,y+b,z+a]:[x+a,y+b,z+c],W=(along?d:w)/2,D=(along?w:d)/2,e=W+.42,o=D+.34,rows=rich?4:2,low=-.34;
  m.as(MAT.roof,()=>{for(const q of [-1,1])for(let i=0;i<rows;i++){
    const a=i/rows,b=(i+1)/rows,A=q*e*(1-a),B=q*e*(1-b),p=low+(rise-low)*a,P=low+(rise-low)*b+.08;
    m.quad(at(A,p,-o),at(A,p,o),at(B,P,o),at(B,P,-o),i%2?blend(tint,0x1c1010,.3):tint,q<0?1.04:.84)
  }});
  for(const c of [-D,D])m.tri(at(-W,0,c),at(W,0,c),at(0,rise*.94,c),wall);
  for(const c of [-o,o])for(const q of [-1,1])m.beam(at(q*e,low,c),at(0,rise+.05,c),.24,timber);
  m.beam(at(0,rise+.08,-o),at(0,rise+.08,o),.26,timber)
}
// A hipped cap that flares at the eaves and ends in a point.
function peaked(m,x,y,z,w,h,tint){
  m.as(MAT.roof,()=>{let a=w,b=y;for(const [k,t] of [[.62,.26],[.4,.3],[.03,.44]]){const p=box4(x,z,a,a),q=box4(x,z,w*k,w*k);for(let i=0;i<4;i++){const j=(i+1)%4;m.quad([p[i][0],b,p[i][1]],[p[j][0],b,p[j][1]],[q[j][0],b+h*t,q[j][1]],[q[i][0],b+h*t,q[i][1]],k===.4?blend(tint,0x1c1010,.3):tint,[.8,1.04,.9,.74][i])}a=w*k;b+=h*t}})
}
// A long orange pennant on a pole. It streams along x.
function pennant(m,x,y,z,h,long,way){
  m.box(x,y,z,.13,h,.13,brass.iron);let was=[x,y+h-.1,0];
  for(let i=1;i<=4;i++){const now=[x+way*long*i/4,y+h-.1+(i%2?.2:-.06),(i%2?.16:-.1)],a=.8-.15*(i-1),b=.8-.15*i;m.quad([was[0],was[1]-a,z+was[2]],[now[0],now[1]-b,z+now[2]],[now[0],now[1],z+now[2]],[was[0],was[1],z+was[2]],i%2?0xc8642c:0xa94f24);m.quad([now[0],now[1]-b,z+now[2]-.03],[was[0],was[1]-a,z+was[2]-.03],[was[0],was[1],z+was[2]-.03],[now[0],now[1],z+now[2]-.03],0xb4582a,.8);was=now}
}
// A beam over the street with something on its rope.
function hoist(m,x,y,z,way,out,drop,lamp){
  const X=x+way*out;m.beam([x,y,z],[X,y,z],.2,0x7a5636);m.beam([x,y-.9,z],[x+way*out*.6,y,z],.14,0x5a3a26);m.box(X-way*.15,y-drop,z,.07,drop,.07,0xb08a54);
  if(lamp){m.box(X-way*.15,y-drop-.1,z,.46,.1,.46,brass.iron);m.as(MAT.lamp,()=>m.box(X-way*.15,y-drop-.56,z,.34,.46,.34,0xffc890))}else m.box(X-way*.15,y-drop-.66,z,.66,.66,.66,0x9a5a34)
}
Object.assign(crowns,{
  // Crowns of the smaller works. Each fills the height it was given.
  ribbed(m,d0,x,y,z,w,d){const R=Math.min(w,d)*.5,T=d0.crown;m.drum(x,y,z,R*1.04,T*.12,shade(d0.look,works.bronze),R*1.04,12);ribbedDome(m,x,y+T*.12,z,R,T*.6,d0.look,{tint:[brass.verdigris,0x3d6a62,works.worn][d0.seed%3],lantern:T*.24})},
  glazed(m,d0,x,y,z,w,d){const R=Math.min(w,d)*.53,T=d0.crown,top=ribbedDome(m,x,y,z,R,T*.66,d0.look,{glass:0x9fc4b8,lantern:T*.16}),q=T*.07;for(const a of [.5,-.6]){const n=10,p=i=>{const b=i*2*Math.PI/n,u=Math.cos(b)*q*1.9;return [x+u*Math.cos(a),top+q*.9+u*Math.sin(a),z+Math.sin(b)*q*1.9]};for(let i=0;i<n;i++)m.beam(p(i),p(i+1),.12,brass.bright)}m.drum(x,top,z,q*.5,q*.9,brass.bright,q*.9,8);m.drum(x,top+q*.9,z,q*.9,q*.9,brass.bright,.05,8)},
  // A wheel as large as the house, in a cradle on the roof.
  greatwheel(m,d0,x,y,z,w,d){
    const T=d0.crown,R=Math.min(w*.47,T*.62),c=y+T-R-.2,k=Math.min(1.6,d*.26);
    for(const s of [-1,1]){for(const a of [-1,1])m.beam([x+a*R*.85,y,z+s*k],[x,c,z+s*k],.42,brass.iron);m.box(x,c-.4,z+s*k,.9,.8,.5,works.aged)}m.beam([x,c,z-k-.4],[x,c,z+k+.4],.5,brass.bright);
    for(const s of [-.7,.7])flywheel(m,x,c,z+s*k,R,{rate:.28,tint:s>0?works.bronze:brass.iron});cog(m,x,c,z+k+.35,R*.46,brass.bright,{teeth:14,back:false,rate:.28});
    m.box(x,y,z,w*.9,Math.min(.7,T*.1),d*.8,brass.iron,works.bronze)
  },
  // Three pointed turrets on a stepped keep.
  spires(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,wall=shade(look,works.slate),tint=blend(0x5a4a44,works.worn,.25);block(m,x,y,z,w*.62,T*.3,d*.6,{...look,wall});m.box(x,y+T*.3,z,w*.66,.2,d*.64,works.aged);
    [[0,0,.5,.5],[-.34,.2,.3,.36],[.35,-.16,.38,.4]].forEach(([a,b,t,c],i)=>spire(m,x+a*w*(seed%2?1:-1),y+(i?0:T*.3),z+b*d,Math.min(1.1,w*.13)*(i?.85:1),T*(i?t:.3),T*(i?c:.4),look,wall,tint,true));
  },
  // A steep gable to the street, with a finial at each end and a small round light.
  steep(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,tint=blend([0x33505c,0x3a3c44,0x4a3030][seed%3],look.roof,.12),wall=d0.type==='villa'?shade(look,works.cream):look.wall,rise=T*.8;
    pitched(m,x,y,z,w,d,rise,tint,wall,0x3a2a22,false,true);porthole(m,x,y+rise*.36,z+d/2,Math.min(.95,rise*.17));for(const s of [-1,1])m.drum(x,y+rise,z+s*(d/2+.2),.2,T*.2,brass.bright,.04,6);
    const c=x+(seed%2?1:-1)*w*.3;m.box(c,y+rise*.2,z-d*.22,.8,rise*.72,.8,shade(look,0x6a4038));furnace(m,c,y+rise*.9,z-d*.22,.3,Math.max(1.4,T*.24),works.worn,0,8);m.flue??=[c,y+rise*.9+Math.max(1.4,T*.24),z-d*.22]
  },
  // A slate spire over a clock stage, with a small gable on each side.
  slate(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,tint=blend(0x34444e,look.roof,.12),b=T*.26,u=Math.min(w,d);m.box(x,y-.1,z,w+.5,.3,d+.5,works.aged);block(m,x,y,z,w*.94,b,d*.94,look,{roof:null});
    for(const [s,across] of [[1,false],[-1,false],[1,true],[-1,true]])dial(m,across?x+s*w*.47:x,y+b*.5,across?z:z+s*d*.47,Math.min(b*.38,u*.26),s,across,1+seed%10);
    m.box(x,y+b-.06,z,w+.5,.26,d+.5,works.aged);peaked(m,x,y+b+.2,z,u+.7,T*.62,tint);m.drum(x,y+b+T*.6,z,.13,T*.14,brass.bright,.03,5)
  },
  // A shallow copper lid behind a railing, with a second drum standing out of it.
  lid(m,d0,x,y,z,w,d){
    const T=d0.crown,R=Math.min(w,d)*.5,n=12,tint=shade(d0.look,works.copper,.15),s=d0.seed%2?1:-1;m.drum(x,y,z,R*1.34,.25,brass.iron,R*1.34,n);
    for(let i=0;i<n;i++){const p=(j,h)=>{const a=j*2*Math.PI/n;return [x+Math.cos(a)*R*1.3,y+h,z+Math.sin(a)*R*1.3]};m.beam(p(i,.2),p(i,1),.09,brass.iron);m.beam(p(i,1),p(i+1,1),.09,works.aged)}
    m.drum(x,y+.2,z,R,T*.16,tint,R,n);m.as(MAT.roof,()=>m.drum(x,y+.2+T*.16,z,R*1.06,T*.2,tint,R*.25,n));
    const q=R*.4,X=x+s*R*.5,Z=z-R*.3;m.drum(X,y,Z,q,T*.66,tint,q,10);for(const t of [.3,.6])m.drum(X,y+T*t,Z,q*1.08,.18,works.aged,q*1.08,10);bowl(m,X,y+T*.66,Z,q,q*.5,works.worn,10);
    for(const a of [0,.5])m.drum(x-s*R*(.2+a*.5),y+T*.2,z-R*.35,.14,T*(.5+a*.3),brass.iron,.14,6);m.flue??=[x-s*R*.45,y+T*.85,z-R*.35]
  },
  // A barrel vault with one great round window in front.
  drumroof(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,rise=Math.min(T*.72,w*.55),tint=blend(0x3c4c56,look.roof,.14);vaulted(m,x,y,z,w*.98,d*.98,rise,tint,shade(look,works.cream),{face:null,n:10});
    const q=Math.min(rise*.4,w*.26),c=y+rise*.45;dial(m,x,c,z+d*.5,q,1,false,0,0x7fb0a0);for(const a of [-.5,0,.5])m.box(x+a*q,c-q*Math.sqrt(1-a*a),z+d*.5+.14,.1,2*q*Math.sqrt(1-a*a),.1,brass.iron);m.box(x,c-.05,z+d*.5+.14,q*2,.1,.1,brass.iron);
    const k=Math.min(.75,w*.1),X=x+(seed%2?1:-1)*w*.18,b=y+rise*.86,H=T-(b-y);m.drum(X,b,z-d*.12,k*.7,H*.4,brass.iron,k*.6,10);m.drum(X,b+H*.4,z-d*.12,k*.6,H*.45,works.worn,k*1.25,10);m.drum(X,b+H*.85,z-d*.12,k*1.35,H*.12,works.aged,k*1.35,10);m.flue??=[X,b+H,z-d*.12]
  },
  // Patched canvas over a ridge pole, with guy ropes, a stovepipe and a flag.
  canvas(m,d0,x,y,z,w,d){
    const T=d0.crown,{seed}=d0,rise=T*.72,tint=[0x4a4038,0x5a4634,0x3f3c3a][seed%3],n=6,e=w/2+.5;
    for(const q of [-1,1])for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,Z=t=>z-d/2-.3+(d+.6)*t,sag=t=>-.35*Math.sin(Math.PI*t)*Math.min(1,T/5),c=(i+seed)%4===1?blend(tint,0x9a5a3a,.35):i%2?tint:blend(tint,0x1c1614,.18);
      m.quad([x,y+rise+sag(a),Z(a)],[x+q*e*.55,y+rise*.36+sag(a),Z(a)],[x+q*e*.55,y+rise*.36+sag(b),Z(b)],[x,y+rise+sag(b),Z(b)],c,q<0?1.05:.82);m.quad([x+q*e*.55,y+rise*.36+sag(a),Z(a)],[x+q*e,y-.35,Z(a)],[x+q*e,y-.35,Z(b)],[x+q*e*.55,y+rise*.36+sag(b),Z(b)],c,q<0?.96:.76)}
    for(const s of [-1,1]){const Z=z+s*d/2;m.tri([x-e*.55,y+rise*.36,Z],[x+e*.55,y+rise*.36,Z],[x,y+rise,Z],blend(tint,works.bronze,.4));m.quad([x-e+.3,y,Z],[x+e-.3,y,Z],[x+e*.55,y+rise*.36,Z],[x-e*.55,y+rise*.36,Z],blend(tint,works.bronze,.4))}
    porthole(m,x,y+rise*.44,z+d/2+.02,Math.min(.8,rise*.2));pennant(m,x,y+rise-.1,z+d/2-.2,T*.27,1.7,1);const c=x+(seed%2?1:-1)*w*.3;m.drum(c,y,z-d*.2,.3,T*.82,works.worn,.3,8);m.drum(c,y+T*.82,z-d*.2,.46,.4,brass.iron,.34,8);m.flue??=[c,y+T*.9,z-d*.2]
  },
  // A row of striped chimneys behind a gabled attic.
  flues(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,s=seed%2?1:-1,q=Math.min(.55,w*.065);parapet(m,x,y,z,w,d,works.aged);block(m,x-s*w*.12,y,z+d*.1,w*.4,T*.34,d*.5,look);dial(m,x-s*w*.12,y+T*.19,z+d*.35,Math.min(T*.11,w*.13),1,false,1+seed%9);m.box(x-s*w*.12,y+T*.34,z+d*.1,w*.45,.22,d*.55,works.aged);
    [.7,1,.9,.8].forEach((t,i)=>striped(m,x+s*w*(.42-.16*i*(i>2?1.65:1)),y,z-d*.3,q,T*t));m.flue??=[x+s*w*.26,y+T+.2,z-d*.3]
  },
  // A cone of shingles with a copper pipe that bends out of it.
  cone(m,d0,x,y,z,w,d){
    const T=d0.crown,R=Math.min(w,d)*.72,tint=blend(0x8a7466,d0.look.roof,.2),s=d0.seed%2?1:-1;m.drum(x,y-.1,z,R*1.1,.3,works.aged,R*1.14,12);
    m.as(MAT.roof,()=>{for(let i=0;i<5;i++)m.drum(x,y+.2+T*.15*i,z,R*1.16*(1-i/5)+.06,T*.15,i%2?blend(tint,0x2a1c18,.25):tint,R*1.16*(1-(i+1)/5)+.05,12)});m.drum(x,y+T*.9,z,.12,T*.1,brass.bright,.03,5);hook(m,x-s*R*.55,y,z-R*.3,.24,T*.5,-s*Math.min(1.5,R*.6),T*.3)
  },
  // A great brass cog on the corner of the parapet, and a lamp over the street.
  greatcog(m,d0,x,y,z,w,d){
    const T=d0.crown,{look,seed}=d0,s=seed%2?1:-1,R=Math.min(T*.44,w*.27);cornice(m,x,y+.15,z,w,d,works.aged,.5,.3);parapet(m,x,y,z,w,d,look.trim,.6);
    const X=x+s*(w/2-R*.95),c=y+R*.96,Z=z+d/2-.3;m.box(X,y,Z-.5,.5,R,.5,brass.iron);cog(m,X,c,Z+.1,R,brass.bright,{teeth:16,thick:.5,rate:s*.3});dial(m,X,c,Z+.36,R*.42,1,false,3+seed%5);
    for(const a of [.3,.12])m.box(x-s*w*a,y,z-d*.25,.7,T*(.6+a),.7,shade(look,0x6a4038));m.drum(x-s*w*.3,y+T*.9,z-d*.25,.24,T*.1,works.worn,.3,7);m.flue??=[x-s*w*.3,y+T,z-d*.25]
  },
  // The last house of a rookery, and a lookout beside it that flies a pennant.
  lookout(m,{scale:s,seed,look},x,y,z,w,d){
    const way=seed%2?1:-1,timber=0x3e261a,tint=rookeryRoof(look,seed),W=w*.66,D=d*.86,t=2.4*s,X=x-way*w*.16;
    m.box(x,y-.05,z,w+.5,.3,d+.5,0x6a4830,timber);
    block(m,X,y+.25,z,W,t,D,{...look,mat:MAT.punched,wall:blend(0xb98440,look.wall,.25)},{roof:null});for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*W/2,y+.25,z+c*D/2,.26,t,.26,timber);
    pitched(m,X,y+.25+t,z,W,D,2.1*s,tint,0x7a5030,timber,true,true);
    const u=x+way*w*.36,v=z+d*.1,q=1.7*Math.max(.8,s),H=4*s;m.box(u,y+.25,v,q,H,q,0xd8ccb0);m.box(u,y+.25+H*.55,v,q+.08,H*.24,q*.5,0x35291f);m.box(u,y+.25+H*.55,v,q*.5,H*.24,q+.08,0x35291f);
    for(const a of [-1,1])for(const c of [-1,1])m.box(u+a*q/2,y+.25,v+c*q/2,.2,H,.2,timber);m.box(u,y+.15+H,v,q+.5,.2,q+.5,timber);peaked(m,u,y+.35+H,v,q+.9,3*s,tint);pennant(m,u,y+2.9*s+H,v,2.5*s,2.9,-way);
    hoist(m,u,y+H*.5,v+q*.6,way,clamp(6.3-way*u,.5,2),1.5*s,true);
    const c=X-way*W*.3;m.drum(c,y+t,z-D*.25,.26,3*s,brass.iron,.26,7);m.drum(c,y+t+3*s,z-D*.25,.4,.3,brass.iron,.34,7);m.flue??=[c,y+t+3.4*s,z-D*.25]
  },
  // A steep roof of red tiles, with dormers and chimney pots.
  tiles(m,{scale:s,look,seed},x,y,z,w,d){
    const tint=blend([0x6a262e,0x28687e,0x7e3a30,0x5c2330,0x2a5a74,0x4c3c46][seed%6],look.roof,.14),h=4.4*s;
    cornice(m,x,y+.1,z,w,d,brass.dull,.4,.3);tiled(m,x,y,z,w,d,h,tint);m.box(x,y+h,z,w*.58,.2,.22,brass.dull);
    // Dormers look out over the front and both sides.
    const u=Math.min(1.5,w*.24),v=1.7*s;
    for(const a of w>6?[-.22,.22]:[0]){m.box(x+w*a,y+h*.14,z+d*.37,u,v,d*.2,look.wall);m.box(x+w*a,y+h*.14+v*.22,z+d*.471,u*.6,v*.56,.06,0x5d8878);m.as(MAT.roof,()=>{for(const q of [-1,1])m.quad([x+w*a,y+h*.14+v*1.42,z+d*.49],[x+w*a+q*u*.68,y+h*.14+v*.94,z+d*.49],[x+w*a+q*u*.68,y+h*.14+v*.94,z+d*.22],[x+w*a,y+h*.14+v*1.42,z+d*.22],tint,q<0?1.06:.8)});m.tri([x+w*a-u*.5,y+h*.14+v,z+d*.472],[x+w*a+u*.5,y+h*.14+v,z+d*.472],[x+w*a,y+h*.14+v*1.38,z+d*.472],look.trim)}
    for(const q of [-1,1])porthole(m,x+q*w*.4,y+h*.34,z-d*.06,Math.min(.62,w*.1)*Math.max(.8,s),q,true);
    // Two pots of different heights, and a pipe that bends over.
    const r=Math.min(.62,w*.09)*Math.max(.8,s);
    m.box(x-w*.2,y+h*.5,z-d*.2,r*2.6,h*.5+.5*s,r*2.6,blend(look.wall,0x3a2226,.35));furnace(m,x-w*.2,y+h+.5*s,z-d*.2,r,2*s,brass.iron,0,8);m.drum(x+w*.17,y+h*.7,z-d*.16,r*.7,h*.3+1.5*s,brass.copper,r*.7,8);m.drum(x+w*.17,y+h+1.5*s,z-d*.16,r,.3*s,brass.iron,r*1.1,8);m.flue??=[x-w*.2,y+h+2.5*s,z-d*.2]
  },
  // A barrel vault in copper or verdigris with a great dial, and a flue behind.
  vault(m,{scale:s,look,seed},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,brass.dull,.4,.3);vaulted(m,x,y,z,w*.94,d*.94,4.1*s,tint,look.wall,{hour:1+seed%9});
    for(const a of [-1,1])for(const b of [-1,1])lathe(m,x+a*(w/2-.35),y,z+b*(d/2-.35),[[.26,0],[.26,.7*s],[.46,1*s],[.46,1.3*s],[.06,2.1*s]],[look.trim,brass.dull,brass.bright,brass.bright],7);
    const r=Math.min(.55,w*.08)*Math.max(.8,s);furnace(m,x+w*.2,y+2.4*s,z-d*.28,r,4*s,brass.copper,0,8);m.flue??=[x+w*.2,y+6.4*s,z-d*.28]
  },
  // A boiler lying on the roof like a locomotive, with a smaller one beside it.
  engine(m,{scale:s,look,seed},x,y,z,w,d){
    parapet(m,x,y,z,w,d,look.trim);const q=Math.min(w*.27,d*.27,1.9*s),c=y+.7*s+q,a=x-w*.14,long=d*.66,skin=[0x9a5238,0x2f6e84,0x7a3034][seed%3];
    for(const t of [-.3,.3]){m.box(a,y,z+long*t,q*1.7,.7*s+q*.3,.5,brass.iron);}
    lying(m,a,c,z,q,long,skin,{face:brass.teal,hour:1+seed%10});
    const X=x+w*.31,R=Math.min(q*.46,w*.14);m.box(X,y,z-d*.05,R*1.5,.5*s,long*.6,brass.iron);lying(m,X,y+.5*s+R,z-d*.05,R,long*.62,brass.copper,{bands:3,n:9});
    m.beam([X,y+.6*s+R*1.8,z],[a,c+q*.5,z],.3*s,brass.copper);
    const top=y+7.9*s,b=c+q*.8;m.drum(a,b,z-long*.3,q*.34,top-b,brass.iron,q*.27,9);m.drum(a,top-.5*s,z-long*.3,q*.3,.5*s,brass.dull,q*.46,9);lathe(m,a,c+q*.86,z+long*.12,[[q*.34,0],[q*.34,.5*s],[q*.26,.8*s],[.05,1*s]],brass.bright,9);m.flue??=[a,top,z-long*.3]
  },
  // A great copper dome under a lantern of columns, with pipes curling over it.
  cupola(m,{scale:s,look,seed},x,y,z,w,d){
    cornice(m,x,y+.1,z,w,d,brass.dull,.45,.3);const R=Math.min(w*.43,d*.43,3.5*s+.4),g=i=>i*s,gold=blend([0xa06a34,0x8f5430,0xa87a42][seed%3],look.wall,.12);
    m.drum(x,y,z,R*1.02,g(.9),look.wall,R*1.02,12);m.drum(x,y+g(.9),z,R*1.1,g(.24),brass.dull,R*1.1,12);
    m.as(MAT.roof,()=>lathe(m,x,y,z,[[R,g(1.1)],[R*.96,g(2)],[R*.8,g(3)],[R*.56,g(3.8)],[R*.34,g(4.2)]],[gold,blend(gold,0x241a1a,.14)]));
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.3,c=Math.cos(a),q=Math.sin(a);m.beam([x+c*R,y+g(1.1),z+q*R],[x+c*R*.83,y+g(3),z+q*R*.83],.16*s,brass.bright);m.beam([x+c*R*.83,y+g(3),z+q*R*.83],[x+c*R*.36,y+g(4.25),z+q*R*.36],.16*s,brass.bright)}
    const u=R*.36;m.drum(x,y+g(4.2),z,u*1.25,g(.3),brass.dull,u*1.25,8);m.drum(x,y+g(4.5),z,u*.5,g(1.7),0x2e2420,u*.5,6);for(let i=0;i<6;i++){const a=i*Math.PI/3;m.drum(x+Math.cos(a)*u,y+g(4.5),z+Math.sin(a)*u,.13*s,g(1.7),brass.bright,.13*s,5)}
    m.drum(x,y+g(6.2),z,u*1.35,g(.26),brass.dull,u*1.35,8);lathe(m,x,y,z,[[u*1.2,g(6.46)],[u*.95,g(7.1)],[u*.3,g(7.6)],[.1*s,g(7.9)],[.24*s,g(8.2)],[.05,g(9.8)]],[gold,gold,brass.bright,brass.bright,brass.bright],8);
    const e=w/2-.3;hook(m,x+e,y,z+d*.22,.2*s,g(3.4),-Math.max(.8,e-R*.62),g(.8));upright(m,x-e,y,z+d*.16,.16*s,g(2.3),brass.copper);m.beam([x-e,y+g(2.3),z+d*.16],[x-R*.85,y+g(2.3),z+d*.08],.3*s,brass.copper);
    furnace(m,x-e,y,z-d*.36,.34*Math.max(.8,s),g(7),brass.copper,0,7);m.flue??=[x-e,y+g(7.1),z-d*.36]
  },
  // A tall clock stage under a steep slate spire, with a pinnacle at each corner.
  belfry(m,{scale:s,look,seed},x,y,z,w,d){
    cornice(m,x,y+.1,z,w,d,look.trim,.4,.25);const u=Math.min(w*.62,d*.62,4.6*s+.4),h=4.6*s,b=y+h,slate=[0x46535a,0x54443e,0x2f5a68][seed%3],hour=1+seed%11;
    m.box(x,y,z,u*1.2,.7*s,u*1.2,look.trim);m.box(x,y+.7*s,z,u,h-.7*s,u,look.wall);for(const a of [-1,1])for(const c of [-1,1]){m.box(x+a*u/2,y,z+c*u/2,.36*s,h,.36*s,look.trim);lathe(m,x+a*u/2,b,z+c*u/2,[[.3*s,0],[.3*s,.9*s],[.44*s,.9*s],[.03,3*s]],[look.trim,look.trim,slate],6)}
    for(const a of [-1,1]){dial(m,x,y+h*.58,z+a*u/2,u*.32,a,false,hour);dial(m,x+a*u/2,y+h*.58,z,u*.32,a,true,hour)}
    cornice(m,x,b+.1,z,u,u,brass.dull,.3,.22);const p=box4(x,z,u*1.06,u*1.06),q=box4(x,z,u*.5,u*.5),k=b+3*s,top=b+8.2*s;
    m.as(MAT.roof,()=>{for(let i=0;i<4;i++){const j=(i+1)%4,c=.78+.08*i;m.quad([p[i][0],b+.1,p[i][1]],[p[j][0],b+.1,p[j][1]],[q[j][0],k,q[j][1]],[q[i][0],k,q[i][1]],slate,c);m.tri([q[i][0],k,q[i][1]],[q[j][0],k,q[j][1]],[x,top,z],blend(slate,0x241a1a,.16),c)}});
    m.drum(x,top-.4*s,z,.16*s,.5*s,brass.bright,.16*s,6);m.drum(x,top,z,.06*s,1.1*s,brass.bright,.03,5)
  },
  // Copper bulbs and a glass lantern, one over the other.
  retort(m,{scale:s,look},x,y,z,w,d,tint){
    parapet(m,x,y,z,w,d,look.trim);const R=Math.min(w,d)*.3,g=i=>i*s;
    lathe(m,x,y,z,[[R*1.15,0],[R*1.15,g(.5)],[R*.62,g(.5)],[R*.72,g(1)],[R*1.05,g(1.9)],[R*1.02,g(2.5)],[R*.6,g(3.2)]],[brass.iron,brass.iron,brass.dull,brass.copper,brass.bright,brass.copper]);
    m.as(MAT.sign,()=>m.drum(x,y+g(3.2),z,R*.58,g(1.7),brass.teal,R*.58,12));for(let i=0;i<6;i++){const a=i*Math.PI/3;m.box(x+Math.cos(a)*R*.6,y+g(3.2),z+Math.sin(a)*R*.6,.16,g(1.7),.16,brass.dull)}
    lathe(m,x,y,z,[[R*.95,g(4.9)],[R*.95,g(5.1)],[R*.45,g(5.1)],[R*.78,g(5.8)],[R*.78,g(6.3)],[R*.4,g(7.2)],[R*.14,g(8.2)],[R*.14,g(8.8)],[R*.24,g(9)],[.04,g(10.2)]],[brass.dull,brass.dull,tint,tint,brass.copper,brass.copper,brass.dull,brass.bright,brass.bright]);
    for(const q of [-1,1]){m.beam([x+q*R*.9,y+g(2.2),z],[x+q*w*.42,y+g(2.2),z],.3*s,brass.copper);upright(m,x+q*w*.42,y,z,.18*s,g(2.2),brass.copper)}
  },
  // A swelling dome between four pinnacles.
  minarets(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.4,.3);const R=Math.min(w*.36,d*.36,3.1*s+.3),g=i=>i*s;
    m.drum(x,y,z,R*.92,g(1.3),look.wall,R*.92,12);for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;m.box(x+Math.cos(a)*R*.9,y+g(.3),z+Math.sin(a)*R*.9,.5,g(.75),.5,brass.teal)}
    m.drum(x,y+g(1.3),z,R*1.02,g(.25),brass.dull,R*1.02,12);m.as(MAT.roof,()=>lathe(m,x,y,z,[[R*.9,g(1.55)],[R*1.04,g(2.3)],[R*1.02,g(3.1)],[R*.78,g(4.2)],[R*.42,g(5.1)],[R*.12,g(6)]],[tint,blend(tint,0x241a1a,.14)]));
    lathe(m,x,y,z,[[R*.12,g(6)],[R*.2,g(6.4)],[R*.2,g(6.7)],[.05,g(7.4)],[.03,g(9.4)]],brass.bright,7);
    for(const a of [-1,1])for(const b of [-1,1])lathe(m,x+a*(w/2-.5),y,z+b*(d/2-.5),[[.42*s,0],[.34*s,g(2.9)],[.56*s,g(3)],[.56*s,g(3.3)],[.36*s,g(3.4)],[.52*s,g(4)],[.34*s,g(4.7)],[.04,g(6)]],[look.trim,brass.dull,brass.dull,brass.dull,tint,tint,tint],8)
  },
  // A red pressure vessel on legs, with a tall pipe out of the top.
  vessel(m,{scale:s,look},x,y,z,w,d){
    parapet(m,x,y,z,w,d,look.trim);const R=Math.min(w,d)*.27,b=y+1.2*s,red=0x8f3430,n=11;
    for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2;m.beam([x+Math.cos(a)*R*1.15,y,z+Math.sin(a)*R*1.15],[x+Math.cos(a)*R*.75,b+.5*s,z+Math.sin(a)*R*.75],.24,brass.iron)}
    m.drum(x,b-.4*s,z,R*.35,.8*s,brass.copper,R*.8,n);m.drum(x,b+.4*s,z,R*.8,.6*s,red,R,n);m.drum(x,b+s,z,R,1.3*s,red,R,n);m.drum(x,b+2.3*s,z,R,.7*s,brass.copper,R*.62,n);m.drum(x,b+3*s,z,R*.62,.4*s,brass.copper,R*.3,n);
    for(const t of [1,2.16])m.drum(x,b+t*s,z,R*1.05,.18,brass.bright,R*1.05,n);porthole(m,x,b+1.65*s,z+R*.97,Math.min(.5*s,R*.34));
    m.drum(x,b+3.2*s,z,R*.26,3.2*s,brass.iron,R*.22,8);m.drum(x,b+4.6*s,z,R*.32,.2,brass.dull,R*.32,8);m.drum(x,b+6.4*s,z,R*.24,.4*s,brass.dull,R*.4,8);m.flue??=[x,b+6.8*s,z];
    // A pipe comes out of its side, bends and goes back through the roof.
    const X=x+R*1.5;m.beam([x+R*.9,b+2*s,z],[X,b+2*s,z],.34*s,brass.copper);upright(m,X,y,z,.2*s,b+2*s-y,brass.copper)
  },
  // A square tower with a dial on every side, under a copper roof.
  clock(m,{scale:s,look,seed},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);
    const u=Math.min(w,d,7.6)*.56,h=5.2*s,b=y+h,hour=(seed%12)/12*2*Math.PI;
    m.box(x,y,z,u*1.24,.9*s,u*1.24,look.trim);m.box(x,y+.9*s,z,u,h-.9*s,u,look.wall);
    for(const a of [-1,1])for(const c of [-1,1])m.box(x+a*u/2,y,z+c*u/2,.34*s,h,.34*s,look.trim);
    for(const a of [-1,1]){dial(m,x,y+h*.6,z+a*u/2,u*.36,a,false,hour);dial(m,x+a*u/2,y+h*.6,z,u*.36,a,true,hour)}
    cornice(m,x,b+.1,z,u,u,brass.bright,.34,.24);
    const p=box4(x,z,u*1.1,u*1.1),top=b+5*s;m.as(MAT.roof,()=>{for(let i=0;i<4;i++)m.tri([p[i][0],b+.1,p[i][1]],[p[(i+1)%4][0],b+.1,p[(i+1)%4][1]],[x,top,z],tint,.8+.06*i)});
    m.drum(x,top-.7*s,z,.3*s,.5*s,brass.bright,.3*s,6);m.drum(x,top-.2*s,z,.1*s,2.1*s,brass.bright,.03,5)
  },
  // Chimneys in a row, strapped with brass.
  stacks(m,{scale:s,look,seed},x,y,z,w,d){
    parapet(m,x,y,z,w,d,look.trim);
    const n=w>6?3:2,r=Math.min(.78,w*.09)*Math.max(.8,s);
    for(let i=0;i<n;i++){
      const a=x+(i-(n-1)/2)*w*.27,c=z-d*.2,h=(4.4+((seed+i*7)%5)*.38)*s;
      m.box(a,y,c,r*2.7,.9*s,r*2.7,look.wall);m.drum(a,y+.9*s,c,r,h-.9*s,i%2?brass.iron:look.wall,r*.76,9);
      m.drum(a,y+h*.55,c,r*1.02,.22,brass.dull,r*1.02,9);m.drum(a,y+h-.34*s,c,r*.78,.4*s,brass.iron,r*1.1,9)
    }
    m.drum(x+w*.2,y,z+d*.22,Math.min(w,d)*.13,1.1*s,brass.copper,undefined,9);bowl(m,x+w*.2,y+1.1*s,z+d*.22,Math.min(w,d)*.13,.8*s,brass.copper,9);
    m.beam([x-w*.3,y+.5,z+d*.22],[x+w*.2,y+.5,z+d*.22],.26,brass.copper)
  },
  // A brass globe inside tilted rings.
  orrery(m,{scale:s,look},x,y,z,w,d,tint){
    cornice(m,x,y+.1,z,w,d,look.trim,.36,.2);
    const r=Math.min(w,d)*.3,g=Math.min(1.5*s,r*.8),c=y+1.8*s+g*1.9;
    m.drum(x,y,z,r*1.2,.9*s,look.wall,r*1.2,10);m.drum(x,y+.9*s,z,r*1.24,.24,brass.bright,r*1.24,10);m.drum(x,y+.9*s,z,.5*s,1.2*s,brass.dull,.24*s,7);
    m.drum(x,c-g,z,g*.3,g*.6,tint,g*.9,9);m.drum(x,c-g*.4,z,g*.9,g*.8,tint,g*.9,9);m.drum(x,c+g*.4,z,g*.9,g*.6,tint,g*.2,9);
    for(const [tilt,k] of [[.5,1.75],[-.75,1.45]]){const n=14,p=i=>{const a=i*2*Math.PI/n,u=Math.cos(a)*g*k;return [x+u*Math.cos(tilt),c+u*Math.sin(tilt),z+Math.sin(a)*g*k]};for(let i=0;i<n;i++)m.beam(p(i),p(i+1),.15*s,brass.bright)}
    m.drum(x,c+g*.9,z,.1*s,1.3*s,brass.bright,.03,5)
  }
});
const rookeryRoof=(look,seed)=>blend([0x3a1f1c,0x47271e,0x351d24,0x552f22][seed%4],look.roof,.1);
Object.assign(shapes,{
  // A domed hall with an arched portal between corner pavilions.
  observatory(m,h,design,r,rich){
    const {look}=design,iron=shade(look,works.iron),pale=shade(look,[0x6c6f70,works.bronze,works.cream][design.seed%3],.35),w=7.4,z=-.25,p=h*(.6+.12*r());
    block(m,0,.3,z,w,h,w+.6,{...look,wall:pale},{ground:true});block(m,0,.3,z,10.4,p*.8,6.6,{...look,wall:pale},{ground:true});m.box(0,.3+p*.8,z,10.7,.28,6.9,works.aged);m.box(0,.1+h,z,w+.5,.34,w+1.1,works.aged);
    for(const a of [-1,1])for(const c of [-1,1]){const x=a*4.35,Z=z+c*3.7;block(m,x,.3,Z,2.1,p,2.1,{...look,wall:iron});m.box(x,.3+p,Z,2.5,.3,2.5,works.aged);bowl(m,x,.6+p,Z,.95,Math.min(1.1,h*.14),brass.verdigris,8);if(rich)for(const q of [-.8,.8])m.box(x+q,.3,Z+c*1.08,.24,p,.16,works.aged)}
    const H=Math.min(h*.86,8.5);block(m,0,.3,4,4.8,H,2.1,{...look,wall:iron},{ground:true});arched(m,0,.3,5.05,3.5,H*.86,{fill:0x527a70,thick:.34});for(const a of [-2.25,2.25]){m.drum(a,.3,5,.27,H,works.aged,.24,8);m.drum(a,.3+H,5,.34,.5,brass.bright,.06,7)}m.box(0,.3+H,4,5.1,.3,2.4,works.aged);
    roofTop(m,design,0,.3+h,z,w,w,r,rich);return {x:0,z:5.05,h:H}
  },
  // A round arcade of iron and glass, made for a dome.
  conservatory(m,h,design,r,rich){
    const {look}=design,n=rich?16:10,R=4.75,iron=shade(look,works.iron),z=-.1,g=Math.min(1.1,h*.16);m.drum(0,.3,z,R*1.06,g,iron,R*1.06,n);
    prism(m,hoop(0,z,R,n),.3+g,h-g,{...look,mat:MAT.curtain,wall:blend(0x86ab9e,look.wall,.3),bay:1.1,floor:1.5});for(let i=0;i<n;i++){const a=-(i+.5)*2*Math.PI/n;m.box(Math.cos(a)*R,.3,z+Math.sin(a)*R,.36,h,.36,iron)}
    for(const t of h>12?[.34,.67,.985]:[.97])m.drum(0,.3+h*t-.2,z,R*1.07,.32,works.aged,R*1.07,n);
    const H=Math.min(h*.8,7);block(m,0,.3,4.05,3.9,H,2,{...look,wall:iron},{ground:true});const q=Math.min(1.5,H*.25);dial(m,0,.3+H-q*.55,5.05,q,1,false,1+r()*9);for(const a of [-1.8,1.8])m.drum(a,.3,4.95,.22,H,works.aged,.2,7);
    for(const s of [-1,1])if(rich)tree(m,s*4.6,3.9,.5,true,.3);roofTop(m,design,0,.3+h,z,R*1.6,R*1.6,r,rich);return {x:0,z:5.05,h:H*.55}
  },
  // A pump house that water pours out of, with brass pipes around it.
  wheelhouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,iron=shade(look,works.iron),H=h*.56;ironFoot(m,look,10.8,Math.max(1.6,H),9.5,.25,shade(look,works.slate));
    block(m,0,.3+H,-.3,9,h-H,7.6,{...look,wall:shade(look,works.bronze)});m.box(0,.1+h,-.3,9.4,.3,8,works.aged);for(const a of [-4.3,4.3])for(const c of [-3.9,3.3])m.box(a,.3+H,c,.4,h-H,.4,iron);
    cascade(m,s*3.9,.3+H,5.1,2.5,H-.15);run(m,[[-s*4.9,.3,3.9],[-s*4.9,.3+H+Math.min(1.6,h*.2),3.9],[-s*2.2,.3+H+Math.min(1.6,h*.2),3.9],[-s*2.2,.3+H+.1,3.2]],.34,brass.bright);if(rich){wheelValve(m,-s*4.9,.3+H*.6,4.4,.5);cog(m,-s*5.5,.3+h*.55,-1,Math.min(1.9,h*.16),works.worn,{across:true,rate:.4})}
    for(let i=0;i<(rich?3:1);i++)tank(m,s*(1.6+i*1.35),.3+H,4,.5,Math.min(1.1,h*.14),works.worn,false);
    roofTop(m,design,0,.3+h,-.3,8.8,7.4,r,rich);return {x:-s*.6,z:5.05,h:H}
  },
  // Engines on a long plinth of arches, two flywheels in front and two stacks behind.
  engineworks(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,navy=shade(look,0x2e3a48,.16),g=Math.max(1.8,h*.38),H=h-g;block(m,0,.3,.2,11,g,9.6,{...look,wall:navy},{ground:true});m.box(0,.3+g-.16,.2,11.3,.32,9.9,works.aged);
    if(g>2.4)for(const a of [-4.5,-2.7,2.7,4.5])arched(m,a,.7,5.02,1.1,Math.min(g-.9,3.2),{bars:rich,n:6,thick:.16});
    const w=6.6,x=-s*1.7;block(m,x,.3+g,-.5,w,H,6.8,{...look,wall:shade(look,works.iron)});for(const t of [.5,.97])m.box(x,.3+g+H*t-.16,-.5,w+.3,.28,7.1,works.aged);block(m,s*3.3,.3+g,-.3,3.2,H*.5,6,{...look,wall:navy});
    const q=Math.min(1.9,H*.4);for(const a of [-1,1]){const X=x+a*q*.98;m.beam([X,.3+g+q+.2,2.4],[X,.3+g+q+.2,3.6],.5,brass.iron);flywheel(m,X,.3+g+q+.2,3.5,q,{rate:a*.5,tint:a>0?works.aged:works.bronze})}
    for(const c of [-3,-.9]){const top=h+1.2;striped(m,s*4.2,.3+g,c,.62,top-g-.2)}m.flue=[s*4.2,h+1.4,-3];if(H>3)lying(m,s*3.3,.3+g+H*.5+.6,1.4,.6,2.6,works.worn,{bands:2,n:9});
    roofTop(m,design,x,.3+h,-.5,w,6.8,r,rich);return {x:0,z:5.05,h:g}
  },
  // A keep over a wide arch, between tanks of copper.
  gatehouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,wall=shade(look,works.slate,.3),a=Math.min(h*.48,7.4),w=6.6,z=.1,d=8.6;for(const q of [-1,1])block(m,q*2.75,.3,z,1.7,a+.4,d,{...look,wall},{ground:true});
    block(m,0,.3,z-.45,3.9,a+.3,d-.9,{...look,mat:MAT.plain,wall:0x2b2624},{roof:null});arched(m,0,.3,z+d/2-.02,3.8,a,{fill:0x342c28,bars:false,thick:.5,rim:works.bronze});
    block(m,0,.3+a+.3,z,w,h-a-.3,d,{...look,wall});for(const t of [a+.3,h-.05])m.box(0,.3+t-.18,z,w+.4,.34,d+.4,works.aged);if(rich)for(const q of [-1,1])for(let i=0;i<3;i++)m.beam([q*(w/2-.2),.3+a+.5+i*(h-a-1)/3,z+d/2+.06],[-q*(w/2-.2),.3+a+.5+(i+1)*(h-a-1)/3,z+d/2+.06],.14,brass.iron);
    for(const [X,Z,R,t,c] of [[s*4.55,1.9,1.25,.72,works.worn],[-s*4.5,1.3,1.3,.46,0xa8684a],[s*4.5,-2.3,1.2,.5,0x8a4e38],[-s*4.5,-2.5,1.15,.84,works.worn]]){tank(m,X,.3,Z,R,h*t,c,rich);m.beam([X,.3+h*t*.7,Z],[Math.sign(X)*2.6,.3+h*t*.7,Z],.34,works.aged)}
    roofTop(m,design,0,.3+h,z,w,d*.8,r,rich);return {x:0,z:z+d/2+.1,h:a}
  },
  // A nave with one tall window, between buttresses that end in pinnacles.
  minster(m,h,design,r,rich){
    const {look}=design,wall=shade(look,[works.rose,works.iron,0x8a7460][design.seed%3],.35),dark=shade(look,works.iron),w=5.8,z=-.1,d=9.2;block(m,0,.3,z,w,h,d,{...look,wall},{ground:true});
    const low=h*.52;for(const q of [-1,1]){const x=q*4.1;block(m,x,.3,z-.3,2.6,low,d-1,{...look,wall},{ground:true});m.as(MAT.roof,()=>m.quad([x+q*1.4,.3+low,z-d/2+.1],[x+q*1.4,.3+low,z+d/2-.7],[q*w/2,.3+low+h*.16,z+d/2-.7],[q*w/2,.3+low+h*.16,z-d/2+.1],0x3c4248,q<0?1:.8));
      for(const c of rich?[-3.6,-1,1.6,3.9]:[-3.6,3.9]){m.box(q*5.2,.3,c,.5,low*1.08,.7,dark);m.drum(q*5.2,.3+low*1.08,c,.34,Math.min(1.6,h*.14),works.aged,.04,5);m.beam([q*5.2,.3+low,c],[q*w/2,.3+h*.86,c],.3,dark)}
      spire(m,q*(w/2),.3,z+d/2-.2,.62,h*.96,Math.min(3.4,h*.2+1),look,dark,0x4a3a36,rich)}
    const t=Math.min(h*.3,3.4);arched(m,0,.3+t,z+d/2,2.7,h-t-.7,{fill:0x7aa79a,thick:.26});for(const q of [-.68,.68])m.box(q,.3+t,z+d/2+.1,.1,h-t-1.6,.1,brass.iron);m.box(0,.3+t-.14,z+d/2+.2,w,.28,.6,works.aged);
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:t}
  },
  // A clock tower with a house at its foot, outside stairs and a copper lamp stack.
  clockhouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,rose=shade(look,works.rose,.3),dark=shade(look,works.iron),T=5.2,X=s*1.5,Z=-.2;ironFoot(m,look,10.4,Math.min(2.6,h*.3),9.4,.3,dark);const g=Math.min(2.6,h*.3),y=.3+g,H=h-g;
    block(m,X,y,Z,T,H,T,{...look,wall:rose});for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*T/2,y,Z+c*T/2,.4,H,.4,dark);for(const t of H>9?[.45,.78]:[.6])m.box(X,y+H*t,Z,T+.5,.26,T+.5,works.aged);
    const q=Math.min(1.35,H*.16);if(H>4)dial(m,X,y+H-q*1.5,Z+T/2,q,1,false,1+r()*9);
    const k=H*(.42+.1*r()),x=-s*2.9;block(m,x,y,.5,4,k,7.2,{...look,wall:shade(look,works.bronze)},{roof:null});pitched(m,x,y+k,.5,4,7.2,Math.min(2.4,H*.24),0x34444e,shade(look,works.bronze),0x2e1c14,false,rich);
    const n=rich?9:5;for(let i=0;i<n;i++)m.box(X+s*(1.8-3.6*i/(n-1)),y+k*.9*i/(n-1),3.1,.62,.16,1,works.bronze);m.beam([X+s*2,y+.5,3.6],[X-s*2,y+k*.9+.7,3.6],.11,works.aged);
    const c=s*4.9,top=h+.9;m.drum(c,y,-2.8,.42,top-y-2,works.worn,.36,9);m.drum(c,top-2,-2.8,.4,.7,works.worn,.85,10);m.drum(c,top-1.3,-2.8,.8,.7,0x8fc0b0,.8,10);m.drum(c,top-.6,-2.8,.95,.7,works.worn,.1,10);if(rich)gallery(m,x,y+.05,4.4,4.2,1.1,true);
    roofTop(m,design,X,.3+h,Z,T,T,r,rich);return {x:0,z:5.05,h:g}
  },
  // A great drum of riveted copper plates with portholes and a smaller one behind.
  vat(m,h,design,r,rich){
    const {look}=design,n=rich?16:10,s=r()<.5?-1:1,R=4.1,x=-s*.7,z=.1,copper=shade(look,works.copper,.2),rust=shade(look,works.iron,.1),rows=Math.max(2,Math.round(h/3));
    for(let i=0;i<rows;i++){prism(m,hoop(x,z,R*(1.06-.06*i/rows),n),.3+h*i/rows,h/rows,{...look,wall:i%2?copper:blend(copper,rust,.3+.2*r()),bay:2.1,floor:2.4},{roof:null});m.drum(x,.3+h*i/rows-.08,z,R*1.09,.2,i%2?brass.iron:works.aged,R*1.09,n)}
    m.drum(x,.2+h,z,R*1.03,.12,rust,R*1.03,n);for(const a of rich?[.55,1.05,2.1,2.6]:[.7,2.4]){const c=Math.cos(a),t=Math.sin(a);m.beam([x+c*R*1.3,.3,z+t*R*1.24],[x+c*R,.3+h*.36,z+t*R],.6,rust)}
    const X=s*4.4,H=h*.84;tank(m,X,.3,-2.2,1.35,H,rust,rich);if(h>8)for(const t of [.35,.62])gallery(m,X,.3+h*t,-2.2,3,3,false);
    for(const [a,t] of [[-.3,.72],[.35,.45]])if(h>6)porthole(m,x+a*R,.3+h*t,z+R*.95,Math.min(.72,h*.09));
    block(m,x,.3,3.9,3.2,Math.min(3.4,h*.5),2.3,{...look,wall:rust},{ground:true});roofTop(m,design,x,.3+h,z,R*1.4,R*1.4,r,rich);if(['bare','flat'].includes(design.top))m.deck={x,y:.3+h,z,w:R*1.4,d:R*1.4,pts:hoop(x,z,R,n)};return {x,z:5.05,h:Math.min(3.4,h*.5)}
  },
  // A tavern that leans out over its own terrace, with barrels along the street.
  alehouse(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,wood=shade(look,0x4a3022,.12),g=Math.min(3.8,h*.42),y=.3+g,H=h-g,w=9.6,d=8.2,z=.35;block(m,0,.3,.55,8.6,g,9,{...look,mat:MAT.loft,wall:wood,bay:1.5,floor:1.7},{ground:true});
    gallery(m,0,y,.3,11.4,10.6,rich);for(const a of [-5,-2.6,2.6,5])m.beam([a*.84,y-1.3,4.9],[a,y-.1,5.4],.26,wood);block(m,0,y,z-.2,w,H,d,{...look,wall:shade(look,[works.cream,works.rose,0x8a6a44][design.seed%3],.3)});
    for(const a of rich?[-1,-.5,0,.5,1]:[-1,0,1])for(const c of [-1,1])m.box(a*w/2,y,z-.2+c*d/2,.28,H,.26,wood);for(const t of H>6?[.5,.98]:[.96])m.box(0,y+H*t-.14,z-.2,w+.3,.28,d+.3,wood);
    for(let i=0;i<(rich?6:3);i++)if(Math.abs(i-(rich?2.2:1))>.9)barrel(m,-4.7+i*(rich?1.88:4.7),.3,5.35,.42,.95);hoist(m,s*4.6,y+Math.min(2.6,H*.6),4.5,s,1.5,1,true);
    roofTop(m,design,0,.3+h,z-.2,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // A smith's tent on a timber frame, with lanterns and crates around it.
  forge(m,h,design,r,rich){
    const {look}=design,wood=shade(look,0x3c2a20,.12),w=9.6,d=8.8,z=.5;m.box(0,.3,.3,11,.24,10,works.bronze);block(m,0,.5,z,w,h-.2,d,{...look,mat:MAT.loft,wall:shade(look,0x5a4030,.2),bay:1.9,floor:2},{ground:true});
    for(const a of [-1,-.36,.36,1])for(const c of [-1,1])m.box(a*w/2,.3,z+c*d/2,.32,h,.3,wood);m.box(0,.1+h,z,w+.3,.3,d+.3,wood);
    for(const a of [-3.4,3.4]){m.as(MAT.lamp,()=>m.box(a,.3+h*.55,z+d/2+.35,.36,.5,.36,0xffc890));m.box(a,.3+h*.55+.5,z+d/2+.35,.46,.1,.46,brass.iron)}for(const s of [-1,1]){barrel(m,s*5,.3,2.6,.45,1);if(rich){m.box(s*5,.3,-.2,.9,.9,.9,0x7a5636);tank(m,s*5.05,.3,-2.6,.48,Math.min(1.5,h*.3),works.worn,false)}}
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:h*.7}
  },
  // A works of stepped blocks with arched windows, gauges and a boiler at one side.
  stackworks(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,wall=shade(look,[0x6f7270,works.rose,works.cream][design.seed%3],.34),dark=shade(look,works.iron),w=7.4,x=-s*1.5,z=.1;block(m,x,.3,z,w,h,9.4,{...look,wall},{ground:true});const k=h*(.55+.1*r());block(m,s*3.7,.3,-.4,3.2,k,8.2,{...look,wall},{ground:true});parapet(m,s*3.7,.3+k,-.4,3.2,8.2,dark);
    for(const a of [-1,0,1])m.box(x+a*(w/2-.15),.3,z+4.72,.4,h,.24,dark);m.box(x,.3+h-.3,z,w+.4,.34,9.8,works.aged);
    for(let y=3.4,i=0;y<h-2.2&&i<4;y+=3.3,i++)for(const a of [-1,1])arched(m,x+a*w*.24,y,z+4.7,1.5,2.1,{bars:rich,n:6,thick:.16});
    tank(m,s*4,.3+k,1.6,1.05,Math.max(.6,(h-k)*.5),works.worn,rich);const c=s*3.2;m.drum(c,.3+k,-2.6,.44,h-k+1,brass.iron,.38,9);m.drum(c,h+1,-2.6,.44,.4,works.aged,.6,9);run(m,[[s*5.3,.3,3.3],[s*5.3,.3+k*.7,3.3],[s*3,.3+k*.7,3.3]],.26,works.worn);if(rich)cog(m,s*5.4,.3+k*.55,-.6,Math.min(1.5,k*.2),works.aged,{across:true,rate:.5});
    roofTop(m,design,x,.3+h,z,w,9.2,r,rich);return {x,z:5.05,h}
  },
  // A round stone tower with a stair winding up one side and tanks on the other.
  stairtower(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,n=rich?14:9,R=3.3,x=-s*.3,stone=shade(look,0x6e7274,.34),dark=shade(look,works.iron);m.drum(0,.3,.1,5.3,.3,0x6a5c50,5.2,n);block(m,x,.3,3.3,4.2,Math.min(3.6,h*.5),3.5,{...look,wall:dark},{ground:true});
    prism(m,hoop(x,0,R*1.08,n),.3,h*.5,{...look,wall:stone},{roof:null,top:hoop(x,0,R*.96,n)});prism(m,hoop(x,0,R*.96,n),.3+h*.5,h*.5,{...look,wall:blend(stone,works.cream,.18)},{top:hoop(x,0,R,n)});for(const t of [.5,.98])m.drum(x,.3+h*t-.12,0,R*1.05,.28,works.aged,R*1.05,n);
    // The stair, around a post.
    const X=s*4.55,q=1.15,steps=Math.round(h*.86/(rich?.55:1.1));m.drum(X,.3,.4,.16,h*.9,brass.iron,.16,6);let was=null;for(let i=0;i<steps;i++){const a=i*(rich?.52:1.04),y=.5+i*h*.86/steps,c=Math.cos(a),t=Math.sin(a),e=[X+c*q,y+.85,.4+t*q];m.beam([X,y,.4],[X+c*q,y,.4+t*q],.3,works.bronze);if(was)m.beam(was,e,.09,works.aged);was=e}m.beam([X,.3+h*.87,.4],[x,.3+h*.87,.4],.5,works.bronze);
    for(const t of h>10?[.34,.64]:[.5]){const b=.3+h*t,o=-s*3.9;gallery(m,o,b,.3,3,4.2,rich);m.beam([-s*5,b-.1,.3],[x-s*R*.8,b-Math.min(1.8,h*.14),.3],.3,dark);tank(m,-s*4.3,b+.1,-.3,.78,Math.min(1.5,h*.12),works.worn,false)}
    const k=R*1.38;roofTop(m,design,x,.3+h,0,k,k,r,rich);if(['bare','flat'].includes(design.top))m.deck={x,y:.3+h,z:0,w:k,d:k,pts:hoop(x,0,R,n)};return {x,z:5.05,h:Math.min(3.6,h*.5)}
  },
  // A plaster house with dark quoins and a brass globe for a bay window.
  villa(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,pale=shade(look,works.cream,.22),dark=shade(look,0x463a34,.1),w=7.6,x=-s*.9,z=.1,d=9.2;block(m,x,.3,z,w,h,d,{...look,wall:pale},{ground:true});m.box(x,.3,z,w+.3,Math.min(.9,h*.12),d+.3,dark);
    for(const a of [-1,1])for(const c of [-1,1])for(let y=.3,i=0;y<h-.4;y+=.9,i++)m.box(x+a*(w/2-.12),y,z+c*(d/2-.12),i%2?.9:.6,.5,i%2?.6:.9,dark);m.box(x,.3+h*.52,z,w+.24,.24,d+.24,dark);
    const k=h*.66;block(m,s*4,.3,-1,2.8,k,6,{...look,wall:pale},{roof:null});m.as(MAT.roof,()=>m.quad([s*5.6,.2+k,-4.2],[s*5.6,.2+k,2.2],[x+s*w/2,.3+k+h*.2,2.2],[x+s*w/2,.3+k+h*.2,-4.2],0x33505c,s<0?1:.82));
    if(h>6.5){const b=.3+h*.3,q=Math.min(1.5,h*.12),X=x-s*w*.23;lathe(m,X,b,4.55,[[.15,-q*.6],[q*.75,0],[q,q*.55],[q,q*.95],[q*.8,q*1.5],[.1,q*1.95]],[works.aged,brass.bright,0x7fb0a0,brass.bright,works.aged],rich?12:8)}
    arched(m,x+s*w*.24,.3+h*.58,z+d/2,1.6,h*.34,{n:7});const c=-s*5.1,top=h+1.8;furnace(m,c,.3,-2.4,.5,top,works.bronze,h>9?.5:0,8);m.beam([c,.3+h*.6,-2.4],[x,.3+h*.6,-2.4],.4,works.worn);if(rich)cog(m,x-s*w*.2,.3+h*.82,z+d/2+.16,Math.min(.85,h*.07),works.aged,{back:false,rate:.5});
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return {x:x+s*.6,z:5.05,h:h*.5}
  },
  // A shop house with a round bay, big windows and a balcony.
  emporium(m,h,design,r,rich){
    const {look}=design,s=r()<.5?-1:1,skin=shade(look,[0x5c3530,works.cream,works.slate][design.seed%3],.26),dark=shade(look,0x3a2826,.1),g=Math.min(3.9,h*.44),y=.3+g,H=h-g,w=10.2,d=9.2,z=.3;block(m,0,.3,z,w,g,d,{...look,mat:MAT.loft,wall:dark,bay:1.7,floor:1.9},{ground:true});block(m,0,y,z,w,H,d,{...look,wall:skin});
    for(const t of [0,.97])m.box(0,y+H*t-.14,z,w+.5,.34,d+.5,works.aged);for(const a of [-1,1])for(const c of [-1,1])m.box(a*(w/2-.1),.3,z+c*(d/2-.1),.6,h,.6,dark);
    const q=1.55,X=-s*3.1,n=rich?10:7;prism(m,hoop(X,4.1,q,n),y,H*.9,{...look,mat:MAT.curtain,wall:0x7fa698,bay:.9,floor:1.4},{roof:null});for(const t of H>7?[0,.45,.9]:[0,.9])m.drum(X,y+H*t-.1,4.1,q*1.1,.3,works.aged,q*1.1,n);m.drum(X,y+H*.9+.2,4.1,q*1.05,Math.min(.8,H*.1),works.worn,.1,n);
    for(let b=y+.7,i=0;b+2<.3+h-.4&&i<3;b+=3.4,i++){arched(m,s*2.1,b,z+d/2,2.6,2.1,{n:7,thick:.2});if(!i&&rich)gallery(m,s*2.1,y+.1,z+d/2+.45,3.9,.9,false)}hoist(m,s*4.7,y+Math.min(1.4,H*.4),z+d/2,s,1.5,.9,true);
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // Timber houses piled up around a shaft of stone, each on its own struts and
  // under its own roof, with cabins, turrets and hoists hung off the sides.
  rookery(m,h,design,r,rich){
    const {look,seed}=design,g=Math.min(3.9,h*.16),H=h-g,y0=.3+g,S=4.5,cz=-.5,timber=0x2e1c14,plank=0x4e3524,stone=blend(0x85807a,look.wall,.5);
    const skins=[[0xc48f3c,.22],[0xddd0b0,.2],[0x4a2f1f,.1],[0x8a5a44,.2],[0x5f4129,.1]].map(([c,k])=>blend(c,look.wall,k)),roofs=[0,1,2,3].map(i=>rookeryRoof(look,seed+i));
    block(m,0,.3,.55,8.4,g,9,{...look,mat:MAT.loft,wall:blend(stone,0x4a4440,.35),bay:1.6,floor:1.7},{ground:true});m.box(0,y0-.2,.55,8.9,.32,9.5,plank,timber);
    block(m,0,y0,cz,S,H,S,{...look,wall:stone,...(look.mat===MAT.curtain?{}:{mat:MAT.punched})});
    if(rich)for(const a of [-1,1])for(const c of [-1,1])m.box(a*S/2,y0,cz+c*S/2,.4,H,.4,blend(stone,0x3a3634,.35));
    // Posts carry the first floor over the street.
    for(const a of [-1,1])for(const c of [-3.6,4.2]){m.box(a*4.9,.2,c,.42,g+.5,.42,brass.iron);m.beam([a*4.9,g-.4,c],[a*3.4,y0+.4,c],.24,timber)}
    const n=Math.max(2,Math.round(H/5.3)),part=H/n,held=Math.floor(n*.42);let way=seed&2?1:-1;
    // A floor of planks on struts that lean back to the shaft.
    const shelf=(x,y,z,w,d,drop)=>{
      m.box(x,y-.14,z,w,.28,d,plank,0x7a5636,true);
      const s=Math.sign(x)||1,out=x+s*w*.44;for(const c of rich?[-.4,.4]:[0])m.beam([out,y-.1,z+c*d],[s*S*.46,y-drop,clamp(z+c*d,cz-S*.45,cz+S*.45)],.26,timber)
    };
    const house=(x,y,z,w,t,d,wall,roof,rise,along)=>{
      const k=t>2.6?.4:0;if(k)block(m,x,y,z,w-.3,t*k,d-.3,{...look,mat:MAT.punched,wall:skins[2]},{roof:null});
      block(m,x,y+t*k,z,w,t*(1-k),d,{...look,mat:MAT.punched,wall},{roof:null});if(k)m.box(x,y+t*k-.1,z,w+.22,.24,d+.22,timber);
      for(const a of [-1,1])for(const c of [-1,1])m.box(x+a*w/2,y,z+c*d/2,.26,t,.26,timber);
      if(rich){for(let i=1,p=Math.round(w/1.9);i<p;i++)m.box(x-w/2+w*i/p,y+t*k,z+d/2+.03,.18,t*(1-k),.12,timber);for(const a of [-1,1])m.box(x+a*(w/2+.03),y+t*k,z,.12,t*(1-k),.18,timber)}
      pitched(m,x,y+t,z,w,d,rise,roof,wall,timber,along,rich)
    };
    for(let i=0;i<n;i++){
      const y=y0+part*i+(i?part*.1*r():0),low=!i,rise=Math.min(1.9,part*.34),t=part*(.56+.1*r()),w=5.2+1.7*r(),d=5.5+1.1*r(),x=way*(.35+.75*r()),z=Math.min(4.75-d/2,cz+1.1+.5*r()),wall=skins[(seed+i*3)%5],roof=roofs[(seed+i)%4],along=(seed+i)%3!==0;
      // One storey in five is bare stone with a belt of timber, so the shaft shows.
      if(i&&i<n-1&&(seed+i)%5===3){
        for(const k of [.25,.8])m.box(0,y+part*k,cz,S+.9,.3,S+.9,k<.5?timber:0xcdbb8c);block(m,0,y+part*.3,cz,S+.5,part*.34,S+.5,{...look,mat:MAT.punched,wall:skins[0]},{roof:null})
      }else{
        shelf(x,y,z,w+.8,d+.6,part*.3);house(x,y+.14,z,w,t,d,wall,roof,rise,along);
        // A dormer looks out of a roof that slopes to the street.
        if(along&&rich){const q=Math.min(1,rise*.55),f=z+d*.36,b=y+.14+t;m.box(x-way*w*.14,b-.1,f,1.5,q,1.5,skins[1]);m.box(x-way*w*.14,b+.1,f+.76,.7,q*.6,.05,0x2c3a38);pitched(m,x-way*w*.14,b-.1+q,f,1.5,1.5,.7,roof,skins[1],timber,false,false)}
      }
      if(low&&h<9){way=-way;continue}
      // Something hangs on the other side: a turret, a cabin or a hoist.
      const s=-way,kind=i===held?0:1+(seed+i)%3,b=y+part*.42,Z=(r()-.5)*3.4,roof2=roofs[(seed+i+2)%4];
      if(kind===0){
        const q=2,X=s*4.15,T=Math.min(3.6,part*.62);shelf(s*3.6,b,Z,4,3.4,part*.5);block(m,X,b+.14,Z,q,T,q,{...look,mat:MAT.punched,wall:skins[0]},{roof:null});
        for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*q/2,b+.14,Z+c*q/2,.22,T,.22,timber);m.box(X,b+T,Z,q+.5,.24,q+.5,timber);peaked(m,X,b+.2+T,Z,q+1,Math.min(3,part*.55),roof2);pennant(m,X,b+.1+T+Math.min(3,part*.55),Z,1.7,2.4,-s);
        // A balloon on a line, with its basket below.
        const u=s*5.55,v=clamp(Z+2.9,-3.5,3.6),c=b+part*.5,k=1.15;lathe(m,u,c,v,[[.2*k,0],[.5*k,.5*k],[.92*k,1.1*k],[k,1.7*k],[.86*k,2.3*k],[.45*k,2.7*k],[.02,2.85*k]],[0xe9e4d6,0xd8cfba],rich?12:8);
        m.box(u,c-1,v,.5,.44,.5,0x6a3e26);for(const a of [-1,1])m.beam([u+a*.2,c-.6,v],[u+a*.18*k,c+.05,v],.06,0xb08a54);m.beam([u,c-.9,v],[s*5.1,b+.1,Z+1.3],.14,0xb9975c)
      }else if(kind===1){
        const q=2.5,X=s*3.95,T=Math.min(2.5,part*.44);shelf(X,b,Z,3,3.2,part*.4);house(X,b+.14,Z,q,T,2.7,skins[(seed+i)%2],roof2,1.1,false);
        if(rich){const c=X+s*.7;m.drum(c,b+T,Z-.8,.17,2,brass.iron,.17,6);m.drum(c,b+T+2,Z-.8,.28,.22,brass.iron,.22,6)}
      }else if(kind===2){
        gallery(m,s*3.1,b,clamp(Z,-2,1.6),3.6,4,rich);m.beam([s*4.6,b-.1,Z],[s*S*.46,b-part*.36,Z],.26,timber);hoist(m,s*3,b+2,clamp(Z,-2,1.6),s,2.7,1.2+r(),i%2===0)
      }else{
        // A pipe climbs the wall here, past the next floor.
        const c=s*(S/2+.75),e=-2.4;run(m,[[s*1.6,b-part*.3,e],[c,b-part*.3,e],[c,Math.min(h-.2,b+part*.9),e],[s*1.6,Math.min(h-.2,b+part*.9),e]],.24,i%2?brass.copper:brass.verdigris);if(rich)wheelValve(m,c,b+part*.2,e+.4,.36)
      }
      way=-way
    }
    roofTop(m,design,0,.3+h,cz+.3,5.6,5.6,r,rich);return {x:0,z:5.05,h:g}
  },
  // Odd volumes stacked off center, each one held up by great gears and pipe legs
  // with only a thin neck inside.
  contraption(m,h,design,r,rich){
    const {look,seed}=design,g=Math.min(3.6,h*.26),H=h-g,iron=blend(look.wall,0x3f3136,.6),tones=[look.wall,blend(look.wall,0x8a3a32,.45),blend(look.wall,0xc79c74,.45),blend(look.wall,0x6a5a58,.5)],n=clamp(Math.round(H/8.5),1,6),part=H/n,sides=rich?12:8;
    block(m,0,.3,1.1,8.2,g,7.9,{...look,mat:MAT.loft,wall:iron,bay:1.6,floor:1.7},{ground:true});m.box(0,.3+g-.15,1.1,8.5,.3,8.2,brass.dull);
    let way=r()<.5?-1:1,hold=[0,1.1,3.9,3.7],last=null,end=null;
    for(let i=0;i<n;i++){
      const b=.3+g+part*i,gap=Math.min(2.6,part*(i?.27:.2)),y=b+gap,t=part-gap,top=y+t,x=way*(.5+.55*r()),z=-.1+(r()-.5)*.6,kind=(seed+i*3+(i>>1))%4,wall=tones[(seed+i)%4],skin={...look,wall};
      prism(m,hoop(x*.5,z,1.5,8),b,gap,{...look,wall:iron,bay:1.5},{roof:null});
      let foot,w,d,X=x;
      if(kind===0){
        // A bulb.
        const R=4.25,a=Math.min(t*.3,2.6),c=Math.min(t*.26,2.2);foot=2.5;w=d=R*.74*1.38;
        prism(m,hoop(x,z,foot,sides),y,a,skin,{top:hoop(x,z,R,sides),roof:null});prism(m,hoop(x,z,R,sides),y+a,t-a-c,skin,{roof:null});prism(m,hoop(x,z,R,sides),y+t-c,c,skin,{top:hoop(x,z,R*.74,sides)});
        for(const k of [a,(a+t-c)/2,t-c])m.drum(x,y+k-.15,z,R*1.03,.3,brass.dull,R*1.03,sides)
      }else if(kind===1){
        // A hopper, wider at the top than at the foot.
        foot=2.3;w=8.3;d=7.4;const a=Math.min(t*.5,5.5);prism(m,box4(x,z,foot*2,foot*1.9),y,a,skin,{top:box4(x,z,w,d),roof:null});block(m,x,y+a,z,w,t-a,d,skin);m.box(x,y+a-.15,z,w+.3,.3,d+.3,brass.dull)
      }else if(kind===2){
        // A box set at an angle to everything else.
        const turn=(r()<.5?-1:1)*(.3+.25*r()),c=Math.cos(turn),s=Math.sin(turn),spin=q=>q.map(([u,v])=>[x+(u-x)*c-(v-z)*s,z+(u-x)*s+(v-z)*c]),body=spin(box4(x,z,6.5,6.2));foot=2.6;w=d=5;
        const a=Math.min(1.5,t*.2);prism(m,spin(box4(x,z,4.4,4.2)),y,a,skin,{top:body,roof:null});prism(m,body,y+a,t-a,skin);for(const k of [a,t-.25]){const q=spin(box4(x,z,6.8,6.5));for(let j=0;j<4;j++)m.beam([q[j][0],y+k,q[j][1]],[q[(j+1)%4][0],y+k,q[(j+1)%4][1]],.32,brass.dull)}
      }else{
        // A tower that leans over its own foot.
        foot=2.7;w=6.3;d=6.6;X=x-way*Math.min(1.3,t*.16);const lo=box4(x,z,w,d),hi=box4(X,z,w,d);prism(m,lo,y,t,skin,{top:hi});m.box(x,y-.12,z,w+.3,.3,d+.3,brass.dull);m.box((x+X)/2,y+t*.5,z,w+.3,.26,d+.3,brass.dull)
      }
      // Pipe legs spread from the roof below and reach under the overhang.
      const [hx,hz,hw,hd]=hold;for(const a of [-1,1])for(const c of [-1,1])run(m,[[hx+a*hw*.86,b-.1,hz+c*hd*.86],[x+a*(foot+.75),y+Math.min(1.2,t*.16),z+c*(foot+.5)]],.27,a*c>0?brass.copper:0x7a3a34);
      // The gears take the weight: one large, one small, turning against each other.
      const Rg=clamp(gap*.95,.8,2.5),q=Rg*.62,zf=Math.max(z+foot+.9,3.1),yg=b+gap*.55,xg=x-way*Rg*.55,tint=i%2?brass.copper:brass.dull;
      if(i||H>6){m.beam([xg,yg,z],[xg,yg,zf+.3],.5,brass.iron);cog(m,xg,yg,zf,Rg,tint,{teeth:rich?16:9,back:false,thick:.5,rate:way*.36});const u=xg+way*(Rg+q)*.94,v=yg+q*.3;m.beam([u,v,z],[u,v,zf+.3],.34,brass.iron);cog(m,u,v,zf,q,i%2?brass.dull:brass.copper,{teeth:rich?10:6,back:false,thick:.5,rate:-way*.36*(rich?1.6:1.5)})}
      if(rich&&i)cog(m,x-way*(foot+1.1),yg,z-.6,Rg*.9,brass.dull,{across:true,teeth:14,thick:.5,rate:.3});
      // A pipe loops out from the last volume into this one.
      if(last){const o=-way*5.35,a=last.y+last.t*.6,c=y+t*.55,k=z-1.6;run(m,[[last.x,a,k],[o,a,k],[o,c,k],[x,c,k]],.34,i%2?brass.verdigris:brass.copper)}
      if(t>4.5&&kind!==2)porthole(m,kind===3?(x+X)/2:x,y+t*.56,kind===0?z+4.2:kind===1?z+3.72:z+3.35,Math.min(.95,t*.13));
      hold=[X,z,w/2,d/2];last={x,y,t};way=-way;end=[X,top,z,w,d]
    }
    const [x,y,z,w,d]=end;roofTop(m,design,x,y,z,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // A half-timbered house under a steep gable, with a stone tower behind it, a
  // flywheel where they meet and a great pipe into its side.
  gabled(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.8,h*.32),H=h-g,y=.3+g,timber=blend(0x4a2f20,look.wall,.14),plaster=blend(0xc8b084,look.wall,.42),stone=blend(0x8a7558,look.wall,.5);
    block(m,0,.3,.2,10.6,g,9.5,{...look,mat:MAT.loft,wall:blend(look.wall,0x5a4030,.6),bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5,-1.8,1.8,5])m.box(a,.3,4.98,.34,g,.24,timber);m.box(0,y-.3,.25,11.1,.34,10,timber);
    // The tower.
    const X=side*2.55,Z=-2.1,T=4.9;block(m,X,y,Z,T,H,T,{...look,wall:stone});
    for(const a of [-1,1])for(const c of [-1,1])m.box(X+a*(T/2-.1),y,Z+c*(T/2-.1),.5,H,.5,brass.dull);
    for(let b=6;b<H-2;b+=6.4)m.box(X,y+b,Z,T+.5,.34,T+.5,b%2?timber:brass.dull);
    // The house, each stage a little proud of the one below.
    const w=6.7,x=-side*1.85,d=5.9,rise=Math.min(3.6,H*.3),K=Math.max(H*.2,H*(H>12?.48+.2*r():.72)-rise),n=Math.max(1,Math.round(K/4.6)),top=y+K;let front=0;
    for(let i=0;i<n;i++){
      const b=y+K*i/n,t=K/n,D=d+i/n*.5,z=4.7-d/2+i/n*.2;front=z+D/2;block(m,x,b,z,w,t,D,{...look,wall:plaster});
      m.box(x,b-.12,z,w+.3,.32,D+.3,timber);const posts=rich?4:2;
      for(let j=0;j<=posts;j++)m.box(x+(j/posts-.5)*(w-.1),b,front+.03,.26,t,.14,timber);
      for(const q of [-1,1]){for(const c of [-.49,0,.49])m.box(x+q*(w/2+.03),b,z+c*D,.14,t,.26,timber);if(rich){m.beam([x+q*(w/2-.1),b+.2,front+.06],[x+q*(w/2-w/posts),b+t-.1,front+.06],.2,timber);m.beam([x+q*(w/2+.05),b+.2,z+D*.48],[x+q*(w/2+.05),b+t-.1,z+.1],.2,timber)}}
    }
    // The gable looks over the street, with crossed timbers in its peak.
    const z=4.7-d/2+.1,D=d+1.1,slate=blend([0x5a5046,0x4a5258,0x6a4238][seed%3],look.roof,.2),e=w/2+.5,rows=4;
    for(const q of [-1,1])m.as(MAT.roof,()=>{for(let i=0;i<rows;i++){const a=i/rows,b=(i+1)/rows;m.quad([x+q*e*(1-a),top-.3+(rise+.3)*a,z-D/2],[x+q*e*(1-a),top-.3+(rise+.3)*a,z+D/2],[x+q*e*(1-b),top-.3+(rise+.3)*b,z+D/2],[x+q*e*(1-b),top-.3+(rise+.3)*b,z-D/2],i%2?blend(slate,0x241a1a,.3):slate,q<0?1:.82)}});
    for(const c of [front,z-D/2+.3])m.tri([x-w/2,top,c],[x+w/2,top,c],[x,top+rise*.96,c],plaster);
    for(const q of [-1,1]){m.beam([x+q*e,top-.3,z+D/2],[x,top+rise,z+D/2],.3,timber);m.beam([x+q*w*.3,top+.1,front+.08],[x,top+rise*.62,front+.08],.2,timber)}
    m.box(x,top,front+.07,.24,rise*.9,.14,timber);m.box(x,top,front+.07,w,.26,.16,timber);m.box(x,top+rise,z,.2,.22,D,brass.copper);
    if(K>5)porthole(m,x+side*.9,y+K*(n>1?.5/n:.5),front,Math.min(.8,K/n*.24));
    // A stone wing fills the corner behind the house.
    const W=4.8,wing=Math.max(1,K*(.7+.25*r()));block(m,-side*2.6,y,-2.8,W,wing,3.9,{...look,wall:stone});parapet(m,-side*2.6,y+wing,-2.8,W,3.9,timber);
    // The flywheels: one on the tower over the roof, one on its side.
    const q=Math.min(1.5,H*.1);if(H>7){const c=Math.min(y+H-q*1.3,top+rise*.5+q*1.2);flywheel(m,X+side*.5,c,Z+T/2+.3,q,{rate:side*.8});cog(m,X-side*q*.95,c-q*.55,Z+T/2+.24,q*.55,brass.copper,{teeth:rich?10:7,back:false,rate:-side*1.5});
      flywheel(m,side*5.25,y+Math.min(H*.45,K*.8),Z-.4,q*1.15,{across:true,rate:.6})}
    // The great pipe rises beside the house and bends into it.
    const P=side*4.2,up=Math.max(1,Math.min(K*.62,9)),pz=2.1;m.drum(P,y,pz,.95,.5,brass.iron,.95,9);m.drum(P,y+.5,pz,.62,up,brass.copper,.62,9);for(let b=1.4;b<up;b+=2.4)m.drum(P,y+b,pz,.76,.26,brass.dull,.76,9);
    m.drum(P,y+.5+up,pz,.68,.66,0x8a4a30,.5,9);m.beam([P,y+.45+up,pz],[x+side*w*.45,y+.45+up,pz],1.05,brass.copper);if(rich)wheelValve(m,P,y+up*.55,pz+.8,.46);
    const s=Math.min(1,H/14),cx=side*5.1,cz=-4.35,tall=H+1.5*s;furnace(m,cx,y,cz,.4,tall,brass.copper,0,7);m.flue=[cx,y+tall+.1,cz];
    roofTop(m,design,X,.3+h,Z,T,T,r,rich);return {x:0,z:5.05,h:g}
  },
  // A hall with round turrets at two corners, a gabled bay and a great dial.
  turreted(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.9,h*.32),H=h-g,y=.3+g,z=-.35,x=-side*.35,w=8.9,d=8,dark=blend(look.wall,0x3a2a30,.5),cone=[0x28687e,0x6a262e,0x2a5a74,0x8a4a32][seed%4],n=rich?10:8;
    block(m,0,.3,.2,10.8,g,9.5,{...look,mat:MAT.loft,wall:dark,bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5.1,-1.8,1.8,5.1])m.box(a,.3,4.98,.3,g,.2,brass.dull);gallery(m,0,y,.2,11.4,10.6,rich);
    block(m,x,y,z,w,H,d,look);
    const k=Math.max(1,Math.round(H/8));for(let i=1;i<k;i++)m.box(x,y+H*i/k-.15,z,w+.4,.3,d+.4,look.trim);
    for(const a of [-1,-.34,.34,1])for(const c of [-1,1])m.box(x+a*(w/2-.15),y,z+c*(d/2+.05),.34,H,.3,look.trim);
    // The bay comes forward under a pointed gable.
    const bay=3.3,top=H*(.62+.14*r()),peak=Math.min(2.2,H*.14),front=z+d/2+.85,bx=x-side*1.2;
    block(m,bx,y,front-1,bay,top,2,{...look,wall:blend(look.wall,0xc79c74,.4)},{roof:null});
    m.tri([bx-bay/2,y+top,front],[bx+bay/2,y+top,front],[bx,y+top+peak,front],blend(look.wall,0xc79c74,.4));
    m.as(MAT.roof,()=>{for(const q of [-1,1])m.quad([bx,y+top+peak,front+.2],[bx+q*(bay/2+.25),y+top-.2,front+.2],[bx+q*(bay/2+.25),y+top-.2,z+d/2-.2],[bx,y+top+peak,z+d/2-.2],cone,q<0?1.05:.8)});
    dial(m,bx,y+top-Math.min(1.3,top*.16),front,Math.min(1.2,top*.18),1,false,1+r()*9,seed%3?brass.teal:brass.cream);
    // The turrets, one higher than the other, under steep caps.
    for(const [X,Z,t] of [[side*3.75,3,.93],[-side*3.85,-3.3,.84]]){
      const T=H*t,up=H-T+1.7,R=1.62,ring=hoop(X,Z,R,n);prism(m,ring,y,T,{...look,bay:.9},{roof:null});
      for(let b=Math.min(5,T*.5);b<T-1;b+=6)m.drum(X,y+b,Z,R*1.07,.26,look.trim,R*1.07,n);
      m.drum(X,y+T-.15,Z,R*1.16,.35,brass.dull,R*1.2,n);m.as(MAT.roof,()=>lathe(m,X,y+T+.2,Z,[[R*1.24,0],[R*.72,up*.38],[R*.34,up*.7],[.05,up]],[cone,blend(cone,0x241a1a,.18)],n));
      if(t>.9)porthole(m,X,y+T-1.2,Z+R*.97,Math.min(.62,T*.1))
    }
    if(rich)for(let i=0;i<3;i++)barrel(m,-side*(1.4+i*.8),y+.1,4.9,.32,.76);
    roofTop(m,design,x,.3+h,z,w,d,r,rich);return {x:0,z:5.05,h:g}
  },
  // A ringed column beside a vaulted hall, with a boiler and a chimney between them.
  gasworks(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.7,h*.3),H=h-g,y=.3+g,iron=blend(look.wall,0x3f3136,.6),n=rich?14:10;
    block(m,0,.3,.2,10.8,g,9.5,{...look,mat:MAT.loft,wall:iron,bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5.1,-1.8,1.8,5.1])m.box(a,.3,4.98,.3,g,.2,brass.dull);gallery(m,0,y,.2,11.4,10.6,rich);
    // The column.
    const R=2.65,X=side*2.55,Z=-.5,skin=blend(look.wall,[0x9a5238,0x7a3034,0xa4623c][seed%3],.5),gap=clamp(H/5,2.4,5);
    prism(m,hoop(X,Z,R,n),y,H,{...look,wall:skin,bay:1.3,floor:1.9});
    for(let b=gap;b<H-.6;b+=gap){m.drum(X,y+b,Z,R*1.09,.28,brass.dull,R*1.09,n);if(rich&&b+1<H)m.drum(X,y+b+.75,Z,R*1.1,.08,brass.iron,R*1.1,n)}
    for(let b=gap*.5,i=0;b<H-.8&&i<4;b+=gap*1.5,i++)porthole(m,X+(i%2?-.5:.5),y+b,Z+R*.985,Math.min(.78,gap*.2));
    // The hall.
    const x=-side*2.75,w=5,d=8.5,z=.1,rise=Math.min(2.3,H*.2),top=(H-rise)*(H>8?.58+.26*r():.8),roof=[0x28687e,0x8f4f34,0x6a262e][(seed>>2)%3];
    block(m,x,y,z,w,top,d,look,{roof:null});const k=Math.max(1,Math.round(top/6));for(let i=1;i<=k;i++)m.box(x,y+top*i/k-.2,z,w+.3,.28,d+.3,brass.dull);
    for(const a of [-1,0,1])m.box(x+a*(w/2-.15),y,z+d/2+.05,.3,top,.2,blend(look.wall,0x2a1a1a,.4));
    vaulted(m,x,y+top,z,w+.1,d,rise,roof,look.wall,{hour:1+r()*9,n:rich?8:6});if(top>7)dial(m,x,y+top*.56,z+d/2+.05,1.15,1,false,1+r()*9,brass.teal);
    // A boiler across the front of the gallery, a chimney behind and the pipes.
    const q=Math.min(.78,H*.13);lying(m,side*2.9,y+.3+q,3.75,q,3.6,brass.copper,{across:true,bands:3,n:rich?10:8});m.beam([side*2.9,y+.3+q*2,3.75],[side*2.9,y+.3+q*2.6,Z+R*.9],.3,brass.copper);
    const cx=side*4.65,cz=-3.75,tall=H+1.5;furnace(m,cx,y+.1,cz,.68,tall,skin,0,rich?10:8);if(rich)for(const t of [.45,.75]){m.drum(cx,y+tall*t,cz,.9,.16,brass.iron,.9,10);m.drum(cx,y+tall*t+.6,cz,.9,.07,brass.dull,.9,10)}m.flue=[cx,y+tall+.2,cz];
    for(let i=0;i<(rich?3:1);i++){const b=y+H*(.25+.22*i);m.beam([X-side*R*.8,b,Z-1],[x,b,Z-1],.4,i%2?0x8f3a32:brass.copper)}
    if(rich)wheelValve(m,side*2.9,y+.3+q,3.75+q+.12,.34);
    roofTop(m,design,X,.3+h,Z,R*1.42,R*1.42,r,rich);if(['bare','flat'].includes(design.top))m.deck={x:X,y:.3+h,z:Z,w:R*1.42,d:R*1.42,pts:hoop(X,Z,R,n)};return {x:0,z:5.05,h:g}
  },
  // A tall house that grew by additions: dark ironwork at the street, a railed
  // gallery, walls of brick, plaster and iron stacked over it, a bay under a barrel
  // vault, and a furnace up one side.
  tenement(m,h,design,r,rich){
    const {look,seed}=design,side=r()<.5?-1:1,g=Math.min(3.9,h*.34),H=h-g,y=.3+g,z=-.25,stuff=(c,k=.42)=>blend(c,look.wall,k);
    const walls=[stuff(0x7a2c32),stuff(0xc79c74),stuff(0x4b3940),stuff(0xa4553a)],iron=stuff(0x3f3136,.2),from=seed%4;
    block(m,0,.3,.2,10.8,g,9.5,{...look,mat:MAT.loft,wall:iron,bay:1.6,floor:1.7},{ground:true});
    for(const a of [-5.1,-1.8,1.8,5.1])m.box(a,.3,4.98,.3,g,.2,brass.dull);gallery(m,0,y,.2,11.5,10.7,rich);
    // The main house, a different wall on every stage.
    const x=side*.95,w=5.3,n=clamp(Math.round(H/7),1,6);
    for(let i=0;i<n;i++){
      const b=y+H*i/n,t=H/n,d=8.7-(i%2)*.5,wall=walls[(from+i)%4],front=z+d/2;
      block(m,x,b,z,w-(i%2)*.24,t,d,{...look,wall,mat:(from+i)%4===2?MAT.loft:MAT.punched});
      if(i)m.box(x,b-.15,z,w+.5,.3,9.3,i%2?brass.dull:iron);
      for(const a of [-1,1])m.box(x+a*(w/2-.1),b,front-.02,.26,t,.24,blend(wall,0x2a1a1a,.4));
      if(t>3.4&&(i+seed)%2===0)porthole(m,x+(r()-.5)*1.6,b+t*.58,front,Math.min(1.05,t*.2));
      else if(rich&&t>3.4){const c=x+(r()-.5);m.box(c,b+t*.44,front+.4,2.5,.14,.9,0x5a3a34);for(const k of [0,.5])m.box(c,b+t*.44+.3+k*.6,front+.82,2.5,.07,.07,brass.dull);for(const a of [-1.2,0,1.2])m.box(c+a,b+t*.44,front+.82,.08,.66,.08,brass.iron)}
      if(rich)porthole(m,x+side*(w/2-(i%2)*.12),b+t*.5,z+2.4,Math.min(.6,t*.16),side,true)
    }
    // The bay, pale plaster under a vault.
    const bx=-side*3.45,bw=3.7,bd=7.9,bz=.75,R=bw/2,up=Math.min(R*1.05,H*.22),top=(H-up)*(H>9?.6+.26*r():.8),pale=walls[from===1?0:1],steps=7;
    block(m,bx,y,bz,bw,top,bd,{...look,wall:pale},{roof:null});
    for(const t of H>12?[.33,.66,1]:[1])m.box(bx,y+top*t-.14,bz,bw+.3,.26,bd+.26,brass.dull);
    const arch=i=>{const a=Math.PI*i/steps;return [bx+Math.cos(a)*(R+.12),y+top+Math.sin(a)*up]},tile=blend([0x6a262e,0x28687e,0x8f4f34][seed%3],look.roof,.12);
    for(let i=0;i<steps;i++){const [a,b]=arch(i),[c,d]=arch(i+1);m.as(MAT.roof,()=>m.quad([a,b,bz-bd/2],[a,b,bz+bd/2+.16],[c,d,bz+bd/2+.16],[c,d,bz-bd/2],i%2?tile:blend(tile,0x24161a,.2),.8+.06*i));for(const q of [-1,1])m.tri([bx,y+top,bz+q*bd/2],[a,b,bz+q*bd/2],[c,d,bz+q*bd/2],pale);m.beam([a,b,bz+bd/2+.14],[c,d,bz+bd/2+.14],.26,brass.bright)}
    porthole(m,bx,y+top-Math.min(.5,top*.1),bz+bd/2,Math.min(1.15,top*.3));if(rich&&top>9)dial(m,bx,y+top*.45,bz+bd/2,.8,1,false,1+r()*5,brass.teal);
    // The furnace, and the pipes that feed it.
    const X=side*4.6,Z=-1.4,tall=H+1.5;furnace(m,X,y+.1,Z,.84,tall,stuff(0x5a3034,.15),H>7?.42+.2*r():0,rich?10:8);m.flue=[X,y+tall+.2,Z];
    for(let i=0;i<(rich?Math.min(4,n+1):1);i++){const b=y+H*(.2+.2*i);m.beam([X,b,Z+.3],[x,b,Z+.3],.36,brass.copper)}
    if(rich){
      const a=H*(.35+.3*r()),P=side*4.5;upright(m,P,y,2.6,.2,a,brass.copper);m.beam([P,y+a,2.6],[P,y+a,Z],.34,brass.copper);wheelValve(m,P,y+a*.5,2.9,.42);
      upright(m,P+side*.5,y,1.5,.14,a*.6,0x8f3a32);m.beam([P+side*.5,y+a*.6,1.5],[x,y+a*.6,1.5],.24,0x8f3a32);
      for(let i=0;i<2+seed%2;i++)barrel(m,side*(2.2+i*.85),y+.1,4.85,.34,.8)
    }
    roofTop(m,design,x,.3+h,z,w-.3,8.2,r,rich);return {x:0,z:5.05,h:g}
  },
  // A brick hall with one tall chimney up its side and pipes between them.
  mill(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,w=8.3+r()*.5,d=9.5,z=5.05-d/2,x=-side*(5.45-w/2),low=h>16?h*(.58+.16*r()):h,X=side*4.55,Z=-2.9,iron=blend(look.trim,brass.iron,.5);
    block(m,x,.3,z,w,low,d,look,{ground:true});
    // Brick piers with iron straps across them.
    for(let i=0;i<=3;i++)for(const c of [-1,1])m.box(x-w/2+.25+i*(w-.5)/3,.3,z+c*(d/2+.06),.5,low,.3,blend(look.wall,0x2a1a14,.2));
    for(let y=.3+Math.min(4,low*.4);y<low;y+=5.4)m.box(x,y,z,w+.24,.24,d+.5,iron);
    cornice(m,x,.4+low,z,w,d,look.trim,.5,.34);
    let u=w,v=d,c=z;
    if(low<h){u=w*(.7+.1*r());v=d*.74;c=z-.5;block(m,x,.3+low,c,u,h-low,v,look);m.box(x,.3+low+(h-low)*.5,c,u+.16,.22,v+.16,iron)}
    // The chimney.
    const top=h+1.4;m.box(X,.3,Z,2.3,Math.min(3,h*.3),2.3,look.wall);m.drum(X,.3,Z,1.02,top-.3,look.wall,.72,10);
    for(let y=4;y<top-2;y+=6)m.drum(X,y,Z,1.06-.3*y/top,.28,brass.dull,1.06-.3*y/top,10);m.drum(X,top-.6,Z,.76,.6,brass.iron,1,10);m.flue=[X,top+.1,Z];
    if(rich){upright(m,X,.3,.9,.26,h*.5);m.beam([X,.3+h*.5,.9],[X,.3+h*.5,Z],.46,brass.copper);upright(m,X,.3,2.2,.18,h*.3);m.beam([X,.3+h*.3,2.2],[x+side*w*.4,.3+h*.3,2.2],.32,brass.copper)}
    roofTop(m,design,x,.42+h,c,u,v,r,rich);return {x,z:5.05,h:low}
  },
  // A riveted boiler as tall as the file, with smaller ones piped to it.
  boiler(m,h,design,r,rich){
    const {look}=design,side=r()<.5?-1:1,R=4.05+r()*.35,x=-side*(5.5-R),z=-.1,base=Math.min(4.2,h*.34),n=rich?14:10,plate={...look,mat:MAT.plain};
    block(m,0,.3,.2,10.9,base,9.7,{...look,mat:MAT.loft,bay:1.8,floor:1.6},{ground:true});m.box(0,.3+base-.2,.2,11.1,.3,9.9,look.trim);
    prism(m,hoop(x,z,R,n),.3+base,h-base,look);
    const gap=clamp((h-base)/5,2.6,5.2);for(let y=.3+base;y<h;y+=gap)m.drum(x,y,z,R*1.035,.34,look.trim,R*1.035,n);m.drum(x,h-.05,z,R*1.05,.38,look.trim,R*1.05,n);
    // Two smaller boilers on the other side, under copper domes.
    for(const [c,k,t] of [[-2.7,1.25,.66],[1.5,1.05,.46]]){
      const X=side*(5.5-k),H=Math.max(.8,(h-base)*t*(.85+.3*r()));prism(m,hoop(X,c,k,9),.3+base,H,plate,{roof:null});bowl(m,X,.3+base+H,c,k,k*.8,brass.copper,9);
      for(let y=.3+base+1;y<base+H;y+=3.4)m.drum(X,y,c,k*1.07,.22,brass.dull,k*1.07,9);
      m.beam([X,.3+base+H*.7,c],[x,.3+base+H*.7,c*.4],.42,brass.copper)
    }
    // A pressure gauge over the door.
    if(h-base>4){const g=Math.min(1.1,(h-base)*.16);dial(m,x,.3+base+(h-base)*.4,z+R*.985,g,1,false,1+r()*4,brass.teal)}
    const s=R*1.36;roofTop(m,design,x,.3+h,z,s,s,r,rich);if(design.top==='bare'||design.top==='flat')m.deck={x,y:.3+h,z,w:s,d:s,pts:hoop(x,z,R,n)};return {x:0,z:5.05,h:base}
  },
  // Glass on iron ribs. Every tier slopes in to the one above.
  glasshouse(m,h,design,r,rich){
    const {look}=design,n=h>30?4:h>17?3:h>9?2:1,iron=blend(look.trim,0x2f3a34,.35),base=Math.min(1.6,h*.16);
    let w=10.6,d=9.7,y=.3+base;const z=.15;m.box(0,.3,z,w+.3,base,d+.3,blend(look.wall,0x6b4a36,.75));
    const part=(h-base)/n;
    for(let i=0;i<n;i++){
      const last=i===n-1,W=last?w*.8:w*(.76+.05*r()),D=last?d*.8:d*(.76+.05*r()),wall=part*(last?.72:.7),slope=part-wall,lo=box4(0,z,w,d),hi=box4(0,z,W,D);
      block(m,0,y,z,w,wall,d,look,{ground:!i,roof:null});prism(m,lo,y+wall,slope,{...look,floor:.8},{top:hi});
      const ribs=rich?4:2;
      for(let k=0;k<=ribs;k++){const t=k/ribs-.5;for(const c of [-1,1]){
        m.box(t*w,y,z+c*(d/2+.04),.2,wall,.2,iron);m.beam([t*w,y+wall,z+c*(d/2+.04)],[t*W,y+part,z+c*(D/2+.04)],.2,iron);
        m.box(c*(w/2+.04),y,z+t*d,.2,wall,.2,iron);m.beam([c*(w/2+.04),y+wall,z+t*d],[c*(W/2+.04),y+part,z+t*D],.2,iron)
      }}
      m.box(0,y+wall-.14,z,w+.3,.26,d+.3,look.trim);m.box(0,y+part-.12,z,W+.24,.24,D+.24,look.trim);
      y+=part;if(!last){w=W*.97;d=D*.97}else{w=W;d=D}
    }
    roofTop(m,design,0,.3+h,z,w,d,r,rich);return {x:0,z:z+4.9,h:base+part*.7}
  },
  // A glass core in an open brass frame, with gears on the walls.
  clockwork(m,h,design,r,rich){
    const {look}=design,base=Math.min(4,h*.26),w=9.4,d=8.9,z=.2,W=w-1.7,D=d-1.7,metal=blend(look.trim,brass.bright,.5),dark=blend(metal,0x2a1c12,.45),H=h-base;
    block(m,0,.3,z,w+.8,base,d+.7,{...look,mat:MAT.loft,wall:blend(look.wall,0x6b4a36,.7)},{ground:true});cornice(m,0,.4+base,z,w+.8,d+.7,metal,.34,.14);
    block(m,0,.3+base,z,W,H,D,look);
    for(const a of [-1,1])for(const c of [-1,1]){m.drum(a*(w/2-.3),.3+base,z+c*(d/2-.3),.36,H,metal,.36,7);m.drum(a*(w/2-.3),.3+h-.5,z+c*(d/2-.3),.52,.5,dark,.52,7)}
    const n=Math.max(1,Math.round(H/7));for(let i=1;i<=n;i++){const y=.3+base+H*i/n-.34;ring(m,0,y,z,w-.6,d-.6,dark,.32)}
    // Gears in pairs, up the front and one side.
    const side=r()<.5?-1:1,count=Math.min(rich?4:2,Math.floor(H/5));
    for(let i=0;i<count;i++){
      const R=Math.min(2.5,H*.2)*(.8+.3*r()),y=.3+base+H*(i+.5)/count,s=i%2?-1:1,t=r();
      cog(m,s*.9,y,z+d/2-.5,R,i%2?brass.copper:metal,{teeth:rich?14:9,back:false,turn:t,rate:s*.42});cog(m,s*(.9-R*1.02-.55),y+R*.62,z+d/2-.44,R*.5,i%2?metal:brass.copper,{teeth:8,back:false,turn:t,rate:-s*.42*(rich?14:9)/8});
      if(!(i%2))cog(m,side*(w/2-.5),y,z-.6,R*.92,brass.copper,{across:true,teeth:rich?12:8,turn:t,rate:-.36})
    }
    roofTop(m,design,0,.3+h,z,W+.4,D+.4,r,rich);return {x:0,z:z+(d+.7)/2,h:base}
  }
});
// Glass is for the conservatory. The other works have walls with windows in them,
// whatever the age of their language.
for(const name of ['observatory','wheelhouse','engineworks','gatehouse','minster','clockhouse','vat','alehouse','forge','stackworks','stairtower','villa','emporium']){
  const make=shapes[name];shapes[name]=(m,h,design,r,rich)=>{const {look}=design;if(look.mat===MAT.curtain)design={...design,look:{...look,mat:MAT.punched,bay:1.1,floor:1.35}};return make(m,h,design,r,rich)}
}
finials.orb=(m,x,y,z)=>{
  m.box(x,y,z,1.2,.32,1.2,brass.dull);m.drum(x,y+.32,z,.3,.5,brass.bright,.3,7);m.drum(x,y+.82,z,.3,.5,brass.bright,.66,9);m.drum(x,y+1.32,z,.66,.62,brass.bright,.12,9);m.drum(x,y+1.9,z,.09,.9,brass.dull,.03,5);return 2.7
};
// An airship heading along +X, with its envelope centered at height y.
function airship(m,x,y,z,k,tint){
  const L=8.6*k,R=2.1*k,n=10,hull=[[-1,.03],[-.86,.42],[-.6,.8],[-.2,1],[.25,.98],[.62,.74],[.88,.38],[1,.05]],at=(i,j)=>{const a=j*2*Math.PI/n,q=hull[i];return [x+q[0]*L,y+Math.sin(a)*q[1]*R,z+Math.cos(a)*q[1]*R]};
  for(let i=1;i<hull.length;i++)for(let j=0;j<n;j++)m.quad(at(i-1,j),at(i,j),at(i,j+1),at(i-1,j+1),j%2?tint:blend(tint,brass.cream,.16),.9+.12*Math.sin(j*2*Math.PI/n));
  for(const i of [2,3,4,5])for(let j=0;j<n;j++){const a=at(i,j),b=at(i,j+1);m.beam([a[0],y+(a[1]-y)*1.02,z+(a[2]-z)*1.02],[b[0],y+(b[1]-y)*1.02,z+(b[2]-z)*1.02],.16*k,brass.dull)}
  for(const s of [-1,1]){m.quad([x-L*.98,y,z+s*.1*k],[x-L*.66,y,z+s*R*.6],[x-L*.8,y,z+s*R*1.25],[x-L*1.05,y,z+s*R*1.15],brass.copper);m.quad([x-L*.98,y+s*.1*k,z],[x-L*.66,y+s*R*.6,z],[x-L*.8,y+s*R*1.1,z],[x-L*1.05,y+s*R,z],brass.copper)}
  // The gondola hangs on cables.
  const g=y-R-1.1*k;const wood=0x5c3d28;m.box(x+.2*k,g,z,4.4*k,.9*k,1.1*k,wood,brass.dull);m.as(MAT.sign,()=>m.box(x+.2*k,g+.4*k,z,3.8*k,.24*k,1.16*k,0xdfe9d2));
  // Shaped like a ship: a keel, a raised stern and a long bowsprit.
  for(const s of [-1,1]){m.tri([x+2.4*k,g+.9*k,z+s*.55*k],[x+2.4*k,g,z+s*.55*k],[x+4*k,g+.95*k,z],wood,.9);m.tri([x-2*k,g,z+s*.55*k],[x+2.4*k,g,z+s*.55*k],[x+.4*k,g-.6*k,z],wood,.7)}
  m.tri([x+2.4*k,g+.9*k,z-.55*k],[x+2.4*k,g+.9*k,z+.55*k],[x+4*k,g+.95*k,z],brass.dull);m.box(x-2*k,g+.5*k,z,1.1*k,1*k,1.2*k,wood,brass.copper);m.beam([x+3.6*k,g+.9*k,z],[x+5.2*k,g+1.3*k,z],.12*k,brass.dull);
  for(const a of [-1.6,0,2.2])for(const s of [-1,1])m.beam([x+a*k,g+.9*k,z+s*.45*k],[x+a*1.3*k,y-R*.8,z+s*.6*k],.08*k,brass.iron);
  m.box(x-2.2*k,g+.3*k,z,.5*k,.34*k,.34*k,brass.bright);m.box(x-2.5*k,g-.3*k,z,.1*k,1.5*k,.2*k,brass.iron)
}
// An aerodrome on a rock in the harbor: a mast with an airship moored to it, a
// hangar and a boiler house. It is scenery.
landmarks.aerodrome=(m,x,z)=>{
  m.drum(x,-2,z,14.5,2.1,0x6b5a4a,13,12);m.drum(x,.1,z,12.6,.25,0x7a6a54,12.3,12);
  // The hangar, a long barrel vault.
  const n=9,hx=x-4.4,hz=z+4,R=3.3,arch=i=>{const a=Math.PI*i/n;return [Math.cos(a)*R,Math.sin(a)*R*1.15]};
  for(let i=0;i<n;i++){const [a,b]=arch(i),[c,d]=arch(i+1);m.as(MAT.roof,()=>m.quad([hx-6,.3+b,hz+a],[hx+6,.3+b,hz+a],[hx+6,.3+d,hz+c],[hx-6,.3+d,hz+c],i%3===1?brass.dull:brass.verdigris,.8+.05*i));for(const s of [-6,6])m.tri([hx+s,.3,hz],[hx+s,.3+b,hz+a],[hx+s,.3+d,hz+c],0x74402f)}
  m.box(hx+6.06,.3,hz,.1,2.7,3.2,0x2a211c);
  // The mast.
  const X=x+4.4,Z=z-3.4,H=13.2;for(const a of [-1,1])for(const b of [-1,1]){m.beam([X+a*1.7,.3,Z+b*1.7],[X+a*.3,H,Z+b*.3],.26,brass.dull);for(let i=0;i<4;i++){const y=.3+i*3.2,k=1.7-i*.35;m.beam([X+a*k,y,Z+b*k],[X-a*(k-.35),y+3.2,Z+b*(k-.35)],.14,brass.iron)}}
  m.drum(X,H-.4,Z,1.1,.3,brass.bright,1.1,8);m.drum(X,H-.1,Z,.24,1.8,brass.bright,.08,6);
  // It swings a little on its mooring.
  craft(m,bodyOfCraft(b=>airship(b,-9.8,0,0,.98,0xa8572f)),t=>[X,H+.9+.16*Math.sin(t*.7),Z,.2*Math.sin(t*.23),1]);
  // The boiler house.
  const bx=x+5.6,bz=z+4.6;block(m,bx,.3,bz,5,3,4.4,{...city.looks.brick,mat:MAT.punched,wall:0x7d4331,roof:0x4a403a,bay:1.2,floor:1.5},{ground:true});cog(m,bx,1.9,bz+2.35,1.15,brass.bright,{back:false,rate:.7});
  m.drum(bx+1.3,3.3,bz-.9,.7,6.2,0x7d4331,.5,9);m.drum(bx+1.3,9.2,bz-.9,.56,.5,brass.iron,.72,9);return [[bx+1.3,9.7,bz-.9]]
};
