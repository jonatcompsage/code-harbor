'use strict';
// What belongs on the map, how it is read, and what changed between two moments.
// Projects are shown as text and never executed.
function sourceFile(path,text,meta=''){
  const lines=text.split('\n');
  const count=lines.reduce((n,l)=>n+Number(!!l.trim()),0);
  const branches=(text.replace(/\/\/.*|^\s*#.*$/gm,'').match(/\b(?:if|case|for|while|catch|elif|except)\b|&&|\|\||\?(?![.?])/g)||[]).length;
  const style=/\bstrategy\b/i.test(text)?'Strategy':/observer|\.subscribe\(|\bsubscribe\s*\(/i.test(text)?'Observer':/factory/i.test(path.split('/').pop())?'Factory':'';
  return {path,text,count,branches,style,meta};
}
function statusAt(frames,i,path){
  const now=frames[i].files.get(path),prev=frames[i-1]?.files.get(path);
  if(!now)return prev?'deleted':'absent';
  if(!i)return 'same';
  if(!prev)return frames.slice(0,i-1).some(f=>f.files.has(path))?'rebuilt':'added';
  if(now.retired&&!prev.retired)return 'retired';
  if(prev.retired&&!now.retired)return 'changed';
  return now.text!==prev.text?'changed':'same';
}
function changesAt(frames,i){
  if(!i)return [];
  const keys=new Set([...frames[i].files.keys(),...frames[i-1].files.keys()]);
  return [...keys].map(path=>({path,status:statusAt(frames,i,path)})).filter(r=>r.status!=='same');
}
function coverageOf(f){
  if(!f?.cov?.size)return null;
  return Math.round(100*[...f.cov.values()].filter(Boolean).length/f.cov.size);
}
const skipFolder=n=>n.startsWith('.')||/^(node_modules|dist|vendor|build|target|out|venv|__pycache__|bower_components|Pods|bin|obj|cache|generated|third_party)$/i.test(n);
const allowedSource=n=>!n.startsWith('.')&&!/\.min\./i.test(n)&&/\.(?:[cm]?[jt]sx?|py|rs|go|java|c|cc|cpp|cs|h|hpp|rb|php|kt|kts|swift|scala|lua|exs?|dart|html?|s?css|vue|svelte|sql|sh|r|pl|gd|m|mm|clj|fs|zig|astro)$/i.test(n);
// Files that name the packages a project uses. Lock files are left out: they
// repeat these names with thousands of others behind them. An Xcode project says
// which target each file belongs to.
const isManifest=n=>/^(?:package\.json|pyproject\.toml|requirements(?:[-_.][\w.-]+)?\.txt|setup\.cfg|Pipfile|go\.mod|Cargo\.toml|Gemfile|composer\.json|pom\.xml|build\.gradle(?:\.kts)?|[\w.-]+\.csproj|project\.pbxproj)$/.test(n);
const mostManifests=200;
// Whether a path, as Git writes it, belongs on the map or says something about it.
function wanted(name){
  const parts=name.split('/'),base=parts.pop();
  return !!name&&!name.includes('\\')&&!/^([a-z]:)?\//i.test(name)&&!parts.some(part=>!part||skipFolder(part))&&(base==='lcov.info'||isCompose(base)||isManifest(base)||allowedSource(base))
}
async function collect(handle){
  const result=[];
  async function visit(dir,prefix){
    for await(const entry of dir.values()){
      if(entry.kind==='directory'){
        if(!skipFolder(entry.name))await visit(entry,prefix+entry.name+'/');
      }else if(wanted(prefix+entry.name))result.push({path:prefix+entry.name,get:()=>entry.getFile()});
    }
  }
  await visit(handle,'');
  return result;
}
function parseCoverage(text,files){
  let current=null;
  const map=new Map();
  for(const line of text.split(/\r?\n/)){
    if(line.startsWith('SF:')){
      let path=line.slice(3).replace(/\\/g,'/').replace(/^\.\//,'');
      while(!files.has(path)&&path.includes('/'))path=path.slice(path.indexOf('/')+1);
      current=files.has(path)?path:null;
      if(current&&!map.has(current))map.set(current,new Map());
    }else if(current&&line.startsWith('DA:')){
      let [num,hits]=line.slice(3).split(',').map(Number);
      if(num>0)map.get(current).set(num,hits>0);
    }
  }
  return map;
}
// Defaults for one snapshot. Every other budget grows in step with the files.
const snapshotLimits={files:480,bytes:18e6},mostFiles=3000,largestFile=650000;
function limitsFor(files){
  const scale=Math.max(1,files/snapshotLimits.files);
  return {files,bytes:Math.round(snapshotLimits.bytes*scale),historyBytes:Math.round(Math.min(40e6*scale,150e6)),historyPaths:Math.round(720*scale)}
}
// When not everything fits, code comes before tests, and tests before pages and
// examples. Only the path counts, so the choice stays the same as files change.
function byWorth(a,b){
  const rank=p=>/(^|\/)(docs?|examples?|samples?|fixtures?|benchmarks?|demos?)\//i.test(p)||/\.(html?|s?css)$/i.test(p)?2:/(^|\/)(tests?|__tests__|specs?|e2e)\/|[._-](test|spec)\.|(^|\/)test_/i.test(p)?1:0;
  return rank(a.path)-rank(b.path)||byPath(a,b)
}
const byPath=(a,b)=>a.path.localeCompare(b.path);
// Opens each entry, and up to `width` of the ones after it at the same time.
function readAhead(entries,width,fresh){
  const jobs=[];
  const open=async({path,get})=>{
    const f=await get();if(!f)return null;
    let text=null;const read=()=>text??=Promise.resolve(f.text());
    if(width>1&&fresh(path,f))read().catch(()=>{});
    return {size:f.size,lastModified:f.lastModified,text:read}
  };
  return i=>{
    for(let n=i;n<Math.min(entries.length,i+width);n++)if(!jobs[n]){jobs[n]=open(entries[n]);jobs[n].catch(()=>{})}
    const job=jobs[i];jobs[i]=true;return job
  }
}
async function readBatch(entries,previous,limits=snapshotLimits,{width=1,note}={}){
  const files=new Map(),metaOf=f=>f.lastModified+'-'+f.size,nameOf=p=>p.split('/').pop(),plain=p=>allowedSource(nameOf(p));
  // The manifests closest to the top say the most about a project.
  const depth=p=>p.split('/').length,lists=new Set(entries.map(e=>e.path).filter(p=>isManifest(nameOf(p))).sort((a,b)=>depth(a)-depth(b)||(a<b?-1:1)).slice(0,mostManifests));
  // `over` counts only the files left out by the file limit.
  let reports=[],compose=[],manifests=[],used=0,skipped=0,over=0;
  const count=entries.filter(e=>plain(e.path)).length,tight=count>limits.files;
  entries.sort(tight?byWorth:byPath);
  const next=readAhead(entries,width,(path,f)=>f.size<=largestFile&&previous?.files.get(path)?.meta!==metaOf(f));
  for(const [i,{path}] of entries.entries()){
    const source=plain(path),full=source&&files.size>=limits.files;
    if(full){skipped++;over++}
    if(full&&!lists.has(path))continue;
    const f=await next(i);
    if(!f)continue;
    if(isCompose(nameOf(path))){if(f.size<=200000)compose.push(...readCompose(path,await f.text()||''));continue}
    if(lists.has(path)&&isXcode(path)){if(f.size<=12e6){const found=xcodeTargets(path,await f.text()||'',p=>allowedSource(nameOf(p)));if(found.length)manifests.push([path,JSON.stringify(found)])}continue}
    // A package address can hold a password. It stays behind.
    if(lists.has(path)&&f.size<=200000){const text=await f.text();if(text)manifests.push([path,text.replace(/:\/\/[^\s/@"']+@/g,'://')])}
    if(full)continue;
    if(path.endsWith('lcov.info')){
      if(f.size<=4e6)reports.push(await f.text()||'');
      continue;
    }
    if(!source)continue;
    if(f.size>largestFile||f.size+used>limits.bytes){skipped++;continue}
    const key=metaOf(f),prev=previous?.files.get(path);
    const text=prev&&prev.meta===key?prev.text:await f.text();
    if(text==null)continue;
    const item=prev&&prev.meta===key?prev:sourceFile(path,text,key);
    if(item.text.includes('\0')){skipped++;continue}
    files.set(path,item);used+=f.size;
    if(files.size%8===0)note?.(files.size,Math.min(count,limits.files))
  }
  if(tight){const sorted=[...files].sort(([a],[b])=>a.localeCompare(b));files.clear();for(const [path,file] of sorted)files.set(path,file)}
  const coverage=parseCoverage(reports.join('\n'),files);
  for(const [path,file] of files)if(coverage.has(path)||file.cov)files.set(path,{...file,cov:coverage.get(path)});
  manifests.sort(([a],[b])=>a<b?-1:1);
  return {files,skipped,over,compose,manifests};
}
function diffLines(before,after){
  let a=before===undefined?[]:before.split('\n'),b=after===undefined?[]:after.split('\n'),out=[];
  let x=0,y=0;
  while(x<a.length||y<b.length){
    if(x<a.length&&y<b.length&&a[x]===b[y]){x++;out.push(['',y+1,b[y++]]);continue}
    let plus=0,minus=0,score=Infinity;
    if(x<a.length&&y<b.length){
      const match=new Map();
      for(let j=y;j<Math.min(b.length,y+48);j++)if(!match.has(b[j]))match.set(b[j],j);
      for(let i=x;i<Math.min(a.length,x+48);i++){
        const j=match.get(a[i]);
        if(j!=null&&i-x+j-y<score){plus=j-y;minus=i-x;score=plus+minus}
      }
    }
    if(!isFinite(score)){plus=+(y<b.length);minus=+(x<a.length)}
    while(minus--)out.push(['removed',x+1,a[x++]]);
    while(plus--)out.push(['added',y+1,b[y++]]);
  }
  return out;
}

// The command-line reader shares the browser's filters and limits.
if (typeof module !== 'undefined' && module.exports) {
  if (typeof isCompose === 'undefined') Object.assign(globalThis, require('./services.js'));
  if (typeof isXcode === 'undefined') Object.assign(globalThis, require('./xcode.js'));
  module.exports = { skipFolder, allowedSource, isManifest, wanted, mostFiles, largestFile, limitsFor, snapshotLimits, readBatch, sourceFile, coverageOf, changesAt, statusAt };
}
