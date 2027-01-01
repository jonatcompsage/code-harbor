'use strict';
// World X follows the long axis of the island. East River is on the +Z side.
// Parcel assignments live for the project session, independent of the time slider.
function streetSeed(text){
  let n=13579;
  for(const ch of text)n=(Math.imul(n,31)+ch.codePointAt(0))>>>0;
  return n
}
// Streets are laid out straight, then the whole island is bent. `rowLine(j)` is
// the straight position of street j. Street 0 is the long avenue.
const chance=text=>streetSeed(text)*2654435761%4294967296/4294967296;
const rowLines=new Map([[0,0]]);
function rowLine(j){
  if(!rowLines.has(j)){
    const s=Math.sign(j),[low,high]=city.streets.row;
    rowLines.set(j,rowLine(j-s)+s*(low+(high-low)*chance('row'+j)))
  }
  return rowLines.get(j)
}
function strip(plan,i,left){
  const {cols,rows}=plan,[narrow,wide]=city.streets.block,t=clamp((i+.5)/cols,0,1),large=rows>=city.streets.diagonalRows;
  const right=left+narrow+(wide-narrow)*chance('block'+i+plan.name);
  const jog=large?Math.round((chance('jog'+(i>>1)+plan.name)-.5)*2.6):0;
  const count=Math.max(2,Math.round(city.coast.taper(t)*rows)+jog);
  const north=clamp(Math.round(count*(large?city.coast.lean(t):t<.33?.56:.44)+.54*Math.sin(i*1.36)),1,count-1);
  return {i,left,right,mid:(left+right)/2,north,south:count-north,t}
}
// The streets come first, as many as the boroughs need. Then the land is divided
// among them, and only then are lots drawn, set back from borough edges.
// Each plan has its own number, and counts the times its ground has changed.
let plansMade=0;
function districtPlan(paths,files,{name='',web=null,copies=[],ui=false,stacks=[],weight=null}={}){
  const facts=p=>files.has(p)?factsOf(p,files.get(p)):null,uses=web?.uses||new Map();
  const outline=survey(paths,{facts,uses,callers:new Set(web?.llm?.callers),ui,copies,stacks}),need=demand(outline.tree);
  aim(outline,uses,ui,t=>chance(t+name));
  const n=paths.length,cols=Math.max(12,Math.ceil(Math.sqrt(3.5*n))),green=Math.max(5,Math.round(need*.055));
  let plan;
  for(let rows=Math.max(5,Math.ceil((need+green)/(.86*cols)));;rows++){
    plan={mark:++plansMade,grown:0,name,cols,rows,ui,...outline,blocks:[],cells:new Map(),parcels:[],plazas:[],address:new Map(),owner:new Map(),bridge:null,back:null};
    let left=-cols*8.8;
    for(let i=0;i<cols;i++){const b=strip(plan,i,left);left=b.right;plan.blocks.push(b);if(i===Math.floor(cols*.76))plan.bridge=b;if(i===Math.floor(cols*.3))plan.back=b}
    if(rows>=city.streets.diagonalRows)plan.diagonal=city.streets.diagonal.map(([t,v])=>{const b=plan.blocks[Math.floor(t*cols)];return [b.mid,v<0?rowLine(-b.north)*-v:rowLine(b.south)*v]});
    for(const b of plan.blocks)for(let j=-b.north;j<b.south;j++)addCell(plan,b,j);
    if(room([...plan.cells.values()])>=need*1.07+green)break
  }
  // The bends are fixed when the plan is made, so later lots do not move old ones.
  const span=plan.blocks.at(-1).right-plan.blocks[0].left,deep=plan.rows*14,turn=k=>2*Math.PI*chance(k+name);
  plan.wave=2*Math.PI/(span*(1.25+.35*chance('wave'+name)));plan.phase=.5+chance('phase'+name)*1.7;plan.bend=city.streets.bend*(.75+.45*chance('bend'+name));
  plan.waves=[[.085,2*Math.PI/(span*.46),turn('swing')],[.13,2*Math.PI/(deep*1.5),turn('sway')]];
  plan.park={kind:'park',name:'',path:'',files:[],kids:[],count:0,need:green,at:[-.24,ui?.3:.2]};
  plan.park.up=plan.tree;plan.tree.kids.push(plan.park);
  divide(plan.tree,[...plan.cells.values()]);
  const leaves=a=>a.kids.length?a.kids.flatMap(leaves):[a];
  plan.leaves=leaves(plan.tree).filter(a=>a!==plan.park);
  for(const a of [...plan.leaves,plan.park])for(const c of a.cells)c.area=a;
  for(const a of plan.leaves)for(const p of a.files)plan.owner.set(p,a);
  dress(plan);
  for(const c of plan.cells.values())if(c.area!==plan.park)buildable(plan,c);
  // The biggest go to the heart of their borough.
  plan.value=path=>files.has(path)?bodyOf(files.get(path),weight?.get(path)):0;
  assignLots(plan,paths);
  plan.value=()=>0;
  return plan
}
const cellAt=(plan,i,j)=>plan.cells.get(i*4096+j);
const boroughAt=c=>c&&(c.area.in||c.area);
function addCell(plan,b,j,area=null){
  const c={i:b.i,j,b,x:b.mid,z:(rowLine(j)+rowLine(j+1))/2,area};
  c.open=!!layLot(plan,c,{});plan.cells.set(c.i*4096+j,c);return c
}
// Borough edges, where a wide street with a green middle runs.
function edgesOf(plan,c){
  const other=(i,j)=>{const q=cellAt(plan,c.i+i,c.j+j);return !!q&&boroughAt(q)!==boroughAt(c)};
  return {w:other(-1,0),e:other(1,0),n:other(0,-1),s:other(0,1)}
}
function layLot(plan,c,edge,firm=false){
  const {side,avenue,edge:back}=city.streets,{b,j}=c,r=k=>chance(b.i+'/'+j+k+plan.name),seed=streetSeed(plan.name+b.i+'/'+j+'lot');
  const x1=b.left+1.725+(edge.w?back:0),x2=b.right-1.725-(edge.e?back:0);
  const lo=rowLine(j)+(j===0?avenue:side)+(edge.n?back:0),hi=rowLine(j+1)-(j===-1?avenue:side)-(edge.s?back:0),width=x2-x1,depth=hi-lo,mid=(x1+x2)/2;
  const sx=Math.min(1.42,width*(.82+.18*r('w'))/12),sz=depth*(.86+.14*r('d'))/11.8;
  const lot={x:mid+(r('x')-.5)*(width-12*sx),z:(lo+hi)/2+(r('z')-.5)*(depth-11.8*sz),sx,sz,b,j,seed,cell:c,slab:{x:mid,z:(lo+hi)/2,w:width,d:depth}};
  if(plan.diagonal){
    // Lots along the diagonal give way to it. The tightest become plazas.
    const [[x1,z1],[x2,z2]]=plan.diagonal,L=Math.hypot(x2-x1,z2-z1),cos=(x2-x1)/L,sin=(z2-z1)/L;
    const along=(lot.x-x1)*cos+(lot.z-z1)*sin,off=(lot.z-z1)*cos-(lot.x-x1)*sin;
    if(along>-6&&along<L+6){
      const reach=6*sx*Math.abs(sin)+5.9*sz*cos+3.1;
      if(Math.abs(off)<reach){
        const want=(reach-Math.abs(off))/cos,trim=Math.min(want,11.8*sz-(firm?4.4:6.8));
        if(want>trim+.01)return null;
        lot.sz-=trim/11.8;lot.z+=Math.sign(off)*trim/2
      }
    }
  }
  return lot
}
function buildable(plan,c){
  const edge=edgesOf(plan,c),lot=layLot(plan,c,edge,true);
  c.edge=edge;
  if(lot&&c.open){c.lot=lot;plan.parcels.push(lot)}
  else plan.plazas.push({cell:c,seed:streetSeed(plan.name+c.i+'/'+c.j),slab:(lot||layLot({...plan,diagonal:null},c,edge)).slab})
}
// Give each borough a look that suits it and that no neighbor has.
function dress(plan){
  const beside=new Map(plan.boroughs.map(b=>[b,new Set()])),used=new Map();
  for(const c of plan.cells.values())for(const [i,j] of [[1,0],[0,1],[1,1],[1,-1]]){
    const a=boroughAt(c),b=boroughAt(cellAt(plan,c.i+i,c.j+j));
    if(b&&a!==b&&beside.has(a)&&beside.has(b)){beside.get(a).add(b);beside.get(b).add(a)}
  }
  plan.beside=beside;
  for(const b of [...plan.boroughs].sort((a,b)=>b.count-a.count||(a.key<b.key?-1:1))){
    const cost=q=>{const fit=q.suits.indexOf(b.role);return (fit<0?5:fit*.8)+(used.get(q)||0)*3.2+([...beside.get(b)].some(o=>o.quarter===q)?100:0)+chance(q.name+b.key)};
    if(b.stacks){b.quarter=city.gallery;continue}
    b.quarter=city.quarters.reduce((best,q)=>cost(q)<cost(best)?q:best);used.set(b.quarter,(used.get(b.quarter)||0)+1)
  }
}
// From the straight plan to the bent one: a long curve, a shorter swing along
// the island and a sway across it.
function bent(plan,x,z){
  const a=Math.atan(plan.bend*Math.sin(plan.wave*x+plan.phase)),k=plan.bend/plan.wave,[[s,w,p],[t,v,q]]=plan.waves;
  return [x-z*Math.sin(a)+t/v*(Math.sin(v*z+q)-Math.sin(q)),k*(Math.cos(plan.phase)-Math.cos(plan.wave*x+plan.phase))+z*Math.cos(a)+s/w*Math.sin(w*x+p)]
}
// The angle a building faces there, between those of its two streets.
function heading(plan,x,z=0){
  const [a,b]=bent(plan,x-1,z),[c,d]=bent(plan,x+1,z),[e,f]=bent(plan,x,z-1),[g,h]=bent(plan,x,z+1);
  return (Math.atan2(d-b,c-a)+Math.atan2(e-g,h-f))/2
}
// Where a file that appears later belongs: the area sharing most of its path.
function areaFor(plan,path){
  const parts=folderOf(path).split('/'),words=wordsOf(path.split('/').pop());
  let best=plan.leaves[0],top=-1;
  for(const a of plan.leaves){
    const base=a.path?a.path.split('/'):[];
    let same=0;while(same<base.length&&base[same]===parts[same])same++;
    const inside=same===base.length,name=wordsOf(a.name);
    const score=same*10+(inside?4:0)+(inside&&base.length===parts.length&&a.kind!=='mix'?5:0)+(a.kind==='guess'?(words.some(w=>name.includes(w))||purposes[a.role]?.words.test(words[0]||'')?3:a.rest?1:0):0);
    if(score>top){top=score;best=a}
  }
  return best
}
function assignLots(plan,paths){
  const later=paths.filter(p=>!plan.address.has(p)&&!plan.owner.has(p));
  for(const p of later){const a=areaFor(plan,p);a.files.push(p);plan.owner.set(p,a);for(let b=a;b;b=b===a.in?null:a.in)b.count=sizeOf(b)}
  const near=(p,at)=>Math.hypot(p.x-at.x,(p.z-at.z)*1.14);
  for(const a of plan.leaves){
    const list=a.files.filter(p=>!plan.address.has(p)).sort((x,y)=>plan.value(y)-plan.value(x)||(x<y?-1:1));
    if(!list.length)continue;
    if(!a.spot){
      // Tall buildings gather off the middle of their area.
      const c=a.cells.filter(c=>c.lot),mean=k=>c.reduce((s,q)=>s+q[k],0)/(c.length||1),wide=k=>Math.max(...c.map(q=>q[k]))-Math.min(...c.map(q=>q[k]));
      a.spot=c.length?{x:mean('x')+(chance(a.name+a.path+'x')-.5)*wide('x')*.6,z:mean('z')+(chance(a.name+a.path+'z')-.5)*wide('z')*.6}:{x:0,z:0}
    }
    for(const path of list){
      const open=cells=>cells.filter(c=>c.lot&&!c.lot.path&&!c.lot.shed).map(c=>c.lot);
      let free=open(a.cells);
      if(!free.length&&a.in)free=open([...plan.cells.values()].filter(c=>c.area.in===a.in));
      if(!free.length)free=claim(plan,a)||annex(plan,a);
      const lot=free.reduce((x,y)=>near(y,a.spot)<near(x,a.spot)?y:x);
      lot.path=path;plan.address.set(path,lot)
    }
  }
  plan.minX=plan.blocks[0].left-10;
  plan.tip=clamp(plan.rows*city.coast.tip,19,48);
  plan.maxX=plan.blocks.at(-1).right+plan.tip;
  plan.span=plan.maxX-plan.minX;
  plan.middle=(plan.maxX+plan.minX)*.5;
}
// A full area takes over a free lot at its edge, from the park or a neighbor,
// as long as every area it leaves stays in one piece.
const chainOf=a=>{const out=[];for(;a;a=a.up)out.push(a);return out};
function claim(plan,area){
  const own=new Set(area.cells),mine=chainOf(area),tried=new Set();
  const options=[];
  for(const c of area.cells)for(const [i,j] of near4){
    const q=cellAt(plan,c.i+i,c.j+j);if(!q||own.has(q)||tried.has(q)||!q.open||plan.shelf?.cells.includes(q))continue;tried.add(q);
    if(q.area!==plan.park&&(!q.lot||q.lot.path||q.lot.shed))continue;
    const theirs=chainOf(q.area),meet=theirs.findIndex(a=>mine.includes(a));
    options.push({q,from:theirs.slice(0,meet),to:mine.slice(0,mine.indexOf(theirs[meet])),far:q.area===plan.park?0:meet})
  }
  options.sort((a,b)=>a.far-b.far||a.q.i-b.q.i||a.q.j-b.q.j);
  for(const {q,from,to} of options){
    if(!from.every(a=>a.cells.length>1&&pieces(a.cells.filter(c=>c!==q)).length===1))continue;
    const was=q.area;q.area=area;
    if(!q.lot){buildable(plan,q);if(!q.lot){q.area=was;continue}}
    for(const a of from)a.cells=a.cells.filter(c=>c!==q);
    for(const a of to)a.cells.push(q);
    plan.grown++;
    return [q.lot]
  }
  return null
}
// Failing that, it gets new blocks at the upstream end.
function annex(plan,area){
  const first=plan.blocks[0],b=strip(plan,first.i-1,0);
  b.left=first.left-b.right;b.right=first.left;b.mid=(b.left+b.right)*.5;
  plan.blocks.unshift(b);plan.grown++;
  const out=[];
  for(let j=-b.north;j<b.south;j++){const c=addCell(plan,b,j,area);for(const a of chainOf(area))a.cells.push(c);buildable(plan,c);if(c.lot)out.push(c.lot)}
  return out.length?out:annex(plan,area)
}
// Neighbor offsets keep the shore continuous through changes of block depth.
function boundary(plan,b,s){
  return rowLine(s>0?b.south:-b.north)+s*2
}
function coasts(plan,s){
  const blocks=plan.blocks,k=plan.tip/19;
  let p=blocks.map((b,i)=>{
    const prev=blocks[Math.max(0,i-1)];
    const wild=city.coast.ragged*chance('shore'+b.i+s+plan.name)+2.2*Math.sin(b.i*.9+s*2);
    return [b.left,s*(Math.max(Math.abs(boundary(plan,b,s)),Math.abs(boundary(plan,prev,s)))+7.4+Math.max(-1.4,wild))]
  });
  p.push([blocks.at(-1).right,boundary(plan,blocks.at(-1),s)+s*6]);
  p.unshift([plan.minX+2,s*12],[blocks[0].left-5,boundary(plan,blocks[0],s)*.88]);
  // The harbor end is rounder on one side.
  p.push([plan.maxX-plan.tip*(s>0?.55:.4),s*(s>0?15:11)*k**.6-2],[plan.maxX-plan.tip*.12,s*(s>0?9:5)*k**.5-3],[plan.maxX,s*2.8-3]);
  return p
}
function shoreline(coast,x){
  for(let i=1;i<coast.length;i++){
    const [a,b]=coast[i-1],[c,d]=coast[i];
    if(x<=c)return b+(d-b)*clamp((x-a)/(c-a),0,1)
  }
  return coast.at(-1)[1]
}

