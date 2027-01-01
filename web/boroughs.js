'use strict';
// Reads how a project is organized and divides an island to match. A borough is
// a folder. A folder that holds much of an island opens into its subfolders, and
// files loose in it are grouped by shared names, imports and what they do. Those
// groups are guesses and are marked as such. Land is split down the folder tree,
// so every folder is one connected area with nothing else inside.
const folderOf=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')):'';
const wordsOf=text=>text.replace(/\.[^/]*$/,'').replace(/([a-z\d])([A-Z])/g,'$1 $2').toLowerCase().split(/[^a-z]+/).filter(w=>w.length>1).map(w=>w.length>4&&/[^s]s$/.test(w)?w.slice(0,-1):w);
const idle=new Set(['test','spec','index','main','init','the','and','for','of','to','add','get','set','new','use','vector','in','on','with','from','is','by']);
// What a part of the code is for, judged by its names first.
const purposes={
  api:{name:'Entry points and API',words:/^(?:api|route|router|routing|controller|endpoint|handler|gateway|cli|cmd|command|server|request|http|rest|graphql|rpc)$/},
  data:{name:'Data and storage',words:/^(?:data|database|db|model|schema|migration|repositor(?:y|ie)|repo|store|storage|artifact|backup|snapshot|cache|catalog|contract|record|entit(?:y|ie)|sql|orm)$/},
  ai:{name:'Models and prompts',words:/^(?:ai|llm|prompt|agent|embedding|classification|inference|rag)$/},
  jobs:{name:'Jobs and operations',words:/^(?:job|task|worker|queue|operation|run|runner|recovery|refresh|checkpoint|schedule|scheduler|service|event|pipeline|notif(?:y|ier)|notification)$/},
  shared:{name:'Shared base',words:/^(?:shared|common|core|util|utility|helper|lib|config|setting|infrastructure|infra|platform|type|constant|logging|log|error|usage|support|kernel|foundation|hook|i18n)$/},
  tests:{name:'Tests',words:/^(?:test|tests|spec|specs|e2e|fixture|mock)$/},
  docs:{name:'Docs and examples',words:/^(?:doc|docs|documentation|example|sample|guide|ref|reference|tutorial)$/},
  tools:{name:'Scripts and tools',words:/^(?:script|tool|tooling|harness|bench|benchmark|ci|build|deploy|dev|devtool|ops)$/},
  screens:{name:'Screens',words:/^(?:page|screen|view|component|ui|widget|layout|dashboard|theme|style)$/},
  logic:{name:'Core logic',words:/^$/}
};
const purposeOfWords=words=>{for(const w of words)for(const [key,p] of Object.entries(purposes))if(p.words.test(w))return key;return ''};
function purposeOf(name,paths,facts,ui,callers){
  const named=purposeOfWords(wordsOf(name));
  // "docs" inside an interface can be a feature. Believe the code over the name.
  const f=paths.map(p=>facts(p)).filter(Boolean),share=test=>f.length?f.filter(test).length/f.length:0;
  if(['tests','docs','tools'].includes(named)&&!(ui&&share(x=>x.ui)>.4))return named;
  if(paths.length&&paths.filter(p=>/(?:^|\/)(?:tests?|__tests__)\/|(?:^|\/)test_|[._-](?:test|spec)\.\w+$/i.test(p)).length/paths.length>.7)return 'tests';
  if(ui)return share(x=>x.ui)>.35?'screens':named&&named!=='jobs'?named:'shared';
  if(share(x=>x.routes.length)>.3)return 'api';
  if(named)return named;
  if(paths.filter(p=>callers.has(p)).length/(paths.length||1)>.45)return 'ai';
  return 'logic'
}

