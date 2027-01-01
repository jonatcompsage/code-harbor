'use strict';
// How heavy an API is to call, read from the code: how much each endpoint moves,
// how long it takes and how many places call it. Nothing is measured, so these
// are estimates, and the panel gives the reason for each one.
const loadSigns={
  push:[[/EventSourceResponse|text\/event-stream|SseEmitter|ServerSentEvent/,'server-sent events'],[/WebSocketResponse|websocket\.accept|\bUpgrader\b|upgrader\.Upgrade|acceptWebSocket|\bws\.on\(/,'a WebSocket'],[/socket\.emit|io\.emit|\bMapHub\b|ActionCable/,'a live socket'],[/long[_-]?poll|wait_for_notif|\.notifies\(/i,'waiting for a notification']],
  // Files, whole sets of records, and anything sent in bulk.
  big:[[/\bUploadFile\b|\bmultipart\b|\bmulter\b|request\.files|\bbusboy\b|\bformidable\b|MultipartFile|IFormFile|\bFormFile\(|ParseMultipartForm|\.formData\(\)/,'takes a file'],[/\bFileResponse\b|\bsend_?file\b|\.download\(|Content-Disposition|application\/(?:zip|pdf|octet-stream|gzip|x-tar)|text\/csv|image\/(?:png|jpeg|webp)|\bcreateReadStream\b|ServeFile\(/i,'sends a file'],[/\b(?:limit|page_size|per_page|take)\b[^\n]{0,60}?\b(?:[1-9]\d{3,})\b/i,'sends up to thousands of records']],
  slow:[[/\btime\.sleep\(|asyncio\.sleep\(|\bsubprocess\b|child_process|execFile|\bspawn\(/,'waits for another program'],[/\btimeout\s*[=:]\s*(?:[3-9]\d|\d{3,})\b/i,'allows a long wait']]
};
const bigWords=/^(?:exports?|downloads?|uploads?|imports?|bulk|batch(?:es)?|archives?|backups?|dumps?|zip|pdf|csv|images?|media|videos?|audio|blobs?|binary|raw|all|datasets?|snapshot)$/i;
const slowWords=/^(?:generate|regenerate|summari[sz]e|extract|ingest|analy[sz]e|process|render|rebuild|refresh|reindex|train|transcribe|translate|complete|completions|synthesi[sz]e|embed|embeddings|evaluate)$/i;
const pushWords=/^(?:events?|streams?|live|subscribe|subscriptions|notifications?|webhooks?|ws|sse|socket)$/i;
// What crosses the bridge for each kind of call.
const loads={
  train:{name:'Train',text:'pushes updates as they happen'},
  trailer:{name:'Tractor trailer',text:'a big call that takes a while'},
  truck:{name:'Truck',text:'a big call'},
  bus:{name:'Bus',text:'a small call that takes a while'},
  van:{name:'Van',text:'a small change'},
  car:{name:'Car',text:'a small read'}
};
const segments=url=>url.replace(/\$\{[^}]*\}/g,'{}').split('/').filter(Boolean).map(s=>/[{<:]/.test(s)?'{}':s.toLowerCase());
// How well a called address fits this endpoint, or 0. Either one may carry a base
// path that the other leaves out.
function sameCall(route,call){
  const n=Math.min(route.length,call.length);if(!n||Math.abs(route.length-call.length)>2)return 0;
  let named=0,same=0;
  for(let i=1;i<=n;i++){const a=route[route.length-i],b=call[call.length-i];if(a===b)same++;if(a==='{}'||b==='{}')continue;if(a!==b)return 0;named++}
  return named?same:0
}
// The text of an endpoint: from its route to the next one, or to the end of its function.
function routeText(text,line,next){
  let at=0;for(let i=1;i<line;i++){at=text.indexOf('\n',at)+1;if(!at)return ''}
  let end=text.length;if(next>line){end=at;for(let i=line;i<next;i++){const j=text.indexOf('\n',end);if(j<0){end=text.length;break}end=j+1}}
  const body=text.slice(at,Math.min(end,at+7000)),stop=/\n(?:async def |def )[^\n]*[\s\S]*?\n(?=\S)(?![)\]])/.exec(body);
  return stop?body.slice(0,stop.index+stop[0].length):body
}
// The statement around a line, up to eight lines each way.
function statementAt(lines,i){
  let a=i,b=i;const ends=l=>/[;]\s*$|^\s*$/.test(l||'');
  while(a>0&&i-a<8&&!ends(lines[a-1]))a--;
  while(b<lines.length-1&&b-i<8&&!ends(lines[b]))b++;
  return [lines.slice(a,i+1).join('\n'),lines.slice(i,b+1).join('\n')]
}
const methodIn=/\b(?:method\s*:\s*(?:["'`]|\.)|httpMethod\s*=\s*(?:"|\.))(\w+)/i,verbIn=/\b(get|post|put|patch|delete|del)\w*\s*(?:<[^()]*>)?\(/gi;
function verbOf(before,after){
  const named=methodIn.exec(after)||methodIn.exec(before);
  return (named?.[1]||[...before.matchAll(verbIn)].at(-1)?.[1]||'get').toUpperCase().replace(/^DEL$/,'DELETE')
}
// What the text of one endpoint says about its calls. It is kept with the facts
// of its file, which last as long as the file stays the same.
function signsAt(facts,text,line,next){
  const kept=facts.signs??=new Map(),key=line+'-'+next;
  if(!kept.has(key)){
    const body=routeText(text,line,next),first=list=>{for(const [test,why] of list)if(test.test(body))return why;return ''};
    kept.set(key,{big:first(loadSigns.big),slow:first(loadSigns.slow),push:first(loadSigns.push),file:/application\/(?:zip|pdf|octet-stream)|Content-Disposition/i.test(body)})
  }
  return kept.get(key)
}
// The verb of a call, and whether it repeats on a timer.
function callAt(facts,text,line){
  const kept=facts.callers??=new Map();
  if(!kept.has(line)){
    const [before,after]=statementAt(facts.rows??=text.split('\n'),line-1);
    kept.set(line,{verb:verbOf(before,after),often:/\b(?:refetchInterval|setInterval|useInterval|pollingInterval)\b/.test(before+after)?3:1})
  }
  return kept.get(line)
}
function weighApi(api,files,facts,slowAt){
  const byFile=new Map(),asks=e=>/^(?:POST|PUT|ANY)$/.test(e.method)||/search|similar|ask|answer|chat/i.test(e.url);for(const e of api.endpoints){if(!byFile.has(e.path))byFile.set(e.path,[]);byFile.get(e.path).push(e.line)}
  for(const e of api.endpoints){
    const next=byFile.get(e.path).filter(l=>l>e.line).sort((a,b)=>a-b)[0]??0,signs=signsAt(facts.get(e.path),files.get(e.path).text,e.line,next),own=segments(e.url).filter(s=>s!=='{}').slice(-2),last=own.at(-1)||'';
    const big=signs.big||(bigWords.test(last)?'its address says "'+last+'"':''),slow=asks(e)&&slowAt?.(e)||signs.slow||(slowWords.test(last)?'its address says "'+last+'"':'');
    const push=e.stream&&!signs.file?signs.push||'a streamed answer':/webhook/i.test(e.url)?'a webhook':'';
    e.load=push?'train':big?slow?'trailer':'truck':slow?'bus':e.method==='GET'||e.method==='HEAD'?'car':'van';
    e.why=push||[big,slow].filter(Boolean).join(', and ');e.uses=0
  }
  // Share out the places that call this API.
  const routes=api.endpoints.map(e=>[e,segments(e.url)]);
  for(const [path] of api.callers){
    const own=facts.get(path);
    for(const c of own?.calls||[]){
      const call=segments(c.url),fits=routes.map(([e,r])=>[e,r,sameCall(r,call)]).filter(f=>f[2]);if(!fits.length)continue;
      const {verb,often}=callAt(own,files.get(path).text,c.line);
      // The same verb first, then the closest address.
      const use=fits.some(([e])=>e.method===verb)?fits.filter(([e])=>e.method===verb):fits,top=Math.max(...use.map(f=>f[2]-(f[1].length===call.length?0:.5))),best=use.filter(f=>f[2]-(f[1].length===call.length?0:.5)===top);
      for(const [e] of best)e.uses+=often/best.length
    }
  }
  const load={train:0,trailer:0,truck:0,bus:0,van:0,car:0};
  for(const e of api.endpoints)load[e.load]+=.35+e.uses;
  return load
}
// Calls to a model provider. Prompts are big and answers take a while. Embeddings
// are quick, and a streamed answer rides the train.
const streamed=/\bstream\s*[=:]\s*(?:True|true)\b|\.(?:messages|responses|completions)\.stream\(|converse_stream|ConverseStream|invoke_model_with_response_stream|InvokeModelWithResponseStream|\b(?:streamText|astream|stream_text)\b/;
function weighModels(llm,files){
  const paths=new Set([...llm.gateways,...llm.callers]),load={train:0,trailer:0,truck:0,bus:0,van:0,car:0},embeds=llm.models.filter(m=>m.kind==='embed'&&m.roles.size).length,asks=llm.models.filter(m=>m.kind!=='embed'&&m.roles.size).length;
  const calls=Math.max(1,paths.size),quick=embeds?calls*embeds/Math.max(1,embeds+asks):0,slow=calls-quick;
  load.trailer=slow*.55;load.bus=slow*.45;load.van=quick;
  for(const p of paths)if(streamed.test(files.get(p)?.text||''))load.train++;
  return load
}
if(typeof module!=='undefined'&&module.exports)module.exports={weighApi,weighModels,loads,sameCall,segments};
