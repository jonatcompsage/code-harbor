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
// True when a called address could be this endpoint. Either one may carry a base
// path that the other leaves out.
function sameCall(route,call){
  const n=Math.min(route.length,call.length);if(!n||Math.abs(route.length-call.length)>2)return false;
  let named=0;
  for(let i=1;i<=n;i++){const a=route[route.length-i],b=call[call.length-i];if(a==='{}'||b==='{}')continue;if(a!==b)return false;named++}
  return named>0
}
// The text of an endpoint: from its route to the next one, or to the end of its function.
function routeText(text,line,next){
  let at=0;for(let i=1;i<line;i++){at=text.indexOf('\n',at)+1;if(!at)return ''}
  let end=text.length;if(next>line){end=at;for(let i=line;i<next;i++){const j=text.indexOf('\n',end);if(j<0){end=text.length;break}end=j+1}}
  const body=text.slice(at,Math.min(end,at+7000)),stop=/\n(?:async def |def )[^\n]*[\s\S]*?\n(?=\S)(?![)\]])/.exec(body);
  return stop?body.slice(0,stop.index+stop[0].length):body
}
const verbAt=/\b(?:method\s*:\s*["'`](\w+)|(?:api|http|client|axios|request|ky)?\.?(get|post|put|patch|delete|del)(?:Json|JSON|Form)?\s*(?:<[^>()]*>)?\()/i;
function weigh(api,files,facts,slowAt){
  const byFile=new Map(),asks=e=>/^(?:POST|PUT|ANY)$/.test(e.method)||/search|similar|ask|answer|chat/i.test(e.url);for(const e of api.endpoints){if(!byFile.has(e.path))byFile.set(e.path,[]);byFile.get(e.path).push(e.line)}
  const first=(list,text)=>{for(const [test,why] of list)if(test.test(text))return why;return ''};
  for(const e of api.endpoints){
    const next=byFile.get(e.path).filter(l=>l>e.line).sort((a,b)=>a-b)[0]??0,body=routeText(files.get(e.path)?.text||'',e.line,next),own=segments(e.url).filter(s=>s!=='{}').slice(-2),last=own.at(-1)||'';
    const big=first(loadSigns.big,body)||(bigWords.test(last)?'its address says "'+last+'"':''),slow=asks(e)&&slowAt?.(e)||first(loadSigns.slow,body)||(slowWords.test(last)?'its address says "'+last+'"':'');
    const push=e.stream&&!/application\/(?:zip|pdf|octet-stream)|Content-Disposition/i.test(body)?first(loadSigns.push,body)||'a streamed answer':/webhook/i.test(e.url)?'a webhook':'';
    e.load=push?'train':big?slow?'trailer':'truck':slow?'bus':e.method==='GET'||e.method==='HEAD'?'car':'van';
    e.why=push||[big,slow].filter(Boolean).join(', and ');e.uses=0
  }
  // Share out the places that call this API.
  const routes=api.endpoints.map(e=>[e,segments(e.url)]);
  for(const [path] of api.callers){
    const lines=(files.get(path)?.text||'').split('\n');
    for(const c of facts.get(path)?.calls||[]){
      const call=segments(c.url),hits=routes.filter(([,r])=>sameCall(r,call));if(!hits.length)continue;
      const near=lines.slice(Math.max(0,c.line-2),c.line+3).join('\n'),m=verbAt.exec(near),verb=(m?.[1]||m?.[2]||'get').toUpperCase().replace(/^DEL$/,'DELETE');
      const exact=hits.filter(([e])=>e.method===verb),use=exact.length?exact:hits,full=Math.max(...use.map(([,r])=>r.length===call.length?1:0)),best=use.filter(([,r])=>!full||r.length===call.length);
      const often=/\b(?:refetchInterval|setInterval|useInterval|pollingInterval)\b/.test(lines.slice(Math.max(0,c.line-4),c.line+8).join('\n'))?3:1;
      for(const [e] of best)e.uses+=often/best.length
    }
  }
  const load={train:0,trailer:0,truck:0,bus:0,van:0,car:0};
  for(const e of api.endpoints)load[e.load]+=.35+e.uses;
  return load
}
if(typeof module!=='undefined'&&module.exports)module.exports={weigh,loads,sameCall,segments};
