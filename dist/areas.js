'use strict';
// Boroughs on the page: their signs, the list, the panel and the outline.
// A borough is picked like a bridge or a model, under a key that starts "area:".
const areaKey=(isle,b)=>'area:'+isle.app+':'+b.key;
function areaPlaces(){
  if(!grid.islands)return [];
  return grid.islands.flatMap(isle=>isle.plan.boroughs.map(b=>b.place??={key:areaKey(isle,b),area:b,isle}))
}
const areaName=b=>(b.guess?'~ ':'')+b.name;
const areaPath=(isle,b)=>b.path||(isle.name||'Top level');
const rolesOf=b=>purposes[b.role].name;
// The middle of an area on the map, its reach, and how tall it stands.
function areaSpot(isle,a){
  if(a.spotOn&&a.spotOn.n===a.cells.length&&a.spotOn.dx===isle.dx)return a.spotOn;
  const at=a.cells.map(c=>isle.at(c.x,c.z)),xs=at.map(p=>p[0]),zs=at.map(p=>p[1]),mean=v=>v.reduce((s,x)=>s+x,0)/v.length,mid=[mean(xs),mean(zs)];
  // Stay on the area's own ground when its middle falls outside.
  const own=at.reduce((p,q)=>Math.hypot(q[0]-mid[0],q[1]-mid[1])<Math.hypot(p[0]-mid[0],p[1]-mid[1])?q:p);
  const [x,z]=Math.hypot(own[0]-mid[0],own[1]-mid[1])>13?own:mid;
  return a.spotOn={n:a.cells.length,dx:isle.dx,x,z,reach:Math.sqrt(a.cells.length)*15,box:[Math.min(...xs)-9,Math.max(...xs)+9,Math.min(...zs)-8,Math.max(...zs)+8]}
}
function topOf(isle,a){
  const own=new Set(a.cells),high=lots.filter(l=>l.isle===isle&&own.has(l.cell)&&l.file&&(!l.stack||l.floor===l.floors-1)).map(l=>l.height).sort((x,y)=>x-y);
  return high.length?high[Math.floor(high.length*.7)]:4
}
const frameArea=(isle,a,el=.6)=>{const s=areaSpot(isle,a),d=frameBoxes([[...s.box,Math.min(34,topOf(isle,a))]],cam.az,el);return {...d,dist:Math.max(95,d.dist*1.06)}};

// Signs for boroughs everywhere, and for the parts of a borough when close.
function areaPins(make){
  const out=[];
  for(const p of areaPlaces()){
    const {area:b,isle}=p,s=areaSpot(isle,b);if(place===p)continue;
    const live=lots.filter(l=>l.borough===b&&l.file).length;if(!live)continue;
    const pin=make(areaName(b)+' · '+live,'area',areaTitle(isle,b),[s.x,topOf(isle,b)+3,s.z],()=>openPlace(p.key));
    pin.el.style.setProperty('--mark',colorHex(b.quarter.color));
    out.push(Object.assign(pin,{area:true,rank:b.count,reach:s.reach,big:!!b.stacks||b.count>=isle.plan.owner.size*.03}));
  }
  out.sort((a,b)=>b.big-a.big||b.rank-a.rank);
  for(const {area:b,isle} of areaPlaces())for(const h of b.hoods){
    const s=areaSpot(isle,h),pin=make((h.guess?'~ ':'')+h.name+' · '+h.count,'hood',h.guess?'Files with “'+h.name+'” in their name. Not a folder.':h.path,[s.x,topOf(isle,h)*.8+2,s.z],()=>fly(frameArea(isle,h,.7)));
    out.push(Object.assign(pin,{hood:true,reach:s.reach}))
  }
  return out
}
const areaTitle=(isle,b)=>b.stacks?'Every HTML file':(b.guess?'Files directly in '+areaPath(isle,b)+', grouped by name and use. Not a folder.':areaPath(isle,b))+' · '+rolesOf(b);

