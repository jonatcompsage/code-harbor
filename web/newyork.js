'use strict';
// What makes the city New York. The drawing code takes its streets, shoreline,
// building types, colors, roofs and light from here, so another city is another
// entry in this table.
const cities={};
cities['new-york']={
  name:'New York',
  // What stands in the harbor, from `landmarks` in island.js.
  landmark:'liberty',
  // Low evening sun from the Hudson side.
  light:{
    sun:[-.76,.5,.42],
    day:{sunTone:[2.75,1.86,1.08],zenith:[.13,.27,.47],horizon:[.62,.55,.55],glow:[1,.46,.18],skyFill:[.25,.33,.49],groundFill:[.21,.18,.17],deep:[.016,.083,.106]},
    night:{sunTone:[.3,.36,.55],zenith:[.012,.02,.05],horizon:[.06,.085,.15],glow:[.05,.05,.09],skyFill:[.1,.13,.22],groundFill:[.05,.055,.08],deep:[.006,.018,.035]}
  },
  police:0xf1f3f4,
  // The car to ride behind, from cars.js.
  ownCar:{ride:'cab',tint:0xf5b81f,icon:'car',name:'yellow cab'},
  ground:{land:0x4e5b3b,uiLand:0x536140,walk:0x8f8b83,road:0x3f434a,avenue:0x363a41,line:0xb79a5c,quay:0x9c968a,wall:0x5c5a55,lawn:0x4d6a35,path:0xa89a7c,sand:0xb7a684,deck:0x7f6a54,far:0x65684f},
  // Units along the island (block) and across it (row). The island bends by
  // `bend` radians either way. A diagonal avenue cuts through larger grids.
  streets:{block:[14.2,21],row:[12,16],side:1.45,avenue:2.7,bend:.23,edge:1.6,diagonal:[[.14,-.62],[.93,.5]],diagonalRows:7},
  coast:{
    // Island width along its length, 0 at the upstream end and 1 at the harbor.
    taper:t=>t<.13?.58+t*2.8:t>.74?1-(t-.74)*2.3:1,
    lean:t=>.5+.17*Math.sin(t*6.3+.7),ragged:4.6,tip:3.4
  },
  // The year of a file's language picks the era of its building. Each era has its
  // mix of building types by height, as [type, share, look]. The look sets the
  // walls and windows when they differ from the type's own. `tone` is how far the
  // era's own materials pull the borough's color, and `trim` lightens its edges. `grand` is for the buildings
  // that much of the code depends on. Files in no known language are plain.
  eras:[
    {until:1979,name:'Carved stone',about:'carved stone, with arches at the street, deep cornices and mansard roofs',tone:.5,grand:['palazzo'],crowns:{mansard:55,dome:25,flat:20},
      tall:[['palazzo',50],['flatiron',30,'palazzo'],['loft',20,'palazzo']],middle:[['palazzo',44],['flatiron',24,'palazzo'],['loft',20,'palazzo'],['gablehouse',22,'palazzo']],low:[['palazzo',45],['gablehouse',35,'palazzo'],['walkup',25,'palazzo']]},
    {until:1989,name:'Art Deco',about:'Art Deco towers, with tall piers, setbacks and stepped crowns',tone:.3,grand:['setback'],crowns:{spire:45,ziggurat:55},
      tall:[['setback',52],['capstone',24,'setback'],['brick',16,'setback'],['flatiron',16,'setback']],middle:[['setback',44],['capstone',24,'setback'],['brick',20,'setback'],['flatiron',18,'setback']],low:[['setback',40],['capstone',24,'setback'],['loft',26,'setback'],['palazzo',16,'setback']]},
    {until:1994,name:'Brick',about:'masonry towers that step back, courtyard blocks, lofts and walk-ups',tone:.22,grand:['setback',0,'brick'],crowns:{flat:22,pyramid:18,mansard:16,garden:34,dome:10},
      tall:[['setback',36,'brick'],['brick',32],['flatiron',22,'brick'],['loft',14]],middle:[['brick',32],['setback',24,'brick'],['flatiron',18,'brick'],['loft',18],['gablehouse',20,'brick']],low:[['walkup',38],['gablehouse',36,'brick'],['loft',28],['palazzo',14,'brick']]},
    {until:2003,name:'Mid-century',about:'mid-century slabs and stepped office blocks, with long bands of windows and flat roofs',tone:.3,grand:['setback',0,'ribbon'],crowns:{flat:70,garden:30},
      tall:[['slab',26],['ribbon',22],['braced',24,'slab'],['frameup',20,'ribbon'],['setback',14,'ribbon'],['brick',10,'ribbon']],middle:[['ribbon',24],['slab',20],['braced',18,'slab'],['frameup',20,'ribbon'],['setback',14,'ribbon'],['brick',12,'ribbon']],low:[['ribbon',34],['slab',20],['frameup',20,'ribbon'],['capstone',14,'ribbon'],['walkup',18,'ribbon']]},
    {until:2013,name:'Glass',about:'glass towers, some sloped, some curved and some built of shifted boxes',tone:.68,trim:0xd3dde1,grand:['stacked'],
      tall:[['glass',46],['blades',26,'glass'],['frameup',20,'stacked'],['braced',16,'glass'],['curved',12,'stacked']],middle:[['glass',46],['blades',24,'glass'],['frameup',20,'stacked'],['capstone',16,'glass'],['curved',12,'stacked']],low:[['glass',50],['frameup',24,'stacked'],['capstone',22,'glass'],['blades',20,'glass']]},
    {until:9999,name:'Twisted glass',about:'the newest glass, twisted or cut in facets',tone:.72,trim:0xe3ebee,grand:['twist'],
      tall:[['twist',38],['blades',26,'facet'],['braced',22,'facet'],['stacked',16,'facet']],middle:[['twist',36],['blades',26,'facet'],['braced',18,'facet'],['stacked',18,'facet']],low:[['facet',44],['glass',26],['blades',22,'facet'],['capstone',16,'facet']]}
  ],
  ages:'Languages from the 1970s are carved stone, the 1980s are Art Deco, the early 1990s are brick, 1995 to 2003 are plain mid-century slabs, up to 2013 is glass, and anything newer is pale or faceted glass.',
  plain:{name:'Plain',tone:.1,grand:['loft'],tall:[['loft',100]],middle:[['loft',100]],low:[['loft',60],['walkup',40]]},
  // One look for each borough: wall colors, trim, roofs, and the building types it
  // favors by height, as [type, share]. `suits` lists what the borough is for, best
  // match first. Neighbors never share a look.
  quarters:[
    {name:'Sand',color:0xc9b48a,walls:[0xbca67c,0xc8b48e,0xae976f],trim:0xd6c8a8,roofs:[0x8f8570,0x7a7263],suits:['api','logic'],tall:[['setback',80],['curved',20]],middle:[['setback',70],['brick',30]],low:[['loft',60],['walkup',40]]},
    {name:'Red',color:0xa3452f,walls:[0x7f4032,0x70372c,0x8b4a39],trim:0xcbbb9e,roofs:[0x5a4a44,0x6b5a50],suits:['logic','screens','jobs'],tall:[['brick',60],['setback',40]],middle:[['brick',85],['loft',15]],low:[['walkup',65],['brick',35]]},
    {name:'Blue',color:0x4f86ad,walls:[0x4f7f9f,0x5d8fb0,0x41708f],trim:0xb4c3cb,roofs:[0x55636c,0x6a7880],suits:['screens','logic'],tall:[['glass',75],['stacked',25]],middle:[['glass',70],['stacked',30]],low:[['glass',55],['stacked',45]]},
    {name:'White',color:0xd9d8d2,walls:[0xc6c4bc,0xd2d0c8,0xb8b6af],trim:0xe2e0d8,roofs:[0xa5a49e,0x94938e],suits:['tests','screens'],tall:[['ribbon',80],['curved',20]],middle:[['ribbon',85],['curved',15]],low:[['ribbon',100]]},
    {name:'Bronze',color:0x5a4131,walls:[0x4a3729,0x574030,0x3d2f26],trim:0x4a3c31,roofs:[0x3c342e,0x4a423a],suits:['shared','ai','data'],tall:[['slab',85],['curved',15]],middle:[['slab',100]],low:[['slab',60],['loft',40]]},
    {name:'Terracotta',color:0xc87a4a,walls:[0xa3694a,0xae7755,0x966043],trim:0xe0cda9,roofs:[0x7d6450,0x8a705a],suits:['logic','screens','docs'],tall:[['setback',65],['brick',35]],middle:[['brick',50],['setback',50]],low:[['walkup',50],['loft',50]]},
    {name:'Green',color:0x5f8b77,walls:[0x567d6c,0x638b79,0x4b6f60],trim:0xbccabd,roofs:[0x4c5c54,0x5f7067],suits:['data','shared'],tall:[['loft',45],['setback',55]],middle:[['loft',80],['brick',20]],low:[['loft',100]]},
    {name:'Brown',color:0x6b4334,walls:[0x5d3a2e,0x6b4536,0x4f3128],trim:0x9a7f68,roofs:[0x453b36,0x554943],suits:['docs','logic'],tall:[['setback',70],['brick',30]],middle:[['setback',45],['brick',55]],low:[['walkup',100]]},
    {name:'Silver',color:0xa9bcc4,walls:[0x97acb5,0xa8bbc2,0x869ba5],trim:0xd0d7d9,roofs:[0x7c878c,0x90999c],suits:['screens','ai'],tall:[['stacked',60],['curved',40]],middle:[['stacked',65],['curved',35]],low:[['stacked',70],['glass',30]]},
    {name:'Yellow',color:0xd8ae55,walls:[0xb0925a,0xbd9f65,0xa28550],trim:0xeadbb0,roofs:[0x857350,0x74664a],suits:['tools','jobs','logic'],tall:[['brick',70],['loft',30]],middle:[['brick',60],['loft',40]],low:[['walkup',45],['loft',55]]},
    {name:'Slate',color:0x5b6a7a,walls:[0x4e5c6b,0x5c6b7a,0x434f5c],trim:0x9aa7b2,roofs:[0x3f4850,0x4d565e],suits:['shared','jobs','data'],tall:[['slab',35],['setback',65]],middle:[['ribbon',55],['setback',45]],low:[['loft',55],['ribbon',45]]},
    {name:'Sea green',color:0x5fa596,walls:[0x578a7f,0x68998e,0x4b796f],trim:0xbfd4cd,roofs:[0x4d6962,0x5d7a72],suits:['screens','ai','logic'],tall:[['glass',55],['curved',45]],middle:[['glass',60],['curved',40]],low:[['glass',50],['curved',50]]},
    {name:'Pink',color:0xc49490,walls:[0xb0827c,0xbd908a,0x9f726d],trim:0xdcc6bf,roofs:[0x7d6864,0x8d7672],suits:['jobs','logic','api'],tall:[['setback',45],['slab',55]],middle:[['setback',60],['ribbon',40]],low:[['loft',50],['walkup',50]]},
    {name:'Charcoal',color:0x3b3f46,walls:[0x33373d,0x3e434a,0x2a2d32],trim:0x7a7f86,roofs:[0x2f3236,0x3d4146],suits:['tools','shared','ai'],tall:[['slab',50],['glass',50]],middle:[['brick',55],['slab',45]],low:[['loft',60],['brick',40]]}
  ],
  // Bridge designs. The kind of bridge says what an API does. The design within
  // a kind, its paint and its lights only tell bridges apart.
  bridges:{
    read:['through','viaduct','cantilever','deck','bowstring'],write:['stone','steel','lattice','slim','double'],stream:['fan','harp','twin'],
    paint:{through:[0x3d8f86,0x6d8a9c,0xa5563c],viaduct:[0xb9a888,0x9c8f82,0xa9765e],cantilever:[0x8c7a62,0x7d8b93,0x8f5a43],deck:[0xb7b5ac,0x7f97a3,0x9b5b42],bowstring:[0x54707f,0x4f7f5e,0x9a9c98],
      stone:[0xb89a74,0xa3927e,0xc2ab88],steel:[0x5b7a94,0x6b8799,0x54707c],lattice:[0x8b9196,0x74685c,0x9aa096],slim:[0xcfd3d2,0xb9c4c9,0xd6ccb8],double:[0x5f6f7c,0x7d5648,0x7c8580],fan:[0xe9edee,0xd8c9a8],harp:[0xdfe6e8,0xb9c7cd],twin:[0xe9edee,0xcfd8da]},
    trunk:{tower:0xf0e4d2,top:0xfffaf0,band:0xd97757},
    lights:[0x35e0b8,0x4fd0ff,0x8fb4ff,0x5ff0d8,0xb79cff]
  },
  heights:{tall:25,middle:11},
  // Material, wall colors, trim, and the size of a window bay and a floor.
  looks:{
    setback:{mat:'piers',walls:[0xb9a582,0xa89270,0xc2b69e,0xa07e5c,0x8f674a,0xaaa294,0x7f5c45,0x96897a],trim:0xc4b89f,bay:.82,floor:.96},
    glass:{mat:'curtain',walls:[0x6fa5c4,0x4f8bb0,0x86b4c6,0x3f7a9e,0x5f9fae,0x7c9fb0],trim:0x9aa5aa,bay:.95,floor:1.02},
    slab:{mat:'bronze',walls:[0x2f2d2f,0x47392f,0x35393f,0x5b4636,0x3f3f42],trim:0x4a4641,bay:1.05,floor:1.02},
    curved:{mat:'ribbon',walls:[0xa58a70,0xb3aea4,0x8a6b55,0x74828b],trim:0xb9b2a5,bay:1.1,floor:1.04},
    stacked:{mat:'curtain',walls:[0x8fb8c9,0x6f9fb8,0xa6c3cb,0x5a8ca6],trim:0xadaeaa,bay:1.05,floor:1.05},
    ribbon:{mat:'ribbon',walls:[0xb4b1a9,0xa3a09a,0xbdb8ad,0x8f897f,0xa79580],trim:0xc3beb3,bay:1.15,floor:1.05},
    brick:{mat:'punched',walls:[0x7d4333,0x8a4d39,0x6b382e,0x95634a,0x5e362e,0x9c7558,0x84594a],trim:0xb8ab95,bay:.92,floor:1.02},
    loft:{mat:'loft',walls:[0xb0a692,0x86503e,0x777e7b,0xa08a6c,0x654237,0xb7b1a5],trim:0xbab19e,bay:1.4,floor:1.32},
    palazzo:{mat:'punched',walls:[0xc4b594,0xb6aa92,0xcabfa6,0xa99a80],trim:0xddd0b4,bay:1.15,floor:1.32},
    twist:{mat:'curtain',walls:[0x86aebb,0x6f9fb4,0x9ab8bd],trim:0xc3ccce,bay:.9,floor:1.02},
    facet:{mat:'curtain',walls:[0x7ba3b8,0x92b2bf,0x688fa8],trim:0xc9d2d4,bay:.9,floor:1.02},
    walkup:{mat:'punched',walls:[0x7a4334,0x683a30,0x94644a,0xa38c70,0x875142,0x746455,0xaea28b],trim:0xb0a38b,bay:1.1,floor:1.2}
  },
  // The bodies that stand for what code is built from or is for, a family for
  // each. See forms.js and families.js. Files of plain functions
  // keep the shapes of their language's age, with `spare` for shapes that mean something.
  forms:{threads:['strands','twins','bundle'],objects:['wings','rowhouses','campus'],functional:['curved','twist','wedge','sway','stair','turned'],map:['rack','pods','comb'],list:['piles','decks','crates'],tree:['forks','boughs','canopy'],
    models:['cabinet','bookcase','cards'],queries:['gate','funnel','sluice'],database:['silos','platters','rotunda'],cache:['reservoir','cistern','orbs'],screens:['layout','marquee','panes'],
    tests:['school','testrig','lab'],setup:['craneworks','depot'],commands:['firehouse','windmill'],routes:['station','junction']},
  // Roofs that go with one type, and how far they rise.
  tops:{capstone:'hat',gablehouse:'gables'},rises:{hat:6.6,gables:7},
  spare:{curved:'ribbon',twist:'facet',stacked:'glass'},
  crowns:{pyramid:22,dome:10,ziggurat:20,mansard:12,garden:12,flat:12,spire:12},
  copper:[0x4d7a6f,0x446e64,0x5d8376,0x6e4a3b,0x454e54],
  // The low city across the river.
  farRows:[0x7d584a,0x877361,0x75736f,0x94866f,0x664e43,0x807d78],
  titles:{board:0x13262c,frame:0x3b4044,trim:0xc9b48a,letters:0xfff4dc},
  // The one or two buildings where HTML pages are stacked.
  sheets:[0xe4e1d8,0xd6d8d6,0xece8dd,0xccd2d3],
  gallery:{name:'White boxes',color:0xdedbd1,walls:[0xc9c4b8,0xb9b6ab,0xd2cdc0],trim:0xe0dccf,roofs:[0x8d8f8c,0x9a9b96],suits:[],tall:[['loft',100]],middle:[['loft',100]],low:[['loft',100]]},
  roofs:[0x5e5b58,0x77746f,0x47484c,0x8e8a83,0x675c53],
  trees:[0x35562f,0x3f6231,0x4a6b34,0x2e4d2f,0x587036,0x86703a,0x7d5233,0x3a5a34],
  cabs:[0xe0a12a,0xe0a12a,0x9da1a4,0x2a2f35,0x74302a,0xc4c1ba],
  awnings:[0x1f6f63,0x355f96,0xb3492f,0x8f2f35]
};
// The material of the types that always borrow one.
for(const [shape,look] of Object.entries({braced:'slab',flatiron:'palazzo',capstone:'setback',blades:'glass',gablehouse:'brick',frameup:'ribbon'}))cities['new-york'].looks[shape]=cities['new-york'].looks[look];
let city=cities['new-york'];
