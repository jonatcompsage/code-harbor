'use strict';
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
  if(world.islands.length===1){world.low=world.islands[0].low=all;return}
  for(const isle of world.islands)isle.low=typical([isle])||all;
  world.low=Math.min(all,world.islands[0].low)
}
function buildLots(world,frames,index,links=null,served=null){
  const lots=[],current=frames[index].files;setLimits(world,current);
  let id=0;
  const looks=new Map();for(const isle of world.islands)for(const [p,a] of isle.plan.owner)if(!looks.has(p)||!isle.copies.has(p))looks.set(p,a.in.quarter);
  // Reused files share one design, so they share the seed that shapes it.
  const groups=new Map(),stacks=new Map(world.stacks.map(s=>[s.token,s]));
  const representative=(path,twins)=>{
    if(!twins)return path;
    if(!groups.has(twins))groups.set(twins,[...twins].sort()[0]);
    return groups.get(twins)
  };
  for(const isle of world.islands)for(const [path,p] of isle.plan.address){
    const stack=stacks.get(path);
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
    const parcel={...p,x,z,turn,flat:p,path,id:streetSeed(representative(path,twins))%100003,slot:id++,status,file,isle,copy:isle.copies.has(path),twins,hood:leaf,borough:leaf.in,services:file&&!file.retired&&served?.get(path)||null};
    const quarter=twins&&looks.get(representative(path,twins))||leaf.in.quarter;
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
