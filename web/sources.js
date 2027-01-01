'use strict';
// Projects on this computer, in the form that web/feed.js describes: through the
// local reader, which pushes each change, or from a folder opened in the browser.

// The command `node start.cjs /path` serves this page and watches the folder.
// `most` asks it for another number of files.
function localSource(most=0){
  let revision=0;
  const read=async(since,size)=>{
    const res=await fetch('snapshot'+(since?'?since='+since:size?'?most='+size:''),{cache:'no-store'});
    if(res.status===204)return null;
    if(!res.ok)throw Error('The local reader does not answer. Check the terminal and reload.');
    const data=await res.json();revision=data.revision;return data
  };
  const source={
    kind:'local',name:'',keep:400,limits:snapshotLimits,live:true,
    async open(){const data=await read(0,most);Object.assign(source,{name:data.name,limits:data.limits||snapshotLimits,live:!data.still});return data},
    async order(){try{return new Map(await(await fetch('order')).json())}catch(err){return new Map()}},
    watch(tell){
      const feed=new EventSource('events?since='+revision);let lost=null,turn=Promise.resolve();
      const stop=()=>{clearTimeout(lost);feed.close()};
      const give=()=>{stop();tell({trouble:'Monitoring paused. Check the folder or local reader, then resume in Project.'})};
      // Changes follow each other. After a gap, everything is asked for once.
      const hear=e=>{
        const change=JSON.parse(e.data);
        turn=turn.then(async()=>{
          if(feed.readyState===2||change.revision&&change.revision<=revision)return;
          if(change.from===revision){revision=change.revision;return tell(change)}
          const data=await read(revision);if(data&&feed.readyState!==2)tell({all:data.current})
        }).catch(give)
      };
      feed.addEventListener('change',hear);feed.addEventListener('stale',hear);feed.addEventListener('trouble',give);
      feed.onopen=()=>{clearTimeout(lost);lost=null};
      feed.onerror=()=>{if(feed.readyState===2)give();else lost??=setTimeout(give,9000)};
      return stop
    },
    pace:()=>'Live'
  };
  return source
}
// A folder that the browser was allowed to read. New browsers report changes.
// Others look through it every five seconds.
function folderSource(handle,limits=snapshotLimits){
  let batch=null;
  const read=note=>collect(handle).then(entries=>readBatch(entries,batch,limits,{width:16,note}));
  return {
    kind:'folder',name:handle.name,handle,keep:400,limits,live:true,
    async open(note){batch=null;batch=await read((n,of)=>note?.('Reading '+handle.name+' · '+n+' of '+of+' files',n/of));return {current:{...batch,title:'Working tree'},history:[]}},
    watch(tell){
      let stopped=false,busy=false,again=false,soon=null,eye=null;
      const look=async()=>{
        if(stopped)return;if(busy){again=true;return}busy=true;
        try{
          do{
            again=false;const now=await read();if(stopped)return;
            const change=difference(batch.files,now.files),quiet=!change.files.length&&!change.gone.length&&setupOf(now)===setupOf(batch);
            batch=now;tell(quiet?null:{...change,skipped:now.skipped,compose:now.compose,manifests:now.manifests})
          }while(again)
        }catch(err){
          // A file can go while it is being read. The next look finds out.
          if(err.name!=='NotFoundError'&&!stopped){stop();tell({trouble:'Monitoring paused. Check the folder, then resume in Project.'})}
        }finally{busy=false}
      };
      const timer=setInterval(look,5000),stop=()=>{stopped=true;clearInterval(timer);clearTimeout(soon);eye?.disconnect()};
      if(typeof FileSystemObserver!=='undefined'){
        eye=new FileSystemObserver(()=>{clearTimeout(soon);soon=setTimeout(look,90)});
        eye.observe(handle,{recursive:true}).catch(()=>{eye=null})
      }
      look();return stop
    },
    pace:()=>typeof FileSystemObserver!=='undefined'?'Live':'Looks every 5 seconds'
  }
}
// Files chosen once. There is nothing to watch.
function pickedSource(list,limits=snapshotLimits){
  const files=[...list],name=files[0].webkitRelativePath.split('/')[0];
  return {
    kind:'picked',name,list:files,keep:24,limits,live:false,
    async open(note){
      const entries=files.map(f=>({path:f.webkitRelativePath.split('/').slice(1).join('/'),get:async()=>f})).filter(e=>wanted(e.path));
      const batch=await readBatch(entries,null,limits,{width:16,note:(n,of)=>note?.('Reading '+name+' · '+n+' of '+of+' files',n/of)});
      if(!batch.files.size)throw Error('This folder has no supported source files.');
      return {current:{...batch,title:'Snapshot'},history:[]}
    }
  }
}
if(typeof module!=='undefined')module.exports={localSource,folderSource,pickedSource};
