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
