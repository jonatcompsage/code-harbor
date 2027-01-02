'use strict';
// The native window replaces the two panel openers when it starts.
let {hidePanel,closePanel,openFile,showFile,openPlace,showPlace,activity,dialog,searchFiles,count}=(()=>{
  // The view from before a building or a place was opened: closing it goes back
  // there, or to the whole city when that was a close look too.
  let viewBefore=null;
  function keepView(){viewBefore??=following?{}:{...cam,...transition?.to}}
  function goBack(was){
    if(was.dist>=Math.max(cam.dist,70))fly({az:was.az,el:was.el,dist:was.dist,target:[...was.target]});else home()
  }
  function hidePanel(){
    viewBefore=null;$('panel').hidden=true;$('map').classList.remove('with-panel');mode='';dirty=true
  }
  function closePanel(){
    const hadCut=cutaway,faded=fades(place),was=viewBefore;hidePanel();selected=hovered='';place=null;cutaway=false;
    if(hadCut||faded)rebuild();else{resetHighlight();pins()}
    if(was)goBack(was)
  }
  // A panel wears the color of the borough, service or language it is about.
  function panel(kind,heading,hue){
    $('panel').style.setProperty('--hue',hue==null?'var(--gold)':colorHex(hue));
    mode=kind;$('map').classList.add('with-panel');$('panel').hidden=false;
    $('heading').innerHTML=heading;dirty=true
  }
  function openFile(path,move=true,line=0){
    if(!lots.find(l=>l.path===path))return;
    const oldCut=cutaway||fades(place);cutaway=false;hovered='';place=null;selected=path;tab='code';jump=line;
    showFile();if(oldCut||lots.length>90)rebuild();else{resetHighlight();pins()}
    if(move){keepView();focusBuilding()}
  }
  function statusPill(state){return '<span class="status '+state+'">'+(state==='same'?'Unchanged':state[0].toUpperCase()+state.slice(1))+'</span>'}
  function syntax(s){
    let offset=0,out='';
    const tokens=/\/\/.*$|^\s*#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|class|return|function|export|import|from|async|await|if|for|in|of|else|while|try|catch|def|not|and|or|with|new|throw|true|false|null|this|public|static|case|switch|interface|type|fn|func|void)\b|\b\d+(?:\.\d+)?\b/g;
    for(let token of s.matchAll(tokens)){
      const t=token[0],kind=/^\s*(?:#|\/\/)/.test(t)?'com':/^['"]/.test(t)?'str':/^\d/.test(t)?'num':'kw';
      out+=esc(s.slice(offset,token.index))+'<span class="'+kind+'">'+esc(t)+'</span>';offset=token.index+t.length;
    }
    return out+esc(s.slice(offset))
  }
  function showFile(){
    const l=focusLot();if(!l)return;
    const before=prior(l.path),file=l.file||before;if(!file)return;
    const cov=coverageOf(file),style=file.style;
    const requests=active().requests?.get(l.path);
    const extra=(file.retired?' · retired':'')+(l.made?' · written by '+esc(l.made):'')+'</span><span id="requestCount"'+(requests!=null?'>'+requests+' requests':' hidden>');
    panel('file','<small>'+esc(dir(l.path))+'</small><h2>'+esc(short(l.path))+'</h2>',l.borough?.quarter?.color);
    const content=$('content');
    content.innerHTML='<div class="pad facts">'+statusPill(l.status==='absent'?'deleted':l.status)+'<span>'+file.count+' lines'+extra+'</span>'+(l.code&&l.file?'<span>'+(l.weight?.users?'used by '+count(l.weight.users,'file'):/\.swift$/i.test(l.path)?'no file found using it':'no file imports it')+'</span>':'')+(l.stack?'':'<span>~'+file.branches+' decisions</span>')+(l.code&&!file.retired&&madeOf(l.path,file)?'<span title="A guess from the words in the code">'+esc(madeOf(l.path,file))+'</span>':'')+(l.lang?'<span title="The year the language was first released, not the age of this file">'+l.lang.name+' · language from '+l.lang.year+'</span>':'')+(l.shop?'<span title="A guess from its name, what it uses and who calls it">'+l.shop.name+' · '+l.shop.means+'</span>':'')+(cov!=null?'<span>'+cov+'% coverage</span>':'')+(style&&!l.stack?'<span>'+style+' · inferred'+'</span>':'')+'</div>'+
      '<div class="pad facts"><button class="focusBtn" id="focus">'+icon('aim')+' Focus</button>'+(l.file&&!l.stack?'<button class="focusBtn" id="inside">'+icon('cube')+(cutaway?'Restore roof':'Cutaway')+'</button>':'')+(l.file&&origin?.link?'<a class="focusBtn" href="'+esc(origin.link(l.path))+'" target="_blank" rel="noreferrer">'+icon('code')+' GitHub</a>':'')+'</div>'+
      '<div class="tabs"><button data-tab="code">'+(l.file?'Source':'Last source')+'</button><button data-tab="diff">Changes</button><button data-tab="past">History</button></div><section id="read"></section>';
    $('focus').onclick=()=>{keepView();focusBuilding(true)};
    const ties=tiesOf(l);
    if(ties.length){const box=document.createElement('div');box.className='pad ties';for(const [label,go] of ties){const b=document.createElement('button');b.textContent=label;b.onclick=go;box.append(b)}content.querySelector('.tabs').before(box)}
    if($('inside'))$('inside').onclick=()=>{keepView();cutaway=!cutaway;rebuild();showFile();focusBuilding(true)};
    const read=$('read');read.style.cssText='display:flex;flex:1;flex-direction:column;min-height:185px';
    for(const b of content.querySelectorAll('[data-tab]')){
      b.classList.toggle('active',tab===b.dataset.tab);b.onclick=()=>{tab=b.dataset.tab;showFile()}
    }
    if(tab==='past'){
      read.className='list';
      timeline.frames.forEach((f,n)=>{
        const exists=f.files.has(l.path);if(!exists&&!timeline.frames[n-1]?.files.has(l.path))return;
        const row=document.createElement('button');
        row.innerHTML='<div class="grow">'+esc(f.title)+'<small>'+(exists?f.files.get(l.path).count+' lines':'Site cleared')+'</small></div>'+statusPill(statusAt(timeline.frames,n,l.path));
        row.onclick=()=>{tab='code';gotoFrame(n);focusBuilding()};read.prepend(row)
      });return
    }
    const diff=tab==='diff';
    if(diff&&!timeline.index){read.innerHTML='<p class="sub">This is the first snapshot in the timeline.</p>';return}
    if(diff&&l.file&&before?.text===file.text){read.innerHTML='<p class="sub">The source is unchanged from the preceding version.</p>';return}
    const lines=diff?diffLines(before?.text,l.file?.text):file.text.split('\n').map((s,i)=>['',i+1,s]);
    const code=document.createElement('pre');code.className='code';code.tabIndex=0;
    code.setAttribute('aria-label',diff?'Changes from last available source':'Source code');
    if(diff||!l.file){
      const note=document.createElement('p');note.className='sub';
      note.textContent=diff?'Compared with the last available source.':'Deleted file. Showing its last available source.';read.append(note);
    }
    let written=0;
    function more(){
      const end=Math.min(lines.length,written+250);let html='';
      for(;written<end;written++){
        let [cls,n,text]=lines[written];
        if(!diff&&$('coverage').checked&&file.cov?.has(n))cls=file.cov.get(n)?'hit':'miss';
        html+='<div class="'+cls+'"><span>'+n+'</span>'+(cls==='added'?'+ ':cls==='removed'?'− ':'')+(text.length<4000?syntax(text):esc(text))+'</div>';
      }
      code.insertAdjacentHTML('beforeend',html);
    }
    more();
    if(jump&&!diff){
      while(written<lines.length&&written<jump+30)more();
      const row=code.children[jump-1];jump=0;
      if(row){row.classList.add('mark');requestAnimationFrame(()=>{code.scrollTop=row.offsetTop-code.offsetTop-70})}
    }
    code.onscroll=()=>{if(written<lines.length&&code.scrollHeight-code.scrollTop-code.clientHeight<300)more()};
    read.append(code);
    const foot=document.createElement('div');foot.className='foot';
    const copy=document.createElement('button');copy.textContent='Copy source';
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(file.text);copy.textContent='Copied'}catch{toast('Clipboard unavailable. Select the source to copy it.')}};
    foot.append(document.createTextNode(lines.length+' '+(diff?'diff lines':'source lines')),copy);read.append(foot);
  }
  // The code a generated page describes: the file whose path ends the same way.
  function sourceOf(path){
    const want=path.replace(/\.[^./]*$/,'').split('/').reverse();let best='',most=1;
    for(const l of lots)if(l.file&&l.path!==path&&!l.stack&&!l.copy){
      const have=l.path.replace(/(?:\/__init__)?\.[^./]*$/,'').split('/').reverse();let n=0;while(n<have.length&&have[n]===want[n])n++;
      if(n>most){most=n;best=l.path}
    }
    return best
  }
  // The APIs, models and copies one file is tied to.
  function tiesOf(l){
    const go=key=>()=>openPlace(key),out=[['In '+areaName(l.borough),go(areaKey(l.isle,l.borough))]];
    if(l.stack){
      out[0]=['In '+l.stack.name+', floor '+(l.floor+1),go('stack:'+l.stack.token)];
      const isle=startOf(l.path);if(isle)out.push(['Start page of '+isle.name,()=>frameIsland(isle)])
    }
    const origin=l.made&&sourceOf(l.path);if(origin)out.push(['Describes '+(/^(?:__init__|index)\./.test(short(origin))?origin.split('/').slice(-2).join('/'):short(origin)),()=>openFile(origin)]);
    const row=s=>{out.push([(s.open?'Opens ':'Works with ')+s.service.name+(s.via?' through '+short(s.via):''),go('service:'+s.service.key)])};
    for(const s of web?.services.of.get(l.path)||[])row(s);
    // What the files it imports lead to, when it does not say so itself.
    const direct=new Set((web?.services.of.get(l.path)||[]).map(s=>s.service.key)),far=new Map();
    for(const q of web?.uses.get(l.path)||[])for(const s of web.services.of.get(q)||[])if(!direct.has(s.service.key)&&!far.has(s.service.key))far.set(s.service.key,[s.service.name+' lies behind '+short(q),()=>openFile(q)]);
    out.push(...far.values());
    if(!links)return out;
    for(const p of [...fix.spans,...fix.docks]){
      if(p.api.servers.has(l.path)&&!out.some(o=>o[2]===p.api))out.push(['Serves '+p.api.key,go(p.key),p.api]);
      if(p.callers?.some(([q])=>q===l.path))out.push(['Calls '+p.api.key,go(p.key)])
    }
    for(const p of fix.models)if(p.model.callers.has(l.path)||p.model.uses.some(u=>u.role&&u.path===l.path))out.push(['Uses '+p.model.name,go(p.key)]);
    for(const a of links.llms)if(a.gateways.includes(l.path))out.push(['Calls '+a.provider,go('provider:'+a.key)]);
    const books=booksOf(l.path);for(const b of books.slice(0,books.length>3?2:3))out.push(['Imports '+b.name,go('book:'+b.key)]);if(books.length>3)out.push(['Imports '+(books.length-2)+' more libraries',go('library')]);
    if($('names').checked)for(const w of walksOf(lots,web))if(w.a===l.path||w.b===l.path){const q=w.a===l.path?w.b:w.a;out.push(['Walkway to '+short(q)+' · '+count(w.n,'use'),()=>openFile(q)])}
    for(const q of l.twins||[])if(q!==l.path)out.push(['Same code as '+q,()=>openFile(q)]);
    if(l.copy)out.push(['Modeled again from another island',()=>openFile(l.path)]);
    return out.length>9?[...out.slice(0,8),[(out.length-8)+' more connections',()=>searchFiles()]]:out
  }
  function openPlace(key,move=true){
    const p=places().find(p=>p.key===key);if(!p)return;
    const redraw=cutaway||fades(place)||fades(p);cutaway=false;hovered=hovering='';selected='';place=p;
    if(redraw)rebuild();
    showPlace();resetHighlight();pins();if(move){keepView();focusPlace(p)}
  }
  const count=(n,word)=>n+' '+word+(n===1?'':'s');
  function showPlace(){
    const p=place;if(!p)return;
    const box=[],add=(title,rows)=>{if(rows.length)box.push([title,rows])};
    let top,name,facts,note;
    if(p.area)({top,name,facts,note}=showArea(p,add));
    else if(p.stack)({top,name,facts,note}=showStack(p,add));
    else if(p.service)({top,name,facts,note}=showService(p,add));
    else if(p.lang)({top,name,facts,note}=showLanguage(p,add));
    else if(p.form)({top,name,facts,note}=showForm(p,add));
    else if(p.shelf)({top,name,facts,note}=showShelf(p,add));
    else if(p.land)({top,name,facts,note}=showLand(p,add));
    else if(p.book)({top,name,facts,note}=showBook(p,add));
    else if(p.model){
      const m=p.model,mentions=m.uses.filter(u=>!u.role);
      top=providerOf(m.at).name;name=m.name;
      facts=[m.id,count(m.roles.size,'job')];
      note='Each flag is a job this code gives the model. Plinth steps count the major version.';
      add('Set in',m.uses.filter(u=>u.role).map(u=>[u.role,u.path,u.line]));
      add('Used by',[...m.callers].map(q=>[short(q),q]));
      add('Also mentioned in',mentions.map(u=>[short(u.path)+' line '+u.line,u.path,u.line]))
    }else if(p.llm){
      const m=p.llm.models.filter(m=>!m.roles.size);
      top='Model provider'+(providerOf(p.llm.key).title?' · '+providerOf(p.llm.key).title:'');name=p.llm.provider;
      facts=[count(fix.models.filter(q=>q.at===p.llm.key).length,'model'),count(p.llm.callers.length,'file')+' on the model client'];
      note='The thick bridge. It grows with the number of files that use the model client.';
      box.push(['Models in use',fix.models.filter(q=>q.at===p.llm.key).map(q=>[q.model.name,[...q.model.roles].join(', '),'place:'+q.key])]);
      add('Requests leave from',p.llm.gateways.map(q=>[short(q),q,p.llm.lines.get(q)]));
      add('Files that use the model client',p.llm.callers.map(q=>[short(q),q]));
      add('Named but not assigned a job',m.map(m=>[m.name,m.uses[0].path,m.uses[0].line]))
    }else{
      const a=p.api,kind={read:'Read only',write:'Reads and writes',stream:'Streaming'}[a.kind];
      top=p.app>=0?'API · '+grid.islands[p.app+1].name+' to '+grid.islands[0].name:'API';name=a.key;
      facts=[kind,count(a.endpoints.length,'endpoint'),count(a.depth,'layer')+' deep',count(a.reach.size,'file')+' behind it'];
      note=({read:'An arch or truss bridge, because it only reads.',write:'A suspension bridge, because it reads and writes.',stream:'A cable-stayed bridge, because it streams.'})[a.kind]+' '+
        'Its width follows the endpoint count and its height follows the layers of code behind it.'+(a.llm?' The lamps mean its code can reach '+a.models.map(k=>providerOf(k).name).join(' and ')+'.':'');
      if(!p.b)note='A landing, because no call to any API was found on the map. '+(a.llm?'Its code can reach '+a.models.map(k=>providerOf(k).name).join(' and ')+'.':'');
      box.push(['Endpoints',a.endpoints.map(e=>['<em class="verb '+e.method.toLowerCase()+'">'+esc(e.stream?'STREAM':e.method)+'</em>'+esc(e.url)+(e.load?'<small>'+esc(loads[e.load].name+': '+(e.why||loads[e.load].text))+'</small>':''),e.path,e.line,true])]);
      add('Called from',(p.callers||[]).map(([q,l])=>[short(q)+' · '+count(l.length,'call'),q,l[0]]));
      add('Served by',[...a.servers].sort((x,y)=>y[1]-x[1]).map(([q,n])=>[short(q)+' · '+count(n,'endpoint'),q]))
    }
    panel('place','<small>'+esc(top)+'</small><h2>'+esc(name)+'</h2>',p.area?.quarter?.color??p.service?.color??p.lang?.color??p.form?.color??(p.form?patternColor:p.book?ecosystems[p.book.kind][1]:p.shelf?0xb98b56:p.model?providerOf(p.model.at):p.bed?providerOf(p.bed.key):null)?.color);
    $('content').innerHTML='<div class="pad facts">'+facts.map(f=>'<span>'+esc(f)+'</span>').join('')+'</div><p class="sub">'+esc(note)+'</p><div class="list" id="ties"></div>';
    for(const [title,rows] of box){
      const h=document.createElement('h3');h.textContent=title;$('ties').append(h);
      for(const [label,where,line,html] of rows){
        const b=document.createElement('button'),to=typeof line==='string'&&line.startsWith('place:'),part=typeof line==='string'&&/^(?:fly|none):/.test(line),flat=line==='none:';
        b.innerHTML='<div class="grow">'+(html?label:esc(label))+(html?'':'<small>'+esc(to||part?where:where+(line?' line '+line:''))+'</small>')+'</div>';
        if(flat)b.disabled=true;
        b.onclick=flat?null:part?()=>fly(frameArea(p.isle,p.area.hoods[line.slice(4)],.7)):to?()=>openPlace(line.slice(6)):()=>openFile(where,true,line||0);$('ties').append(b)
      }
    }
  }
  function fileButton(path,state,callback){
    const row=document.createElement('button');
    row.innerHTML=icon('file')+'<div class="grow">'+esc(short(path))+'<small>'+esc(dir(path))+'</small></div>'+(state&&state!=='same'?statusPill(state):'');
    row.onclick=callback;return row
  }
  function activity(){
    const faded=fades(place);selected='';hovered='';place=null;if(cutaway||faded){cutaway=false;rebuild()}
    resetHighlight();pins();
    panel('activity','<small>'+esc(projectName)+' · '+active().files.size+' files</small><h2>Development activity</h2>');
    const all=$('content');all.innerHTML='<div class="pad muted">'+momentLine()+'</div><div class="list" id="events"></div>';
    const list=$('events');
    for(let i=timeline.index;i>=0;i--){
      const h=document.createElement('h3');h.textContent=timeline.frames[i].title+(i===timeline.index?' · Selected':'');list.append(h);
      const changes=changesAt(timeline.frames,i);
      if(i===0){
        const note=document.createElement('button');note.textContent='Browse '+timeline.frames[0].files.size+' original files';note.onclick=()=>{gotoFrame(0);searchFiles()};list.append(note)
      }else if(!changes.length){
        const note=document.createElement('small');note.textContent=timeline.frames[i].title==='Working tree'?'No source edits against the last commit.':'No source changes in this snapshot.';list.append(note)
      }
      for(const {path,status} of changes)list.append(fileButton(path,status,()=>{gotoFrame(i);openFile(path)}));
    }
  }
  function dialog(title,html){
    $('dialogTitle').textContent=title;$('dialogBody').innerHTML=html;
    if(!$('dialog').open)$('dialog').showModal()
  }
  function searchFiles(){
    dialog('Find a file','<input autocomplete="off" class="query" id="query" type="search" aria-label="Find a file" placeholder="Search files, boroughs, languages, APIs and models"><div class="list" id="results"></div>');
    const input=$('query');input.focus();
    function fill(){
      const rows=$('results');rows.replaceChildren();
      const matches=lots.filter(l=>l.path.toLowerCase().includes(input.value.toLowerCase()));
      const word=input.value.toLowerCase();
      for(const p of places())if(word&&((placeName(p)+' '+(p.bed&&providerOf(p.bed.key).title||'')).toLowerCase().includes(word)||p.api?.endpoints.some(e=>e.url.toLowerCase().includes(word)))){
        const row=document.createElement('button');
        row.innerHTML=icon('link')+'<div class="grow">'+esc(placeName(p))+'<small>'+esc(p.service?'Service · '+count(p.service.opens.size+p.service.uses.size,'file'):p.lang?'Language · '+count(p.files.length,'file'):p.form?(p.pattern?'Design pattern · ':'Built from · ')+count(p.files.length,'file'):p.book?kindName(p.book.kind)+' library · '+count(p.files.length,'file'):p.shelf?'Building · '+p.shelf.list.length+' in use':p.stack?'Building · '+count(p.stack.files.length,'HTML page'):p.area?'Borough · '+count(p.area.count,'file')+' · '+areaPath(p.isle,p.area):p.land?'Land bridge · '+p.shared.length+' shared':p.model?'Model':p.bed?'Model provider'+(p.idle?' · not used':''):'API · '+count(p.api.endpoints.length,'endpoint'))+'</small></div>';
        row.onclick=()=>{$('dialog').close();openPlace(p.key)};rows.append(row)
      }
      for(const l of matches)rows.append(fileButton(l.path,l.file?l.status:'deleted',()=>{$('dialog').close();openFile(l.path)}));
      if(!rows.children.length)rows.textContent='No matching files in this snapshot.'
    }
    input.oninput=fill;input.onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()};fill()
  }
  return {hidePanel,closePanel,openFile,showFile,openPlace,showPlace,activity,dialog,searchFiles,count};
})();