function folderTree(paths){
  const root={path:'',name:'',files:[],kids:new Map(),total:0};
  for(const p of paths){
    let at=root;at.total++;
    for(const part of folderOf(p).split('/').filter(Boolean)){
      if(!at.kids.has(part))at.kids.set(part,{path:at.path?at.path+'/'+part:part,name:part,files:[],kids:new Map(),total:0});
      at=at.kids.get(part);at.total++
    }
    at.files.push(p)
  }
  return root
}
// A folder that only wraps another folder adds nothing to the map.
const wrapper=/^(?:src|source|packages|apps?|libs?|modules|crates|internal|pkg|python|main|java|backend|server|frontend|client)$/i;
// It keeps the outer name when that says more, as in examples/programs.
const unwrap=node=>{
  let name='';
  while(!node.files.length&&node.kids.size===1){if(!name&&!wrapper.test(node.name))name=node.name;node=[...node.kids.values()][0]}
  return name?{...node,name}:node
};

// Files loose in one folder, grouped by a word their names share, then by what
// they do. Returns [name, files] pairs. Files that fit nowhere come last.
function guessGroups(paths,label,{facts,uses,roles=false,most=9}){
  const own=new Set(wordsOf(label)),left=new Set(paths),groups=[],least=paths.length>60?4:3;
  const words=new Map(paths.map(p=>[p,new Set(wordsOf(p.split('/').pop()).filter(w=>!own.has(w)&&!idle.has(w)&&w.length>2))]));
  while(groups.length<most){
    const tally=new Map();
    for(const p of left)for(const w of words.get(p))if(!(roles&&purposeOfWords([w])))tally.set(w,(tally.get(w)||0)+1);
    const [word,n]=[...tally].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]||['',0];
    if(n<least||n>paths.length*.6)break;
    const files=[...left].filter(p=>words.get(p).has(word));files.forEach(p=>left.delete(p));groups.push([word,files])
  }
  if(roles){
    const wide=new Map();for(const [,to] of uses)for(const t of to)wide.set(t,(wide.get(t)||0)+1);
    const byRole=new Map();
    for(const p of left){
      const role=facts(p)?.routes.length?'api':purposeOfWords(wordsOf(p.split('/').pop()))||((wide.get(p)||0)>=Math.max(8,uses.size*.05)?'shared':'');
      if(role&&role!=='logic'){if(!byRole.has(role))byRole.set(role,[]);byRole.get(role).push(p)}
    }
    for(const [role,files] of byRole)if(files.length>=3){files.forEach(p=>left.delete(p));groups.push([purposes[role].name,files,role])}
    // A stray joins the group it exchanges most imports with.
    const tied=(p,files)=>files.filter(q=>uses.get(p)?.has(q)||uses.get(q)?.has(p)).length;
    for(const p of [...left]){
      if((wide.get(p)||0)>7)continue;
      const best=groups.filter(g=>g[2]!=='shared'&&g[2]!=='data').map(g=>[tied(p,g[1]),g]).sort((a,b)=>b[0]-a[0])[0];
      if(best&&best[0]>=2&&best[0]>=tied(p,paths)*.5){best[1][1].push(p);left.delete(p)}
    }
  }
  if(left.size)groups.push(['',[...left]]);
  return groups
}

