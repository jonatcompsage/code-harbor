'use strict';
// Reads a public GitHub repository straight from the browser: no server, no
// sign-in, and nothing is cloned. The commit gives the list of files, and each
// file is read once for as long as it stays the same. Then it looks for new
// commits and passes on what each one changed.
if(typeof require!=='undefined'){const p=require('./project.js');globalThis.wanted??=p.wanted;globalThis.readBatch??=p.readBatch;globalThis.snapshotLimits??=p.snapshotLimits;globalThis.difference??=require('./feed.js').difference}

// What the page opens with when nobody names a repository.
const ownRepo='jonatcompsage/code-harbor';
// A copy on GitHub Pages shows the repository it was published from, so a fork
// shows itself: owner.github.io/name/… is owner/name.
function pagesRepo({hostname,pathname}){
  const owner=/^([\w-]+)\.github\.io$/i.exec(hostname)?.[1],name=pathname.split('/')[1];
  return owner&&name&&!/\.html?$/i.test(name)?owner+'/'+name:null
}

const githubApi='https://api.github.com/repos/',githubRaw='https://raw.githubusercontent.com/';
// Takes an address from the browser, a clone address or owner/name.
function repoFrom(text){
  const at=String(text||'').trim().replace(/^git@github\.com:/i,'').replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i,'').replace(/[?#].*$/,'').replace(/\/+$/,'');
  const [owner,repo,kind,...rest]=at.split('/'),name=(repo||'').replace(/\.git$/i,'');
  if(!/^[\w-]+$/.test(owner)||!/^[\w.-]+$/.test(name)||/^\.+$/.test(name))return null;
  let ref=[];try{if(kind==='tree')ref=rest.map(decodeURIComponent)}catch(err){return null}
  return {owner,name,ref}
}
// Keeps what never changes, so that opening a repository again costs little.
// The three last repositories are kept.
async function githubStore(name){
  try{
    const mine='code-harbor '+name,others=(await caches.keys()).filter(key=>key.startsWith('code-harbor ')&&key!==mine);
    for(const key of others.slice(0,-2))await caches.delete(key);
    return await caches.open(mine)
  }catch(err){return null}
}
const inTurn=ms=>new Promise(done=>setTimeout(done,ms));

function githubSource(repo,{limits=snapshotLimits,history=5,get=(...a)=>fetch(...a),store=githubStore,wait=inTurn,every=120000}={}){
  const full=repo.owner+'/'+repo.name,encode=path=>path.split('/').map(encodeURIComponent).join('/');
  let kept=null,quota={left:60,reset:0},branch='',folder='',head=null,batch=null,listed=[],pages=1,cut=false;

  // One request. Answers for a fixed commit or file are kept under `key`.
  async function request(url,key){
    const old=key&&await kept?.match(key).catch(()=>null);if(old)return old;
    for(let attempt=0;;attempt++){
      let res;
      try{res=await get(url)}catch(err){if(attempt<2){await wait(900*(attempt+1));continue}throw Error('GitHub can’t be reached. Check the connection.')}
      if(url.startsWith(githubApi)&&res.headers.get('x-ratelimit-remaining')!==null)quota={left:+res.headers.get('x-ratelimit-remaining'),reset:+res.headers.get('x-ratelimit-reset')*1000};
      if(res.ok){if(key)kept?.put(key,res.clone()).catch(()=>{});return res}
      if((res.status===403||res.status===429)&&url.startsWith(githubApi)&&!quota.left)throw Object.assign(Error('GitHub answers 60 requests an hour without signing in, and they are used up. It goes on at '+new Date(quota.reset).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'.'),{until:quota.reset});
      if((res.status===429||res.status>=500)&&attempt<4){await wait(1000*Math.min(30,+res.headers.get('retry-after')||2**attempt));continue}
      throw Object.assign(Error('GitHub answered '+res.status+'.'),{status:res.status})
    }
  }
  const api=async(path,key)=>(await request(githubApi+full+path,key&&githubApi+full+path)).json();

  async function commits(many,page=1){
    const res=await request(githubApi+full+'/commits?per_page='+many+(page>1?'&page='+page:'')+'&sha='+encodeURIComponent(branch)+(folder?'&path='+encode(folder):''));
    const list=(await res.json()).map(c=>({sha:c.sha,title:(c.commit.message||'').split('\n')[0].slice(0,90)||'Commit',by:c.commit.author?.name||'',at:c.commit.author?.date||''}));
    const last=/[?&]page=(\d+)[^>]*>;\s*rel="last"/.exec(res.headers.get('link')||'');
    return {list,pages:last?Number(last[1]):1}
  }
  // The files of one commit: path to the name and size of its content.
  async function treeAt(sha){
    const take=(tree,prefix)=>new Map(tree.filter(t=>t.type==='blob'&&/^100/.test(t.mode)&&t.path.startsWith(prefix)).map(t=>[t.path.slice(prefix.length),t]).filter(([path])=>wanted(path)));
    const all=await api('/git/trees/'+sha+'?recursive=1',true);
    if(!all.truncated||!folder){cut=!!all.truncated;return take(all.tree,folder&&folder+'/')}
    // Too large for one answer, so go down to the folder first.
    let at=sha;
    for(const part of folder.split('/')){
      const next=(await api('/git/trees/'+at,true)).tree.find(t=>t.path===part&&t.type==='tree');
      if(!next)return new Map();at=next.sha
    }
    const part=await api('/git/trees/'+at+'?recursive=1',true);cut=!!part.truncated;return take(part.tree,'')
  }
  const textOf=(commit,path,blob)=>async()=>{
    try{return await(await request(githubRaw+full+'/'+commit+'/'+encode((folder?folder+'/':'')+path),githubRaw+full+'/'+blob.sha)).text()}
    catch(err){if(err.status===404)return null;throw err}
  };
  async function filesAt(commit,previous,note){
    const entries=[...await treeAt(commit.sha)].map(([path,blob])=>({path,get:async()=>({size:blob.size,lastModified:blob.sha,text:textOf(commit.sha,path,blob)})}));
    return readBatch(entries,previous,limits,{width:24,note})
  }
  const about=(commit,now)=>({title:commit.title,detail:[commit.by,commit.at&&new Date(commit.at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}),commit.sha.slice(0,7)].filter(Boolean).join(' · '),
    link:'https://github.com/'+full+'/commit/'+commit.sha,skipped:now.skipped,compose:now.compose,manifests:now.manifests});
  // `tree/…` holds the branch and then the folder, and both can have slashes.
  async function findBranch(){
    for(let n=1;n<=Math.min(4,repo.ref.length);n++){
      const name=repo.ref.slice(0,n).join('/');
      try{await api('/git/ref/heads/'+encode(name));branch=name;folder=repo.ref.slice(n).join('/');return}catch(err){if(err.status!==404)throw err}
    }
    // A tag or a commit stays as it is.
    branch=repo.ref[0];folder=repo.ref.slice(1).join('/')
  }

  const source={
    kind:'github',repo,past:history,name:repo.name,keep:60,commits:true,limits,live:true,
    get truncated(){return cut},get quota(){return quota},get address(){return 'https://github.com/'+full},
    link:(path,line)=>'https://github.com/'+full+'/blob/'+head.sha+'/'+encode((folder?folder+'/':'')+path)+(line?'#L'+line:''),
    async open(note){
      note?.('Looking up '+full);kept??=await store(full);
      try{
        const info=await api('');branch=info.default_branch;
        if(repo.ref.length)await findBranch();
        if(folder)source.name=repo.name+'/'+folder;
        ({list:listed,pages}=await commits(100))
      }catch(err){
        if(err.status===404)throw Error('No public repository or branch at '+full+(repo.ref.length?'/tree/'+repo.ref.join('/'):'')+'.');
        if(err.status!==409)throw err;
        listed=[]
      }
      // A repository without commits is an empty island that waits for the first.
      if(!listed.length){batch={files:new Map(),skipped:0,compose:[],manifests:[]};return {current:{...batch,title:'No commits yet'},history:[]}}
      head=listed[0];const past=[];let before=null;
      const show=label=>(n,of)=>note?.(label+' · '+n+' of '+of+' files',n/Math.max(1,of));
      batch=await filesAt(head,null,show('Reading '+full));
      // Files that an older commit shares with this one are not read again.
      if(history)note?.('Reading the last commits');
      before=batch;
      for(const commit of listed.slice(1,history+1)){
        if(quota.left<14)break;
        const now=await filesAt(commit,before);past.unshift({...about(commit,now),files:now.files});before=now
      }
      return {current:{...about(head,batch),files:batch.files},history:past}
    },
    // The order the files came in, from about ten commits spread over the whole
    // history. The first of them that has a file counts.
    async order(note){
      const born=new Map();if(!listed.length)return born;
      // The last page has the oldest commits, and tells how many there are.
      if(quota.left<16)return born;
      let first=[];try{if(pages>1)first=(await commits(100,pages)).list}catch(err){return born}
      const total=pages>1?(pages-1)*100+first.length:listed.length,known=at=>listed[at]||first[at-(pages-1)*100];
      const shots=Math.min(10,total,Math.floor((quota.left-10)/2));if(shots<2)return born;
      const spots=[...new Set(Array.from({length:shots},(_,i)=>Math.round((total-1)*(1-i/(shots-1))**1.5)))];
      let n=0;
      const trees=await Promise.all(spots.map(async at=>{
        try{
          const commit=known(at)||(await commits(1,at+1)).list[0];
          const tree=commit&&await treeAt(commit.sha);note?.('Reading the history',++n/spots.length);return tree
        }catch(err){return null}
      }));
      trees.forEach((tree,i)=>{for(const path of tree?.keys()||[])if(!born.has(path))born.set(path,i)});
      return born
    },
    watch(tell){
      let timer=null,stopped=false,busy=false,last=Date.now(),failed=0;
      const away=()=>typeof document!=='undefined'&&document.hidden;
      // Spread what is left of the hourly allowance, and look less often when
      // nobody is watching.
      const rest=()=>Math.max(every,quota.left<12?Math.max(0,quota.reset-Date.now())/Math.max(1,quota.left):0);
      const plan=ms=>{clearTimeout(timer);if(!stopped)timer=setTimeout(look,Math.min(ms,3600000))};
      async function look(){
        if(busy||stopped)return;
        if(away()&&Date.now()-last<600000)return plan(every);
        busy=true;let next=null;
        try{
          const {list}=await commits(20);last=Date.now();
          const known=list.findIndex(c=>c.sha===head?.sha);
          // Each new commit is shown by itself, up to the last six. After a
          // rewritten history only the newest counts.
          const fresh=known<0?list.slice(0,1):list.slice(0,Math.min(known,6)).reverse();
          for(const [i,commit] of fresh.entries()){
            if(i)await wait(4500);if(stopped)return;
            const now=await filesAt(commit,batch);if(stopped)return;
            const change={...about(commit,now),...difference(batch.files,now.files)};
            head=commit;batch=now;listed=[commit,...listed];tell(change)
          }
          if(!fresh.length)tell(null);
          failed=0
        }catch(err){
          if(err.until)next=Math.max(1000,err.until-Date.now()+2000);
          else if(err.status===409)tell(null);
          else if(++failed>=3){source.stop?.();return tell({trouble:err.message})}
        }finally{busy=false}
        plan(next??rest())
      }
      const back=()=>{if(!away()&&Date.now()-last>45000)look()};
      if(typeof document!=='undefined')document.addEventListener('visibilitychange',back);
      plan(rest());
      const stop=()=>{stopped=true;clearTimeout(timer);if(typeof document!=='undefined')document.removeEventListener('visibilitychange',back)};
      return Object.assign(stop,{look})
    },
    pace:()=>'Looks for new commits every '+Math.round(every/60000)+' minutes'
  };
  return source
}
if(typeof module!=='undefined')module.exports={pagesRepo,repoFrom,githubSource};
