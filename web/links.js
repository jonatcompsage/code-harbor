'use strict';
// Finds how the parts of a project connect: API routes, the UI code that calls
// them, the code behind them, language-model calls and reused files. Everything
// here is lexical. It reads text, never runs it, and can miss or misread code.
if(typeof module!=='undefined'&&module.exports&&typeof providerFacts==='undefined')Object.assign(globalThis,require('./services.js'),require('./providers.js'),require('./constructs.js'));
if(typeof module!=='undefined'&&module.exports&&typeof weighApi==='undefined')Object.assign(globalThis,require('./calls.js'));
if(typeof module!=='undefined'&&module.exports&&typeof swiftFacts==='undefined')Object.assign(globalThis,require('./swift.js'));
if(typeof module!=='undefined'&&module.exports&&typeof swiftTargets==='undefined')Object.assign(globalThis,require('./xcode.js'));
const {connect,factsOf,madeBy,apiKey,modelName,sideFile,codeFile}=(()=>{
const go=typeof require==='function'?require('./go-imports.js'):goImports;
const codeFile=/\.(?:py|[cm]?[jt]sx?|vue|svelte|astro|go|java|kt|rb|php|rs|cs|scala)$/i;
const sideFile=p=>/(?:^|\/)(?:tests?|__tests__|specs?|e2e|fixtures?|examples?|docs?|migrations|backups?|mocks?)\//i.test(p)||/(?:^|\/)(?:test_|conftest)|[._-](?:test|spec|stories|d)\.\w+$/i.test(p)||/Tests(?:\/.*)?\.swift$/.test(p);
const verbs='get|post|put|patch|delete';
const modelPattern=/(?:\b(?:us|eu|ap|apac|global)\.)?\b(?:(?:anthropic|amazon|meta|mistral|cohere|ai21|deepseek|qwen|openai)\.[a-z][a-z0-9]*[-.][a-z0-9][a-z0-9.\-]*(?::\d+)?|(?:claude|gpt|chatgpt|grok|gemini|text-embedding|titan|nova|mixtral|command|dall-e|whisper|sora)-[a-z0-9][a-z0-9.\-]*)|(?<=["'`/:])o[1-9](?:-(?:mini|pro|preview|deep-research))?(?:-20\d\d-\d\d-\d\d)?(?=["'`])/g;

// One file's facts. Cached on the file, so an edit re-reads only what changed.
// The tool that wrote a file, if it says so near the top.
function madeBy(path,text){
  const head=text.slice(0,4000);
  if(/\.html?$/i.test(path)){
    const tag=/<meta\b[^>]*\bname=["']generator["'][^>]*>/i.exec(head)?.[0],name=tag&&/content=["']\s*([A-Za-z][\w.+-]*(?: [A-Z][\w.+-]*)?)/.exec(tag)?.[1];
    if(name)return name;
    const note=/<!--[^>]*\bgenerated (?:by|with|using) (?:the )?([A-Za-z][\w.+-]*)/i.exec(head);if(note)return note[1];
    return /class=["'][^"']*\b(?:sphinxsidebar|jsdoc|tsd-page-title|rustdoc|javadoc)\b/.test(head)?'a docs tool':''
  }
  const line=head.slice(0,900).split('\n').find(l=>/^\s*(?:#|\/\/|\/?\*|--|;|<!--)/.test(l)&&/@generated\b|\bcode generated\b|\b(?:auto-?)?generated (?:by|from|with)\b|\bdo not edit\b/i.test(l));
  return line?/generated (?:by|from|with) (?:the )?([\w@/.-]*\w)/i.exec(line)?.[1]||'a tool':''
}
function factsOf(path,file){
  if(file.facts)return file.facts;
  const text=file.text,code=codeFile.test(path),side=sideFile(path);
  const facts={side,routes:[],mounts:[],prefix:new Map(),imports:new Map(),packages:[],defs:new Map(),made:madeBy(path,text),calls:[],models:[],providers:[],services:[],ui:false,entry:false,lines:null};
  file.facts=facts;
  if(/\.(?:py|[cm]?[jt]sx?|vue|svelte|astro|css|scss|go|java|kt|rb|php|sh)$/i.test(path)&&text.length<400000){
    const lines=text.split('\n').map(l=>l.trim()).filter(l=>l.length>18&&!/^(?:#|\/\/|\*|\/\*|import\b|from\b)/.test(l));
    if(lines.length>=8)facts.lines=new Set(lines);
  }
  if(/(?:^|\/)index\.html$/i.test(path))facts.entry=/<script[^>]+type=["']module["']|id=["'](?:root|app)["']/i.test(text);
  if(/\.sh$/i.test(path)){facts.services=serviceFacts(path,text,[],[]);if(!side){facts.ai=providerFacts(path,text,facts);facts.providers=facts.ai.reach.map(r=>r.key)}}
  const swift=/\.swift$/i.test(path);
  if(!code&&!swift||text.length>1500000)return facts;
  const py=/\.py$/i.test(path),js=/\.(?:[cm]?[jt]sx?|vue|svelte|astro)$/i.test(path);
  facts.ui=/\.(?:tsx|jsx|vue|svelte|astro)$/i.test(path)||js&&/from\s+["'](?:react-dom|react|vue|svelte|@angular\/core|solid-js)/.test(text);
  if(js&&/createRoot\(|hydrateRoot\(|createApp\(|ReactDOM\.render/.test(text)&&!side)facts.entry=true;
  let starts;
  const lineAt=i=>{
    if(!starts){starts=[0];for(let j=text.indexOf('\n');j>=0;j=text.indexOf('\n',j+1))starts.push(j+1)}
    let lo=0,hi=starts.length;while(hi-lo>1){const mid=(lo+hi)>>1;if(starts[mid]<=i)lo=mid;else hi=mid}return lo+1
  };
  const modelsIn=()=>{
    for(const m of text.matchAll(modelPattern)){
      if(!/\d/.test(m[0]))continue;
      const from=text.lastIndexOf('\n',m.index)+1,before=text.slice(from,m.index);
      const comment=/^\s*(?:#|\/\/|\*)|\s#\s|\s\/\/\s/.test(before);
      const role=comment?null:/([A-Za-z_][\w-]*)["']?\s*(?::[^="'`]*)?[:=]\s*(?:[\w.]+\(\s*)?["'`]$/.exec(before)?.[1]||null;
      // A model named beside another model is an alias or a price entry, not a job.
      facts.models.push({id:m[0].replace(/[.\-:]+$/,''),line:lineAt(m.index),role:role&&!/-\d|^placeholder$/i.test(role)?role:null})
    }
  };
  if(swift){
    const s=facts.swift=swiftFacts(text);facts.entry=s.entry;facts.defs=s.defs;
    if(/(?:^|\/)Package\.swift$/.test(path))return facts;
    facts.services=serviceFacts(path,text,[...s.modules],s.parts);
    if(!side){swiftRoutes(text,facts,lineAt);swiftCalls(text,facts,lineAt);facts.ai=providerFacts(path,text,facts);facts.providers=facts.ai.reach.map(r=>r.key||r.or);modelsIn()}
    return facts
  }
  // Imports, by the local name they introduce.
  const bring=(name,spec,member)=>{if(name)facts.imports.set(name,{spec,member})};
  if(py){
    for(const m of text.matchAll(/^[ \t]*from[ \t]+([.\w]+)[ \t]+import[ \t]+(\([^)]*\)|[^\n#]+)/gm))
      for(const part of m[2].replace(/[()]|#.*$/gm,' ').split(',')){
        const [name,alias]=part.trim().split(/\s+as\s+/);bring(alias||name,m[1],name)
      }
    for(const m of text.matchAll(/^[ \t]*import[ \t]+([\w.]+)(?:[ \t]+as[ \t]+(\w+))?/gm))bring(m[2]||m[1].split('.').pop(),m[1],null);
  }else if(js){
    const names=(list,spec)=>{
      const inner=/\{([^}]*)\}/.exec(list),outer=list.replace(/\{[^}]*\}/,'');
      for(const part of outer.split(',')){const t=part.trim();if(t)bring(t.replace(/^\*\s+as\s+/,''),spec,t.startsWith('*')?null:'default')}
      if(inner)for(const part of inner[1].split(',')){const [name,alias]=part.trim().replace(/^type\s+/,'').split(/\s+as\s+|\s*:\s*/);bring(alias||name,spec,name)}
    };
    for(const m of text.matchAll(/\b(?:import|export)\s+(?:type\s+)?([\w$*{},\s]+?)\s+from\s*["']([^"']+)["']/g))names(m[1],m[2]);
    for(const m of text.matchAll(/\b(?:const|let|var)\s+(\{[^}]*\}|\w+)\s*=\s*(?:await\s+)?(?:require|import)\(\s*["']([^"']+)["']/g))names(m[1],m[2]);
  }
  if(/\.go$/.test(path)){
    const imports=go.read(text);
    facts.go={name:/^package\s+(\w+)/m.exec(text)?.[1],imports};
    facts.packages=[...imports.keys()]
  }
  // Top-level definitions and the names each one mentions.
  const starters=[...text.matchAll(py?/^(?:async[ \t]+)?(?:def|class)[ \t]+(\w+)/gm:/^(?:export\s+)?(?:default\s+)?(?:abstract\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|func(?:\s+\([^)]*\))?|fn)\s+(\w+)/gm)];
  starters.forEach((m,i)=>{
    let body=text.slice(m.index,starters[i+1]?.index??text.length);
    // Decorators above the next definition belong to it.
    if(py)body=body.replace(/\n@[\s\S]*$/,'');
    const names=new Set(facts.defs.get(m[1]));
    for(const t of body.matchAll(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?/g))names.add(t[0]);
    facts.defs.set(m[1],names)
  });
  facts.services=serviceFacts(path,text,[...new Set([...[...facts.imports.values()].map(i=>i.spec),...facts.packages,...Array.from(text.matchAll(/\brequire\(\s*["']([^"']+)/g),m=>m[1])])],starters.map((m,i)=>({name:m[1],start:m.index,end:starters[i+1]?.index??-1})));
  if(!side)readRoutes(path,text,facts,{py,js,lineAt});
  if(js&&!side){
    for(const m of text.matchAll(/(["'`])((?:https?:\/\/[^\/"'`\s]+|\$\{[^}]*\})?(\/[\w\-][^"'`\s?]*))/g)){
      const before=text.slice(Math.max(0,m.index-90),m.index);
      facts.calls.push({url:m[3],line:lineAt(m.index),call:/\b(?:get|post|put|patch|del|delete|fetch|request|axios|EventSource|WebSocket|sendBeacon|useSWR|ky|http|client|url)\w*\b[^;{}]*$/i.test(before)})
    }
  }
  if(!side){
    facts.ai=providerFacts(path,text,facts);facts.providers=[...facts.ai.reach.map(r=>r.key||r.or),...facts.ai.lent];
    modelsIn()
  }
  return facts
}

function readRoutes(path,text,facts,{py,js,lineAt}){
  const add=(method,url,index,handler,router)=>facts.routes.push({method:method.toUpperCase(),url,line:lineAt(index),handler,router,
    stream:method.toLowerCase()==='websocket'||method.toLowerCase()==='ws'});
  if(py){
    for(const m of text.matchAll(/^(\w+)\s*=\s*(?:\w+\.)?(?:APIRouter|Blueprint)\(([^)]*)\)/gm))facts.prefix.set(m[1],/prefix\s*=\s*["']([^"']*)/.exec(m[2])?.[1]||'');
    for(const m of text.matchAll(/^[ \t]*@(\w+)\.(get|post|put|patch|delete|websocket|route|api_route)\(\s*(?:path\s*=\s*)?[rf]?(["'])([^"']*)\3/gm)){
      const rest=text.slice(m.index,m.index+4000),handler=/\n[ \t]*(?:async[ \t]+)?def[ \t]+(\w+)/.exec(rest);
      const methods=/route$/.test(m[2])?/methods\s*=\s*[\[(]([^\])]*)/.exec(rest.slice(0,handler?.index))?.[1].match(/\w+/g)||['GET']:[m[2]];
      for(const verb of methods)add(verb,m[4],m.index,handler?.[1],m[1]);
      const next=text.slice(m.index+(handler?.index||0),m.index+(handler?.index||0)+6000).split(/\n(?=@|def |async def |class )/)[handler?1:0]||'';
      if(/StreamingResponse|EventSourceResponse|text\/event-stream/.test(next))facts.routes.at(-1).stream=true;
    }
    for(const m of text.matchAll(/\b(?:include_router|register_blueprint)\(\s*(\w+)([^)]*)/g))facts.mounts.push({name:m[1],prefix:/prefix\s*=\s*["']([^"']*)/.exec(m[2])?.[1]||''});
  }else if(js){
    const page=/(?:^|\/)app\/(.*)\/route\.[cm]?[jt]s$/.exec(path)||/(?:^|\/)(?:src\/)?pages\/(api\/.*)\.[cm]?[jt]s$/.exec(path);
    if(page){
      const url='/'+page[1].split('/').filter(s=>!/^\(.*\)$/.test(s)&&s!=='index').map(s=>s.replace(/^\[+(?:\.\.\.)?(\w+)\]+$/,'{$1}')).join('/');
      const found=[...text.matchAll(/\bexport\s+(?:async\s+)?(?:function|const)\s+(GET|POST|PUT|PATCH|DELETE)\b/g)];
      if(found.length)for(const m of found)add(m[1],url,m.index,m[1]);
      else if(/pages\/api\//.test(path))add('ANY',url,0,'default');
      if(/text\/event-stream|ReadableStream/.test(text))for(const r of facts.routes)r.stream=true
    }
    if(!facts.ui&&/\b(?:express|fastify|hono|koa|polka|elysia)\b/i.test(text)||/\bRouter\(\s*\)/.test(text)){
      const found=[...text.matchAll(new RegExp('\\b(\\w+)\\.('+verbs+'|all|ws)\\(\\s*(["\'`])(\\/[^"\'`]*)\\3\\s*,','g'))].filter(m=>!/^(?:axios|http|https|client|request|supertest|ky|fetcher)$/i.test(m[1]));
      found.forEach((m,i)=>{
        const name=' route '+i,body=text.slice(m.index,Math.min(found[i+1]?.index??text.length,m.index+6000));
        // The router itself leads to every other route, so leave it out.
        facts.defs.set(name,new Set(Array.from(body.matchAll(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?/g),t=>t[0]).filter(t=>t.split('.')[0]!==m[1])));
        add(m[2]==='all'?'ANY':m[2],m[4],m.index,name,m[1]);
        if(/text\/event-stream/.test(body))facts.routes.at(-1).stream=true
      })
    }
    for(const m of text.matchAll(/\.(?:use|route|register)\(\s*(["'`])(\/[^"'`]*)\1\s*,[^;\n]*?(\w+)\s*\)/g))facts.mounts.push({name:m[3],prefix:m[2]});
  }
  if(/@(?:Rest)?Controller\b/.test(text)){
    const base=/@(?:Controller|RequestMapping)\(\s*(?:\w+\s*=\s*)?["'`]([^"'`]*)/.exec(text)?.[1]||'';
    for(const m of text.matchAll(/@(Get|Post|Put|Patch|Delete)(?:Mapping)?\(\s*(?:(?:value|path)\s*=\s*)?(?:["'`]([^"'`]*))?/g))add(m[1],'/'+[base,m[2]||''].join('/'),m.index)
  }
  if(/\.go$/.test(path)){
    for(const m of text.matchAll(/\b\w+\.(GET|POST|PUT|PATCH|DELETE|Get|Post|Put|Patch|Delete|HandleFunc|Handle)\(\s*"(?:(GET|POST|PUT|PATCH|DELETE) )?(\/[^"]*)"\s*,\s*([\w.]*)/g))
      add(m[2]||(/^Handle/.test(m[1])?'ANY':m[1]),m[3],m.index,m[4])
  }
}

// "/api/v1/graph/edges" belongs to the "graph" API.
function apiKey(url){
  const parts=url.split('/').filter(Boolean);let base=0;
  while(base<parts.length&&/^(?:api|rest|v\d+)$/i.test(parts[base]))base++;
  const key=parts[base];
  return {key:key&&/^[\w][\w.\-]*$/.test(key)?key.toLowerCase():'',based:base>0}
}

// Resolves an import to a mapped file.
function resolver(files){
  const tails=new Map();
  for(const path of files.keys()){
    if(!/\.py$/.test(path))continue;
    const parts=path.replace(/(?:\/__init__)?\.py$/,'').split('/');
    for(let i=0;i<parts.length;i++){
      const tail=parts.slice(i).join('/');
      if(!tails.has(tail))tails.set(tail,[]);
      tails.get(tail).push(path)
    }
  }
  const shared=(a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return i};
  const near=(list,from)=>list?.reduce((a,b)=>shared(b,from)>shared(a,from)?b:a);
  const endings=['','.ts','.tsx','.js','.jsx','.mjs','.cjs','.vue','.svelte','/index.ts','/index.tsx','/index.js','/index.jsx'];
  const script=base=>{for(const stem of [base,base.replace(/\.[cm]?jsx?$/,'')])for(const end of endings)if(files.has(stem+end))return stem+end};
  const walk=(from,rest)=>{const out=from.split('/').slice(0,-1);for(const p of rest.split('/'))if(p==='..')out.pop();else if(p&&p!=='.')out.push(p);return out.join('/')};
  return (from,{spec,member})=>{
    if(/\.py$/.test(from)){
      const dots=/^\.*/.exec(spec)[0].length;
      let stem=spec.slice(dots).replace(/\./g,'/');
      if(dots){const here=from.split('/').slice(0,-dots);stem=[...here,stem].filter(Boolean).join('/')}
      const inner=member&&near(tails.get(stem+'/'+member),from);
      if(inner)return {path:inner,member:null};
      const path=near(tails.get(stem),from);
      return path&&(dots||stem.includes('/')||shared(path,from)>0)?{path,member}:null
    }
    let path;
    if(spec.startsWith('.'))path=script(walk(from,spec));
    else if(/^[@~]\//.test(spec)){
      const parts=from.split('/');
      for(let i=parts.length-1;i>=0&&!path;i--)path=script([...parts.slice(0,i),'src',spec.slice(2)].join('/'))||script([...parts.slice(0,i),spec.slice(2)].join('/'))
    }
    return path?{path,member}:null
  }
}

// Folders that hold a user interface apart from the server. Each one that has
// its own page or mount point is an app of its own.
function uiRoots(files,facts){
  const served=new Set(),dirs=new Set(),above=p=>{const out=[];for(let i=p.lastIndexOf('/');i>0;i=p.lastIndexOf('/',i-1))out.push(p.slice(0,i));return out};
  for(const [path,f] of facts)if(f.routes.length||f.providers.length&&!f.ui)for(const d of above(path))served.add(d);
  const roots=new Map();
  for(const [path,f] of facts){
    if(!f.ui||f.side||f.routes.length)continue;
    const free=above(path).filter(d=>!served.has(d));
    const root=free.at(-1);
    if(root)roots.set(root,(roots.get(root)||0)+1)
  }
  // Stay out of folders that merely hold a stray component.
  const total=[...roots.values()].reduce((a,b)=>a+b,0);
  for(const [root,n] of roots)if(n<2&&total>4)roots.delete(root);
  const own=[],rest=[];
  for(const root of roots.keys()){
    const entry=[...facts].some(([p,f])=>f.entry&&p.startsWith(root+'/'));
    (entry?own:rest).push(root)
  }
  const apps=own.map(root=>({name:root.split('/').pop(),roots:[root]}));
  if(rest.length){if(apps.length)apps[0].roots.push(...rest);else apps.push({name:rest.length===1?rest[0].split('/').pop():'UI',roots:rest})}
  return apps
}

const modelName=id=>{
  const bare=id.replace(/^(?:us|eu|ap|apac|global)\./,'').replace(/^(?:anthropic|amazon|meta|mistral|cohere|ai21|deepseek|qwen|openai)\./,'');
  const key=(/^claude/.test(bare)?bare.replace(/-v\d+(?::\d+)?$/,''):bare.replace(/:\d+$/,'')).replace(/-20\d{6}.*$|-20\d\d-\d\d-\d\d$/,'');
  const words=key.split('-'),out=[];
  for(const w of words){
    if(/^\d+$/.test(w)&&/^\d+$/.test(out.at(-1)||''))out[out.length-1]+='.'+w;
    else out.push(/^\d|^v\d|^o\d$/.test(w)?w:w==='gpt'?'GPT':w==='chatgpt'?'ChatGPT':w[0].toUpperCase()+w.slice(1))
  }
  const kind=/embed/.test(key)?'embed':(/opus|fable|sonnet|haiku/.exec(key)||['other'])[0];
  return {key,name:out.join(' ').replace(/^(GPT|ChatGPT) /,'$1-'),kind,major:Number(/(?:^|-)v?(\d+)/.exec(key)?.[1])||1}
};

// Every name a file uses, without what stands before its last dot.
function lastNames(f){
  if(!f.last){f.last=new Set();for(const names of f.defs.values())for(const n of names)f.last.add(n.slice(n.lastIndexOf('.')+1))}
  return f.last
}
// The names used in one part of a file, split at the first dot.
function tokensOf(f,def){
  f.words??=new Map();let list=f.words.get(def);
  if(!list)f.words.set(def,list=[...f.defs.get(def)||[]].map(t=>t.split('.')));
  return list
}
function resolveTargets(files,facts,members){
  const sharing=(a,b)=>members.some(t=>inTarget(t,a)&&inTarget(t,b));
  const resolve=resolver(files),inSwift=swiftLinks(files,facts,sharing),targets=new Map();
  for(const [path,f] of facts){
    const found=new Map();
    for(const [name,item] of f.imports){const hit=resolve(path,item);if(hit&&hit.path!==path)found.set(name,hit)}
    for(const [name,hit] of inSwift(path))found.set(name,hit);
    targets.set(path,found)
  }
  return targets;
}

function fileUses(targets,packages){
  const uses=new Map();
  for(const [path,found] of targets){
    const to=new Set([...found.values()].map(t=>t.path));
    for(const file of packages.uses(path))if(file!==path)to.add(file);
    uses.set(path,to)
  }
  return uses;
}

function interfaces(files,facts,members,known){
  // A Swift app is an interface of its own once the project has a server.
  const served=[...facts.values()].some(f=>!f.side&&f.routes.length);
  for(const f of facts.values())if(f.swift)f.ui=served&&!f.routes.length&&['SwiftUI','UIKit','AppKit','WatchKit'].some(m=>f.swift.modules.has(m));
  // App clips and widgets are islands. Xcode calls every extension the same, so a widget
  // is known by its name or its code. The app stands with all other targets, tests too:
  // on the main island, or on one of its own beside a server of another kind.
  const hosts=t=>[...facts].some(([p,f])=>!f.side&&f.routes.length&&inTarget(t,p));
  const isWidget=t=>t.kind==='app-extension'&&(/widget/i.test(t.name)||[...facts].some(([p,f])=>f.swift&&/\bstruct\s+\w+\s*:[^{]*\b(?:Widget|WidgetBundle|ControlWidget)\b/.test(f.swift.code)&&inTarget(t,p)));
  const apart=members.filter(t=>(isClip(t)||isWidget(t))&&!hosts(t)),rest=members.filter(t=>!apart.includes(t));
  if(!rest.length&&apart.length&&!served)rest.push(apart.shift());
  // A file of a clip or widget stays there when only tests compile it as well.
  const body=rest.length?{name:rest[0].name,holds:p=>rest.some(t=>inTarget(t,p)&&!(isTest(t)&&apart.some(o=>inTarget(o,p))))}:null;
  const main=!served||rest.some(hosts)?body:null;
  const untold=members.length?new Map([...facts].filter(([p])=>!members.some(t=>inTarget(t,p)))):facts;
  const apps=known||[...[...(body&&!main?[body]:[]),...apart].map(t=>({name:t.name,roots:[],target:t})),...uiRoots(files,untold)];
  // A file in several targets stands on the main island, or else on the first.
  const homes=new Map(),find=path=>main&&inTarget(main,path)?-1:apps.findIndex(a=>a.target?inTarget(a.target,path):a.roots.some(r=>path.startsWith(r+'/')));
  const home=path=>{if(!homes.has(path))homes.set(path,find(path));return homes.get(path)};
  return {apps,main,home};
}

function routesOf(facts,targets,apps,home){
  // Routers mounted under a prefix in another file.
  const mounted=new Map();
  for(const [path,f] of facts)for(const {name,prefix} of f.mounts){
    const hit=targets.get(path).get(name);
    if(prefix&&hit)mounted.set(hit.path,prefix)
  }
  const apis=new Map();
  for(const [path,f] of facts){
    if(home(path)>=0)continue;
    for(const r of f.routes){
      const url=('/'+[mounted.get(path)||'',f.prefix.get(r.router)||'',r.url].join('/')).replace(/\/+/g,'/').replace(/(.)\/$/,'$1');
      const key=apiKey(url).key||'root';
      if(!apis.has(key))apis.set(key,{key,endpoints:[],servers:new Map(),callers:new Map(),depth:0,reach:new Set()});
      const api=apis.get(key);
      api.endpoints.push({method:r.method,url,path,line:r.line,stream:r.stream,handler:r.handler});
      api.servers.set(path,(api.servers.get(path)||0)+1)
    }
  }
  for(const [path,f] of facts){
    if(home(path)<0&&apps.length)continue;
    if(f.side||f.routes.length)continue;
    for(const c of f.calls){
      const {key,based}=apiKey(c.url.replace(/\$\{.*$/,''));
      const api=key&&apis.get(key);
      if(api&&(based||c.call))api.callers.set(path,[...(api.callers.get(path)||[]),c.line])
    }
  }
  return apis;
}

function modelsOf(files,facts,targets,home){
  // Model providers, the files that call them and the models they are asked for.
  const {reach,firm,could}=providersIn(files,facts,home),uiCalls=new Set([...reach.values()].flatMap(g=>[...g.keys()]).map(home).filter(a=>a>=0)),inReach=p=>home(p)<0||uiCalls.has(home(p));
  const models=new Map(),loose=new Map(),order=['openai','xai','anthropic','google','other','bedrock','ollama'];
  // Which provider serves a model named in a file. A maker that nothing calls
  // gets none of its models drawn.
  const ownerOf=(id,path)=>{
    if(vendorId.test(id)&&reach.has('bedrock'))return 'bedrock';
    const fit=[...reach.keys()].filter(k=>serves(k,id)),here=fit.filter(k=>reach.get(k).has(path)),maker=makerOf(id);
    const pick=list=>list.includes(maker)?maker:list.sort((a,b)=>order.indexOf(a)-order.indexOf(b))[0];
    return pick(here)||pick(fit)||null
  };
  for(const [path,f] of facts){
    if(!f.models.length||!inReach(path))continue;
    for(const m of f.models){
      const info=modelName(m.id),at=ownerOf(m.id,path);
      if(!at){const k=makerOf(m.id);if(k){if(!loose.has(k))loose.set(k,[]);loose.get(k).push({name:info.name,path,line:m.line})}continue}
      const key=at==='bedrock'?info.key:at+'/'+info.key;
      if(!models.has(key))models.set(key,{...info,key,at,id:m.id,uses:[],roles:new Set(),callers:new Set()});
      const model=models.get(key);
      if(m.id.length>model.id.length)model.id=m.id;
      model.uses.push({path,line:m.line,role:m.role});
      if(m.role)model.roles.add(m.role)
    }
  }
  for(const model of models.values())for(const role of model.roles){
    if(role.length<6)continue;
    for(const [path,f] of facts)if(!f.side&&lastNames(f).has(role)&&inReach(path)&&!model.uses.some(u=>u.path===path))model.callers.add(path)
  }
  const llms=[...reach].map(([key,lines])=>{
    const gateways=[...lines.keys()],callers=new Set();
    for(const [path,found] of targets)if(!facts.get(path).side&&inReach(path)&&!lines.has(path)&&[...found.values()].some(t=>lines.has(t.path)))callers.add(path);
    // A file that borrows a client's types works through it.
    for(const [path,f] of facts)if(!f.side&&f.ai?.lent.length&&!lines.has(path)&&gateways.some(g=>facts.get(g).ai?.reach.some(r=>f.ai.lent.includes(r.key||r.or)))&&gateways.length)callers.add(path);
    return {key,provider:providerOf(key).name,gateways,lines,callers:[...callers],models:[...models.values()].filter(m=>m.at===key).sort((a,b)=>b.roles.size-a.roles.size||a.key.localeCompare(b.key))}
  // A provider that is only mentioned, with no call, caller or model set, is left out.
  }).filter(l=>firm.has(l.key)||l.callers.length||l.models.some(m=>m.roles.size)).sort((a,b)=>b.callers.length-a.callers.length||b.gateways.length-a.gateways.length||providers.findIndex(p=>p.key===a.key)-providers.findIndex(p=>p.key===b.key));
  return {llms,loose,could};
}

function traceRoutes(files,facts,targets,apis,llms,packages){
  const gateways=new Set(llms.flatMap(l=>l.gateways));
  // Follow each endpoint through the code behind it, counting a layer whenever
  // the trail enters a new file.
  // A place in the code is a file and a name in it. Each has one object, which
  // keeps the places it leads to.
  const spots=new Map(),spotOf=(path,def)=>{
    let of=spots.get(path);if(!of)spots.set(path,of=new Map());
    let spot=of.get(def);if(!spot)of.set(def,spot=[path,def]);return spot
  };
  const step=node=>{
    if(node.to)return node.to;
    const [path,def]=node,f=facts.get(path),out=node.to=[];
    for(const [head,tail] of tokensOf(f,def)){
      if(!tail&&head!==def&&f.defs.has(head)){out.push(spotOf(path,head));continue}
      const to=targets.get(path),hit=f.swift&&tail&&to.get(head+'.'+tail)||to.get(head)||f.swift&&tail&&to.get('.'+tail);
      if(hit){const inner=facts.get(hit.path).defs,name=hit.member??tail;out.push(spotOf(hit.path,inner.has(name)?name:''))}
      else if(tail&&f.defs.has(head)&&head!==def)out.push(spotOf(path,head));
      else if(/\.go$/.test(path)){
        const other=tail?packages.definition(path,tail,head):packages.definition(path,head);
        if(other&&other!==path)out.push(spotOf(other,tail||head));
      }
    }
    return out
  };
  function handlerSpot(e){
    if(!facts.get(e.path).go)return spotOf(e.path,e.handler);
    const parts=e.handler.split('.'),name=parts.pop();
    const path=packages.definition(e.path,name,parts[0]);
    return spotOf(path||e.path,name)
  }
  for(const api of apis.values()){
    let layer=api.endpoints.filter(e=>e.handler).map(handlerSpot);
    for(const [path] of layer)if(!api.servers.has(path))api.reach.add(path);

    const seen=new Set(layer);
    for(let level=0;layer.length&&level<40;level++){
      const next=[];
      for(let i=0;i<layer.length;i++)for(const n of step(layer[i])){
        if(seen.has(n))continue;
        seen.add(n);
        if(n[0]===layer[i][0])layer.push(n);else{next.push(n);if(!api.servers.has(n[0])){api.reach.add(n[0])}}
      }
      if(next.length)api.depth=level+1;
      layer=next
    }
    api.models=llms.filter(l=>l.gateways.some(g=>api.reach.has(g))).map(l=>l.key);api.llm=api.models.length>0;
    api.reads=api.endpoints.filter(e=>e.method==='GET').length;
    api.writes=api.endpoints.length-api.reads;
    api.kind=api.endpoints.some(e=>e.stream)?'stream':api.writes?'write':'read';
    api.endpoints.sort((a,b)=>a.url.localeCompare(b.url)||a.method.localeCompare(b.method));
    // An endpoint whose own code leads to a model call takes a while.
    api.load=weighApi(api,files,facts,e=>{
      if(!e.handler||!api.llm)return '';
      const start=handlerSpot(e),line=new Set([start]);
      for(const at of line){if(gateways.has(at[0])&&at!==start)return 'waits for a model';for(const n of step(at))line.add(n)}
      return ''
    })
  }
}

function duplicateFiles(facts){
  // Files that are mostly the same text are one design built more than once.
  const holders=new Map(),pairs=new Map(),twins=new Map();
  for(const [path,f] of facts)if(f.lines)for(const line of f.lines){if(!holders.has(line))holders.set(line,[]);holders.get(line).push(path)}
  for(const list of holders.values()){
    if(list.length<2||list.length>8)continue;
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const k=list[i]+'\n'+list[j];pairs.set(k,(pairs.get(k)||0)+1)}
  }
  for(const [k,n] of pairs){
    const [a,b]=k.split('\n');
    const sizes=[facts.get(a).lines.size,facts.get(b).lines.size];
    if(n<8||n/Math.min(...sizes)<.8||n/Math.max(...sizes)<.3)continue;
    let group=twins.get(a)||new Set([a]),other=twins.get(b)||new Set([b]);
    if(group===other)continue;
    if(group.size<other.size)[group,other]=[other,group];
    for(const p of other){group.add(p);twins.set(p,group)}
    twins.set(a,group);twins.set(b,group)
  }
  return twins;
}

function sharedCopies(files,facts,targets,apps,home){
  // Code imported from another island is modeled again where it is used.
  const copies=[],seen=new Map();
  const add=(path,app)=>{
    if(!seen.has(app))seen.set(app,new Set());
    if(seen.get(app).has(path))return;
    seen.get(app).add(path);copies.push({path,app})
  };
  for(const [path,found] of targets)if(!facts.get(path).side)for(const {path:to} of found.values()){
    const at=home(path);
    if(at!==home(to))add(to,at)
  }
  // Every other island whose target compiles a file shows it again.
  for(const [app,a] of apps.entries())if(a.target)for(const path of files.keys())if(home(path)!==app&&inTarget(a.target,path))add(path,app);
  return copies;
}

// `known` keeps the islands of a city that is already laid out.
function connect(files,known,manifests=[]){
  const facts=new Map();
  for(const [path,file] of files)facts.set(path,factsOf(path,file));
  const members=swiftTargets(files,manifests);
  const {apps,main,home}=interfaces(files,facts,members,known);
  const targets=resolveTargets(files,facts,members);
  const packages=go.index(facts,manifests);
  const uses=fileUses(targets,packages);
  const apis=routesOf(facts,targets,apps,home);
  const {llms,loose,could}=modelsOf(files,facts,targets,home);
  traceRoutes(files,facts,targets,apis,llms,packages);
  const twins=duplicateFiles(facts);
  const copies=sharedCopies(files,facts,targets,apps,home);
  for(const l of llms)l.load=weighModels(l,files);
  return {
    apps,main:main?.name||'',stays:p=>!!main&&inTarget(main,p),home,twins,copies,uses,talk:talkOf(files,facts,targets),llms,near:{loose,could},services:serviceMap(files,facts,targets,llms),
    apis:[...apis.values()].sort((a,b)=>b.endpoints.length-a.endpoints.length||a.key.localeCompare(b.key))
  }
}
return {connect,factsOf,madeBy,apiKey,modelName,sideFile,codeFile};
})();
if(typeof module!=='undefined'&&module.exports)module.exports={connect,factsOf,madeBy,apiKey,modelName};