// The tree of areas to lay out: regions hold boroughs, boroughs hold hoods.
function survey(paths,{facts,uses,callers=new Set(),ui=false,copies=[],stacks=[]}){
  const again=new Set([...copies,...stacks.map(s=>s.token)]),own=paths.filter(p=>!again.has(p)),n=own.length||1,boroughs=[];
  const root=unwrap(folderTree(own)),tools={facts,uses};
  const area=(kind,name,path,rest={})=>({kind,name,path,files:[],kids:[],...rest});
  const lone=(node,files)=>area('files',node.name?node.name+' files':'top-level files',node.path,{files});
  const inner=node=>{
    // Inside a borough. Subfolders are hoods. Loose files stay together.
    const a=area('folder',node.name,node.path);
    if(!node.kids.size&&node.files.length<=14){a.files=node.files;return a}
    for(const kid of node.kids.values())a.kids.push(inner(unwrap(kid)));
    if(node.files.length>14){
      const groups=guessGroups(node.files,node.path,tools),named=groups.filter(g=>g[0]).reduce((s,g)=>s+g[1].length,0);
      if(named>=node.files.length*.35&&groups.length>1)for(const [name,files] of groups)a.kids.push(area('guess',name||'other',node.path,{files,rest:!name}));
      else a.kids.push(lone(node,node.files))
    }else if(node.files.length)a.kids.push(lone(node,node.files));
    if(a.kids.length===1&&!a.kids[0].kids.length){a.files=a.kids[0].files;a.kids=[]}
    return a
  };
  const borough=(a,name=a.name)=>{a.borough=true;a.name=name;boroughs.push(a);return a};
  const opens=node=>node.kids.size>=3&&(node.total>n*.26||wrapper.test(node.name)&&node.files.length<=4&&node.total>=12)||node.kids.size>=2&&node.total>n*.5;
  const outer=node=>{
    if(node!==root&&!opens(node))return borough(inner(node));
    const a=area('region',node.name,node.path);
    for(const kid of node.kids.values())a.kids.push(outer(unwrap(kid)));
    if(node.files.length>12&&node.kids.size){
      for(const [name,files,role] of guessGroups(node.files,node.path,{...tools,roles:true,most:5}))
        a.kids.push(borough(area('guess',name||'Other '+(node.name||'top-level')+' files',node.path,{files,role,rest:!name})))
    }else if(node.files.length)a.kids.push(borough(node.kids.size?lone(node,node.files):inner(node)));
    // Folders of one or two files share a borough and keep their names.
    const tiny=a.kids.filter(k=>k.borough&&k.kind!=='guess'&&sizeOf(k)<3);
    if(tiny.length>1&&a.kids.length>5){
      a.kids=a.kids.filter(k=>!tiny.includes(k));for(const t of tiny){t.borough=false;boroughs.splice(boroughs.indexOf(t),1)}
      const names=tiny.map(t=>t.name);
      a.kids.push(borough(area('mix',names.length<4?names.join(', '):names.length+' small folders',node.path,{kids:tiny})))
    }
    return a
  };
  const top=own.length?outer(root):area('region','','');
  let tree=top.kind==='region'?top:area('region','','',{kids:[top]});tree.up=null;
  if(copies.length)tree.kids.push(borough(area('files','reused code','',{files:[...copies],role:'shared'})));
  // Pages are stacked, so their borough has a building or two.
  if(stacks.length)tree.kids.push(borough(area('stack','web pages','',{files:stacks.map(s=>s.token),stacks,role:'docs'})));
  const mark=(a,b,above)=>{
    if(a.borough){b=a;a.above=above;a.inside=above.path||''}
    a.in=b||null;a.count=sizeOf(a);
    for(const k of a.kids)k.up=a,mark(k,b,a.kind==='region'&&a.path?Object.assign([...above,a.name],{path:a.path}):above)
  };
  mark(tree,null,[]);
  // Two folders with one name are told apart by the folder above them.
  for(const b of boroughs)if(b.kind==='folder'&&b.path.includes('/')&&boroughs.some(o=>o!==b&&o.name===b.name&&o.path.length<=b.path.length))b.label=b.path.split('/').slice(-2).join('/');
  for(const b of boroughs)if(b.label)b.name=b.label;
  for(const b of boroughs){
    b.key=b.path+'|'+b.kind+'|'+b.name;b.role??=purposeOf(b.kind==='files'?b.path.split('/').pop()||'':b.name,filesOf(b),facts,ui,callers);
    b.guess=b.kind==='guess';
    b.hoods=b.kids.filter(k=>(k.count>1||b.kind==='mix')&&k.count<b.count*.85).map(k=>Object.assign(k,{hood:true,guess:k.kind==='guess'}))
  }
  return {tree,boroughs}
}
// What is in a borough, with the pages in place of the buildings that hold them.
const membersOf=b=>b.stacks?b.stacks.flatMap(s=>s.files):filesOf(b);
const filesOf=a=>a.kids.length?a.kids.flatMap(filesOf):a.files;
const sizeOf=a=>a.kids.length?a.kids.reduce((s,k)=>s+sizeOf(k),0):a.files.length;

