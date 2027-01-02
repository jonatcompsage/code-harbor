'use strict';
// The project on the page: opening one, following its changes, and playing its
// timelapse. Every source in sources.js and github.js is handled the same way.
// `whole` is the project as it is now. The city shows that, or what the
// timelapse has built of it so far.
const isLocal=!!document.querySelector('meta[name="code-harbor-local"]');
let origin=null,whole=null,halt=null,film=null,beat=null,stage=false,past=null,minutes=0;

const clock=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
// Stop hearing about changes, however they arrive.
function hush(){halt?.();halt=null}
// What is being loaded, in the middle of the map. Without a text it goes away.
function showWork(text,part){
  $('loading').hidden=!text;if(!text)return;
  $('loadingText').textContent=text+'…';$('loadingBar').hidden=part==null;$('loadingBar').style.setProperty('--part',part??0)
}
// Time for the page to show a message before work that holds it up. A hidden page
// draws nothing, so it does not wait for long.
function painted(){return new Promise(done=>{requestAnimationFrame(()=>setTimeout(done));setTimeout(done,150)})}
async function openProject(next,{plan=null,same=false}={}){
  const job=++epoch,mine=()=>job===epoch,note=(text,part)=>{if(mine())showWork(text,part)};
  hush();note('Opening '+(next.name||'the project'));
  try{
    const first=await next.open(note);if(!mine())return;
    note('Building the city');await painted();if(!mine())return;
    const earlier=[];for(const frame of first.history||[])earlier.push(applyFrame(frame,earlier.at(-1)?.files));
    endFilm();whole=applyFrame(first.current,earlier.at(-1)?.files);
    origin=next;source=next.live?'watch':'snapshot';projectName=next.name;limits=next.limits;wantFiles(limits.files);paused=false;
    projectUI();applyBatch(whole,same,earlier);showWork();keepAddress();
    if(next.truncated)toast('This repository is too large to list in full. Open one of its folders instead.',9000);
    const wish=plan||first.film;
    if(wish){minutes=wish.seconds?wish.seconds/60:0;await play(!!wish.reverse)}
    if(mine())follow()
  }catch(err){
    if(!mine())return;
    console.error(err);showWork();if(origin){toast(err.message,12000);return follow()}
    noProject();projectDialog(err.message)
  }
}
// Changes wait until the one before them has been drawn. Those that arrive in
// the meantime are drawn together.
function follow(){
  hush();if(!origin?.live||paused)return;
  const waiting=[];let busy=false,over=false;
  const rest=text=>{hush();paused=true;projectUI();toast(text,9000)};
  const work=async()=>{
    if(busy)return;busy=true;
    try{
      while(waiting.length&&!over){
        for(const change of waiting.splice(0))whole=change.all?applyFrame(change.all,whole.files):applyChange(change,whole.files);
        showWhole();
        do await new Promise(done=>setTimeout(done,document.hidden?250:8));while(drawing&&!over)
      }
    }catch(err){console.error(err);rest('Monitoring paused. Resume it in Project.')}finally{busy=false}
  };
  const stop=origin.watch(change=>{
    if(over)return;
    if(change?.trouble)return rest(change.trouble);
    if(change){waiting.push(change);work()}
    else{lastScan=clock();if(mode==='activity')showMoment()}
  });
  halt=()=>{over=true;stop()}
}
function showWhole(){
  const batch=film?film.take(whole):whole;
  building=film?film.about():null;applyBatch(batch,true);showFilm()
}
// One line about the moment on the screen, for the activity list.
function momentLine(){
  const frame=active();
  if(!origin)return 'Open a project to see its changes.';
  if(film&&!film.about().over||origin?.commits&&frame.detail)
    return esc(frame.detail||'')+(/^https:\/\/github\.com\//.test(frame.link||'')?' · <a href="'+esc(frame.link)+'" target="_blank" rel="noreferrer">Open on GitHub</a>':'');
  if(source==='snapshot')return 'Folder snapshot · choose it again to compare';
  return paused?'Monitoring paused.':esc(origin.pace()+' · last update '+lastScan)
}
function showMoment(){const line=$('content').querySelector('.muted');if(line)line.innerHTML=momentLine()}

// The timelapse.
const filmLengths=[.5,1,2,5,10],filmBeat=420;
function endFilm(){clearInterval(beat);beat=null;film=null;building=null;past=null;stage=false;showFilm()}
async function play(down){
  if(!origin)return projectDialog();
  if(film){
    // At either end it starts over from the other one.
    const {over,empty}=film.about();
    if(down?empty:over){const restart=film.again(down);building=film.about();if(down||!over)applyBatch(restart,true);else applyBatch(restart,false)}
    else film.play(down);
    following=true;building=film.about();return showFilm()
  }
  const job=epoch;
  let born=new Map();
  if(origin?.order){born=await origin.order((text,part)=>{if(job===epoch)showWork(text,part)});if(job!==epoch)return;showWork();if(film)return}
  // The live feed can advance while the commit order is loading.
  past=timeline.frames.slice();whole??=stillOf(timeline.frames.at(-1));
  film=filmOf(whole,{seconds:minutes*60,reverse:down,born});building=film.about();following=true;stage=true;
  if(!down)applyBatch(film.batch(),false);
  projectUI();showFilm();
  let last=performance.now();
  beat=setInterval(()=>{
    // Nothing new while the last step is still being drawn.
    if(!film||drawing)return;
    const now=performance.now(),mine=film,next=film.step(Math.min(1000,now-last));last=now;
    if(!next)return;
    // The analysis and the new lots each get a picture of their own.
    next.web=connect(next.files,undefined,next.manifests);
    requestAnimationFrame(()=>setTimeout(()=>{if(film===mine&&film.batch().files===next.files){building=film.about();applyBatch(next,true);showFilm()}}))
  },filmBeat)
}
const stillOf=frame=>({files:frame.files,title:frame.title,detail:frame.detail,skipped:frame.skipped||0,requests:frame.requests||null,compose:frame.compose||[],manifests:frame.manifests||[]});
function holdFilm(){if(!film)return;const {held,back}=film.about();if(held)film.play(back);else film.hold();building=film.about();showFilm()}
// Back to the finished city, with the timeline it had before.
function closeFilm(){
  const before=past,had=film;endFilm();
  if(had)applyBatch(whole,false,before.slice(0,-1))
}
function showFilm(){
  showFlight();
  const now=film?.about(),running=!!now&&!now.held&&!(now.back?now.empty:now.over);
  $('film').hidden=!stage;$('playFilm').setAttribute('aria-pressed',String(stage));if(!stage)return;
  const text=!now?'Timelapse · '+(whole||timeline.frames.at(-1)).files.size+' files':now.back&&now.empty?'Taken down · '+now.of+' files':now.over?'Built · '+now.of+' files'+(origin?.live?' · following changes':''):
    (now.held?'Paused':now.back?'Taking down':'Building')+' · '+now.files+' of '+now.of+' files';
  $('filmText').textContent=text;$('filmBar').style.setProperty('--part',now?now.part:1);
  for(const [id,on] of [['filmBack',running&&now.back],['filmOn',running&&!now.back]])$(id).setAttribute('aria-pressed',String(on));
  $('filmHold').disabled=!now||!running&&!now.held;$('filmHold').innerHTML=icon(now?.held?'play':'pause');
  $('filmHold').title=now?.held?'Go on':'Pause';$('filmHold').setAttribute('aria-label',$('filmHold').title)
}
$('filmTime').innerHTML='<option value="0">Auto</option>'+filmLengths.map(n=>'<option value="'+n+'">'+(n<1?n*60+' s':n+' min')+'</option>').join('');
$('filmTime').onchange=e=>{minutes=Number(e.target.value);film?.last(minutes*60)};
$('playFilm').onclick=()=>{if(stage)closeFilm();else{stage=true;showFilm()}};
$('filmBack').onclick=()=>play(true);$('filmOn').onclick=()=>play(false);$('filmHold').onclick=holdFilm;$('filmClose').onclick=closeFilm;

// Choosing a project.
let mostFilesWanted=snapshotLimits.files;
function wantFiles(n){
  n=Math.round(Number(n));if(!(n>0))return false;
  mostFilesWanted=Math.min(mostFiles,n);try{sessionStorage.setItem('most',mostFilesWanted)}catch(err){}return true
}
// Read the open project again with another number of files.
function resizeProject(){
  const to=limitsFor(mostFilesWanted),{kind}=origin;
  openProject(kind==='github'?githubSource(origin.repo,{limits:to,history:origin.past}):kind==='folder'?folderSource(origin.handle,to):kind==='picked'?pickedSource(origin.list,to):localSource(to.files))
}
function openRepo(text,more={}){
  const repo=repoFrom(text);
  if(!repo){toast('That is not a GitHub repository. Use an address such as github.com/owner/name.',7000);return false}
  openProject(githubSource(repo,{limits:limitsFor(mostFilesWanted),history:more.history}),more);return true
}
// The address of the page opens the same repository again.
function keepAddress(){
  if(isLocal)return;
  const q=new URLSearchParams(location.search);for(const k of ['repo','max','timelapse','reverse'])q.delete(k);
  let text=q.toString();
  if(origin?.kind==='github'){
    const {repo}=origin;text=['repo='+[repo.owner,repo.name,...repo.ref.length?['tree',...repo.ref]:[]].map(encodeURIComponent).join('/'),limits.files!==snapshotLimits.files&&'max='+limits.files,text].filter(Boolean).join('&')
  }
  try{window.history.replaceState(null,'',location.pathname+(text?'?'+text:''))}catch(err){/* A page opened as a file keeps its address. */}
}
// `trouble` says why a project could not be opened.
function projectDialog(trouble=''){
  const canWatch=typeof window.showDirectoryPicker==='function',left=active().skipped??skipped,kind=origin?.kind;
  const frozen=kind==='local'&&!origin.live;
  const facts=[active().files.size+' files',count(timeline.frames.length,'snapshot')].join(' · ');
  const state=source!=='watch'?'':paused?'Monitoring paused.':kind==='local'?'A saved file shows here at once. Last update '+lastScan+'.':origin.pace()+' while this page is open. Last look '+lastScan+'.';
  dialog(origin?'Project':'Open project',(trouble?'<p role="alert"><strong>'+esc(trouble)+'</strong></p>':'')+(origin?'<p><strong>'+esc(projectName)+'</strong> · '+facts+'</p>':'')+(state?'<p>'+esc(state)+'</p>':'')+
    (left?'<p>'+left+' files are over the limits and not on the map.'+(frozen?'':' Map more files below, or open one folder of the project.')+'</p>':'')+
    (frozen?'<p>This snapshot is frozen. Restart with <code>--max-files</code> to choose a different limit.</p>':isLocal?'<p>The local reader watches the folder you started it with, and this page can reach nothing else. For a GitHub repository, run <code>code-harbor https://github.com/owner/name</code>.</p>':
      '<form id="repoForm"><label for="repoUrl">Public GitHub repository</label><div class="field"><input id="repoUrl" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="github.com/owner/name"><button class="primary">Open</button></div>'+
      '<p class="muted">A branch or a folder works too: github.com/owner/name/tree/main/src. New commits show within a few minutes.</p></form>')+
    '<form id="mostForm"><label for="most">Files to map at most</label><div class="field"><input id="most" type="number" inputmode="numeric" min="1" max="'+mostFiles+'" step="1" required value="'+mostFilesWanted+'">'+(origin&&!frozen?'<button>Update this map</button>':'')+'</div>'+
      '<p class="muted">From 1 to '+mostFiles.toLocaleString()+'. It also counts for the next project you open. More files take longer to load and need a faster computer.</p></form>'+
    '<p>'+(canWatch?'You can also open a folder on this computer. Saved changes show while the page is open.':'You can also load a folder on this computer. This browser cannot watch it for changes. Chrome and Edge can.')+' Your source stays on this device.</p>'+
    '<div class="choices">'+(canWatch?'<button id="watchNow">Watch folder</button>':'')+'<button id="snap">Load folder once</button>'+
    (isLocal&&kind!=='local'?'<button id="local" class="primary">Connect to local reader</button>':'')+
    (source==='watch'?'<button id="pause">'+(paused?'Resume':'Pause')+' monitoring</button>':'')+'</div>'+
    '<details><summary>What gets mapped</summary><p>Up to '+limits.files.toLocaleString()+' source files, 650 KB each and '+Math.round(limits.bytes/1e6)+' MB in all. When there are more, code comes before tests, and tests before pages and examples. Hidden folders, dependencies and common build outputs are left out. Files that list packages, such as package.json, are read but get no building, and passwords in their addresses are left out. Include lcov.info to show line coverage. The timeline is kept in memory until the page closes. Routes are illustrative. An optional activity file can add request counts.</p></details>');
  const close=()=>$('dialog').close(),on=(id,run)=>{if($(id))$(id).onclick=()=>{close();run()}};
  if($('repoForm'))$('repoForm').onsubmit=e=>{e.preventDefault();if(openRepo($('repoUrl').value))close()};
  $('mostForm').hidden=frozen;
  $('most').oninput=e=>wantFiles(e.target.value);
  $('mostForm').onsubmit=e=>{e.preventDefault();if(origin&&!frozen&&wantFiles($('most').value)){close();if(mostFilesWanted!==limits.files)resizeProject()}};
  on('local',()=>openProject(localSource()));on('snap',()=>$('folder').click());
  on('pause',()=>{paused=!paused;hush();projectUI();updateScene();follow()});
  if($('watchNow'))$('watchNow').onclick=async()=>{
    try{
      const handle=await window.showDirectoryPicker({mode:'read'}),same=kind==='folder'&&!film&&await origin.handle.isSameEntry(handle);
      close();openProject(folderSource(handle,limitsFor(mostFilesWanted)),{same})
    }catch(err){if(err.name!=='AbortError'){close();toast('This folder can’t be watched. Choose it once instead.',5800);$('folder').click()}}
  }
}
$('folder').onchange=e=>{
  const files=Array.from(e.target.files);e.target.value='';if(!files.length)return;
  const next=pickedSource(files,limitsFor(mostFilesWanted));
  openProject(next,{same:origin?.kind==='picked'&&!film&&next.name===projectName})
};
$('project').onclick=$('connect').onclick=()=>projectDialog();

// What the page opens with: the local reader, a repository in the address, or
// Code Harbor itself. `?repo=owner/name&timelapse=5&reverse` also starts the timelapse.
function start(){
  const q=new URLSearchParams(location.search);let kept=0;try{kept=sessionStorage.getItem('most')}catch(err){}
  wantFiles(q.get('max'))||wantFiles(kept);
  // The rides and everything else a city can have are loaded by now.
  let was=null;try{was=sessionStorage.getItem('city')}catch(err){}
  setCity(firstCity(was));if(q.has('city'))setCity(q.get('city'));
  if(isLocal){document.body.inert=true;openProject(localSource()).finally(()=>{document.body.inert=false;requestAnimationFrame(tick)});return}
  noProject();requestAnimationFrame(tick);
  const asked=q.get('repo')||'',repo=repoFrom(asked)?asked:pagesRepo(location)||ownRepo;
  if(asked&&repo!==asked)return projectDialog('That is not a GitHub repository. Use an address such as github.com/owner/name.');
  openRepo(repo,{history:q.has('history')?Math.min(10,Number(q.get('history'))||0):undefined,plan:q.has('timelapse')||q.has('reverse')?{seconds:(Number(q.get('timelapse'))||0)*60,reverse:q.has('reverse')}:null})
}
start();