// A world is one or more islands. The server keeps the main island. Each user
// interface gets its own, and the model provider sits off the harbor end.
const channel=104;
// Without an API only Xcode targets part from the main island. They come first.
const islandsOf=links=>links?.apis.length?links.apps:links?.apps.filter(a=>a.target)||[];
const islandFinder=(links,apps)=>p=>{const at=apps.length?links.home(p):-1;return at<apps.length?at:-1};
function cityPlan(paths,files,links=null){
  const apps=islandsOf(links),web=links||connect(files),start=islandFinder(links,apps);
  const pages=paths.filter(isPage),code=paths.filter(p=>!isPage(p));
  const support=links?.apis.length?supportOf(code,files,links):new Set(),off=p=>support.has(p.split('/')[0])&&p.includes('/');
  const shelf=support.size?apps.length:-1,stacks=[];
  // An interface made of nothing but pages keeps them on its own island.
  const bare=apps.map((_,i)=>i).filter(i=>!code.some(p=>start(p)===i));
  for(const i of bare)for(const s of stackUp(pages.filter(p=>start(p)===i),files))stacks.push({...s,own:i,app:i});
  for(const s of stackUp(pages.filter(p=>!bare.includes(start(p))),files))stacks.push({...s,app:shelf});
  const world={apps,support,stacks,start,home:p=>{
    const at=stacks.find(s=>s.token===p||s.files.includes(p));if(at)return at.app;
    const app=world.start(p);return app<0&&off(p)?apps.length:app
  },islands:[],spans:new Map(),ties:new Map(),necks:new Map(),docks:new Map(),plots:new Map(),
    solo:!links||!(links.apis.length||links.llms.length||apps.length),name:''};
  weigh(world,files,web);
  for(let app=-1;app<apps.length+(support.size?1:0);app++){
    const side=app===apps.length,label=side?'docs and tools':app<0?'':apps[app].name,here=stacks.filter(s=>s.app===app);
    const own=[...code.filter(p=>world.home(p)===app),...here.map(s=>s.token)];
    const copies=new Set((links?.copies||[]).filter(c=>c.app===app).map(c=>c.path).filter(p=>files.has(p)&&!isPage(p)&&!own.includes(p)));
    const plan=districtPlan([...own,...copies],files,{name:label,web,copies:[...copies],ui:app>=0&&!side,stacks:here,weight:world.weight}),isle={app,side,name:label,plan,dx:0,dz:0,copies};
    isle.at=(x,z)=>{const p=bent(plan,x,z);return [p[0]+isle.dx,p[1]+isle.dz]};
    world.islands.push(isle)
  }
  if(apps.length){
    // Name the main island after a folder only when it holds nothing else.
    const tops=new Set([...world.islands[0].plan.address.keys()].filter(p=>!world.islands[0].copies.has(p)&&!p.startsWith('html:')).map(p=>p.includes('/')?p.split('/')[0]:''));
    world.islands[0].name=links.main||(tops.size===1&&[...tops][0]||(tops.size<4&&!tops.has('')?[...tops].join(' and '):''))
  }
  setLimits(world,files);settle(world);
  if(!world.solo){
    linkUp(world,links);
    // An interface that only land will reach comes closer.
    // It stays in line when others have bridges, which would then run over it.
    const apart=world.islands.slice(1).filter(o=>!o.side),near=apart.filter(o=>world.necks.has(o.app));
    if(near.length&&near.length===apart.length){for(const o of near)o.close=true;settle(world);linkUp(world,links,true)}
  }
  seatProviders(world,links);settle(world);
  return world
}
// Top-level folders apart from the running code: docs, tests, tools and samples
// that nothing else imports. They get an island of their own.
function supportOf(paths,files,web){
  const top=p=>p.includes('/')?p.split('/')[0]:'',facts=p=>files.has(p)?factsOf(p,files.get(p)):null,groups=new Map();
  for(const p of paths)if(top(p)&&web.home(p)<0){if(!groups.has(top(p)))groups.set(top(p),[]);groups.get(top(p)).push(p)}
  const out=new Set(),serving=new Set(web.apis.flatMap(a=>[...a.servers.keys()].map(top)));
  for(const [name,list] of groups){
    if(serving.has(name)||paths.some(p=>top(p)===name&&web.home(p)>=0))continue;
    if(['docs','tests','tools'].includes(purposeOf(name,list,facts,false,new Set()))||list.length<4||list.filter(p=>facts(p)?.made).length>list.length*.6)out.add(name)
  }
  for(let changed=true;changed;){changed=false;for(const [from,to] of web.uses)if(!out.has(top(from)))for(const t of to)if(out.delete(top(t)))changed=true}
  return [...out].reduce((n,k)=>n+groups.get(k).length,0)>=6&&groups.size>out.size?out:new Set()
}
// New files take free lots on the island they belong to.
function growCity(world,paths,links){
  // A target can gain files while its island stays.
  const apps=islandsOf(links);
  if(world.apps.some(a=>a.target)&&apps.length===world.apps.length&&apps.every((a,i)=>a.name===world.apps[i].name)){world.apps=apps;world.start=islandFinder(links,apps)}
  const held=new Set(world.stacks.flatMap(s=>s.files));for(const p of paths)if(isPage(p)&&!held.has(p))joinStack(world,p);
  const all=[...paths.filter(p=>!isPage(p)),...world.stacks.map(s=>s.token)];
  for(const isle of world.islands)assignLots(isle.plan,all.filter(p=>world.home(p)===isle.app));
  // A single island gains bridges once its code has an API or calls a model.
  if(links&&(links.apis.length||links.llms.length))world.solo=false;
  settle(world);if(!world.solo&&links){linkUp(world,links,true);seatProviders(world,links);settle(world)}
}
// The outline of a bent island, before it is moved into place.
function extents(plan){
  const p=[...coasts(plan,-1),...coasts(plan,1)].map(([x,z])=>bent(plan,x,z)),xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]
}
function settle(world){
  const main=world.islands[0],side=world.islands.find(o=>o.side),others=world.islands.slice(1).filter(o=>!o.side),gap=62,home=extents(main.plan),boxes=others.map(o=>extents(o.plan));
  main.box=home;
  const wide=boxes.reduce((n,b)=>n+b[1]-b[0],0)+gap*(others.length-1);
  let x=(home[0]+home[1]-wide)/2-(home[1]-home[0])*.07;
  others.forEach((o,i)=>{
    const [x1,x2,z1,z2]=boxes[i];
    o.dx=x-x1;o.dz=home[3]+(o.close?56:channel+(others.length>1?chance('drift'+o.name)*46:0))-z1;x+=x2-x1+gap;
    o.box=[x1+o.dx,x2+o.dx,z1+o.dz,z2+o.dz]
  });
  if(side){
    // Upstream, where the avenue can run on to it. It keeps off the far shore and
    // goes around an interface that is in the way.
    const [x1,x2,z1,z2]=extents(side.plan),near=others[0]?.box,end=main.at(...westEnd(main.plan))[1]-bent(side.plan,...eastEnd(side.plan))[1];
    const low=home[2]-44-z1,high=near?near[2]-30-z2:Infinity,fits=low<=high;
    side.dz=clamp(end+7,low,Math.max(low,high));
    side.dx=(fits||!near?home[0]:Math.min(home[0],near[0]))-36-x2;
    side.box=[x1+side.dx,x2+side.dx,z1+side.dz,z2+side.dz]
  }
  const box=[...world.islands.map(o=>o.box),...[...world.beds?.values()||[]].map(bedBox)];
  for(const p of world.ports?.values()||[])box.push([p.x-p.R,p.x+p.R,p.z-p.R,p.z+p.R]);
  for(const t of world.ties?.values()||[])for(const p of tieLine(t))box.push([p[0]-4,p[0]+4,p[1]-4,p[1]+4]);
  world.minX=Math.min(...box.map(b=>b[0]));world.maxX=Math.max(...box.map(b=>b[1]));
  world.minZ=Math.min(...box.map(b=>b[2]));world.maxZ=Math.max(...box.map(b=>b[3]));
  world.span=world.maxX-world.minX;world.middle=(world.minX+world.maxX)/2;world.depth=(world.maxZ-world.minZ)/2;
  for(const s of world.spans.values())if(s.side<0&&s.a)s.b=mainland(world,s);
}
// Bridge heads stand where a cross street meets the shore. Places are on the
// straight plan. `landfall` gives the point on the map.
function heads(isle,count){
  const inner=isle.plan.blocks.slice(1,-2),edges=inner.map(b=>b.right);
  if(count>edges.length)edges.push(...inner.map(b=>b.mid));
  // A small island with many APIs: blocks share their shore until all have a place.
  for(let n=4;count>edges.length;n*=2)for(let k=1;k<n;k+=2)edges.push(...inner.map(b=>b.left+(b.right-b.left)*k/n));
  return edges.sort((a,b)=>a-b)
}
const landfall=(isle,x,s,off=0)=>isle.at(x,shoreline(coasts(isle.plan,s),x)+off);
// Give each bridge its own street, as near as possible to where it wants to
// land, in order. Leave a street between neighbors when that costs little.
function seat(wants,streets){
  const n=wants.length,m=streets.length,cost=Array.from({length:n},()=>new Float64Array(m).fill(Infinity)),from=Array.from({length:n},()=>new Int32Array(m).fill(-1));
  const tight=(2.2*17)**2;
  for(let i=0;i<n;i++)for(let k=i;k<=m-n+i;k++){
    const d=(streets[k]-wants[i])**2;
    if(!i){cost[0][k]=d;continue}
    for(let q=i-1;q<k;q++){const c=cost[i-1][q]+d+(q===k-1?tight:q===k-2?tight*.2:0);if(c<cost[i][k]){cost[i][k]=c;from[i][k]=q}}
  }
  let k=0;for(let q=1;q<m;q++)if(cost[n-1][q]<cost[n-1][k])k=q;
  const out=[];for(let i=n-1;i>=0;i--){out[i]=k;k=from[i][k]}
  return out
}
// Two target islands that share files are joined without crossing the main island.
// Neighbors are joined end to end. Others get a bridge that swings round behind the
// islands in between.
const tieLine=t=>t.a&&t.b?spanLine(t,Math.abs(t.curve||0)>8?18:1):[];
const crossings=world=>[...[...world.spans.values()].filter(s=>s.a&&s.b).map(s=>[s.a,s.b]),...[...world.ties?.values()||[]].flatMap(t=>tieLine(t).slice(1).map((p,i)=>[tieLine(t)[i],p]))];
function tieUp(world,links){
  let fresh=false;
  for(const s of links.shares||[]){
    if(s.a<0){if(!world.spans.has(s.key)){world.spans.set(s.key,{key:s.key,api:'',share:true,app:s.b});fresh=true}}
    else if(!world.ties.has(s.key)){world.ties.set(s.key,{key:s.key,share:true,from:s.a,app:s.b});fresh=true}
  }
  return fresh
}
function seatTies(world){
  const ties=[...world.ties.values()].sort((a,b)=>a.app-a.from-b.app+b.from||a.from-b.from||a.app-b.app),used=new Set(),done=[];
  const rings=new Map(world.islands.map(isle=>[isle,dense([...coasts(isle.plan,-1),...coasts(isle.plan,1).reverse()].map(p=>isle.at(...p)),6)]));
  const ports=[...world.ports?.values()||[]],beds=[...world.beds?.values()||[]];
  const lands=[...world.necks.values()].filter(n=>n.out).map(n=>[Array.from({length:9},(_,i)=>landPoint(n,i/8)),n.wide/2+5]);
  // Those from the main island have a place already. One that would cut a corner of an
  // island moves to other streets, or bends.
  const shared=[...world.spans.values()].filter(s=>s.share&&s.a&&s.b),taken=new Set([...world.spans.values()].flatMap(s=>['-1:'+s.ax,s.app+':'+s.bx]));
  for(const s of world.spans.values())if(!s.share&&s.a&&s.b)done.push(spanLine(s,12));
  for(const t of [...shared,...ties]){
    const A=world.islands[(t.from??-1)+1],B=world.islands[t.app+1];
    // Over water all the way, and away from everything else that stands there.
    const clear=(line,strict)=>{
      const L=line.length-1;
      for(let i=0;i<=L;i++){
        const p=line[i],near=Math.min(Math.hypot(p[0]-line[0][0],p[1]-line[0][1]),Math.hypot(p[0]-line[L][0],p[1]-line[L][1]));
        for(const [isle,ring] of rings){const own=isle===A||isle===B;if(own&&near<14)continue;if(inside(p,ring)||!own&&ring.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<13))return false}
        if(lands.some(([l,w])=>l.some((q,j)=>j&&toLine(p,l[j-1],q)<w)))return false;
        if(ports.some(o=>Math.hypot(o.x-p[0],o.z-p[1])<o.R+8)||beds.some(b=>bedGap(b,p)<12))return false;
        if(strict&&near>8&&done.some(l=>l.some((q,j)=>j&&toLine(p,l[j-1],q)<13)))return false
      }
      return true
    };
    if(t.from===undefined){
      if(!clear(spanLine(t,24),true)){
        const free=(isle,own)=>heads(isle,1).filter(x=>x===own||!taken.has(isle.app+':'+x)).sort((p,q)=>Math.abs(p-own)-Math.abs(q-own)).slice(0,9),ways=[];
        for(const [i,ax] of free(A,t.ax).entries())for(const [j,bx] of free(B,t.bx).entries())for(const curve of [0,8,-8,18,-18,30,-30])ways.push([i+j+Math.abs(curve)/8,ax,bx,curve]);
        ways.sort((p,q)=>p[0]-q[0]);
        search:for(const strict of [true,false])for(const [,ax,bx,curve] of ways){
          const way={a:landfall(A,ax,1,-1),b:landfall(B,bx,-1,1),ax,bx,curve};
          if(clear(spanLine(way,24),strict)){Object.assign(t,way);taken.add('-1:'+ax);taken.add(t.app+':'+bx);break search}
        }
      }
      done.push(spanLine(t,24));continue
    }
    const ends=[[A.plan.maxX,0],[B.plan.minX+2,0]],near={a:A.at(...ends[0]),b:B.at(...ends[1]),curve:0};
    let best=t.app===t.from+1&&clear(spanLine(near,24),true)?{...near,tip:true}:null;
    if(!best){
      const free=(isle,east)=>{const all=heads(isle,1).filter(x=>!used.has(isle.app+':'+x));return (east?all.reverse():all).slice(0,4)};
      search:for(const strict of [true,false])for(let curve=24;curve<=900;curve+=12)for(const ax of free(A,true))for(const bx of free(B,false)){
        const way={a:landfall(A,ax,1,-1),b:landfall(B,bx,1,-1),curve,ax,bx};
        if(clear(spanLine(way,48),strict)){best=way;break search}
      }
    }
    for(const k of ['a','b','ax','bx','tip','curve'])delete t[k];
    if(!best)continue;
    Object.assign(t,best);done.push(spanLine(t,24));if(!t.tip){used.add(A.app+':'+t.ax);used.add(B.app+':'+t.bx)}
  }
}
// Bridges that lead to no island of their own are shared out between the two
// shores and spread evenly along each. One that has a side keeps it.
function shareOut(list,first){
  const on=s=>list.filter(o=>o.side===s).length;
  for(const o of list)o.side??=on(first)<=on(-first)?first:-first;
  return [1,-1].map(s=>[s,list.filter(o=>o.side===s)]).filter(([,own])=>own.length)
}
function spreadOut(isle,own,s,taken=[]){
  const all=heads(isle,own.length+taken.length*3),free=all.filter(x=>!taken.some(t=>Math.abs(t-x)<15)),x=free.length>=own.length&&taken.length?free:heads(isle,own.length),at=x.map(x=>landfall(isle,x,s,-s)),from=at[0][0],room=at.at(-1)[0]-from;
  return seat(own.map((_,i)=>from+room*(i+.5)/own.length),at.map(p=>p[0])).map(k=>[x[k],at[k]])
}
// Every position is settled once per API, so bridges hold still on the timeline.
function linkUp(world,links,growing=false){
  const main=world.islands[0];
  const called=links.apis.some(api=>[...api.callers.keys()].some(p=>world.start(p)>=0));
  let fresh=false;
  for(const api of links.apis){
    const from=new Set([...api.callers.keys()].map(world.start).filter(a=>a>=0));
    if(!world.apps.length)from.add(-2);
    for(const app of from){
      const key=api.key+'@'+app;
      if(world.spans.has(key))continue;
      world.spans.set(key,{key,api:api.key,app});fresh=true
    }
    // An API that nothing calls is left out. If no call was found at all, the calls
    // are probably hidden from a text search, so each API gets a landing instead.
    if(called&&world.docks.delete(api.key))fresh=true;
    if(!called&&!from.size&&!world.docks.has(api.key)){world.docks.set(api.key,{key:api.key,api:api.key});fresh=true}
  }
  if(tieUp(world,links))fresh=true;
  // Islands that no bridge from the main one reaches are joined by land.
  for(const {app,side} of world.islands.slice(1)){
    const reached=!side&&[...world.spans.values()].some(s=>s.app===app);
    if(reached){if(world.necks.delete(app))fresh=true}
    else if(!world.necks.has(app)){world.necks.set(app,{key:'land:'+app,app,avenue:side});fresh=true}
  }
  if(!fresh&&!growing)return;
  const apis=new Map(links.apis.map(a=>[a.key,a]));
  // The middle of the files an API is served from, or called from.
  const middle=(isle,entries)=>{
    let w=0,x=0;for(const [p,k] of entries){const lot=isle.plan.address.get(p);if(lot){w+=k;x+=k*isle.at(lot.x,lot.z)[0]}}
    return w?x/w:(isle.box[0]+isle.box[1])/2
  };
  const strips=[...world.necks.values()].filter(n=>!n.avenue),spans=[...world.spans.values(),...strips];
  for(const s of spans){
    if(s.share){
      const paths=links.shares?.find(o=>o.key===s.key)?.files.map(f=>[f.path,1]);if(!paths){s.near??=0;s.far??=0;continue}
      s.near=middle(main,paths);s.far=middle(world.islands[s.app+1],paths);continue
    }
    if(!s.api){const b=world.islands[s.app+1].box;s.near=s.far=(b[0]+b[1])/2;continue}
    const api=apis.get(s.api);if(!api){s.near??=0;s.far??=0;continue}
    s.near=middle(main,api.servers);s.far=s.app<0?s.near:middle(world.islands[s.app+1],[...api.callers].filter(([p])=>world.start(p)===s.app).map(([p,l])=>[p,l.length]))
  }
  spans.sort((a,b)=>a.app-b.app||a.near*.55+a.far*.45-b.near*.55-b.far*.45||(a.key<b.key?-1:1));
  const farShore=main.box[3]+channel,linked=spans.filter(s=>s.app>=0);
  if(linked.length){
    const slots=heads(main,linked.length),shore=slots.map(x=>landfall(main,x,1,-1));
    seat(linked.map(s=>s.near),shore.map(p=>p[0])).forEach((k,i)=>{linked[i].ax=slots[k];linked[i].a=shore[k]})
  }
  for(const [side,own] of shareOut(spans.filter(s=>s.app<0),1))spreadOut(main,own,side).forEach(([x,a],i)=>{own[i].ax=x;own[i].a=a});
  spans.sort((a,b)=>a.app-b.app||(b.side||1)-(a.side||1)||a.a[0]-b.a[0]);
  for(const app of new Set(spans.map(s=>s.app))){
    const own=spans.filter(s=>s.app===app);
    if(app<0){for(const s of own)s.b=s.side<0?mainland(world,s):[s.a[0]+5*(chance(s.key)-.5),farShore];continue}
    const isle=world.islands[app+1],ends=heads(isle,own.length),land=ends.map(x=>landfall(isle,x,-1,1));
    seat(own.map(s=>s.far),land.map(p=>p[0])).forEach((k,i)=>{own[i].bx=ends[k];own[i].b=land[k]})
  }
  // The water or land between neighbors. Some bridges swing a little to one side
  // where there is room to spare.
  spans.forEach((s,i)=>{
    const gap=s.gap=Math.min(...[spans[i-1],spans[i+1]].filter(o=>o&&(o.side||1)===(s.side||1)).map(o=>Math.min(Math.abs(o.a[0]-s.a[0]),Math.abs(o.b[0]-s.b[0]))),60);
    s.curve=chance(s.key+'curve')<.55?(chance(s.key+'side')<.5?-1:1)*clamp(gap*.2-2.4,0,7):0
  });
  // Pick a design by name, then move on until it differs from the two before it.
  spans.filter(s=>s.api).forEach((s,i,spans)=>{
    const kind=apis.get(s.api)?.kind||'read',big=(apis.get(s.api)?.endpoints.length||0)>=15,before=spans.slice(Math.max(0,i-2),i);
    s.pick??=streetSeed(s.api+'design');s.shade??=streetSeed(s.api+'paint');
    const same=k=>before.slice(-k).some(o=>o.kindWas===kind&&styleOf(o,kind,o.bigWas)===styleOf(s,kind,big));
    for(let n=0;n<6&&same(2);n++)s.pick++;
    for(let n=0;n<6&&same(1);n++)s.pick++;
    for(let n=0;n<4&&before.at(-1)&&paintOf(before.at(-1),before.at(-1).kindWas,before.at(-1).bigWas)===paintOf(s,kind,big);n++)s.shade++;
    s.kindWas=kind;s.bigWas=big
  });
  const docks=[...world.docks.values()];
  for(const d of docks)d.near=apis.has(d.api)?middle(main,apis.get(d.api).servers):d.near??0;
  docks.sort((a,b)=>a.near-b.near||(a.key<b.key?-1:1));
  for(const [side,own] of shareOut(docks,-1))spreadOut(main,own,side,side>0?strips.map(s=>s.ax):[]).forEach(([x,at],i)=>{
    const d=own[i],a=heading(main.plan,x,shoreline(coasts(main.plan,side),x));d.ax=x;d.a=at;d.out=[-side*Math.sin(a),side*Math.cos(a)]
  });
  settle(world);for(const n of world.necks.values())shapeLand(world,n);
  seatTies(world);settle(world)
}
// The mainland behind the main island. It swings round and leaves the harbor open.
function farLine(world){
  const even=evenly(world),home=world.islands[0],x2=even(home.box[1]),z1=even(home.box[2]),x1=even(Math.min(home.box[0],...world.islands.filter(i=>i.side).map(i=>i.box[0]))),wide=even(Math.max(700,world.span*.9),200),far=[];
  for(let i=0;i<=46;i++){
    const t=i/46,x=x1-wide+t*(x2-x1+wide*1.9);
    far.push([x,z1-96-22*Math.sin(t*9+.5)-11*Math.sin(t*23)+Math.max(0,x1-60-x)*.34-Math.max(0,x-x2)*.5])
  }
  return far
}
// While a city grows, far things move in large steps and not with every file.
const evenly=world=>world.steady?(v,by=60)=>Math.round(v/by)*by:v=>v;
// The landing of a bridge on that shore.
function mainland(world,s){const x=s.a[0]+5*(chance((s.key||'')+s.ax)-.5);return [x,shoreline(farLine(world),x)]}
// What to draw for one snapshot. Endpoint count sets a bridge's width, the
// layers of code behind it set its height, and what it does sets its type.
const spanWidth=n=>Math.min(9.6,2.3+1.08*Math.sqrt(n));
function styleOf(s,kind,big){
  const all=city.bridges[kind].filter(x=>x!=='double'||big);
  return all[s.pick%all.length]
}
// How far the road climbs above the shore. Low bridges with deep code show it here.
const deckLift={viaduct:.42,deck:.36,through:.12,slim:.16};
const paintOf=(s,kind,big)=>{const all=city.bridges.paint[styleOf(s,kind,big)];return all[s.shade%all.length]};
// While a city grows its typical height shifts all the time. Bridges and scenery
// follow a steadier one, which moves only after a real change.
const lowOf=world=>world.steady??world.low;
function fixtures(world,links){
  const out={spans:[],necks:[],shares:[],docks:[],models:[],trunk:null,trunks:[],beds:[]};
  if(world.solo||!links)return out;
  const apis=new Map(links.apis.map(a=>[a.key,a]));
  const size=api=>({api,width:spanWidth(api.endpoints.length),rise:(9+2.5*Math.min(9,api.depth))*clamp(lowOf(world)*1.45/31.5,.6,1),kind:api.kind});
  for(const s of world.spans.values()){
    const api=apis.get(s.api);if(!api)continue;
    const callers=[...api.callers].filter(([p])=>world.start(p)===s.app).sort((a,b)=>b[1].length-a[1].length);
    if(s.app>=0&&!callers.length)continue;
    const big=api.endpoints.length>=15;
    const form=size(api),style=styleOf(s,api.kind,big);
    // Room for the trains under the towers.
    if(api.load?.train)form.rise=Math.max(form.rise,railRoom);
    if(s.side<0)s.b=mainland(world,s);
    out.spans.push({...s,...form,callers,style,paint:paintOf(s,api.kind,big),light:city.bridges.lights[s.shade%city.bridges.lights.length],lift:.9+form.rise*(deckLift[style]??.1)})
  }
  // A bridge for shared files widens with their number.
  for(const share of links.shares||[]){
    const s=(share.a<0?world.spans:world.ties)?.get(share.key);if(!s?.a||!s.b)continue;
    const names=[share.a,share.b].map(i=>world.islands[i+1].name||'the main island');
    out.shares.push({...s,share,names,name:names.join(' and '),width:clamp(2.2+.6*Math.sqrt(share.files.length),2.8,6.4),rise:5,lift:2.4})
  }
  for(const {app} of world.islands.slice(1))if(!out.spans.some(s=>s.app===app)&&!out.shares.some(s=>s.from===undefined&&s.app===app)){const n=landFor(world,links,app);if(n)out.necks.push(n)}
  for(const d of world.docks.values()){
    const api=apis.get(d.api);
    if(api&&!out.spans.some(s=>s.api===api))out.docks.push({...d,...size(api)})
  }
  for(const llm of links.llms){
    const bed=world.beds.get(llm.key);if(!bed?.bridged)continue;
    for(const m of llm.models){const p=world.plots.get(m.key);if(p?.road&&m.roles.size)out.models.push({...p,model:m,height:monumentHeight(m)*landmarkScale(world),sx:1.5,sz:1.5})}
    const n=llm.callers.length,width=clamp(11+n*.3,11,20);
    out.trunks.push({key:'provider:'+llm.key,a:bed.a,b:bedSpot(bed,3,0),width,rise:clamp(lowOf(world)*1.3,20,34),land:bed.land,llm,bed})
  }
  out.trunk=out.trunks[0]||null;out.beds=out.trunks.map(t=>t.bed);
  return out
}
// Landmarks shrink together until the tallest is under the code.
const landmarkScale=world=>Math.min(1,lowOf(world)/47);