// Imports between areas, as [from, to, count], strongest first.
function tiesBetween(uses,ownerOf){
  const n=new Map();
  for(const [from,to] of uses){
    const a=ownerOf(from);if(!a)continue;
    for(const t of to){const b=ownerOf(t);if(!b||a===b)continue;if(!n.has(a))n.set(a,new Map());n.get(a).set(b,(n.get(a).get(b)||0)+1)}
  }
  return [...n].flatMap(([a,m])=>[...m].map(([b,c])=>[a,b,c])).sort((x,y)=>y[2]-x[2])
}
// Where each borough would like to stand, as [along, across] from -1 to 1. Code
// that takes calls faces the bridges, models and data the harbor, and tests,
// docs and tools the quiet end. Boroughs that import each other pull together.
function aim({tree,boroughs},uses,ui,seedOf){
  const bridges=ui?-1:1,spots={api:[.1,.85],screens:[.15,-.05],logic:[.12,.12],ai:[.86,.1],data:[.52,-.4],jobs:[.35,-.25],shared:[.25,-.2],tests:[-.8,-.3],docs:[-.86,.4],tools:[-.45,-.75]};
  const owner=new Map();for(const b of boroughs)for(const p of filesOf(b))owner.set(p,b);
  for(const b of boroughs){const [u,v]=spots[b.role];b.home=[u+(seedOf(b.key+'u')-.5)*.5,v*bridges+(seedOf(b.key+'v')-.5)*.7];b.at=[...b.home]}
  const ties=tiesBetween(uses,p=>owner.get(p)),firm={tests:.95,docs:.95,tools:.9,api:.75};
  for(let round=0;round<24;round++)for(const b of boroughs){
    let w=0,u=0,v=0;
    for(const [x,y,c] of ties)if(x===b||y===b){const o=x===b?y:x,k=c/Math.sqrt(b.count*o.count);if(firm[o.role]>.8)continue;w+=k;u+=k*o.at[0];v+=k*o.at[1]}
    const keep=w?firm[b.role]||.5:1;
    b.at=[b.home[0]*keep+(w?u/w:0)*(1-keep),b.home[1]*keep+(w?v/w:0)*(1-keep)]
  }
  const settle=a=>{
    if(a.borough){a.kids.forEach((k,i)=>spread(k,a.at,i));return a.at}
    if(!a.kids.length)return a.at??=[0,0];
    const all=a.kids.map(k=>[settle(k),Math.max(1,sizeOf(k))]),w=all.reduce((s,x)=>s+x[1],0);
    return a.at=[0,1].map(i=>all.reduce((s,x)=>s+x[0][i]*x[1],0)/w)
  };
  const spread=(a,at,i)=>{a.at=[at[0]+seedOf(a.name+a.path+i)-.5,at[1]+seedOf(i+a.path+a.name)-.5];a.kids.forEach((k,j)=>spread(k,a.at,j))};
  settle(tree)
}

