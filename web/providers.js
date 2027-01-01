'use strict';
// Where language models are served. A provider gets an island and a bridge as
// soon as code makes a call to it. One that nothing calls is not on the map.
//   sdk     its library, as imported             api   its address
//   swift   its packages for Swift
//   open    a client that can be pointed at      named words that name it
//           another provider's address
const providers=[
  {key:'bedrock',name:'Bedrock',by:'Amazon',color:0xff7a1f,swift:/^(?:AWSBedrockRuntime|SotoBedrockRuntime)$/,named:/bedrock/i,
    api:/^bedrock[\w-]*\.[\w.{}$-]*(?:amazonaws\.com|api\.aws)/},
  {key:'openai',name:'OpenAI',by:'OpenAI',title:'Sam Altman Island',color:0x0b8f77,open:true,swift:/^(?:OpenAI|SwiftOpenAI|OpenAIKit|OpenAISwift)$/,named:/openai/i,
    sdk:/^(?:openai|async_openai|OpenAI|com\.openai|langchain_openai|llama_index\.(?:llms|embeddings)\.openai|@openai\/agents|@ai-sdk\/(?:openai|azure)|@langchain\/openai|github\.com\/(?:openai\/openai-go|sashabaranov\/go-openai))(?:$|[./:\\])/,
    api:/^(?:(?:[\w-]+\.)?api\.openai\.com|[\w.{}$-]+\.openai\.azure\.com)$/},
  {key:'xai',name:'Grok',by:'xAI',color:0x6a2fd6,named:/xai|grok/i,
    sdk:/^(?:xai_sdk|langchain_xai|@ai-sdk\/xai|@langchain\/xai)(?:$|[./:\\])/,api:/^(?:[\w-]+\.)?api\.x\.ai$/},
  {key:'anthropic',name:'Anthropic',by:'Anthropic',color:0xe9c98f,open:true,swift:/^(?:SwiftAnthropic|AnthropicSwiftSDK|Anthropic)$/,named:/anthropic|claude/i,
    sdk:/^(?:anthropic|Anthropic|com\.anthropic|claude_agent_sdk|langchain_anthropic|@anthropic-ai\/(?:sdk|claude-agent-sdk|claude-code|vertex-sdk|bedrock-sdk)|@ai-sdk\/anthropic|@langchain\/anthropic|github\.com\/anthropics\/anthropic-sdk-go)(?:$|[./:\\])/,
    api:/^api\.anthropic\.com$/},
  {key:'google',name:'Google AI',by:'Google',color:0x7fd1ff,soft:true,swift:/^(?:GoogleGenerativeAI|FirebaseAI|FirebaseVertexAI)$/,named:/gemini|google|vertex/i,
    sdk:/^(?:google\.(?:generativeai|genai)|vertexai|langchain_google_(?:genai|vertexai)|@google\/(?:genai|generative-ai)|@google-cloud\/vertexai|@ai-sdk\/google(?:-vertex)?)(?:$|[./:\\])/,
    api:/^(?:generativelanguage|[\w{}$-]*aiplatform)\.googleapis\.com$/},
  {key:'ollama',name:'Ollama',by:'this computer',color:0xc7cdd6,soft:true,swift:/^(?:Ollama|OllamaKit)$/,named:/ollama/i,sdk:/^(?:ollama|langchain_ollama|ollama-ai-provider)(?:$|[./:\\])/,api:/^(?:localhost|127\.0\.0\.1|ollama):11434$/},
  // An OpenAI or Anthropic client pointed at an address that none of the others own.
  {key:'other',name:'Another model server',by:'an address in the code',color:0xff9fd0,open:true,named:/litellm|openrouter|vllm|groq|deepseek|together|fireworks|mistral|lm_?studio|proxy|gateway|local/i,sdk:/^@ai-sdk\/openai-compatible$/}
];
const providerOf=key=>providers.find(p=>p.key===key);
// Libraries that pick the provider from a prefix on the model's name.
const routers=/^(?:litellm|pydantic_ai|instructor|crewai|aisuite|dspy|langchain\.chat_models)(?:$|[./])/;
const prefixes={openai:'openai',azure:'openai',xai:'xai',anthropic:'anthropic',bedrock:'bedrock',bedrock_converse:'bedrock',gemini:'google',vertex_ai:'google',google_genai:'google',ollama:'ollama',ollama_chat:'ollama'};
// Who makes a model, by its name. Bedrock's names carry the maker in front.
const makers=[['openai',/^(?:gpt|chatgpt|o\d|text-embedding-(?:3|ada)|dall-e|whisper|tts|sora|codex)/],['xai',/^grok/],['anthropic',/^claude/],['google',/^(?:gemini|text-embedding-00)/],['bedrock',/^(?:titan|nova)/]];
const vendorId=/^(?:(?:us|eu|ap|apac|global)\.)?(?:anthropic|amazon|meta|mistral|cohere|ai21|deepseek|qwen|openai)\./;
const makerOf=id=>vendorId.test(id)?'bedrock':makers.find(m=>m[1].test(id))?.[0]||null;
const serves=(key,id)=>{const by=makerOf(id);return ['other','ollama'].includes(key)||!by||by===key||key==='bedrock'&&by==='anthropic'&&!/^claude-\w+-latest/.test(id)||key==='google'&&by==='anthropic'};
const requestCall=/\b(?:fetch|axios(?:\.\w+)?|got(?:\.\w+)?|ky(?:\.\w+)?|urlopen|requests\.\w+|httpx\.\w+|https?\.(?:get|post|request|Get|Post|NewRequest\w*)|\w*(?:[Cc]lient|[Ss]ession|http)\w*\.(?:post|get|stream|request|send\w*|PostAsync|SendAsync|PostAsJsonAsync|do|Do)|reqwest::[\w:]+|curl_init|Net::HTTP[\w.:]*|Faraday\.\w+|HTTPS?Connection|Request(?:\.Builder)?|HttpRequest\.newBuilder|XMLHttpRequest|WebSocket|EventSource|URLRequest|AF\.(?:request|upload|download|streamRequest)|(?:URLSession\.shared|\w*[Ss]ession)\.(?:data|bytes|upload|download|\w+Task\w*))\s*\(|^[^\n]*\bcurl\s/m;
const hostAt=/["'`](https?:\/\/|wss:\/\/)?([\w.{}$-]+(?::\d+)?)(?=[\/"'`])/g;
const hostKey=host=>providers.find(p=>p.api?.test(host))?.key;

// The text between a bracket and the one that closes it.
function insideOf(text,open,most=2400){
  let deep=0,quote='';
  for(let i=open;i<Math.min(text.length,open+most);i++){
    const c=text[i];
    if(quote){if(c==='\\')i++;else if(c===quote)quote='';continue}
    if(c==='"'||c==="'"||c==='`')quote=c;
    else if('([{'.includes(c))deep++;
    else if(')]}'.includes(c)&&!--deep)return text.slice(open+1,i)
  }
  return text.slice(open+1,open+most)
}
// What a client is given as its address: an expression, or the bare name when
// JavaScript shortens "baseURL: baseURL".
function addressIn(text){
  const m=/\b(?:\w*base_?url|\w*api_?base|BaseURL|WithBaseURL|endpoint)\b["']?\s*(?::=|[:=(])\s*/i.exec(text);
  if(!m){const bare=/[{,]\s*(baseURL)\s*(?=[,}]|$)/.exec(text);return bare?bare[1]:''}
  let deep=0,quote='',i=m.index+m[0].length;const from=i;
  for(;i<text.length&&i<from+300;i++){
    const c=text[i];
    if(quote){if(c==='\\')i++;else if(c===quote)quote='';continue}
    if(c==='"'||c==="'"||c==='`')quote=c;
    else if('([{'.includes(c))deep++;
    else if(')]}'.includes(c)){if(!deep)break;deep--}
    else if(!deep&&(c===','||c===';'||c==='\n'))break
  }
  return text.slice(from,i)
}
const plainWord=w=>w.toLowerCase().replace(/_/g,'');
const dullWord=/^(?:self|this|settings?|config|options?|getenv|environ|process|env|https?|string|str|none|null|true|false|return|const|import|from|public|static|final|base|host|url)$/i;
const wordsIn=text=>(text.match(/[A-Za-z_]\w{2,}/g)||[]).filter(w=>!dullWord.test(w));

// What one file shows about model providers. Comments and docstrings don't count.
//   reach   calls it makes       hosts  addresses it names      lent  client types only
//   routed  "provider/model"     could  a way to a provider that a setting turns on
const providerWord=/openai|x\.ai|xai|grok|anthropic|claude|bedrock|litellm|\.converse|generativeai|genai|firebaseai|vertex|11434|ollama|base_?url|api_?base|pydantic_ai|crewai/i;
function providerFacts(path,text,facts){
  const out={reach:[],hosts:[],lent:[],routed:[],could:[],router:0};
  if(!providerWord.test(text))return out;
  const code=codeOnly(path,text),line=i=>code.slice(0,Math.max(0,i)).split('\n').length,script=/\.(?:py|[cm]?[jt]sx?|vue|svelte|astro)$/i.test(path);
  const add=(key,index,more)=>{if(!out.reach.some(r=>key&&r.key===key&&!!r.soft===!!more?.soft))out.reach.push({key,line:line(index),...more})};
  // Each library it imports, with the name it goes by here.
  const libs=[];
  if(facts.swift)for(const spec of facts.swift.modules){
    const p=providers.find(p=>p.swift?.test(spec));
    if(p)libs.push({p,spec,sure:true,at:code.search(new RegExp('\\bimport\\s+(?:\\w+\\s+)?'+spec+'\\b'))})
  }else if(script)for(const [name,{spec,member}] of facts.imports){
    const full=/\.py$/i.test(path)&&member?spec+'.'+member:spec,p=providers.find(p=>p.sdk?.test(spec)||p.sdk?.test(full));
    const at=code.search(new RegExp('\\b(?:from|import|require)\\b[^\\n]*'+spec.replace(/[^\w]/g,'\\$&')));
    if(at<0&&!code.includes("'"+spec+"'")&&!code.includes('"'+spec+'"'))continue;
    if(p)libs.push({p,name,member:member||'',spec,at});
    if(routers.test(spec)||/\.[cm]?[jt]sx?$/.test(path)&&spec==='ai')out.router||=line(at)
  }else for(const m of code.matchAll(/^\s*(?:import|using|use)\s+(?:static\s+)?([\w.:\\]+)|^\s*require\s+["']([\w\/-]+)["']|"(github\.com\/[\w.\/-]+)"/gm)){
    const spec=m[1]||m[2]||m[3],p=providers.find(p=>p.sdk?.test(spec));
    if(p&&!libs.some(l=>l.p===p))libs.push({p,spec,at:m.index})
  }
  // Where a client goes: its own provider, unless it is given another address.
  const aim=(p,callee,args,whole)=>{
    if(/Bedrock/i.test(callee))return {key:'bedrock'};
    if(/Vertex/i.test(callee))return {key:'google'};
    if(!p.open||/Azure/.test(callee))return {key:p.key};
    let to=addressIn(args);
    if(!to&&(whole||/(?:^|[,{]\s*)(?:\*\*|\.\.\.)?[A-Za-z_]\w*\s*(?:[,}]|$)/.test(args)))to=addressIn(code);
    if(!to)return {key:p.key};
    for(const m of to.matchAll(hostAt)){const key=hostKey(m[2]);if(key)return {key};if(m[1])return {key:'other'}}
    return {ask:wordsIn(to),or:p.key}
  };
  for(const {p,name,member,spec,at,sure} of libs){
    if(!name){const t=aim(p,'','',true);add(t.key,at,{...t,...(p.soft&&!sure?{soft:true}:{})});continue}
    let called=false;
    if(!/\btypes\b|_exceptions|\/(?:resources|helpers|error)/.test(spec))for(const m of code.matchAll(new RegExp('(\\b(?:class|def|function|type|interface)\\s+)?(?<![\\w$.])'+name.replace(/\$/g,'\\$&')+'((?:\\s*\\.\\s*\\w+)*)\\s*(?:<[^<>()]*>\\s*)?\\(','g'))){
      const callee=(member&&member!=='default'?member:name)+(m[2]||'');
      if(m[1]||/(?:Error|Exception|Timeout|Params?|Omit|NotGiven|toFile)$/.test(callee))continue;
      const t=aim(p,callee+' '+spec,insideOf(code,m.index+m[0].length-1),false);
      called=true;add(t.key,m.index,{...t,...(p.soft&&t.key===p.key?{soft:true}:{})})
    }
    if(!called&&!out.lent.includes(p.key))out.lent.push(p.key)
  }
  const rock=/["'`](?:https?:\/\/)?bedrock-runtime|\b(?:BedrockRuntimeClient|ChatBedrock\w*|AnthropicBedrock\w*)\s*\(|@ai-sdk\/amazon-bedrock["']|\bbedrockruntime\.New/.exec(code),talk=/\bBedrockRuntime|\.converse(?:_stream)?\(/.exec(code);
  if(rock)add('bedrock',rock.index);else if(talk)add('bedrock',talk.index,{soft:true});
  // Addresses written out. With a request in the same file, that is a call.
  const asks=requestCall.test(code);
  for(const m of code.matchAll(hostAt)){
    const key=hostKey(m[2]);if(!key&&!m[1])continue;
    const from=code.lastIndexOf('\n',m.index)+1,names=m.index-from<300?wordsIn(code.slice(from,m.index)):[];
    if(key&&asks)add(key,m.index,providerOf(key).soft?{soft:true}:{});
    for(const name of names)if(key||/url|base|host|endpoint/i.test(name))out.hosts.push({name,key:key||'other',line:line(m.index)})
  }
  for(const m of code.matchAll(/["'`](openai|azure|xai|anthropic|bedrock(?:_converse)?|gemini|vertex_ai|google_genai|ollama(?:_chat)?)[\/:]([\w.\-:\/]*\w)["'`]/g)){
    const id=m[2].split('/').pop();
    if(makerOf(id)||/\d/.test(id)&&/^ollama/.test(m[1]))out.routed.push({key:prefixes[m[1]],id,line:line(m.index),job:/[\w\]]["']?\s*(?::[^="'`\n]*)?[:=]\s*(?:[\w.]+\(\s*)?$/.test(code.slice(Math.max(0,m.index-90),m.index))})
  }
  if(out.router){
    for(const m of code.matchAll(/\bmodel(?:_name)?["']?\s*[=:]\s*["'`]([\w.\-]+)["'`]/g)){const key=makerOf(m[1]);if(key&&key!=='bedrock')out.routed.push({key,id:m[1],line:line(m.index),job:true})}
    for(const m of code.matchAll(/["'`](openai|xai|anthropic)\/(?:\$?\{|["'`]\s*[+%])/g))if(!out.could.some(c=>c.key===prefixes[m[1]]))out.could.push({key:prefixes[m[1]],line:line(m.index)})
  }
  return out
}
// Which providers a project reaches, and from which files and lines.
function providersIn(files,facts,home){
  const reach=new Map(),firm=new Set(),could=new Map(),hosts=new Map(),open=[...facts].filter(([,f])=>!f.side&&f.ai);
  const add=(key,path,line,soft)=>{if(!reach.has(key))reach.set(key,new Map());const g=reach.get(key);if(!g.has(path))g.set(path,line);if(!soft)firm.add(key)};
  for(const [path,f] of open)for(const h of f.ai.hosts){const w=plainWord(h.name);if(!hosts.has(w))hosts.set(w,{...h,path})}
  const ask=r=>{
    for(const w of [...r.ask].reverse()){const hit=hosts.get(plainWord(w));if(hit)return hit.key}
    for(const w of r.ask){const p=providers.find(p=>p.named.test(w));if(p)return p.key}
    return r.or
  };
  for(const [path,f] of open)for(const r of f.ai.reach)if(home(path)<0||!r.soft)add(r.key||ask(r),path,r.line,r.soft);
  // An address kept in one file and used by a request in another.
  for(const h of hosts.values())if(h.key!=='other')for(const [path,f] of facts){
    if(f.side||path===h.path||reach.get(h.key)?.has(path)||![...f.defs.values()].some(d=>d.has(h.name)||[...d].some(n=>n.endsWith('.'+h.name))))continue;
    const code=codeOnly(path,files.get(path).text);
    if(requestCall.test(code))add(h.key,path,code.slice(0,Math.max(0,code.indexOf(h.name))).split('\n').length,providerOf(h.key).soft)
  }
  const through=open.filter(([path,f])=>f.ai.router&&home(path)<0);
  if(through.length)for(const [path,f] of open){
    for(const r of f.ai.routed){if(f.ai.router)add(r.key,path,r.line,false);else if(r.job)for(const [p,g] of through)add(r.key,p,g.ai.router,false)}
    for(const c of f.ai.could)(could.get(c.key)||could.set(c.key,[]).get(c.key)).push({path,line:c.line})
  }
  return {reach,firm,could}
}

// ---------- Places ----------
// The first provider in use lies straight off the tip of the main island. The
// others take open water beside it, each with a clear line for its bridge. An
// island keeps its place for the session, even if the last call is removed.
const berth={deep:38,reach:47},bedLength=n=>36+Math.max(1,Math.ceil(n/2))*34;
const bedSpot=(b,u,v)=>{const c=Math.cos(b.turn),s=Math.sin(b.turn);return [b.x+u*c-v*s,b.z+u*s+v*c]};
const bedMiddle=b=>bedSpot(b,b.length/2,0);
// The ground an island covers, as [x1, x2, z1, z2].
const bedBox=b=>{const p=[[0,-1],[0,1],[1,-1],[1,1]].map(([u,v])=>bedSpot(b,u*b.length,v*b.deep));return [Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]};
// Distance from a place to an island's road, less half its width.
const bedGap=(b,p)=>toLine(p,bedSpot(b,b.length*.28,0),bedSpot(b,b.length*.72,0))-Math.max(b.deep,b.length*.3)*1.12;
function seatProviders(world,links){
  const beds=world.beds??=new Map(),main=world.islands[0],llms=links?.llms||[];
  for(const l of llms)for(const m of l.models)if(m.roles.size&&!world.plots.has(m.key))world.plots.set(m.key,{key:m.key,at:l.key,kind:m.kind});
  const [tipX,tipZ]=main.at(main.plan.maxX,0),from=main.plan.blocks.at(-1).right-2,a=main.at(from,0);
  const keys=llms.map(l=>l.key),plotsOf=key=>[...world.plots.values()].filter(p=>p.at===key);
  const fresh=keys.filter(key=>!beds.has(key)),make=(key,spot)=>beds.set(key,{key,from,a,turn:0,deep:key==='bedrock'&&spot.first?46:berth.deep,length:bedLength(plotsOf(key).length),...spot});
  if(!keys.length)return;
  if(!beds.size){
    const x=tipX+98,z=tipZ+Math.tan(heading(main.plan,main.plan.maxX))*98-16;
    make(fresh.shift(),{x,z,first:true,turnOut:Math.atan2(z-a[1],x-a[0])})
  }
  if(fresh.length)openWater(world,fresh.length,bedLength(Math.max(...fresh.map(k=>plotsOf(k).length)))).forEach((spot,i)=>make(fresh[i],spot));
  for(const key of keys){
    const b=beds.get(key),plots=plotsOf(key);
    if(!b.bridged){
      b.bridged=true;b.land=landOn(main,a,bedSpot(b,3,0),b.first&&main.plan.maxX-from+9);
      // A terminal in the way of a new bridge moves.
      for(const [k,p] of world.ports||[])if(toLine([p.x,p.z],a,[b.x,b.z])<p.R+14)world.ports.delete(k)
    }
    if(!plots.length)continue;
    const tall={opus:0,fable:0,other:1,sonnet:2,embed:3,haiku:4},cols=Math.ceil(plots.length/2);
    plots.sort((p,q)=>tall[p.kind]-tall[q.kind]||p.key.localeCompare(q.key));
    b.length=bedLength(plots.length);
    // Landmarks stand off the road by turns, not in facing pairs.
    plots.forEach((p,i)=>{
      const col=i%cols,deep=b.deep/46;p.lane=i<cols?-1:1;p.u=29+col*34+(p.lane>0?9:0);p.v=p.lane*(20+(col%2)*3)*Math.max(.9,deep);
      [p.x,p.z]=bedSpot(b,p.u,p.v);p.road=bedSpot(b,p.u,0);p.stop=bedSpot(b,p.u,p.v-p.lane*11.5)
    })
  }
}
// How far a road runs on land before it meets the water.
function landOn(main,a,b,known){
  if(known)return known;
  const ring=[...coasts(main.plan,-1),...coasts(main.plan,1).reverse()].map(p=>main.at(...p)),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  let far=0;for(let d=0;d<L;d+=3)if(inside([a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L],ring))far=d;
  return Math.min(far+9,L*.55)
}
// Open water for a number of islands at once, each with a clear line for its
// bridge. They are chosen together, so that none shuts another one in.
function openWater(world,count,length){
  const main=world.islands[0],R=berth.reach,half=length/2,taken=[...world.beds.values()],a=taken[0].a,[tipX,tipZ]=main.at(main.plan.maxX,0);
  const rings=world.islands.map(isle=>dense([...coasts(isle.plan,-1),...coasts(isle.plan,1).reverse()].map(p=>isle.at(...p)),12));
  const lines=[...world.spans.values()].filter(s=>s.a&&s.b).map(s=>[s.a,s.b]);
  for(const d of world.docks.values())if(d.a)lines.push([d.a,[d.a[0]+d.out[0]*28,d.a[1]+d.out[1]*28]]);
  const gates=gatesOf(world),shore=gates.find(g=>g.side>0)?.b[1]??Infinity;for(const o of [...gates,...world.necks.values()])lines.push([o.a,o.b]);
  // The landmark and the boats near the tip.
  const spots=[[tipX+44,tipZ-62,18],[tipX+30,tipZ+46,18],[tipX+16,tipZ+58,9],[tipX+70,tipZ+92,9],[tipX+16,tipZ+26,9],[tipX+62,tipZ-22,9],...[...(world.ports?.values()||[])].map(p=>[p.x,p.z,p.R])];
  const next=bedMiddle(taken[0]),off=(p,ring,d)=>ring.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>=d);
  const spread=(s,t)=>Math.abs(Math.atan2(Math.sin(s-t),Math.cos(s-t))),road=c=>[-1,0,1].map(k=>[c.x+Math.cos(c.turn)*half*.44*k,c.z+Math.sin(c.turn)*half*.44*k]);
  let best=[];
  // Near the harbor first, then farther out with less room between the bridges.
  for(const [far,apart,gap] of [[1,.36,14],[1.5,.28,11],[2.2,.22,11],[3.2,.18,11]]){
    const cells=[],step=10+4*far;
    for(let x=tipX-40;x<=tipX+330*far;x+=step)for(let z=tipZ-200*far;z<=tipZ+270*far;z+=step){
      const c=[x,z],L=Math.hypot(x-a[0],z-a[1]),turn=Math.atan2(z-a[1],x-a[0]);
      if(L<half+70||Math.abs(turn)>1.5||z+R>shore+Math.max(0,x-main.box[1]-20)*.3-8||z-R<main.box[2]-110*far)continue;
      if(taken.some(o=>bedGap(o,c)<R+10||spread(o.turnOut,turn)<apart)||spots.some(([p,q,r])=>Math.hypot(p-x,q-z)<R+r)||lines.some(([p,q])=>toLine(c,p,q)<R+12)||rings.some(r=>inside(c,r)||!off(c,r,R+14)))continue;
      // Its bridge leaves the land once, and then stays clear of everything.
      const end=[x-Math.cos(turn)*half,z-Math.sin(turn)*half];let out=false,clear=toLine([tipX+44,tipZ-62],a,end)>24;
      for(let d=0;d<L-half&&clear;d+=7){
        const p=[a[0]+(end[0]-a[0])*d/(L-half),a[1]+(end[1]-a[1])*d/(L-half)],land=inside(p,rings[0]);
        if(!land&&d>20)out=true;
        clear=!(land&&out)&&!taken.some(o=>bedGap(o,p)<gap)&&!rings.slice(1).some(r=>inside(p,r)||!off(p,r,gap))&&!(out&&lines.some(([q,r])=>toLine(p,q,r)<12))
      }
      if(clear)cells.push({x,z,turn,end,price:Math.hypot(x-next[0],z-next[1])+.5*Math.hypot(x-tipX,z-tipZ)+(z<tipZ-30?70:0)})
    }
    cells.sort((p,q)=>p.price-q.price);
    const fits=(p,q)=>spread(p.turn,q.turn)>=apart&&Math.hypot(p.x-q.x,p.z-q.z)>=R*2+10&&[[p,q],[q,p]].every(([s,t])=>road(s).every(k=>toLine(k,a,t.end)>R+gap-4));
    let cost=Infinity,tries=0;
    const pick=(set,from,sum)=>{
      if(set.length>best.length||set.length===best.length&&sum<cost){best=[...set];cost=sum}
      if(set.length===count)return;
      for(let i=from;i<cells.length&&tries++<60000;i++){
        if(best.length===count&&sum+cells[i].price*(count-set.length)>=cost)break;
        if(set.every(s=>fits(s,cells[i])))pick([...set,cells[i]],i+1,sum+cells[i].price)
      }
    };
    pick([],0,0);
    if(best.length===count)break
  }
  // No room at all: a row farther out.
  while(best.length<count){const o=taken[0],u=o.length+R*(2.4*(best.length+1)+1),[x,z]=bedSpot(o,u,0);best.push({x:x+half,z,turn:0,end:[x,z],out:Math.atan2(z-a[1],x-a[0])})}
  return best.map(c=>({x:c.end[0],z:c.end[1],turn:c.turn,turnOut:c.out??c.turn}))
}

// ---------- Drawing ----------
// Base colors, from the water up, and the top.
const shores={
  rock:[[0x3c4552,0x525d6a],[0x4a5461,0x606b78],[0x56616e,0x7a8490]],
  openai:[[0x49564f,0x5f6f66],[0x5c6b62,0x74877b],[0x6d7f74,0x86ab7c]],
  xai:[[0x16181d,0x22252b],[0x1d2026,0x2a2e35],[0x262a31,0x3a3f48]],
  anthropic:[[0x7a4630,0x8f573d],[0x9a5c40,0xb27455],[0xb06c4b,0xddb995]]
};
// What stands on an island. Each stays within ten units of its middle.
const campuses={
  // White halls in a ring around a pond, with planted roofs.
  openai(m,lit){
    const p=Array.from({length:5},(_,i)=>{const a=i*Math.PI*.4+.2;return [Math.cos(a)*8.4,Math.sin(a)*8.4]});
    m.drum(0,.1,0,5,.25,0x6fb7c4,5,18);m.drum(0,.35,0,1.1,.5,0xdfe7e2,1.1,10);
    p.forEach((a,i)=>between(m,a,p[(i+1)%5],L=>{
      const h=4.2+(i%3)*1.1;
      m.box(L/2,.1,0,L+1.9,h,3.4,0xe8eee9,0xe8eee9);m.box(L/2,h+.1,0,L+1.3,.35,2.9,0x4c9a77,0x5fb287);
      for(const s of [-1,1])for(let y=1;y<h-.6;y+=1.35)windowBand(m,lit,L/2,y,s*1.72,L-.6,.75,.1)
    }));
    for(const [x,z] of [[3.1,1.6],[-2.8,2.4],[-1.4,-3.2],[2.3,-2.5]])tree(m,x,z,1.15,true,.3)
  },
  // Black halls in rows, and a tall slab with strips of light.
  xai(m,lit){
    for(let i=0;i<4;i++)for(const s of [-1,1]){const x=-7.2+i*3.5;m.box(x,.1,s*6.4,2.7,2.6,5.4,0x14161a,0x23262c);windowBand(m,lit,x,1.7,s*3.66,2.2,.22,.1,0xdfeaff);m.box(x,2.7,s*6.4,1.5,.5,3.6,0x2f343c,0x474d57)}
    m.box(7.2,.1,0,4.6,13,8.6,0x0f1115,0x1d2026);
    for(const x of [4.84,9.56])for(let i=0;i<5;i++)m.as(lit?MAT.lamp:MAT.plain,()=>m.box(x,1.6+i*2.3,(i%2?-1:1)*.9,.12,.34,5.6,lit?0xf2f6ff:0x7f8791));
    for(const z of [-4.36,4.36])for(let i=0;i<5;i++)m.as(lit?MAT.lamp:MAT.plain,()=>m.box(7.2+(i%2?-.4:.4),1.6+i*2.3,z,3,.34,.12,lit?0xf2f6ff:0x7f8791))
  },
  // Clay terraces with arches, and a small open pavilion on top.
  anthropic(m,lit){
    let y=.1;for(const [r,h,n] of [[9.6,3,14],[7.3,2.8,11],[5,2.6,8]]){
      m.drum(0,y,0,r,h,0xc9714f,r,20);m.drum(0,y+h,0,r+.25,.35,0xf1e2cb,r+.25,20);
      for(let i=0;i<n;i++){const a=i*2*Math.PI/n+.1,start=m.n;windowBand(m,lit,0,.35,0,.12,h*.42,1.05);m.drum(0,.35+h*.42,0,.53,.01,lit?0xffd9a0:0x4a2c22,.3,8);m.turn(start,Math.cos(a)*(r+.02),Math.sin(a)*(r+.02),a);for(let k=start;k<m.n;k+=STRIDE)m.raw[k+1]+=y}
      y+=h+.35
    }
    for(let i=0;i<6;i++){const a=i*Math.PI/3;m.drum(Math.cos(a)*2.6,y,Math.sin(a)*2.6,.24,2.4,0xf1e2cb,.24,6)}
    m.drum(0,y+2.4,0,3.2,1.5,0xc9714f,.5,12)
  }
};
function windowBand(m,lit,x,y,z,w,h,d,tint=0xffe2a8){m.as(lit?MAT.lamp:MAT.plain,()=>m.box(x,y,z,w,h,d,lit?tint:0x27343b))}
// Each bridge and each island is a piece of its own. Both rise with the first call.
function putProviders(put,world,fix){
  for(const t of fix.trunks||[]){
    const band={openai:0x1c8f78,xai:0xdfe5ea,anthropic:0xe3b98c}[t.llm.key];
    put(t.key,[t.a,t.b,t.width,t.rise,t.land,band],m=>trunkMesh(m,{...t,band}),{built:t})
  }
  for(const b of fix.beds||[]){
    const t=(fix.trunks||[]).find(t=>t.llm.key===b.key),items=fix.models.filter(p=>p.at===b.key);
    put('island '+b.key,[b.x,b.z,b.turn,b.length,b.deep,t?.width,lowOf(world),items.map(p=>[p.key,p.u,p.v,p.model.kind,p.model.major,p.model.roles.size])],m=>bedMesh(m,world,b,t,items),{built:b})
  }
}
// Layered shore with the provider's models standing along the road.
function bedMesh(m,world,bed,trunk,items){
  const {length,deep}=bed,start=m.n,cx=length/2,own=campuses[bed.key],size=trunk||!own?1:.74,rand=randomStream(7331);
  const outline=k=>Array.from({length:18},(_,i)=>{const t=i*Math.PI/9,wob=1+.09*Math.sin(i*2.7)+.05*Math.sin(i*1.3+1);return [cx+Math.cos(t)*length*.54*k*wob*size,Math.sin(t)*deep*k*wob*size]});
  const layer=(k,y,h,[tint,cap])=>{
    const p=outline(k);
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];
      m.quad([a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]],[b[0],y,b[1]],tint,.74+.26*Math.max(0,Math.sin((i+.5)*Math.PI/9)));
      m.tri([cx,y+h,0],[a[0],y+h,a[1]],[b[0],y+h,b[1]],cap)}
  };
  const look=shores[bed.key]||shores.rock;layer(1.12,-2.1,.75,look[0]);layer(1.06,-1.4,.8,look[1]);layer(1,-.62,.82,look[2]);
  if(!own)for(let i=0;i<64;i++){
    // Basalt columns around the far edge.
    const t=Math.PI*(1.02+.96*rand())+(i%5===0?Math.PI*.55:0),k=.83+rand()*.15;
    const px=cx+Math.cos(t)*length*.54*k,pz=Math.sin(t)*deep*k;
    if(Math.abs(pz)<(trunk?.width||8)*.5+3)continue;
    m.drum(px,.1,pz,1.9+rand()*1.5,2+rand()*(pz<0?9:3.4),[0x4b5562,0x5c6673,0x6b7480][i%3],undefined,6)
  }
  if(trunk)m.box((own?length-22:length*.94)/2+.5,.16,0,own?length-22:length*.9,.12,trunk.width*.62,0x3f4955,0x4e5966);
  for(const p of items){
    m.box(p.u,.2,p.v*.5,3.4,.13,Math.abs(p.v),0xb4a58a,0xd9b678);
    const from=m.n,k=landmarkScale(world),wide=Math.max(k,.62)*(own?.86:1);shifted(m,p.u,p.v,()=>monument(m,p.model));
    for(let i=from;i<m.n;i+=STRIDE){m.raw[i]=p.u+(m.raw[i]-p.u)*wide;m.raw[i+1]*=k;m.raw[i+2]=p.v+(m.raw[i+2]-p.v)*wide}
  }
  m.turn(start,bed.x,bed.z,bed.turn);
  if(!own)return;
  // The campus and its name keep facing the harbor, whichever way the road came.
  const low=Math.min(1,lowOf(world)/17),[x,z]=trunk?bedSpot(bed,length-11,0):bedMiddle(bed),from=m.n,big=trunk?.82:1.35;
  own(m,!!trunk);for(let i=from;i<m.n;i+=STRIDE)m.raw[i+1]*=low;
  m.turn(from,x,z,0,big,big);
  const text=providerOf(bed.key).name.toUpperCase(),s=.55*Math.max(.7,low),sign=m.n,wide=text.length*6*s;
  m.box(0,.1,-.4,wide+1.6,.5,1.4,0x3a4148,0x555d66);lettering(m,text,0,.6+7*s,0,s,trunk?0xfff0d0:0xe4e7ea,1,trunk?MAT.lamp:MAT.plain);
  const [u,v]=bedMiddle(bed);m.turn(sign,u-4,v+deep*size*.8,.3)
}
if(typeof module!=='undefined'&&module.exports)module.exports={providers,providerFacts,providersIn,providerOf,makerOf,serves,vendorId};