const monumentHeight=m=>({opus:47,fable:47,sonnet:25,haiku:21,embed:14}[m.kind]||30);
// Code is the skyline. Only source that a person wrote in a programming language
// may be tall. Pages, styles, generated files, terminals, landmarks and scenery
// all stay under the typical code building on their island.
const isCode=(path,file)=>!/\.(?:html?|s?css|json|ya?ml|toml|md|txt|csv)$/i.test(path)&&!(file.made??=madeBy(path,file.text));
// How much depends on a file. Files that import it count most, tests aside. So do
// the endpoints it serves, the connections it opens and being a way in.
const wayIn=/(?:^|\/)(?:__main__|main|cli|server|manage|wsgi|asgi)\.\w+$/;
function weigh(world,files,web){
  const out=new Map(),at=p=>{if(!out.has(p))out.set(p,{users:0,endpoints:0,opens:0,entry:false,score:0});return out.get(p)};
  for(const [from,to] of web.uses)if(!sideFile(from))for(const t of to)if(t!==from)at(t).users++;
  for(const a of web.apis||[])for(const [p,n] of a.servers)at(p).endpoints+=n;
  for(const s of web.services?.list||[])for(const p of s.opens.keys())at(p).opens++;
  for(const [p,file] of files)if(!sideFile(p)&&(wayIn.test(p)||factsOf(p,file).entry))at(p).entry=true;
  for(const w of out.values())w.score=w.users+w.endpoints*.5+w.opens*2.5+(w.entry?5:0);
  return world.weight=out
}
// Height adds the two, both damped: length, then what depends on it. A short
// file that everything needs stands well above others of its length.
const boost=w=>w?Math.min(24,2.9*Math.sqrt(w.score)):0;
const bodyOf=(file,w)=>3.6+Math.min(44,1.35*Math.sqrt(file.count))+boost(w);
// Files that nothing needs are slim. The ones that matter fill their lot.
const girthOf=w=>.8+.2*Math.min(1,Math.sqrt((w?.score||0)/9)),isGrand=w=>w?.score>=14;
function setLimits(world,files){
  const typical=isles=>{
    const tall=isles.flatMap(i=>[...i.plan.address.keys()]).filter(p=>files.has(p)&&isCode(p,files.get(p))).map(p=>bodyOf(files.get(p),world.weight?.get(p))).sort((a,b)=>a-b);
    return tall.length?Math.max(4,.8*tall[Math.floor((tall.length-1)/2)]):0
  };
  const all=typical(world.islands)||12;
  for(const isle of world.islands)isle.low=typical([isle])||all;
  world.low=Math.min(all,world.islands[0].low)
}
function buildLots(world,frames,index,links=null,served=null){
  const lots=[],current=frames[index].files;setLimits(world,current);
  let id=0;
  const looks=new Map();for(const isle of world.islands)for(const [p,a] of isle.plan.owner)if(!looks.has(p)||!isle.copies.has(p))looks.set(p,a.in.quarter);
  // Reused files share one design, so they share the seed that shapes it.
  const design=path=>{const twins=links?.twins.get(path);return streetSeed(twins?[...twins].sort()[0]:path)%100003};
  for(const isle of world.islands)for(const [path,p] of isle.plan.address){
    const stack=world.stacks.find(s=>s.token===path);
    if(stack){
      const [x,z]=isle.at(p.x,p.z),leaf=isle.plan.owner.get(path),floors=floorsOf(stack,{...p,x,z,turn:heading(isle.plan,p.x,p.z),flat:p,isle,hood:leaf,borough:leaf.in},frames,index,id,isle.low);
      lots.push(...floors);id+=floors.length;continue
    }
    const file=current.get(path);
    let prev;
    for(let i=index-1;i>=0&&!prev;i--)prev=frames[i].files.get(path);
    // A timelapse leaves bare ground. Otherwise a deleted file leaves a cleared lot.
    if(!file&&(!prev||world.bare))continue;
    const status=statusAt(frames,index,path);
    const [x,z]=isle.at(p.x,p.z),turn=heading(isle.plan,p.x,p.z)+(p.seed%9===0?.05:0),twins=links?.twins.get(path),leaf=isle.plan.owner.get(path);
    const parcel={...p,x,z,turn,flat:p,path,id:design(path),slot:id++,status,file,isle,copy:isle.copies.has(path),twins,hood:leaf,borough:leaf.in,services:file&&!file.retired&&served?.get(path)||null};
    const quarter=twins&&looks.get([...twins].sort()[0])||leaf.in.quarter;
    const weight=world.weight?.get(path),code=parcel.code=isCode(path,file||prev),grand=code&&isGrand(weight);
    if(code){parcel.weight=weight;parcel.grand=grand;parcel.sx*=girthOf(weight);parcel.sz*=girthOf(weight)}
    parcel.made=file?.made;parcel.lang=languageOf(path);
    const dimensions=f=>{
const h=code?bodyOf(f,weight):Math.min(bodyOf(f),isle.low-2),design=designOf(parcel.id,h,code?f.style:'',quarter,grand,eraOf(parcel.lang),code?makeOf(path,f):null);
      if(!code){design.top='flat';design.crown=2}
      if(parcel.services){if(design.top==='slope')design.top='flat';if(parcel.services.some(s=>s.open)&&f.style!=='Observer'){design.top='bare';design.crown=5}}
      return {body:h,height:h+design.crown,design}
    };
    Object.assign(parcel,file?dimensions(file):{height:12.6,body:1});
    if(prev&&(!file||file.text!==prev.text||file.retired))parcel.old=dimensions(prev);
    parcel.cover=coverageOf(file);lots.push(parcel)
  }
  return lots
}
