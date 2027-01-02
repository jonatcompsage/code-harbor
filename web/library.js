'use strict';
// The public library: one building for all the outside libraries the code uses.
// A library counts when a file imports it. What a manifest lists, such as
// package.json, adds the version, and shows which names are not this project's.
const ecosystems={js:['JavaScript',0xf0d04a],py:['Python',0x4b8bbe],go:['Go',0x4fb3cf],rust:['Rust',0xc8713f],java:['Java',0xb8543f],ruby:['Ruby',0xa8323a],php:['PHP',0x7d83b8],net:['.NET',0x7a58b0]};
// Names and versions in one manifest: [{name, kind, version, dev}]. It reads
// text and never runs it. Packages inside the project itself are left out.
function manifestFacts(path,text){
  const file=path.split('/').pop(),out=[],add=(kind,name,version='',dev=false)=>{
    if(typeof name==='string'&&/^[\w@][\w@./:-]{0,120}$/.test(name))out.push({name,kind,version:String(version??'').replace(/^[\^~=v\s]+/,'').slice(0,24),dev})
  };
  const own=v=>/^(?:workspace|file|link|portal|git|https?):/.test(v);
  if(file==='package.json'||file==='composer.json'){
    let d;try{d=JSON.parse(text)}catch{return out}
    if(!d||typeof d!=='object')return out;
    const js=file==='package.json',take=(list,dev)=>{if(list&&typeof list==='object'&&!Array.isArray(list))for(const [n,v] of Object.entries(list)){if(js?typeof v==='string'&&own(v):n==='php'||!n.includes('/'))continue;add(js?'js':'php',n,typeof v==='string'?v:'',dev)}};
    if(js){take(d.dependencies);take(d.optionalDependencies);take(d.peerDependencies);take(d.devDependencies,true)}else{take(d.require);take(d['require-dev'],true)}
    return out
  }
  // "name[extra]>=1.2 ; marker", as Python writes it.
  const wheel=(s,dev)=>{const m=/^\s*([A-Za-z0-9][\w.-]*)\s*(?:\[[^\]]*\])?\s*(?:([=<>!~]=?=?)\s*([\w.*+-]+))?/.exec(s);if(m&&!/^\s*[A-Za-z0-9][\w.-]*\s*@\s*(?:file:|\.)/.test(s))add('py',m[1],m[3],dev)};
  if(/^requirements/.test(file)){for(const l of text.split('\n'))if(!/^\s*(?:#|-|$|https?:|git\+|\.)/.test(l))wheel(l,/dev|test|lint/i.test(file));return out}
  if(/\.(?:toml)$/.test(file)||file==='Pipfile'||file==='setup.cfg'){
    const cargo=file==='Cargo.toml';let part='',list=null;
    for(const raw of text.split('\n')){
      const l=raw.replace(/^\s*#.*$|\s#[^"']*$/,''),head=/^\s*\[+\s*([^\]]+?)\s*\]+\s*$/.exec(l);
      if(head&&!list){part=head[1].replace(/["']/g,'');const one=cargo&&/(?:^|\.)((?:dev-|build-)?dependencies)\.([\w-]+)$/.exec(part);if(one)add('rust',one[2],'',one[1]!=='dependencies');continue}
      if(list){for(const q of l.matchAll(/"([^"]+)"|'([^']+)'/g))wheel(q[1]||q[2],list.dev);if(/^\s*\]|\]\s*,?\s*$/.test(l.replace(/"[^"]*"|'[^']*'/g,'')))list=null;continue}
      if(file==='setup.cfg'){if(/^\S/.test(l))part=/^install_requires/.test(l)?'need':/^(?:tests?_require|\w+\s*=)/.test(l)?'':part;if(part==='need')wheel(l.replace(/^install_requires\s*=/,''));continue}
      const pair=/^\s*["']?([\w.-]+)["']?\s*=\s*(.+)$/.exec(l);if(!pair)continue;
      const [,name,value]=pair,version=/^["']([^"']*)/.exec(value)?.[1]??/version\s*=\s*["']([^"']*)/.exec(value)?.[1];
      if(cargo){const m=/(?:^|\.)((?:dev-|build-)?dependencies)$/.exec(part);if(m&&!/\bpath\s*=/.test(value))add('rust',name,version,m[1]!=='dependencies');continue}
      if(file==='Pipfile'){if(part==='packages'||part==='dev-packages')add('py',name,version==='*'?'':version,part!=='packages');continue}
      if(/^tool\.poetry\.(?:group\.[\w-]+\.|dev-)?dependencies$/.test(part)){if(name!=='python'&&!/\bpath\s*=/.test(value))add('py',name,version,part!=='tool.poetry.dependencies');continue}
      const dev=part!=='project';
      if(part==='project'&&name==='dependencies'||part==='project.optional-dependencies'||part==='dependency-groups'){
        for(const q of value.matchAll(/"([^"]+)"|'([^']+)'/g))wheel(q[1]||q[2],dev);if(!/\]/.test(value.replace(/"[^"]*"|'[^']*'/g,'')))list={dev}
      }
    }
    return out
  }
  if(file==='go.mod'){for(const m of text.matchAll(/^\s*(?:require\s+)?([\w.-]+\.[\w.-]+\/[\w./-]+)\s+v([\w.+-]+)([^\n]*)$/gm))if(!/indirect/.test(m[3])&&!/=>/.test(m[0]))add('go',m[1],m[2]);return out}
  if(file==='Gemfile'){let dev=0;for(const l of text.split('\n')){if(/^\s*group\b.*:(?:development|test)/.test(l))dev=1;else if(/^end\b/.test(l))dev=0;const m=/^\s*gem\s+["']([\w-]+)["'](?:\s*,\s*["']([^"']+)["'])?/.exec(l);if(m&&!/\bpath:/.test(l))add('ruby',m[1],m[2]?.replace(/^[~><= ]+/,''),!!dev)}return out}
  if(file==='pom.xml'){for(const m of text.matchAll(/<dependency>([\s\S]*?)<\/dependency>/g)){const of=t=>new RegExp('<'+t+'>\\s*([^<\\s]+)').exec(m[1])?.[1],v=of('version');if(of('groupId')&&of('artifactId'))add('java',of('groupId')+':'+of('artifactId'),/^\$/.test(v)?'':v,of('scope')==='test')}return out}
  if(/^build\.gradle/.test(file)){for(const m of text.matchAll(/^\s*(\w*(?:[iI]mplementation|[aA]pi|[cC]ompileOnly|[rR]untimeOnly|kapt|ksp|compile))[\s(]+(?:platform\()?["']([\w.-]+:[\w.-]+)(?::([\w.-]+))?["']/gm))add('java',m[2],m[3],/^test|^androidTest/.test(m[1]));return out}
  if(/\.csproj$/.test(file))for(const m of text.matchAll(/<PackageReference\s+(?:Include|Update)="([\w.-]+)"(?:\s+Version="([^"]+)")?/g))add('net',m[1],m[2]);
  return out
}
// What comes with the language itself.
const builtIn={
  js:new Set('assert async_hooks buffer child_process cluster console constants crypto dgram diagnostics_channel dns domain events fs http http2 https inspector module net os path perf_hooks process punycode querystring readline repl stream string_decoder sys timers tls trace_events tty url util v8 vm wasi worker_threads zlib bun deno'.split(' ')),
  py:new Set('__future__ __main__ _thread abc aifc argparse array ast asyncio atexit base64 bdb binascii bisect builtins bz2 calendar cgi cmath cmd code codecs collections colorsys compileall concurrent configparser contextlib contextvars copy copyreg cProfile csv ctypes curses dataclasses datetime dbm decimal difflib dis distutils doctest email encodings ensurepip enum errno faulthandler fcntl filecmp fileinput fnmatch fractions ftplib functools gc getopt getpass gettext glob graphlib grp gzip hashlib heapq hmac html http imaplib imghdr imp importlib inspect io ipaddress itertools json keyword lib2to3 linecache locale logging lzma mailbox marshal math mimetypes mmap multiprocessing netrc ntpath numbers operator optparse os pathlib pdb pickle pickletools pkgutil platform plistlib poplib posix posixpath pprint profile pstats pty pwd py_compile pyclbr pydoc queue quopri random re readline reprlib resource rlcompleter runpy sched secrets select selectors shelve shlex shutil signal site smtplib socket socketserver sqlite3 ssl stat statistics string stringprep struct subprocess symtable sys sysconfig syslog tarfile telnetlib tempfile termios test textwrap threading time timeit tkinter token tokenize tomllib trace traceback tracemalloc tty turtle types typing unicodedata unittest urllib uuid venv warnings wave weakref webbrowser winreg wsgiref xml xmlrpc zipapp zipfile zipimport zlib zoneinfo'.split(' ')),
  rust:new Set(['std','core','alloc','crate','self','super','test','proc_macro'])
};
// Python packages that are imported under another name.
const wheels={yaml:'pyyaml',PIL:'pillow',cv2:'opencv-python',sklearn:'scikit-learn',skimage:'scikit-image',bs4:'beautifulsoup4',dotenv:'python-dotenv',dateutil:'python-dateutil',jwt:'pyjwt',jose:'python-jose',docx:'python-docx',pptx:'python-pptx',magic:'python-magic',multipart:'python-multipart',slugify:'python-slugify',serial:'pyserial',usb:'pyusb',Crypto:'pycryptodome',OpenSSL:'pyopenssl',MySQLdb:'mysqlclient',psycopg2:'psycopg2-binary',attr:'attrs',fitz:'pymupdf',git:'gitpython',github:'pygithub',zmq:'pyzmq',win32api:'pywin32',pkg_resources:'setuptools',grpc:'grpcio',lxml:'lxml',Levenshtein:'levenshtein',telegram:'python-telegram-bot',socketio:'python-socketio',ruamel:'ruamel.yaml',markdown:'markdown',rest_framework:'djangorestframework',corsheaders:'django-cors-headers',umap:'umap-learn',faiss:'faiss-cpu',tree_sitter:'tree-sitter',community:'python-louvain'};
const plainWheel=s=>s.toLowerCase().replace(/[-_.]+/g,'-');
// The outside names one file imports, with the line of each. Kept with the file.
function importsIn(path,text){
  const out=new Map(),kind=/\.py$/i.test(path)?'py':/\.(?:[cm]?[jt]sx?|vue|svelte|astro)$/i.test(path)?'js':/\.go$/.test(path)?'go':/\.rs$/.test(path)?'rust':/\.(?:java|kt|kts|scala)$/.test(path)?'java':/\.rb$/.test(path)?'ruby':/\.php$/.test(path)?'php':/\.cs$/.test(path)?'net':'';
  if(!kind||text.length>1500000)return {kind,names:out};
  const code=codeOnly(path,text),add=(name,i)=>{if(name&&/^[\w@$][\w@$./:\\-]{0,120}$/.test(name)&&!out.has(name))out.set(name,i)};
  if(kind==='js')for(const m of code.matchAll(/^[ \t]*(?:import|export)\b[^;'"`()]*?\bfrom\s*["']([^"'\n]+)["']|^[ \t]*import\s*["']([^"'\n]+)["']|\b(?:require|import)\(\s*["']([^"'\n]+)["']\s*\)/gm)){
    const spec=m[1]||m[2]||m[3];if(/^(?:[./~#]|@\/|node:|https?:|data:|virtual:|\$)|\$\{|[?!]/.test(spec))continue;
    add(spec.split('/').slice(0,spec[0]==='@'?2:1).join('/'),m.index)
  }else if(kind==='py')for(const m of code.matchAll(/^[ \t]*(?:from[ \t]+([A-Za-z_][\w.]*)[ \t]+import\b[ \t]*\(?\s*(\w*)|import[ \t]+([A-Za-z_][^\n;]*))/gm)){
    if(m[1])add(m[1]+(/^(?:google|azure|opentelemetry|zope)(?:\.|$)/.test(m[1])&&m[2]?'.'+m[2]:''),m.index);else for(const p of m[3].split(','))add(p.trim().split(/\s+/)[0],m.index)
  }else if(kind==='go')for(const m of code.matchAll(/^\s*(?:import\s+)?(?:[\w.]+\s+)?"([\w.-]+\.[\w.-]+\/[\w./-]+)"\s*$/gm))add(m[1],m.index);
  else if(kind==='rust')for(const m of code.matchAll(/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:use|extern crate)\s+(?:::)?([a-z_]\w*)|#\[(?:tokio|async_std|serde|rocket)::/gm))add(m[1]||/\[(\w+)/.exec(m[0])[1],m.index);
  else if(kind==='java')for(const m of code.matchAll(/^\s*import\s+(?:static\s+)?([a-z][\w]*(?:\.\w+)+)/gm))add(m[1],m.index);
  else if(kind==='ruby')for(const m of code.matchAll(/^\s*require\s+["']([\w./-]+)["']/gm))add(m[1],m.index);
  else if(kind==='php')for(const m of code.matchAll(/^\s*use\s+(?:function\s+)?\\?([A-Z]\w*(?:\\\w+)+)/gm))add(m[1],m.index);
  else for(const m of code.matchAll(/^\s*(?:global\s+)?using\s+(?:static\s+)?([A-Z]\w*(?:\.\w+)*)\s*;/gm))add(m[1],m.index);
  return {kind,names:new Map([...out].map(([n,i])=>[n,code.slice(0,i+(/^\s*/.exec(code.slice(i,i+400))[0].length)).split('\n').length]))}
}
// A timelapse asks again at every step, so each manifest is read once.
const readLists=new WeakMap();
function listedIn(entry){if(!readLists.has(entry))readLists.set(entry,manifestFacts(entry[0],entry[1]));return readLists.get(entry)}
// Every outside library in use: [{key, name, kind, version, dev, users:[[path, line]]}],
// the most used first, and how many the manifests list that nothing imports.
function librariesOf(files,manifests=[]){
  const listed=new Map(),books=new Map(),folders=new Set(),modules=new Set(),goOwn=[];
  for(const entry of manifests||[]){
    const [path,text]=entry;
    if(/(?:^|\/)go\.mod$/.test(path)){const m=/^\s*module\s+(\S+)/m.exec(text);if(m)goOwn.push(m[1])}
    for(const d of listedIn(entry)){const key=d.kind+':'+(d.kind==='py'?plainWheel(d.name):d.kind==='php'||d.kind==='net'?d.name.toLowerCase():d.name),was=listed.get(key);if(was){was.dev&&=d.dev;was.version||=d.version}else listed.set(key,{...d,key,from:path})}
  }
  for(const path of files.keys()){const parts=path.split('/'),stem=parts.pop().replace(/\.\w+$/,'');modules.add(stem);for(const p of parts)folders.add(p)}
  const javaOwn=[...files.keys()].filter(p=>/\.(?:java|kt|scala)$/.test(p)).map(p=>p.split('/').slice(0,-1).join('.')),mine=n=>folders.has(n)||modules.has(n);
  const many=k=>[...listed.values()].filter(d=>d.kind===k),all={java:many('java'),ruby:many('ruby'),php:many('php'),net:many('net')};
  const match={
    js:n=>listed.get('js:'+n)||!builtIn.js.has(n)&&!(n[0]!=='@'&&mine(n))&&{key:'js:'+n,name:n},
    py:n=>{
      const parts=n.split('.'),top=parts[0];if(builtIn.py.has(top))return null;
      for(let i=parts.length;i>0;i--){const hit=listed.get('py:'+plainWheel(parts.slice(0,i).join('-')))||i===1&&wheels[top]&&listed.get('py:'+plainWheel(wheels[top]));if(hit)return hit}
      const near=listed.get('py:python-'+plainWheel(top))||listed.get('py:py'+plainWheel(top));if(near)return near;
      if(mine(top))return null;
      const name=wheels[top]||(/^(?:google|azure|opentelemetry|zope)$/.test(top)?parts.slice(0,top==='google'&&parts[1]==='cloud'?3:2).join('-'):top);return {key:'py:'+plainWheel(name),name}
    },
    go:n=>{
      if(goOwn.some(m=>n===m||n.startsWith(m+'/')))return null;
      const parts=n.split('/');for(let i=parts.length;i>1;i--){const hit=listed.get('go:'+parts.slice(0,i).join('/'));if(hit)return hit}
      const name=parts.slice(0,/^(?:github|gitlab|bitbucket)\.\w+$|^golang\.org$/.test(parts[0])?3:2).join('/');return {key:'go:'+name,name}
    },
    rust:n=>listed.get('rust:'+n)||listed.get('rust:'+n.replaceAll('_','-'))||!builtIn.rust.has(n)&&!mine(n)&&{key:'rust:'+n,name:n},
    java:n=>{
      if(/^(?:java|javax|jdk|sun|kotlin|scala|android)\./.test(n)||javaOwn.some(p=>p.endsWith(n.split('.').slice(0,-1).join('.'))||p.includes(n.split('.').slice(0,3).join('.'))))return null;
      const score=d=>{const [g,a]=d.name.split(':'),base=g.split('.');let i=0;const p=n.split('.');while(i<base.length&&base[i]===p[i])i++;return i<Math.min(2,base.length)?0:i+(a.split('-').some(w=>p.includes(w))?1.5:0)},best=all.java.map(d=>[score(d),d]).sort((a,b)=>b[0]-a[0])[0];
      if(best?.[0])return best[1];const name=n.split('.').slice(0,/^(?:com|org|io|net|dev)\./.test(n)?3:2).join('.');return {key:'java:'+name,name}
    },
    ruby:n=>all.ruby.find(d=>d.name===n||d.name===n.replaceAll('/','-')||d.name===n.split('/')[0]),
    php:n=>{const p=n.toLowerCase().split('\\');return all.php.find(d=>{const [v,k]=d.name.toLowerCase().split('/');return v===p[0]&&(k===p[1]||k.startsWith(p[1]))})||all.php.find(d=>d.name.toLowerCase().split('/')[0]===p[0]||p[0]==='illuminate'&&d.name==='laravel/framework')},
    net:n=>all.net.filter(d=>n.toLowerCase()===d.name.toLowerCase()||n.toLowerCase().startsWith(d.name.toLowerCase()+'.')||d.name.toLowerCase().startsWith(n.toLowerCase()+'.')).sort((a,b)=>b.name.length-a.name.length)[0]
  };
  for(const [path,file] of files){
    const {kind,names}=file.brings??=importsIn(path,file.text);
    for(const [n,line] of names){
      const hit=match[kind](n);if(!hit)continue;
      if(!books.has(hit.key))books.set(hit.key,{key:hit.key,name:hit.name,kind,version:hit.version||'',dev:!!hit.dev,from:hit.from||'',users:[]});
      const b=books.get(hit.key);if(b.users.at(-1)?.[0]!==path)b.users.push([path,line])
    }
  }
  // Bundler loads every gem by itself, so a Ruby project needs no import.
  for(const d of all.ruby)if(!d.dev&&!books.has(d.key)&&[...files.keys()].some(p=>/\.rb$/.test(p)))books.set(d.key,{...d,users:[]});
  const list=[...books.values()].sort((a,b)=>b.users.length-a.users.length||(a.name.toLowerCase()<b.name.toLowerCase()?-1:1));
  return {list,idle:[...listed.keys()].filter(k=>!books.has(k)).length}
}
// Its size on a scale from 0 to 100: one point for each library, and 100 from
// there on. Every 20 points add a part to the building, and the largest has all.
const shelfParts=['the main building','a wing on the right','a wing on the left','a reading hall at the back','a domed hall on top'];
const shelfSize=n=>Math.min(100,n),shelfTier=n=>Math.min(4,Math.floor(shelfSize(n)/20));
// The building stands in the park of the main island, its steps on the street.
// It keeps that place for the session, with room for every part. Without a park
// it takes a free lot. Lengths are in units of the building, which is 11.9 wide.
const shelfHalf=5.6,shelfDeep=11.7;
function roomFor(wide,deep,most=1.45){
  const s=Math.min(most,wide/(2*(shelfHalf+2.7)),deep/(shelfDeep+2.4));
  return {s,wing:Math.min(4.9,wide/2/s-shelfHalf),hall:Math.min(5.4,deep/s-shelfDeep)}
}
function parkSite(plan){
  const cells=plan.park.cells,own=new Set(cells);if(cells.length<2)return null;
  const {side,avenue}=city.streets,has=(i,j)=>own.has(cellAt(plan,i,j));
  // The lawn it may spread over: a block to either side and one behind. A small
  // park keeps some for the pond.
  const fits=(c,west,east,north)=>{
    const south=cellAt(plan,c.i,c.j+1);if(!c.open||own.has(south)||west&&!has(c.i-1,c.j)||east&&!has(c.i+1,c.j))return null;
    const row=plan.blocks.filter(q=>q.i>=c.i-west&&q.i<=c.i+east),a=row[0],b=row.at(-1);if(north&&(c.j===0||!row.every(q=>has(q.i,c.j-1))))return null;
    const taken=row.flatMap(q=>north?[cellAt(plan,q.i,c.j),cellAt(plan,q.i,c.j-1)]:[cellAt(plan,q.i,c.j)]);if(taken.length>=cells.length)return null;
    const left=a.left+(has(a.i-1,c.j)?.4:2),right=b.right-(has(b.i+1,c.j)?.4:2),front=rowLine(c.j+1)-(c.j===-1?avenue:side)-.9;
    const fit=roomFor(right-left,front-rowLine(c.j)-(c.j===0?avenue:north?-10.5:side+.3)),half=(shelfHalf+fit.wing)*fit.s;
    // Open water or a low lot in front keeps it in view.
    return {...fit,x:clamp(c.b.mid,left+half,right-half),z:front-5.85*fit.s,cells:taken,score:fit.s*4+fit.wing*.3+fit.hall*.2-taken.length*.05+(!south?1.6:!south.lot?.path?1.2:0)+chance(plan.name+c.i+'/'+c.j+'shelf')*.3}
  };
  const ways=[0,1].flatMap(w=>[0,1].flatMap(e=>[0,1].map(n=>[w,e,n])));
  return cells.flatMap(c=>ways.map(w=>fits(c,...w))).filter(f=>f&&f.s>.7).sort((a,b)=>b.score-a.score)[0]||null
}
// The ground that the parts built so far cover.
function shelfGround(at,tier){
  const {x,z,s}=at,wing=(at.wing+.4)*s,half=5.95*s;
  return [x-half-(tier>1?wing:0),x+half+(tier>0?wing:0),z-5.85*s-(tier>2?(at.hall+.3)*s:0),z+5.85*s]
}
function placeLibrary(world,shelf){
  const isle=world.islands[0],plan=isle.plan;
  if(!shelf?.list.length){
    if(world.library){if(world.library.lot)world.library.lot.shed=null;if(plan.shelf){plan.shelf=null;plan.grown++}world.library=null}
    return null
  }
  const n=shelf.list.length,tier=shelfTier(n);
  if(!world.library){
    const site=parkSite(plan);
    if(site){plan.shelf={...site,tier:-1};world.library={...site,isle}}
    else{
      const free=plan.parcels.filter(p=>!p.path&&!p.shed);if(!free.length)return null;
      const size=p=>Math.min(p.slab.w,p.slab.d*1.2),lot=free.reduce((a,b)=>size(b)>size(a)+.02?b:a),fit=roomFor(lot.slab.w-.6,lot.slab.d-.4,Math.min(lot.sx,lot.sz));
      lot.shed='library';world.library={isle,lot,...fit,x:lot.slab.x,z:lot.slab.z+lot.slab.d/2-.2-5.85*fit.s}
    }
  }
  const at=world.library,s=at.s,[x,z]=isle.at(at.x,at.z),most=isle.low/s;
  // Code stays the tallest, also next to the dome.
  const high=Math.min(4.2+Math.sqrt(n)*.62,10.5,Math.max(5,most*.62),tier<4?99:Math.max(4.6,city.arches?(most-6.8)/1.55:most-5.8));
  if(plan.shelf&&plan.shelf.tier!==tier){plan.shelf.tier=tier;plan.shelf.ground=shelfGround(at,tier);plan.grown++}
  const roof=city.arches?high*1.55+4:high+3,top=tier>3?clamp(most-roof,2.6,high*.75):0,[l,r,b,f]=shelfGround({...at,x:0,z:0,s:1},tier);
  return {sx:s,sz:s,isle,x,z,turn:heading(plan,at.x,at.z),path:'',key:'library',shelf:true,count:n,tier,wing:at.wing,hall:at.hall,top,room:[l,r,b,f],high,wide:clamp(7.6+Math.sqrt(n)*.46,7.8,11),
    height:(roof+top)*s,books:shelf.list.slice(0,160).map(b=>[bookColor(b),+(.15+Math.min(.16,Math.log2(b.users.length+1)*.026)).toFixed(3)])}
}
// Where trees and paths of the park leave room for it, and where its pond lies.
const onShelf=(plan,x,z,more=0)=>{const g=plan.shelf?.ground;return !!g&&x>g[0]-more&&x<g[1]+more&&z>g[2]-more&&z<g[3]+more};
function pondOf(plan,spots){
  const mean=k=>spots.reduce((n,c)=>n+c[k],0)/spots.length,mid=[mean('x'),mean('z')],away=c=>Math.hypot(c.x-mid[0],c.z-mid[1]),free=spots.filter(l=>!plan.shelf?.cells.includes(l.c));
  return (free.length?free:spots).reduce((a,b)=>away(b)<away(a)?b:a)
}
const bookColor=b=>{const base=ecosystems[b.kind][1],k=chance(b.name);return blend(base,k<.5?0x1c2026:0xffffff,.08+Math.abs(k-.5)*.7)};
// A window with a round head, on a wall that faces `s` along z, or along x.
function roundWindow(m,x,y,z,w,h,tint,s=1,side=false){
  const r=w/2,at=(u,v)=>side?[x+s*.06,y+v,z-s*u]:[x+s*u,y+v,z+s*.06];
  m.quad(at(-r,0),at(r,0),at(r,h-r),at(-r,h-r),tint);
  for(let i=0;i<6;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6;m.tri(at(0,h-r),at(Math.cos(a)*r,h-r+Math.sin(a)*r),at(Math.cos(b)*r,h-r+Math.sin(b)*r),tint)}
}
// One book for each library, in the color of its language. The most used stand
// beside the entrance, which hides `gap` of the front wall.
function bookShelf(m,books,y,z,w,d,h,gap){
  const f=z+d/2,q=(w-gap)/2-.3,parts=[[q,i=>[gap/2+.15+i,f],0],[d-.4,i=>[w/2,f-.2-i],1],[w-.4,i=>[w/2-.2-i,z-d/2],0],[d-.4,i=>[-w/2,z-d/2+.2+i],1],[q,i=>[-w/2+.15+i,f],0]];
  const room=parts.reduce((n,p)=>n+p[0],0),need=books.reduce((n,b)=>n+b[1],0),full=Math.min(1,need*3/room);
  m.box(0,y-.08,z,w+.34,.1,d+.34,0x4b382a);m.box(0,y,z,w+.04,h,d+.04,0x2a211b);
  let next=0,sum=0,goal=0;
  for(const [long,spot,side] of parts){
    goal+=long/room*need/full;const row=[];
    while(next<books.length&&(sum+books[next][1]/2<goal||goal>=need-1e-6)){row.push(books[next]);sum+=books[next++][1]}
    const own=row.reduce((n,b)=>n+b[1],0),k=next<books.length||full===1?long/(own||1):Math.min(3,long/(own||1));let at=0;
    for(const [tint,thick] of row){
      const t=thick*k,[a,b]=spot(at+t/2),wide=Math.max(.05,t-.06),high=h*(.72+.24*Math.abs(Math.sin((at+long)*9)));
      m.as(MAT.sign,()=>{m.box(a,y+.02,b,side?.3:wide,high,side?wide:.3,tint);m.box(a,y+.02+high*.72,b,side?.33:wide,high*.08,side?wide:.33,blend(tint,0xfff3d0,.55))});at+=t
    }
  }
}
// A lion at rest on its pedestal, looking toward the street.
function lion(m,x,y,z,k,tint){
  const dark=blend(tint,0x6b5636,.34),pale=blend(tint,0xffffff,.2),b=(a,v,c,w,h,d,t=tint)=>m.box(x+a*k,y+v*k,z+c*k,w*k,h*k,d*k,t);
  const ring=([c,v,a,h])=>Array.from({length:8},(_,i)=>{const t=i*Math.PI/4+Math.PI/8;return [x+Math.cos(t)*a*k,y+Math.max(0,v+Math.sin(t)*h)*k,z+c*k]});
  const skin=(list,t)=>{for(let j=1;j<list.length;j++){const p=ring(list[j-1]),q=ring(list[j]);for(let i=0;i<8;i++)m.quad(p[i],q[i],q[(i+1)%8],p[(i+1)%8],t,[1.06,1.1,1.02,.86,.68,.56,.68,.9][i])}};
  const cap=(at,t)=>{const r=ring(at);for(let i=1;i<7;i++)m.tri(r[0],r[i],r[i+1],t)};
  // Haunches to chest, the mane, then the face.
  skin([[-1.2,.3,.1,.12],[-1.02,.42,.4,.42],[-.6,.46,.46,.46],[-.1,.48,.4,.42],[.35,.7,.44,.6]],tint);
  skin([[.1,1,.2,.2],[.28,1.14,.56,.56],[.58,1.2,.66,.66],[.84,1.2,.56,.58]],dark);cap([.84,1.2,.56,.58],dark);
  skin([[.8,1.22,.38,.4],[1.02,1.18,.34,.34],[1.06,1.06,.24,.2],[1.34,1.02,.2,.16]],pale);cap([1.34,1.02,.2,.16],pale);b(0,1.06,1.34,.16,.1,.06,0x4a3b2c);
  for(const s of [-1,1]){b(s*.3,0,.95,.24,.24,1);b(s*.46,0,-.5,.24,.24,.9);b(s*.17,1.24,1.06,.09,.07,.05,0x4a3b2c);b(s*.42,1.68,.62,.18,.2,.12,tint)}
  m.beam([x+.1*k,y+.25*k,z-1.15*k],[x+.66*k,y+.1*k,z-.7*k],.13*k,tint);b(.68,.02,-.55,.2,.2,.34,dark)
}
function steps(m,w,z,out,rise,tint,n=6){for(let i=0;i<n;i++)m.box(0,.27,z+out*(n-i)/n/2,w+(n-i)*.16,rise*(i+1)/n,out*(n-i)/n,i%2?tint:blend(tint,0xffffff,.1))}
// White marble, columns and two lions.
function marbleLibrary(m,p){
  const {wide:w,high:h,books}=p,stone=0xded5c2,pale=0xf0eadc,glass=0x45565f,d=6.4,zc=-2.2,f=zc+d/2,y=1.15,top=y+h,pw=w*.56,n=w>9.6?6:4;
  m.box(0,.27,zc+.5,w+.9,.88,d+1.9,blend(stone,0x8c8474,.18),pale);steps(m,pw*.92,f+1.4,2.7,.88,pale);
  block(m,0,y,zc,w,h,d,{...city.looks.palazzo,mat:MAT.plain,wall:stone,roof:0x8f8a7e});
  // Tall windows between flat pillars.
  const bays=(len,skip,draw)=>{const c=Math.max(3,Math.round(len/1.75));for(let i=0;i<=c;i++){const a=-len/2+.25+i*(len-.5)/c;if(Math.abs(a)>skip)draw(a,0)}for(let i=0;i<c;i++){const a=-len/2+.25+(i+.5)*(len-.5)/c;if(Math.abs(a)>skip+.4)draw(a,1)}};
  for(const s of [1,-1])bays(w,s>0?pw/2:0,(a,win)=>win?m.as(MAT.lamp,()=>roundWindow(m,a,y+h*.1,zc+s*d/2,.95,h*.56,glass,s)):m.box(a,y,zc+s*(d/2+.05),.34,h*.72,.2,pale));
  for(const s of [1,-1])bays(d,0,(a,win)=>win?m.as(MAT.lamp,()=>roundWindow(m,s*w/2,y+h*.1,zc+a,.9,h*.56,glass,s,true)):m.box(s*(w/2+.05),y,zc+a,.2,h*.72,.34,pale));
  bookShelf(m,books,y+h*.77,zc,w,d,h*.15,pw+.5);cornice(m,0,top+.05,zc,w,d,pale,.42,.42);
  // The entrance: three doors behind a row of columns, under the name.
  const e=f+.95,beam=y+h*.66;m.box(0,y,f+.1,pw,h*.66,.3,blend(stone,0x6d6557,.3));
  for(const a of [-1,0,1])roundWindow(m,a*pw*.3,y,f+.27,pw*.19,h*.5,0x22282c);
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*pw*.94/(n-1);m.box(a,y,e,.66,.2,.66,pale);m.drum(a,y+.2,e,.27,h*.66-.55,pale,.22,10);m.box(a,beam-.35,e,.64,.35,.64,pale)}
  m.box(0,beam,f+.72,pw+.5,h*.2,1.5,stone);m.box(0,beam+h*.2,f+.74,pw+.9,.26,1.8,pale);
  const size=Math.min(h*.13/7,pw*.8/42);lettering(m,'LIBRARY',0,beam+h*.1+size*3.5,f+1.48,size,0x4d4334);
  const g=beam+h*.2+.26,up=pw*.17,z1=f+1.6,z0=zc;m.tri([-pw/2-.4,g,z1],[pw/2+.4,g,z1],[0,g+up,z1],pale);m.as(MAT.roof,()=>{m.quad([-pw/2-.4,g,z0],[-pw/2-.4,g,z1],[0,g+up,z1],[0,g+up,z0],0x6f9c89,1);m.quad([pw/2+.4,g,z1],[pw/2+.4,g,z0],[0,g+up,z0],[0,g+up,z1],0x6f9c89,.84)});
  // A low copper roof with a reading room's skylight.
  m.as(MAT.roof,()=>prism(m,box4(0,zc,w*.98,d*.96),top,1,{...city.looks.palazzo,mat:0,wall:0x6f9c89,roof:0x6f9c89},{top:box4(0,zc,w*.6,d*.34)}));if(p.tier<4)m.as(MAT.lamp,()=>m.box(0,top+1,zc,w*.5,.5,d*.24,0x8fb0b8));
  for(const s of [-1,1]){const a=s*(pw*.46+1);m.box(a,.27,4.5,1.15,1,2.1,stone,pale);lion(m,a,1.27,4.45,.86,0xe2d8c3);if(w/2+.9<5)tree(m,s*5.1,3.4,.62,true,.27)}
}
// Dark stone: a hall with buttresses, a wheel window, and beasts for lions.
function darkLibrary(m,p){
  const {wide:w,high:h,books}=p,stone=0x56514b,trim=0x9a9284,glass=0x5b7486,d=7,zc=-1.9,f=zc+d/2,y=.95,top=y+h,tw=w*.44,roofs=pickOf(city.copper,.4);
  m.box(0,.27,zc+.3,w+.9,.68,d+1.5,0x3d3a37,0x4a4642);steps(m,tw*.9,f+1,2.4,.68,0x6a655d);
  block(m,0,y,zc,w,h,d,{...city.looks.gothic,mat:MAT.plain,wall:stone,roof:0x2c2d30});
  const c=Math.max(3,Math.round(d/1.8));
  for(const s of [1,-1])for(let i=0;i<=c;i++){const z=zc-d/2+.3+i*(d-.6)/c;m.box(s*(w/2+.2),y,z,.5,h*.62,.42,blend(stone,trim,.25));m.box(s*(w/2+.1),y+h*.62,z,.3,h*.3,.34,stone);pinnacle(m,s*(w/2+.1),top,z,.62,trim);
    if(i<c)m.as(MAT.lamp,()=>{const u=z+(d-.6)/c/2,at=(a,v)=>[s*(w/2+.06),y+h*.1+v*h*.56,u-s*a*.42];m.quad(at(-1,0),at(1,0),at(1,.66),at(-1,.66),glass);m.tri(at(-1,.66),at(1,.66),at(0,1),glass)})}
  for(const s of [-1,1])for(const a of w>9?[.34,.44]:[.38])m.as(MAT.lamp,()=>{lancet(m,s*a*w,y+h*.1,f+.06,.62,h*.55,glass);lancet(m,s*a*w*.8,y+h*.1,zc-d/2-.06,.7,h*.55,glass,-1)});
  bookShelf(m,books,y+h*.77,zc,w,d,h*.15,tw+1.1);cornice(m,0,top+.05,zc,w,d,trim,.34,.26);gableRoof(m,0,top,zc-.1,w*.98,d*.98,h*.5,roofs,stone,trim);
  // The tower over the door.
  const th=h*1.12,z=f+.35;block(m,0,y,z,tw,th,1.9,{...city.looks.gothic,mat:MAT.plain,wall:blend(stone,trim,.1),roof:0x2c2d30});const q=z+.95;
  portal(m,0,y,q,tw*.42,h*.33,trim,trim);rose(m,0,y+h*.9,q,tw*.17,trim);
  const size=Math.min(h*.1/7,tw*.88/42);m.box(0,y+h*.58,q+.05,tw*.98,size*11,.16,0x24211e);lettering(m,'LIBRARY',0,y+h*.58+size*9,q+.16,size,0xe3c98d);
  cornice(m,0,y+th+.05,z,tw,1.9,trim,.34,.22);gableRoof(m,0,y+th,z,tw,1.9,h*.34,roofs,stone,trim,false);
  for(const s of [-1,1]){m.box(s*(tw/2+.2),y,q-.3,.7,th*.9,.8,stone);spirelet(m,s*(tw/2+.2),y+th*.9,q-.3,.8,.9,h*.3,roofs,trim)}
  if(p.tier<4)m.drum(0,top+h*.42,zc-.6,.5,h*.16,stone,.42,6);if(p.tier<4)m.as(MAT.roof,()=>m.drum(0,top+h*.58,zc-.6,.62,h*.4,roofs,.03,6));
  for(const s of [-1,1]){const a=s*(tw*.45+1.1);m.box(a,.27,4.55,1.3,1.15,1.7,0x3d3a37,trim);gargoyle(m,a,1.42,4.4,Math.PI/2,.78,0x8d8f86)}
}
// An addition in white marble: tall windows between pillars, and a low copper
// roof with a skylight. `open` names the walls that face the outside.
function marblePart(m,x,z,w,d,h,open){
  const stone=0xded5c2,pale=0xf0eadc,glass=0x45565f,y=1.15,top=y+h;
  m.box(x,.27,z,w+.7,.88,d+.7,blend(stone,0x8c8474,.18),pale);block(m,x,y,z,w,h,d,{...city.looks.palazzo,mat:MAT.plain,wall:stone,roof:0x8f8a7e});
  for(const wall of open){
    const side=wall==='e'||wall==='w',s=wall==='e'||wall==='s'?1:-1,long=side?d:w,n=Math.max(2,Math.round(long/1.75)),k=(long-.5)/n;
    for(let i=0;i<=n;i++){const a=-long/2+.25+i*k;m.box(side?x+s*(w/2+.05):x+a,y,side?z+a:z+s*(d/2+.05),side?.2:.34,h*.84,side?.34:.2,pale)}
    for(let i=0;i<n;i++){const a=-long/2+.25+(i+.5)*k;m.as(MAT.lamp,()=>roundWindow(m,side?x+s*w/2:x+a,y+h*.1,side?z+a:z+s*d/2,Math.min(.95,k*.62),h*.66,glass,s,side))}
  }
  cornice(m,x,top+.05,z,w,d,pale,.38,.34);
  m.as(MAT.roof,()=>prism(m,box4(x,z,w*.98,d*.96),top,.8,{...city.looks.palazzo,mat:0,wall:0x6f9c89,roof:0x6f9c89},{top:box4(x,z,w*.5,d*.5)}));m.as(MAT.lamp,()=>m.box(x,top+.8,z,w*.4,.36,d*.4,0x8fb0b8))
}
// A round reading room under a copper dome.
function marbleDome(m,z,w,d,y,tall){
  const stone=0xded5c2,pale=0xf0eadc,copper=0x6f9c89,r=Math.min(w*.3,d*.46),base=tall*.16,drum=tall*.34,cap=tall*.36,n=12;
  m.box(0,y,z,r*2.5,base,r*2.3,stone,pale);m.drum(0,y+base,z,r*.94,drum,stone,r*.94,24);
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);m.drum(c*r*1.06,y+base,z+s*r*1.06,.15,drum-.1,pale,.13,8);
    const b=i*2*Math.PI/n,u=Math.cos(b),v=Math.sin(b),e=r*.96,q=r*.17,lo=y+base+drum*.16,hi=y+base+drum*.84;
    m.as(MAT.lamp,()=>m.quad([u*e+v*q,lo,z+v*e-u*q],[u*e-v*q,lo,z+v*e+u*q],[u*e-v*q,hi,z+v*e+u*q],[u*e+v*q,hi,z+v*e-u*q],0x45565f))
  }
  m.drum(0,y+base+drum-.1,z,r*1.2,.3,pale,r*1.2,24);const from=y+base+drum+.2;
  m.as(MAT.roof,()=>{for(let i=0;i<6;i++){const a=i/6*Math.PI*.46,b=(i+1)/6*Math.PI*.46;m.drum(0,from+Math.sin(a)*cap,z,r*1.02*Math.cos(a),(Math.sin(b)-Math.sin(a))*cap+.02,copper,r*1.02*Math.cos(b),24)}});
  const up=from+Math.sin(Math.PI*.46)*cap;m.drum(0,up,z,r*.17,tall*.07,pale,r*.17,10);m.as(MAT.roof,()=>m.drum(0,up+tall*.07,z,r*.22,tall*.07,copper,.03,10))
}
// The same additions in dark stone: aisles with steep roofs and buttresses.
function darkPart(m,x,z,w,d,h,open){
  const stone=0x56514b,trim=0x9a9284,glass=0x5b7486,y=.95,roofs=pickOf(city.copper,.4);
  m.box(x,.27,z,w+.7,.68,d+.7,0x3d3a37,0x4a4642);block(m,x,y,z,w,h,d,{...city.looks.gothic,mat:MAT.plain,wall:stone,roof:0x2c2d30});
  for(const wall of open){
    const side=wall==='e'||wall==='w',s=wall==='e'||wall==='s'?1:-1,long=side?d:w,n=Math.max(2,Math.round(long/1.9)),k=(long-.5)/n,r=Math.min(.36,k*.24);
    for(let i=0;i<=n;i++){const a=-long/2+.25+i*k,u=side?x+s*(w/2+.16):x+a,v=side?z+a:z+s*(d/2+.16);m.box(u,y,v,.42,h*.86,.42,blend(stone,trim,.25));pinnacle(m,u,y+h*.86,v,.5,trim)}
    for(let i=0;i<n;i++)m.as(MAT.lamp,()=>{const a=-long/2+.25+(i+.5)*k,at=(u,v)=>side?[x+s*(w/2+.06),y+h*(.12+v*.66),z+a-s*u*r]:[x+a+s*u*r,y+h*(.12+v*.66),z+s*(d/2+.06)];m.quad(at(-1,0),at(1,0),at(1,.66),at(-1,.66),glass);m.tri(at(-1,.66),at(1,.66),at(0,1),glass)})
  }
  cornice(m,x,y+h+.05,z,w,d,trim,.3,.2);gableRoof(m,x,y+h,z,w*.98,d*.98,Math.min(h*.5,w*.55),roofs,stone,trim)
}
function darkTower(m,z,w,d,y,tall){
  const stone=0x56514b,trim=0x9a9284,r=Math.min(w*.2,d*.26),body=tall*.5,roofs=pickOf(city.copper,.4);
  m.box(0,y-1.2,z,r*2.3,1.4+tall*.06,r*2.3,stone,trim);m.drum(0,y+tall*.06,z,r,body,stone,r*.96,8);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,c=Math.cos(a),s=Math.sin(a),e=r*.95,q=r*.2,lo=y+tall*.1,hi=y+tall*.06+body*.72;
    m.as(MAT.lamp,()=>{m.quad([c*e+s*q,lo,z+s*e-c*q],[c*e-s*q,lo,z+s*e+c*q],[c*e-s*q,hi,z+s*e+c*q],[c*e+s*q,hi,z+s*e-c*q],0x5b7486);m.tri([c*e+s*q,hi,z+s*e-c*q],[c*e-s*q,hi,z+s*e+c*q],[c*e,hi+body*.16,z+s*e],0x5b7486)});
    const b=i*Math.PI/4;pinnacle(m,Math.cos(b)*r*1.04,y+tall*.06+body-.1,z+Math.sin(b)*r*1.04,.5,trim)
  }
  m.as(MAT.roof,()=>m.drum(0,y+tall*.06+body,z,r*1.02,tall*.44,roofs,.03,8))
}
// Every part up to the size of the building, each against the one before it.
function libraryParts(m,p){
  const {wide:w,high:h,tier,wing,hall,top}=p,dark=city.arches,part=dark?darkPart:marblePart,d=dark?7:6.4,zc=dark?-1.9:-2.2,back=zc-d/2,end=-shelfDeep/2-hall;
  for(const s of [1,-1])if(tier>(s>0?0:1)){const out=shelfHalf+wing,W=out-w/2;part(m,s*(w/2+W/2),zc,W,d*.8,h*(dark?.58:.64),[s>0?'e':'w','n','s'])}
  if(tier>2)part(m,0,(back+end)/2,w*.74,back-end,h*(dark?.66:.7),['e','w','n']);
  if(tier>3)dark?darkTower(m,zc-.3,w,d,.95+h*1.36,h*.19+4+top):marbleDome(m,zc,w,d,1.15+h+.9,top+.95)
}
function libraryMesh(m,p){
  onLot(m,p,()=>{
    const start=m.n;const [l,r,b,f]=p.room;
    m.as(MAT.paving,()=>m.rect((l+r)/2,.262,(b+f)/2,r-l,f-b,city.arches?0x4f4d4a:0xc4bba9));(city.arches?darkLibrary:marbleLibrary)(m,p);libraryParts(m,p);
    for(let i=start+1;i<m.n;i+=STRIDE)if(m.raw[i]>.27)m.raw[i]=.27+(m.raw[i]-.27)*p.sx
  },p.sx,p.sz)
}

// The list, the panel for all libraries, and one for each.
// Past commits carry no manifests, so they use the latest ones.
const manifestsOf=f=>f.manifests?.length?f.manifests:timeline.frames.at(-1)?.manifests||[];
// An Xcode project is kept with them, but names no libraries.
const listsOf=f=>manifestsOf(f).filter(([path])=>!isXcode(path));
const shelfOf=f=>f.shelf??=librariesOf(f.files,listsOf(f));
function libraryPlaces(){
  const shelf=shelfOf(active());if(!shelf.list.length)return [];
  return shelf.places??=[{key:'library',shelf},...shelf.list.map(b=>({key:'book:'+b.key,book:b,main:b.users,also:[],files:b.users.map(u=>u[0])}))]
}
const kindName=k=>ecosystems[k][0];
function showShelf(p,add){
  const {list,idle}=p.shelf,kinds=new Map(),manifest=listsOf(active()).length>0,loose=list.filter(b=>manifest&&!b.from);
  for(const b of list){if(!kinds.has(b.kind))kinds.set(b.kind,[]);kinds.get(b.kind).push(b)}
  const row=b=>[b.name+(b.version?' '+b.version:''),(b.users.length?'used by '+count(b.users.length,'file'):'loaded by Bundler')+(b.dev?' · for development':''),'place:book:'+b.key];
  for(const [k,books] of [...kinds].sort((a,b)=>b[1].length-a[1].length))add(kindName(k),books.map(row));
  return {
    top:'Libraries',name:'Public library',facts:[count(list.length,'library').replace('librarys','libraries')+' in use','size '+shelfSize(list.length)+' of 100',...[...kinds].map(([k,b])=>kindName(k)+' '+b.length)],
    note:'Each book on the building is an outside library that a file here imports, in the color of its language. A thicker book is used by more files. Pick one to see where. The building has '+shelfParts.slice(0,shelfTier(list.length)+1).join(', ').replace(/, ([^,]*)$/,' and $1')+'.'+(idle?' The project also lists '+idle+' more that no file imports.':'')+(loose.length?' '+(loose.length===1?'One is':loose.length+' are')+' imported but not listed in a manifest: '+loose.slice(0,6).map(b=>b.name).join(', ')+(loose.length>6?' and others':'')+'.':'')
  }
}
function showBook(p,add){
  const b=p.book;add('Used by',b.users.slice(0,80).map(([q,line])=>[short(q),q,line]));add('More',[['All libraries','The public library','place:library']]);
  return {
    top:kindName(b.kind)+' library',name:b.name,facts:[...(b.version?['version '+b.version]:[]),'used by '+count(b.users.length,'file'),...(b.dev?['for development']:[])],
    note:b.from?'Listed in '+b.from+'.':listsOf(active()).length?'No manifest of this project lists it. It may come along with another library.':''
  }
}
// The libraries one file imports, the most used first.
function booksOf(path){
  const shelf=shelfOf(active());
  if(!shelf.of){shelf.of=new Map();for(const b of shelf.list)for(const [q] of b.users){if(!shelf.of.has(q))shelf.of.set(q,[]);shelf.of.get(q).push(b)}}
  return shelf.of.get(path)||[]
}
function libraryRow(){
  const shelf=shelfOf(active());if(!shelf.list.length)return null;
  const e=document.createElement('button');e.className='shelf';e.innerHTML='<i style="background:#b98b56"></i><span>Libraries</span><em>'+shelf.list.length+'</em>';
  e.title='Outside libraries that the code imports. They share one building, the public library.';
  const on=place?.key==='library'||!!place?.book;e.classList.toggle('on',on);e.onclick=()=>on?closePanel():openPlace('library');return e
}
if(typeof module!=='undefined'&&module.exports)module.exports={manifestFacts,importsIn,librariesOf};
