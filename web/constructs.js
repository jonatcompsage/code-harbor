'use strict';
// What a file is built from: threads, kinds of data structures, classes, design
// patterns, functional code, queries, caches and so on. It is read from words in
// the text, never run, so it is a guess. The main construct shapes the building
// and the others add parts to it. See forms.js for the shapes.
//   name   as shown           short  in a list of parts
//   per    how common its words are: more means they count for less
//   least  hits that earn it a part of its own
//   extra  is never the main construct
//   body, part  what it does to a building
//   words  [pattern, weight, where]. Where is p for Python, j for JavaScript, s
//          for SQL and shell, o for the others. With t it reads comments and
//          docstrings too, which is where SQL in a long string would be lost.
// A chat has threads too, so that word alone is no sign of parallel work.
const constructs=[
  {key:'threads',name:'Threads',short:'threads',per:.42,least:2,color:0xff5a4e,body:'shafts that rise side by side and meet: three to five of them, two towers with bridges, or a bundle of nine',part:'a bundle of pipes up the wall',words:[
    [/\b(?:threading|multiprocessing|concurrent\.futures|ThreadPool\w*|ProcessPool\w*|Semaphore|TaskGroup|celery)\b|\basyncio\.(?:gather|create_task|wait|as_completed|to_thread|Queue|Lock|Event|run_coroutine_threadsafe)\b|\brun_in_(?:executor|threadpool)\b/g,1.5,'p'],
    [/\bPromise\.(?:all|race|any|allSettled)\b|\bnew (?:Worker|SharedWorker)\(|\b(?:SharedArrayBuffer|worker_threads|Atomics)\b/g,1.5,'j'],
    [/\b(?:ExecutorService|CompletableFuture|CountDownLatch|Runnable|WaitGroup|RWMutex|Mutex|Semaphore|Atomic\w+|synchronized|mpsc|rayon|par_iter|pthread_\w+|DispatchQueue|TaskGroup|GlobalScope|coroutineScope|chan)\b|\b(?:thread::(?:spawn|scope)|tokio::(?:spawn|join|select)|std::(?:thread|async|mutex|atomic)|Task\.(?:Run|WhenAll|WhenAny)|Parallel\.\w+)\b|\bgo (?:func\b|\w+(?:\.\w+)?\()|<-|\bselect \{|\bnew Thread\(/g,1.5,'o'],
    [/\b(?:Thread|Lock|RLock|Process|Barrier)\((?=\s*(?:\)|target|args|daemon|name|group))|\.(?:acquire|release|submit)\(|\b(?:workers?|executor|semaphore|mutex|lock)\b/g,.35]]},
  {key:'async',name:'Waiting on others',short:'waits',per:2.2,least:3,color:0xffa24d,extra:true,part:'a lift on the outside wall',words:[[/\b(?:await|async|setTimeout|setInterval|suspend fun)\b|\.then\(/g,1]]},
  {key:'objects',name:'Classes and objects',short:'classes',per:.8,least:2,color:0xd58a5c,body:'houses that belong together, one for each class, up to four: a cluster, a row, or a main house with wings',part:'oriel windows on the wall',words:[
    [/^[ \t]*(?:(?:export|default|public|private|internal|final|static|open|sealed|partial|abstract)\s+)*class\s+[A-Z_]\w*/gm,2],[/^func \(\w+ \*?\w+(?:\[\w+\])?\) |^\s*impl(?:<[^>]*>)?\s+\w/gm,1.4,'o'],
    [/\b(?:self|this)\.\w/g,.16],[/\b(?:super\(|super\.|constructor\(|__init__)|@(?:override|property|classmethod|staticmethod|abstractmethod)\b/gi,.5]]},
  {key:'models',name:'Data models',short:'data models',per:.75,least:2,color:0x6fa8ff,body:'records kept in order: a filing cabinet, a bookcase, or cards in a file',part:'three drawers at the foot of the wall',words:[
    [/^class\s+\w+\((?:[\w.]*(?:BaseModel|TypedDict|NamedTuple|SQLModel|Schema|DeclarativeBase|Enum|BaseSettings)|(?:db|models)\.Model|Base)\b|@dataclass\b/gm,2.4,'p'],[/\b(?:mapped_column|Column|relationship|Field)\(|\bMapped\[/g,.5,'p'],
    [/^[ \t]*(?:export\s+)?(?:declare\s+)?(?:interface\s+\w|type\s+\w+(?:<[^=]*>)?\s*=\s*(?:\{|[\w.]+\s*&))/gm,1.5,'j'],[/\bz\.(?:object|string|number|enum)\(|\bnew (?:mongoose\.)?Schema\(/g,.5,'j'],
    [/^type\s+\w+\s+struct\b|^\s*(?:pub )?(?:struct|enum)\s+\w+|\b(?:data|case) class\b|\brecord \w+\(|@(?:Entity|Table)\b/gm,1.6,'o'],[/`(?:json|db|yaml):"/g,.3,'o'],[/\bCREATE\s+TABLE\b/gi,1.4,'pjost'],[/^[ \t]{2,}\w+\??:\s*(?:[\w.\[\]<>|"' ]+);?$/gm,.1]]},
  {key:'queries',name:'Queries',short:'queries',per:.5,least:2,color:0x4fd0b0,body:'something that lets only some things through: a gate with bars, a funnel, or raised sluice gates',part:'a small gate on the roof',words:[
    [/\bSELECT\b[^;"']{1,400}?\bFROM\b|\bINSERT\s+INTO\b|\bUPDATE\s+[\w."]+\s+SET\b|\bDELETE\s+FROM\b|\bWITH\s+(?:RECURSIVE\s+)?\w+\s+AS\s*\(/g,1.6,'pjost'],[/\b(?:LEFT|INNER|OUTER|CROSS)\s+JOIN\b|\b(?:GROUP|ORDER)\s+BY\b/g,.4,'pjost'],
    [/\b(?:select|sa\.select|insert|update|delete)\(\s*[A-Z]\w*|\bsession\.(?:scalars?|execute|query|get|exec)\(|\.(?:filter_by|order_by|group_by|scalar_one\w*|scalars|outerjoin|where|createQueryBuilder|find(?:One|Many|Unique|First|ById|All)|aggregate|executemany|fetch(?:all|one|many)|query)\(|\.objects\.\w+\(|\buse(?:Infinite|Suspense)?Query\(|\bgql`|\bcursor\.execute\(/g,.8]]},
  {key:'database',name:'Databases',short:'a database',per:.38,least:1.5,color:0x3f86d8,body:'round, with dark bands: silos, thick platters, or a round hall',part:'a small silo behind the building',words:[
    [/\b(?:create_engine|create_async_engine|sessionmaker|async_sessionmaker|psycopg\d?|asyncpg|sqlite3|MongoClient|PrismaClient|DriverManager|knex|Sequelize|alembic|pymongo|aiosqlite|gorm|sqlx)\b|\bsql\.Open\(|\bmongoose\.connect\(|\bnew (?:Pool|Redis|Database)\(/g,1.5],
    [/\bop\.(?:(?:create|drop)_\w+|(?:add|alter)_column|execute|f)\(/g,1,'p'],[/\b(?:CREATE|ALTER|DROP)\s+(?:UNIQUE\s+)?(?:TABLE|INDEX|TYPE|EXTENSION|VIEW|MATERIALIZED|TRIGGER|SCHEMA)\b/gi,1,'pjost'],[/\.(?:commit|rollback|begin|begin_nested)\(\)/g,.5]]},
  {key:'cache',name:'Caches',short:'a cache',per:.42,least:2,color:0xb78bff,body:'a great tank on the roof: a drum, a bulb on a stem, or two globes',part:'a small tank on the roof',words:[
    [/\b(?:lru_cache|cached_property|cachetools|TTLCache|LRUCache|diskcache|WeakMap)\b|@cache\b|@Cacheable\b|\b[Mm]emoiz\w*|\bReact\.memo\b|\bmemo\(|\bsync\.Pool\b/g,1.6],[/\b(?:useMemo|useCallback)\(/g,.5,'j'],
    [/cache/gi,.45],[/\b(?:Cache-Control|ETag|max-age|If-None-Match|stale-while-revalidate)\b/g,1],[/\b(?:ttl|TTL|expires?|invalidate\w*|evict\w*|staleTime|gcTime)\b/g,.5]]},
  {key:'tree',name:'Trees and graphs',short:'trees and graphs',per:.6,least:5,color:0x7ecb57,body:'one trunk with branches: it parts in two and in two again, holds out rooms, or carries the top floors',part:'a branching mast on the roof',words:[
    [/\b(?:networkx|nx|d3\.(?:tree|hierarchy|force\w*)|petgraph|BinaryTree|TreeNode|Trie|KDTree|DiGraph|topological\w*|toposort|dijkstra|adjacency\w*|bfs|dfs)\b/g,1.6],
    [/(?:\b|_)(?:graph|node|edge|vertex|vertices|neighbou?r|ancestor|descendant|subtree|leaf|leaves)s?\b/g,.22],[/\b(?:parent(?:_id|Id)?|depth|root)\b/g,.14],[/\b(?:left|right)\s*[:=]\s*(?:null|None|nil|Option|\*)/g,.8]]},
  {key:'map',name:'Maps and sets',short:'maps and sets',per:.95,least:2,color:0x58c7d9,body:'equal places, some of them taken: pigeonholes, glass rooms, or a honeycomb',part:'a small rack on the wall',words:[
    [/\bnew (?:Map|Set|WeakSet)\b/g,1,'j'],[/\b(?:defaultdict|Counter|OrderedDict|ChainMap|frozenset)\b|\b(?:set|dict)\(/g,1,'p'],[/\b(?:HashMap|HashSet|BTreeMap|BTreeSet|TreeMap|TreeSet|LinkedHashMap|ConcurrentHashMap|MutableMap|mutableMapOf|unordered_map|unordered_set)\b|\bDictionary<|\bstd::(?:map|set)\b|\bmap\[\w+\]/g,1,'o'],
    [/\b(?:Record|ReadonlyMap|ReadonlySet|Map|Set)<|\b(?:[Dd]ict|[Ss]et|Mapping)\[|\.(?:setdefault|items|has|entries|keys|values)\(/g,.35]]},
  {key:'list',name:'Lists and queues',short:'lists and queues',per:1.25,least:3,color:0xe7c34f,body:'equal parts in a pile, with one pushed out: boxes, open floors, or crates',part:'a small pile of boxes on the roof',words:[
    [/\b(?:deque|heapq|np\.(?:array|zeros|ones|stack|concatenate))\b/g,1.2,'p'],[/\b(?:PriorityQueue|ArrayDeque|LinkedList|VecDeque|BinaryHeap|ArrayList|Stack<|Queue<|List<|Vec<|std::(?:vector|deque|queue|stack|list|array)|container\/(?:list|heap))/g,1.2,'o'],
    [/\.(?:append|appendleft|popleft|extend|push|push_back|pop|shift|unshift|enqueue|dequeue|splice|slice|sort|concat)\(|\b(?:sorted|enumerate|append|len)\(|\.length\b/g,.32],[/\b(?:queue|stack|heap|buffer|backlog)\b/g,.4],[/\b(?:[Ll]ist|Sequence|tuple)\[|\w\[\](?=[\s,;)=])/g,.3]]},
  {key:'functional',name:'Functional code',short:'functional steps',per:1.05,least:3,color:0xf07ab8,body:'a tower that changes on the way up: it curves, twists, slopes, sways, climbs in steps, or turns block by block',part:'a small twisted column on the roof',words:[
    [/\.(?:map|filter|reduce|flatMap|fold|foldl|collect|some|every|find|forEach|zip|chain|takeWhile|mapNotNull|groupBy)\(/g,.55,'jo'],[/=>\s*[^{\s]/g,.3,'jo'],[/\b(?:functools\.(?:reduce|partial|wraps)|itertools|toolz)\b/g,1.2,'p'],[/\blambda\b|\bfor [\w, ()*]+ in [^:\n]{1,160}[\])}]/g,.7,'p'],
    [/\b(?:compose|curry|pipe|Object\.freeze|immer|ramda|lodash\/fp)\b/g,1.2,'j'],[/\|>|\(fn \[|\(defn |\.stream\(\)|\.iter\(\)/g,.8,'o']]},
  {key:'screens',name:'Screens',short:'screens',per:1.05,least:3,color:0xff9db0,body:'a front to look at: laid out like a page, a picture house, or windows over each other',part:'a screen on the wall',words:[
    [/<\/?[A-Z][\w.]*[\s>\/]|<\/(?:div|span|button|section|p|ul|li|a|svg|g|label|form|table|h\d)>/g,.4],[/\buse(?:State|Effect|Ref|Reducer|Context|LayoutEffect)\(/g,.6],[/\bclassName=|\bon(?:Click|Change|Submit|KeyDown)=/g,.25],[/<template>|<script setup|\$state\(|\bsetState\(|\bStatelessWidget\b|\bcreateElement\(/g,1.5]]}
];
// What a file is for, from its name or from words that say so. Tests are always
// shown as tests. The others count only when no construct stands out. `in` is a
// pattern for the path, and `words` one for the text.
const roles=[
  {key:'tests',name:'Tests',short:'tests',color:0x8fd0a0,body:'a place to learn and to try things: a school, a test rig, or a laboratory',always:true,in:/(?:^|\/)(?:tests?|__tests__|specs?|e2e|cypress)\/|(?:^|\/)(?:test_[^/]*|conftest|tests?)\.\w+$|[._-](?:test|tests|spec|e2e)\.\w+$|[a-z0-9]Tests?\.(?:java|kt|swift|cs|php|scala)$/},
  {key:'routes',name:'Web routes',short:'web routes',color:0xe08a3c,body:'where requests come in: a railway station, or a tower where four ways meet',in:/(?:^|\/)(?:routes?|routers?|controllers?|endpoints?|handlers?|middlewares?)(?:\/|\.\w+$)|[._-](?:routes?|router|controller|handler|middleware)\.\w+$/i,words:/@\w+\.(?:route|get|post|put|patch|delete)\(|\b(?:app|router|server|mux|r)\.(?:get|post|put|patch|delete|HandleFunc|Handle)\(\s*['"`]|@(?:Get|Post|Put|Patch|Delete|Request)Mapping\b|\bhttp\.HandleFunc\(/},
  {key:'commands',name:'Commands and scripts',short:'commands',color:0xc9605a,body:'ready to run at any time: a fire station, or a windmill',in:/(?:^|\/)(?:bin|scripts?|cmd|cli|commands?|hooks)\/|(?:^|\/)(?:cli|main|manage|run)\.\w+$|\.(?:sh|bash|zsh|fish|ps1|bat|cmd)$/,words:/^#!|\bargparse\b|\bprocess\.argv\b|\bsys\.argv\b|\bflag\.Parse\(|\bos\.Args\b|@click\.command|\bif __name__ == /},
  {key:'setup',name:'Setup and settings',short:'settings',color:0xb0a070,body:'what gets the rest going: a works with a crane, or a depot',in:/(?:^|\/)(?:config|configs|conf|settings|setup|build|deploy|infra|migrations|env)(?:\/|\.\w+$)|[._-](?:config|conf|settings|setup|build|env)\.\w+$|(?:^|\/)(?:constants?|package|gulpfile|gruntfile|rakefile|embed)\.\w+$/i}
];
const roleOf=(path,code,always)=>roles.find(r=>!!r.always===always&&(r.in.test(path)||r.words?.test(code)))?.key;
const constructOf=key=>constructs.find(c=>c.key===key)||roles.find(c=>c.key===key);
// Design patterns. A name says more than a shape in the code, so each needs a
// class, function or file named after it, or its usual way of being written.
const patterns=[
  {key:'singleton',name:'Singleton',part:'a pole with a gold tip on the roof',words:/\bsingleton\b|\b_instance\b\s*(?::[^=\n]+)?=\s*(?:None|null)|\bgetInstance\(|\bget_instance\(|\bsync\.Once\b|\bstatic\s+(?:final\s+)?\w+\s+INSTANCE\b/i},
  {key:'builder',name:'Builder',part:'scaffolding',words:/\b(?:class|def|function|const|type|struct|func)\s+\w*Builder\b|\bdef with_\w+\(self|\.build\(\)/},
  {key:'decorator',name:'Decorator',part:'gold bands around the walls',words:/\bdef (\w+)\((?:func|fn|f|function|handler|view)\b[^)]*\)[^\n]*:\s*\n(?:.*\n){0,6}?\s*(?:@(?:functools\.)?wraps|(?:async )?def (?:wrapper|inner|wrapped))|\bclass \w*(?:Decorator|Wrapper)\b|\b(?:function|const) with[A-Z]\w*/},
  {key:'adapter',name:'Adapter',part:'a plug on the wall',words:/\b(?:class|type|struct|interface|func|def|function)\s+\w*(?:Adapter|Facade|Gateway|Proxy|Bridge)\b/},
  {key:'repository',name:'Repository',part:'a vault door',words:/\b(?:class|type|struct|interface)\s+\w*(?:Repository|Repo|Dao|DAO|UnitOfWork)\b/},
  {key:'state',name:'State machine',part:'a clock on the front',words:/\b(?:class|type|enum|interface|struct)\s+\w*(?:State|Status|Phase|Stage)\b|\b(?:state_?machine|transitions?)\b\s*[=:({]|\buseReducer\(|\bcreateMachine\(/i},
  {key:'iterator',name:'Iterator',part:'a ladder up the wall',words:/\b__(?:iter|next|aiter|anext)__\b|\[Symbol\.(?:async)?[iI]terator\]|\bfunction\s?\*|\byield\b(?! from)|\bimplements Iterator\b|\bimpl Iterator for\b/}
];
// These three were found before the others, by project.js, and have bodies of their own.
const oldPatterns=[{key:'observer',name:'Observer',part:'a radio mast'},{key:'factory',name:'Factory',part:'a workshop with a sawtooth roof and chimneys'},{key:'strategy',name:'Strategy',part:'three wings on one base'}];
// Facts for one file. `main` shapes its building, `parts` add to it, and `found`
// holds [key, line of the first sign, hits] for the panel.
function constructFacts(path,text){
  const out={main:'plain',parts:[],found:[],pattern:[],units:0,deep:0};
  if(text.length>1500000)return out;
  const code=codeOnly(path,text),lines=code.split('\n').reduce((n,l)=>n+Number(!!l.trim()),0)||1,sql=/\.sql$/i.test(path),jsx=/\.(?:jsx|tsx|vue|svelte|astro)$/i.test(path);
  const lineAt=(s,i)=>{let n=1;for(let k=s.indexOf('\n');k>=0&&k<i;k=s.indexOf('\n',k+1))n++;return n};
  const strength=new Map(),kin=/\.py$/i.test(path)?'p':/\.(?:[cm]?[jt]sx?|vue|svelte|astro)$/i.test(path)?'j':/\.(?:sql|sh)$/i.test(path)?'s':'o';
  for(const c of constructs){
    if(c.key==='screens'&&!jsx&&!/\b(?:useState|createElement|StatelessWidget)\b/.test(code))continue;
    let score=0,first=-1,hits=0,from=code;
    for(const [re,weight,where] of c.words){
      if(where&&!where.includes(kin))continue;
      const s=where?.includes('t')?text:code;let n=0;
      for(const m of s.matchAll(re)){if(!n++&&(first<0||weight>=1)){first=m.index;from=s}}
      score+=n*weight;if(weight>=.5)hits+=n
    }
    if(sql&&(c.key==='queries'||c.key==='database'||c.key==='models'))score*=2;
    if(score<=0)continue;
    strength.set(c.key,{score,hits,value:score/(c.per*(1.9+lines/15)),line:lineAt(from,first)})
  }
  // A short file needs fewer signs than a long one.
  const need=k=>Math.max(1,constructOf(k).least*Math.min(1,.25+lines/32));
  const ranked=[...strength].sort((a,b)=>b[1].value-a[1].value),top=ranked.find(([k,s])=>!constructOf(k).extra&&s.score>=need(k));
  const role=roleOf(path,code,true)||!(top&&top[1].value>=.55)&&roleOf(path,code,false);
  if(role)out.main=role;else if(top&&top[1].value>=.55)out.main=top[0];
  out.parts=ranked.filter(([k,s])=>k!==out.main&&s.score>=need(k)&&s.value>=.2).slice(0,4).map(([k])=>k);
  out.found=ranked.filter(([k])=>k===out.main||out.parts.includes(k)).map(([k,s])=>[k,s.line,Math.max(1,s.hits),+s.value.toFixed(2)]);
  if(role)out.found.unshift([role,1,1,1]);
  for(const p of patterns){const m=p.words.exec(code);if(m)out.pattern.push([p.key,lineAt(code,m.index)])}
  // How many classes, models or threads there are to show, and how deep classes go.
  const count=re=>(code.match(re)||[]).length;
  out.units={objects:count(/^[ \t]*(?:export\s+|default\s+|public\s+|final\s+|open\s+|sealed\s+)*(?:abstract\s+)?class\s+\w+/gm)+count(/^type\s+\w+\s+struct\b/gm)+count(/^\s*(?:pub )?struct\s+\w+/gm),
    models:count(/^[ \t]*(?:export\s+)?(?:interface|type|enum|struct|class|data class|record)\s+\w+/gm),threads:strength.get('threads')?.hits||0,tree:0}[out.main]||0;
  out.deep=count(/^[ \t]*(?:export\s+|public\s+|final\s+|open\s+)*(?:abstract\s+)?class\s+\w+(?:<[^>]*>)?\s*(?:\((?!\s*\)|object\)|(?:\w+\.)?(?:BaseModel|TypedDict|NamedTuple|Enum|Base)\b)|extends\b|:\s*(?:public\s+)?\w)/gm);
  return out
}
// How often files name what they import from each other, both ways together, the
// closest pairs first. Each file is counted once for every version of it.
// How often a Swift file says each name, in the forms that swiftLinks uses.
function countSwift(f){
  const say=name=>f.said.set(name,(f.said.get(name)||0)+1);
  for(const m of f.swift.code.matchAll(/(\.\s*)?([\p{L}_][\p{L}\p{N}_]*)(?=(?:[?!]?\s*\.\s*([\p{L}_][\p{L}\p{N}_]*))?)/gu)){
    say((m[1]?'.':'')+m[2]);if(m[3]&&!m[1])say(m[2]+'.'+m[3])
  }
}
function talkOf(files,facts,targets){
  const pairs=new Map();
  for(const [path,found] of targets){
    const f=facts.get(path);if(f.side||!found.size)continue;
    if(!f.said){f.said=new Map();if(f.swift)countSwift(f);else for(const m of codeOnly(path,files.get(path).text).matchAll(/[A-Za-z_$][\w$]*/g))if(f.imports.has(m[0]))f.said.set(m[0],(f.said.get(m[0])||0)+1)}
    for(const [name,to] of found){
      // Once is the import itself. Swift has none for a file.
      const n=(f.said.get(name)||0)-(f.swift?0:1);if(n<1||facts.get(to.path)?.side)continue;
      const key=path<to.path?path+'\n'+to.path:to.path+'\n'+path,p=pairs.get(key)||{a:path<to.path?path:to.path,b:path<to.path?to.path:path,n:0,ways:new Set()};
      p.n+=n;p.ways.add(path);pairs.set(key,p)
    }
  }
  return [...pairs.values()].map(p=>({a:p.a,b:p.b,n:p.n,both:p.ways.size>1})).sort((p,q)=>q.n-p.n||(p.a+p.b<q.a+q.b?-1:1))
}
// Found once for each version of a file, and kept with it.
const makeOf=(path,file)=>file.form??=constructFacts(path,file.text);
// The constructs in use in a snapshot, the most common first, then the patterns.
// Anything the code does not use is left out.
function formPlaces(){
  const now=active();if(now.forms)return now.forms;
  const all=new Map(),at=(key,form,pattern)=>{if(!all.has(key))all.set(key,{key:'form:'+key,form,pattern,main:[],also:[]});return all.get(key)};
  for(const [path,file] of now.files){
    if(file.retired||!isCode(path,file))continue;
    const f=makeOf(path,file);if(f.main==='plain')at('plain',plainForm).main.push([path,0]);
    for(const [key,line] of f.found)at(key,constructOf(key))[key===f.main?'main':'also'].push([path,line]);
    for(const [key,line] of f.pattern)at(key,patterns.find(p=>p.key===key),true).main.push([path,line]);
    const old=oldPatterns.find(p=>p.name===file.style);if(old)at(old.key,old,true).main.push([path,0])
  }
  const rank=p=>p.pattern?2:p.form===plainForm?1:0;
  for(const p of all.values())p.files=[...p.main,...p.also].map(q=>q[0]);
  return now.forms=[...all.values()].sort((a,b)=>rank(a)-rank(b)||b.main.length-a.main.length||b.also.length-a.also.length||(a.key<b.key?-1:1))
}
const plainForm={key:'plain',name:'Plain code',color:0xa8a394,body:'the usual shape for the age of its language'},patternColor=0xc9a25c;
const capital=s=>s[0].toUpperCase()+s.slice(1);
function listForms(){
  const list=formPlaces(),box=$('formList');box.replaceChildren();$('forms').hidden=!list.length;$('formCount').textContent=list.filter(p=>p.form!==plainForm).length;
  const shelf=libraryRow();if(shelf)box.append(shelf);
  for(const p of list){
    if(p.pattern&&!box.querySelector('h4')){const h=document.createElement('h4');h.textContent='Design patterns';box.append(h)}
    const e=document.createElement('button');
    e.innerHTML='<i style="background:'+colorHex(p.form.color??patternColor)+'"></i><span>'+esc(p.form.name)+'</span><em>'+(p.main.length||'')+(p.also.length?'<small>+'+p.also.length+'</small>':'')+'</em>';
    e.title=(p.pattern?count(p.main.length,'file')+'. '+capital(p.form.part):[p.main.length&&count(p.main.length,'building')+': '+p.form.body,p.also.length&&p.also.length+' more with '+p.form.part].filter(Boolean).join('. '))+'.';
    e.classList.toggle('on',place?.key===p.key);e.onclick=()=>place?.key===p.key?closePanel():openPlace(p.key);box.append(e)
  }
}
function showForm(p,add){
  const size=q=>active().files.get(q).count,rows=list=>[...list].sort((a,b)=>size(b[0])-size(a[0])||(a[0]<b[0]?-1:1)).slice(0,60).map(([q,line])=>[short(q)+' · '+count(size(q),'line'),q,line]);
  add(p.pattern||!p.also.length?'Files':'Mostly this',rows(p.main));add('Also has some',rows(p.also));
  return {
    top:p.pattern?'Design pattern':'Built from',name:p.form.name,
    facts:p.pattern?[count(p.main.length,'file')]:[count(p.main.length,'file')+' mostly this',...(p.also.length?[p.also.length+' more with some']:[])],
    note:(p.pattern?'Shown by '+p.form.part+'.':[p.form.body&&(p.form===plainForm?'Nothing in these files stands out, so they have ':'Mostly this: ')+p.form.body+'.',p.form.part&&'Some of it: '+p.form.part+'.'].filter(Boolean).join(' '))+(p.form===plainForm?'':roles.includes(p.form)?' This is a guess from the name of the file and the words in it.':' This is a guess from the words in the code. The line number is the first sign of it.')
  }
}
// What one building is made of, for its panel.
function madeOf(path,file){
  const f=makeOf(path,file),names=[...f.parts.map(k=>constructOf(k).short),...f.pattern.map(([k])=>'the '+patterns.find(p=>p.key===k).name+' pattern')],last=names.pop();
  const some=names.length?names.join(', ')+' and '+last:last||'';
  return f.main==='plain'?some&&'some '+some:'mostly '+constructOf(f.main).short+(some?', with '+some:'')
}
if(typeof module!=='undefined'&&module.exports)module.exports={constructs,roles,constructFacts,patterns,talkOf};
