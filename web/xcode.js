'use strict';
// Reads the targets of an Xcode project. Like a compose file, the project file
// stays behind: the map keeps only each target's name, kind and source files.
const isXcode=path=>/(?:^|\/)project\.pbxproj$/.test(path);

// The old property list format: {key = value;}, (a, b) and "text".
function readPlist(text){
  const token=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"((?:[^"\\]|\\[\s\S])*)"|([{}()=;,])|((?:[^\s{}()=;,"\/]|\/(?![\/*]))+)/y;
  const next=()=>{
    while(token.lastIndex<text.length){
      const m=token.exec(text);if(!m)throw Error('Not a property list');
      if(m[2])return {sign:m[2]};
      if(m[1]!==undefined)return {text:m[1].replace(/\\([\s\S])/g,(_,c)=>({n:'\n',t:'\t'}[c]||c))};
      if(m[3])return {text:m[3]}
    }
    throw Error('Property list ends early')
  };
  const value=(t,depth=0)=>{
    if(depth>60)throw Error('Property list is too deep');
    if(t.text!==undefined)return t.text;
    if(t.sign==='('){const out=[];for(t=next();t.sign!==')';t=next())if(t.sign!==',')out.push(value(t,depth+1));return out}
    if(t.sign!=='{')throw Error('Not a property list');
    const out=new Map();
    for(t=next();t.sign!=='}';t=next()){
      if(t.text===undefined||next().sign!=='=')throw Error('Not a property list');
      out.set(t.text,value(next(),depth+1));if(next().sign!==';')throw Error('Not a property list')
    }
    return out
  };
  return value(next())
}
// A path without . and .., or null when it leaves the mapped folder.
function plainPath(path){
  const out=[];
  for(const p of path.split('/'))if(p==='..'){if(!out.length)return null;out.pop()}else if(p&&p!=='.')out.push(p);
  return out.join('/')
}
// [{name, kind, files, folders:[[folder, [paths left out]]]}], in project order.
// Xcode 16 lists whole folders. Older projects list every file.
function xcodeTargets(path,text,keep=()=>true){
  let objects,project;
  try{const all=readPlist(text);objects=all.get('objects');project=objects.get(all.get('rootObject'));if(!project.get)return []}catch{return []}
  const at=id=>{const o=typeof id==='string'?objects.get(id):null;return o instanceof Map?o:new Map()},list=v=>Array.isArray(v)?v:[],word=v=>typeof v==='string'?v:'';
  const root=path.split('/').slice(0,-2).join('/')+'/'+word(project.get('projectDirPath')),places=new Map();
  const visit=(id,base)=>{
    if(places.has(id))return;
    const o=at(id),tree=word(o.get('sourceTree'))||'<group>',own=word(o.get('path'));
    const here=tree==='<group>'?base===null||own.startsWith('/')?null:base+'/'+own:tree==='SOURCE_ROOT'?root+'/'+own:null;
    places.set(id,here===null?null:plainPath(here));
    for(const kid of list(o.get('children')))visit(kid,here)
  };
  visit(word(project.get('mainGroup')),root);
  const ids=list(project.get('targets')).filter(id=>at(id).get('isa')==='PBXNativeTarget'),out=new Map();
  for(const id of ids){
    const t=at(id),files=new Set();
    for(const phase of list(t.get('buildPhases')))if(at(phase).get('isa')==='PBXSourcesBuildPhase')for(const item of list(at(phase).get('files'))){
      const file=places.get(at(item).get('fileRef'));if(file&&keep(file))files.add(file)
    }
    out.set(id,{name:word(t.get('name'))||'Target',kind:word(t.get('productType')).replace('com.apple.product-type.',''),files,folders:[]})
  }
  // A folder belongs to a target whole. Exceptions take files out of it, or lend
  // them to another target.
  for(const id of ids)for(const folder of list(at(id).get('fileSystemSynchronizedGroups'))){
    const base=places.get(folder);if(base!=null)out.get(id).folders.push([base,[]])
  }
  for(const [folder,base] of places)if(base!=null)for(const set of list(at(folder).get('exceptions'))){
    const e=at(set),target=out.get(e.get('target'));if(!target)continue;
    const names=list(e.get('membershipExceptions')).map(n=>plainPath(base+'/'+word(n))).filter(Boolean),own=target.folders.find(f=>f[0]===base);
    if(own)own[1].push(...names);else for(const n of names)if(keep(n))target.files.add(n)
  }
  return [...out.values()].map(t=>({...t,files:[...t.files]})).filter(t=>t.files.length||t.folders.length)
}
const inFolder=(path,folder)=>!folder||path===folder||path.startsWith(folder+'/');
const isClip=t=>t.kind==='application.on-demand-install-capable',isTest=t=>/test/.test(t.kind);
// `holds` is set when several targets stand together.
const inTarget=(t,path)=>t.holds?t.holds(path):t.own.has(path)||t.folders.some(([folder,out])=>inFolder(path,folder)&&!out.some(o=>inFolder(path,o)));
// The targets that hold Swift files on the map. An app comes before its tests,
// so the first one is what the project is mostly about.
const readTargets=new WeakMap();
function swiftTargets(files,manifests=[]){
  const all=[];
  for(const entry of manifests||[])if(isXcode(entry[0])){
    if(!readTargets.has(entry)){let list=[];try{list=JSON.parse(entry[1])}catch{}readTargets.set(entry,list.map(t=>({...t,own:new Set(t.files)})))}
    all.push(...readTargets.get(entry))
  }
  const swift=all.length?[...files.keys()].filter(p=>/\.swift$/i.test(p)):[];
  const rank=t=>t.kind==='application'?0:/^application/.test(t.kind)?1:isTest(t)?3:2;
  return all.filter(t=>swift.some(p=>inTarget(t,p))).sort((a,b)=>rank(a)-rank(b))
}
if(typeof module!=='undefined'&&module.exports)module.exports={isXcode,readPlist,xcodeTargets,inTarget,isClip,isTest,swiftTargets};