// The list beside the map, by island and then by the folder that holds them.
function listAreas(){
  const box=$('areaList');box.replaceChildren();
  let guessed=false;
  const row=(cls,html,title,go)=>{const e=document.createElement('button');e.className=cls;e.innerHTML=html;e.title=title;e.onclick=go;box.append(e);return e};
  for(const isle of grid.islands){
    const n=lots.filter(l=>l.isle===isle&&l.file).length;
    row('isle','<span>'+esc(isle.name||projectName)+'</span><em>'+n+'</em>','Go to '+(isle.name||projectName),()=>frameIsland(isle));
    const groups=new Map();
    for(const b of isle.plan.boroughs){const k=b.inside;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(b)}
    const total=list=>list.reduce((s,b)=>s+b.count,0);
    for(const [above,list] of [...groups].sort((a,b)=>(a[0]?1:0)-(b[0]?1:0)||total(b[1])-total(a[1]))){
      if(above){const e=document.createElement('div');e.className='above';e.textContent=above+'/';box.append(e)}
      for(const b of list.sort((x,y)=>y.count-x.count)){
        const live=lots.filter(l=>l.borough===b&&l.file).length;if(!live)continue;
        guessed||=b.guess;
        const e=row('one','<i style="background:'+colorHex(b.quarter.color)+'"></i><span>'+esc(areaName(b))+'</span><em>'+live+'</em>',areaTitle(isle,b),()=>openPlace(areaKey(isle,b)));
        e.dataset.key=areaKey(isle,b)
      }
    }
  }
  $('areaNote').hidden=!guessed;
  $('areaCount').textContent=grid.islands.reduce((s,i)=>s+i.plan.boroughs.length,0);
  markArea()
}
function markArea(){
  const key=place?.area?place.key:focusLot()?.borough?areaKey(focusLot().isle,focusLot().borough):'';
  for(const e of $('areaList').querySelectorAll('[data-key]')){const on=e.dataset.key===key;e.classList.toggle('on',on);if(on)e.scrollIntoView({block:'nearest'})}
}

// How boroughs use each other, counted from the imports in this snapshot.
function areaTies(b){
  const f=active(),uses=(f.uses??=(links||connect(f.files)).uses);
  const owner=new Map();for(const p of areaPlaces())for(const q of membersOf(p.area))if(!owner.has(q)||!p.isle.copies.has(q))owner.set(q,p);
  const all=f.ties??=tiesBetween(uses,p=>f.files.has(p)?owner.get(p):null);
  return {to:all.filter(t=>t[0].area===b).map(t=>[t[1],t[2]]),from:all.filter(t=>t[1].area===b).map(t=>[t[0],t[2]])}
}
const touches=(b,s)=>[...s.api.servers.keys()].some(p=>b.set.has(p))||(s.callers||[]).some(([p])=>b.set.has(p));
function showArea(p,add){
  const {area:b,isle}=p,mine=lots.filter(l=>l.borough===b&&l.file).sort((x,y)=>(y.weight?.score||0)*.8+y.body-(x.weight?.score||0)*.8-x.body),ties=areaTies(b);
  b.set=new Set(membersOf(b));
  const lines=mine.reduce((s,l)=>s+l.file.count,0),named=n=>n.toLocaleString('en-US');
  const row=(q,n,tone)=>['<i class="dot" style="background:'+colorHex(q.area.quarter.color)+'"></i>'+esc(areaName(q.area))+'<small>'+esc(count(n,'import')+(q.isle===isle?'':' · on '+(q.isle.name||'the main island')))+'</small>','','place:'+q.key,true];
  if(b.stacks)add('Buildings',stackPlaces().filter(q=>b.stacks.includes(q.stack)).map(q=>[q.stack.name+' · '+count(stackLots(q.stack).filter(l=>l.file).length,'page'),q.stack.tool?'Written by '+q.stack.tool:'','place:'+q.key]));
  if(b.hoods.length)add('Neighborhoods',b.hoods.map(h=>[(h.guess?'~ ':'')+h.name+' · '+count(h.count,'file'),h.guess?'Grouped by name':h.path,'fly:'+b.hoods.indexOf(h)]));
  add('Imports from · blue',ties.to.slice(0,8).map(([q,n])=>row(q,n)));
  add('Imported by · coral',ties.from.slice(0,8).map(([q,n])=>row(q,n)));
  const all=[...fix.spans,...fix.docks];
  add('Serves APIs',all.filter(s=>[...s.api.servers.keys()].some(q=>b.set.has(q))).filter((s,i,l)=>l.findIndex(o=>o.api===s.api)===i).map(s=>[s.api.key,count(s.api.endpoints.length,'endpoint'),'place:'+s.key]));
  add('Calls APIs',fix.spans.filter(s=>s.callers.some(([q])=>b.set.has(q))).map(s=>[s.api.key,count(s.callers.filter(([q])=>b.set.has(q)).length,'file')+' calling','place:'+s.key]));
  add(b.stacks?'Pages':'Files, biggest first',mine.slice(0,60).map(l=>[short(l.path)+' · '+count(l.file.count,'line')+(l.weight?.users?', used by '+l.weight.users:''),l.path]));
  if(b.stacks)return {top:'HTML',name:b.name,facts:[count(mine.length,'page'),count(b.stacks.length,'building'),named(lines)+' lines'],
    note:'HTML is about how things look, so every page is a pane here and not a building among the code, whatever folder it is in.'};
  return {
    top:b.guess?'Files directly in '+areaPath(isle,b):b.kind==='mix'?'Small folders in '+areaPath(isle,b):areaPath(isle,b),name:b.name,
    facts:[rolesOf(b),count(mine.length,'file'),named(lines)+' lines',b.quarter.name],
    note:b.guess?'This is not a folder. These files sit loose in one large folder, so they are grouped by the names they share, what they import and what they do.':
      b.kind==='mix'?'Each of these folders is too small for a borough of its own, so they share one.':'Every building inside the outline is in this folder, and nothing else is.'
  }
}
// A glowing fence along the streets around an area, and arcs to its neighbors.
function areaOverlay(m,p){
  const {area:b,isle}=p,own=new Set(b.cells),plan=isle.plan;
  const wall=(x1,z1,x2,z2)=>{const line=dense([[x1,z1],[x2,z2]],6).map(q=>isle.at(...q));for(let i=1;i<line.length;i++){const [a,c]=line[i-1],[d,e]=line[i];m.quad([a,.3,c],[d,.3,e],[d,2.6,e],[a,2.6,c],0xffeb79);segment(m,a,c,d,e,.5,1.3,0xffeb79)}};
  for(const c of b.cells){
    const z1=rowLine(c.j),z2=rowLine(c.j+1),{left,right}=c.b,out=(i,j)=>!own.has(cellAt(plan,c.i+i,c.j+j));
    if(out(-1,0))wall(left,z1,left,z2);if(out(1,0))wall(right,z1,right,z2);
    if(out(0,-1))wall(left,z1,right,z1);if(out(0,1))wall(left,z2,right,z2)
  }
  const here=areaSpot(isle,b),ties=areaTies(b),most=Math.max(1,...[...ties.to,...ties.from].map(t=>t[1]));
  // Each arc is thick where the import is written and thin where it points.
  const arc=(q,n,tone,out,shift)=>{
    const there=areaSpot(q.isle,q.area),L=Math.hypot(there.x-here.x,there.z-here.z),high=16+L*.17,w=.35+1.05*Math.sqrt(n/most),N=26;
    const at=t=>[here.x+(there.x-here.x)*t+shift*(there.z-here.z)/L*3,9+high*4*t*(1-t),here.z+(there.z-here.z)*t-shift*(there.x-here.x)/L*3];
    for(let i=0;i<N;i++){const t=(i+.5)/N;m.beam(at(i/N),at((i+1)/N),w*(1.25-.9*(out?t:1-t)),tone)}
    m.drum(there.x,7.4,there.z,w*1.5,1.2,tone,w*1.5,10)
  };
  for(const [q,n] of ties.to.slice(0,6))arc(q,n,0x58c7f3,true,1);
  for(const [q,n] of ties.from.slice(0,6))arc(q,n,0xff8d6b,false,-1)
}

