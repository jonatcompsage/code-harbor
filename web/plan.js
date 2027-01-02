'use strict';
// A world is one or more islands. The server keeps the main island. Each user
// interface gets its own, and the model provider sits off the harbor end.
const channel=104;
// Without an API only app clips and widgets part from the main island. They come first.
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
  },islands:[],spans:new Map(),necks:new Map(),docks:new Map(),plots:new Map(),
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
    const near=world.islands.filter(o=>!o.side&&world.necks.has(o.app));
    if(near.length){for(const o of near)o.close=true;settle(world);linkUp(world,links,true)}
  }
  seatProviders(world,links);settle(world);
  return world
}
// Top-level folders apart from the running code: docs, tests, tools and samples
// that nothing else imports. They get an island of their own. The tests of an Xcode
// project stay with its app.
function supportOf(paths,files,web){
  const top=p=>p.includes('/')?p.split('/')[0]:'',facts=p=>files.has(p)?factsOf(p,files.get(p)):null,groups=new Map();
  for(const p of paths)if(top(p)&&web.home(p)<0){if(!groups.has(top(p)))groups.set(top(p),[]);groups.get(top(p)).push(p)}
  const out=new Set(),serving=new Set(web.apis.flatMap(a=>[...a.servers.keys()].map(top)));
  for(const [name,list] of groups){
    if(serving.has(name)||paths.some(p=>top(p)===name&&(web.home(p)>=0||web.stays?.(p))))continue;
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
  // Islands that no bridge reaches are joined by land.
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
  settle(world);for(const n of world.necks.values())shapeLand(world,n)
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
  const out={spans:[],necks:[],docks:[],models:[],trunk:null,trunks:[],beds:[]};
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
  for(const {app} of world.islands.slice(1))if(!out.spans.some(s=>s.app===app)){const n=landFor(world,links,app);if(n)out.necks.push(n)}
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