// Land. A cell is one lot on the street grid, {i, j, x, z, open}. Cells that are
// not open belong to an area but cannot hold a building.
const demand=a=>a.need??=a.kids.length?a.kids.reduce((s,k)=>s+demand(k),0)+(a.borough&&a.count>9?1:0):Math.max(1,a.files.length)+(a.files.length>5?Math.ceil(a.files.length*.07):0);
const room=cells=>cells.reduce((s,c)=>s+(c.open?1:0),0);
const near4=[[1,0],[-1,0],[0,1],[0,-1]];
function pieces(set){
  const at=new Map();for(const c of set)at.set(c.i*4096+c.j,c);
  const seen=new Set(),out=[];
  for(const c of set)if(!seen.has(c)){
    const part=[c];seen.add(c);
    for(let k=0;k<part.length;k++)for(const [a,b] of near4){const q=at.get((part[k].i+a)*4096+part[k].j+b);if(q&&!seen.has(q)){seen.add(q);part.push(q)}}
    out.push(part)
  }
  return out.sort((a,b)=>b.length-a.length)
}
// Straighten out one cut: both sides connected, both with room for their files.
function mend(a,b,needA,needB){
  for(let round=0;round<8;round++){
    const p=pieces(a);if(p.length>1)for(const part of p.slice(1))for(const c of part){a.delete(c);b.add(c)}
    const q=pieces(b);if(q.length>1)for(const part of q.slice(1))for(const c of part){b.delete(c);a.add(c)}
    if(p.length<2&&q.length<2)break
  }
  const pull=(to,from,need,keep)=>{
    for(let guard=0;guard<600&&room([...to])<need;guard++){
      const own=new Map();for(const c of to)own.set(c.i*4096+c.j,c);
      const edge=[...from].map(c=>[c,near4.filter(([x,z])=>own.has((c.i+x)*4096+c.j+z)).length]).filter(e=>e[1]).sort((x,y)=>y[1]-x[1]||(y[0].open?1:0)-(x[0].open?1:0)||x[0].i-y[0].i||x[0].j-y[0].j);
      const spare=room([...from])-keep;
      const pick=edge.find(([c])=>{if(c.open&&spare<1)return false;from.delete(c);const ok=from.size&&pieces(from).length===1;from.add(c);return ok});
      if(!pick)return;
      from.delete(pick[0]);to.add(pick[0])
    }
  };
  pull(a,b,needA,needB);pull(b,a,needB,needA)
}
function divide(area,cells){
  area.cells=cells;
  if(area.kids.length)cut(area.kids,cells)
}
function cut(kids,cells){
  if(kids.length===1){divide(kids[0],cells);return}
  const xs=cells.map(c=>c.x),zs=cells.map(c=>c.z),wide=Math.max(...xs)-Math.min(...xs)>=(Math.max(...zs)-Math.min(...zs))*1.02,axis=wide?0:1;
  const order=[...kids].sort((a,b)=>a.at[axis]-b.at[axis]||(a.name<b.name?-1:1)),total=order.reduce((s,k)=>s+demand(k),0);
  let best=1,sum=0,gap=Infinity;
  order.slice(0,-1).forEach((k,i)=>{sum+=demand(k);const d=Math.abs(sum-total/2);if(d<gap){gap=d;best=i+1}});
  const left=order.slice(0,best),right=order.slice(best),needA=left.reduce((s,k)=>s+demand(k),0),needB=total-needA;
  const line=wide?'i':'j',other=wide?'j':'i',lines=[...new Set(cells.map(c=>c[line]))].sort((a,b)=>a-b);
  const sorted=[...cells].sort((a,b)=>a[line]-b[line]||(lines.indexOf(a[line])%2?b[other]-a[other]:a[other]-b[other]));
  const have=room(cells),target=have*needA/total;
  // Cut along a street when that leaves both sides enough room.
  let stop=-1,off=Infinity,n=0,exact=0;
  sorted.forEach((c,k)=>{
    if(c.open)n++;if(n<=target)exact=k+1;
    if(sorted[k+1]&&sorted[k+1][line]!==c[line]&&n>=needA&&have-n>=needB&&Math.abs(n-target)<off){off=Math.abs(n-target);stop=k+1}
  });
  if(stop<0||off>Math.max(1.5,Math.min(target,have-target)*.16))stop=clampTo(exact,1,sorted.length-1);
  const a=new Set(sorted.slice(0,stop)),b=new Set(sorted.slice(stop));
  mend(a,b,needA,needB);
  cut(left,[...a]);cut(right,[...b])
}
const clampTo=(x,l,h)=>Math.min(h,Math.max(l,x));

if(typeof module!=='undefined'&&module.exports)module.exports={survey,guessGroups,filesOf,sizeOf,tiesBetween,aim,divide,demand,pieces,purposes};
