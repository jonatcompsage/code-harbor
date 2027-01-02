'use strict';
// A city of brass, brick and boilers in the same plan. Like Gotham it starts from
// New York and replaces only the look: every rule about size and meaning stays.
// Brass is decoration. Gold windows still mean tested code, so rooms here are lit
// in pale gaslight green.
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