// Services: the list, their places and the panel for one of them.
const servicePlaces=()=>(sites.list||[]).map(s=>{const p=sites.ports.find(p=>p.here.some(h=>h.key===s.key));return {key:'service:'+s.key,service:s,port:p,shed:(sites.sheds||[]).find(d=>d.here[0].key===s.key)}});
function listServices(){
  const box=$('serviceList');box.replaceChildren();$('outside').hidden=!sites.list.length||!$('services').checked;$('serviceCount').textContent=sites.list.length;
  for(const s of sites.list){
    const e=document.createElement('button'),n=s.opens.size+s.uses.size;
    e.innerHTML='<i style="background:'+colorHex(s.color)+'"></i><span>'+esc(s.name)+'</span><em>'+(s.key==='docker'&&s.runs.length?count(s.runs.length,'ship'):n)+'</em>';
    e.title=s.home==='island'?count(s.opens.size,'file')+(s.opens.size===1?' uses it':' use it'):count(s.opens.size,'file')+' open'+(s.opens.size===1?'s':'')+' a connection, '+s.uses.size+' work through one';
    e.classList.toggle('on',place?.key==='service:'+s.key);e.onclick=()=>place?.key==='service:'+s.key?closePanel():openPlace('service:'+s.key);box.append(e)
  }
}
function servicePins(make){
  const out=[];
  for(const p of sites.ports){
    const one=p.here.length===1?p.here[0]:null,name=p.port.key==='aws'?'Amazon Web Services':one.name;
    const pin=make(name,'service',p.port.key==='docker'&&one.runs.length?count(one.runs.length,'container')+' in the compose file':name,[p.x,p.height+2,p.z],()=>openPlace(p.key));
    pin.el.style.setProperty('--mark',colorHex(p.port.key==='aws'?0xff9d2e:one.color));out.push(Object.assign(pin,{area:true,reach:p.port.R*2,service:true,port:p.port.key}));
    for(const b of p.berths||[])out.push(Object.assign(make(b.name+(p.port.key==='docker'?' · '+b.size:''),'hood',p.port.key==='docker'?count(b.size,'line')+' of configuration':count(b.size,'named setting'),[b.at[0],7,b.at[1]],()=>openPlace(b.key?'service:'+b.key:p.key)),{hood:true,reach:b.l*1.5}))
  }
  for(const p of sites.sheds||[]){const pin=make(p.here[0].name,'service','A warehouse for '+p.here[0].name.toLowerCase(),[p.x,p.height+2,p.z],()=>openPlace(p.key));pin.el.style.setProperty('--mark',colorHex(p.here[0].color));out.push(Object.assign(pin,{hood:true,reach:22,shed:p.shed.key}))}
  return out
}
function showService(p,add){
  const s=p.service,opens=[...s.opens].filter(([q])=>active().files.has(q)),uses=[...s.uses].filter(([q])=>active().files.has(q));
  if(s.key==='docker'&&s.runs.length)add('Containers · one ship each',[...s.runs].sort((a,b)=>b.size-a.size).map(c=>[c.name,(c.image||'no image named')+' · '+count(c.size,'line')+' of configuration','none:']));
  else if(s.runs.length)add('Also runs as a container',s.runs.map(c=>[c.name,c.image+' · '+c.files.join(', '),'none:']));
  add(s.home==='island'?'Uses it directly · colored roof':'Opens the connection · colored roof',opens.map(([q,line])=>[short(q),q,line]));
  add('Works through it · colored edge',uses.slice(0,150).map(([q,u])=>[short(q)+(u.via?' · through '+short(u.via):''),q,u.line||0]));
  if(s.at)add('Models',[[s.name+' and its models','Open the bridge to them','place:provider:'+s.at]]);
  if(s.config?.size)add('Named settings',[...s.config].sort().slice(0,40).map(n=>[n,'','none:']));
  const local=s.key==='s3'&&s.runs.find(c=>/seaweedfs|minio|localstack|ceph/.test(c.image));
  return {
    top:amazon.has(s.key)?'Amazon Web Services':'Service',name:s.name,
    facts:[...(s.home==='island'?[count(opens.length,'file')+(opens.length===1?' uses it':' use it')]:[opens.length+' open'+(opens.length===1?'s':'')+' a connection',uses.length+' work through one']),...(s.key==='docker'&&s.runs.length?[count(s.runs.length,'container')]:[])],
    note:(s.key==='docker'&&s.runs.length?'Each ship is one container from '+[...new Set(s.runs.flatMap(c=>c.files))].join(' and ')+'. A longer ship has more lines of configuration, shared blocks included, and carries four crates for each. Containers in the yard are scenery. ':'')+
      (holds.has(s.key)?(s.home==='island'?'Its warehouse stands near the code that uses it. ':'Its warehouse is on the water. '):'')+
      (amazon.has(s.key)?'The ship grows with the number of settings the code names for this service. ':'')+
      (local?'The compose file runs '+(/^(?:.*\/)?([\w-]+)/.exec(local.image)[1])+', which speaks the same protocol, so some of these calls may not go to Amazon. ':'')+
      'Found from imports and calls. Tests, docs and examples are left out.'
  }
}
// Model providers.
const bedPoint=(b,y)=>{const [x,z]=bedMiddle(b);return [x,y,z]};
const providerMarks=()=>fix.trunks.map(p=>{const [x,z]=bedSpot(p.bed,p.bed.length-11,0);return {key:p.key,bed:p.bed,x,z,sx:1.3,sz:1.3,height:10}});
function providerPins(make){
  return fix.trunks.filter(p=>place?.key!==p.key).map(p=>{
    const row=providerOf(p.bed.key),pin=make(row.title||row.name,'service','See every call to '+row.name,[...bedSpot(p.bed,p.bed.length-11,0)].toSpliced(1,0,14),()=>openPlace(p.key),row.title?row.name:'');
    pin.el.style.setProperty('--mark',colorHex(row.color));return Object.assign(pin,{area:true,reach:70})
  })
}
function serviceOverlay(m,p){
  const s=p.service,spot=p.port?[p.port.x,p.port.z]:p.shed?[p.shed.x,p.shed.z]:s.at&&grid.beds.has(s.at)?bedMiddle(grid.beds.get(s.at)):null;
  for(const l of lots){
    const open=s.opens.has(l.path),use=s.uses.has(l.path);if(!l.file||!open&&!use||l.copy)continue;
    onLot(m,l,()=>ring(m,0,.6,0,12.3*l.sx,12*l.sz,s.color,open?.9:.36));
    if(open&&spot){const L=Math.hypot(spot[0]-l.x,spot[1]-l.z),high=14+L*.16,y=l.height+1,N=26,at=t=>[l.x+(spot[0]-l.x)*t,y*(1-t)+9*t+high*4*t*(1-t),l.z+(spot[1]-l.z)*t];for(let i=0;i<N;i++)m.beam(at(i/N),at((i+1)/N),.7,s.color)}
  }
}
