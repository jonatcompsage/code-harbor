'use strict';
const {applyBatch,layOut,outgrown}=(()=>{
  // A plan is made for the files it starts with, and later ones find free lots. A
  // project that has outgrown its plan, or has a new island, is laid out again.
  const streetsOf=web=>JSON.stringify(islandsOf(web).map(a=>a.target?a.name:a.roots))+!web.apis.length;
  // The islands changed, or a file moved to another target.
  const resettled=web=>streetsOf(web)!==grid.streets||web.apps.some(a=>a.target)&&slots.some(p=>!isPage(p)&&web.home(p)!==grid.start(p)&&grid.islands.some(i=>!i.copies.has(p)&&i.plan.address.has(p)));
  function outgrown(next,web){
    // A city that is taken down keeps its streets to the end.
    if(grid.planned===undefined||building?.back)return false;
    // At the end of a playback the city settles into the plan it would open with.
    if(building?.over&&grid.planned<next.size)return true;
    if(next.size>grid.planned&&(!grid.planned||next.size>=Math.max(grid.planned*1.7,grid.planned+2)))return true;
    return resettled(web)&&performance.now()-grid.since>5000
  }
  function layOut(files,web,manifests=[]){
    const all=new Map();for(const f of [...timeline.frames,{files}])for(const [path,item] of f.files)all.set(path,item);
    slots=[...all.keys()];grid=cityPlan(slots,all,all.size===files.size&&web||connect(all,undefined,manifests));
    grid.planned=slots.length;grid.streets=streetsOf(web);grid.since=performance.now()
  }
  function applyBatch(batch,same,history=[]){
    const time=clock();lastScan=time;skipped=batch.skipped;
    const prev=timeline.frames.at(-1),next=batch.files;
    const changed=!same||setupOf(batch)!==setupOf(prev)||next.size!==prev.files.size||[...next].some(([path,item])=>{
      const was=prev.files.get(path);
      if(was===item)return false;
      return !was||was.text!==item.text||!!was.retired!==!!item.retired||coverageOf(was)!==coverageOf(item)||((was.cov||item.cov)&&JSON.stringify([...(was.cov||[])])!==JSON.stringify([...(item.cov||[])]));
    });
    if(!changed){
      prev.skipped=skipped;
      if(prev.requests||batch.requests){
        prev.requests=batch.requests;
        reroute();dirty=true;showLayerKey();
        if(isLatest()&&mode==='file'){
          const status=$('requestCount');
          const count=prev.requests?.get(selected);
          if(status){status.textContent=count==null?'':count+' requests';status.hidden=count==null}
        }
      }
      if(mode==='activity')showMoment();
      if(source==='snapshot')toast('No saved changes detected.');
      return;
    }
    const follow=isLatest(),keep=origin?.keep||24,was=same&&follow?cityNow():null;let moved=false;
    if(!same){
      timeline.reset(history);
      batch.web??=connect(next,undefined,batch.manifests);
      layOut(next,batch.web,batch.manifests);
      selected=hovered='';place=null;cutaway=false;hidePanel();
    }else{
      const found=batch.web||connect(next,undefined,batch.manifests);
      if(outgrown(next,found)){layOut(next,found,batch.manifests);batch.web=found;moved=true}
      else{
        const known=new Set(slots),blocks=grid.islands.reduce((n,i)=>n+i.plan.blocks.length,0);
        for(const path of next.keys())if(!known.has(path))slots.push(path);
        batch.web=grid.apps?.length&&resettled(found)?connect(next,grid.apps,batch.manifests):found;
        growCity(grid,slots,grid.solo&&batch.web.apis.length?null:batch.web);
        moved=grid.islands.reduce((n,i)=>n+i.plan.blocks.length,0)!==blocks
      }
    }
    timeline.append({title:batch.title&&(!same||building||origin?.commits)?batch.title:time,files:next,detail:batch.detail||'Local changes',link:batch.link,requests:batch.requests,compose:batch.compose,manifests:batch.manifests||[],skipped,web:batch.web},keep,!same||follow);
    projectUI();updateScene(same&&follow);if(was)hearChange(was,moved);
    if(same&&follow&&moved&&following&&!flight&&!selected&&!place)fly(openingView(),1700);
    if(building&&(!same||!building.over)){if(!same){home(true);$('notice').hidden=true}}
    else if(!same){home(true);toast(!next.size?'No source files yet. The city grows as you save them.':next.size+' files mapped'+(skipped?' · '+skipped+' skipped':'')+(source==='watch'?' · Watching for '+(origin?.commits?'commits':'edits'):' · Snapshot loaded'),5000)}
    else{
      const n=changesAt(timeline.frames,timeline.frames.length-1).length;
      toast((origin?.commits?batch.title+' · ':'')+(n?n+' file'+(n===1?'':'s')+' changed':setupOf(batch)!==setupOf(prev)?'Project setup updated':'Coverage updated')+(follow?'':' · Select Latest to see updates'));
    }
  }
  return {applyBatch,layOut,outgrown};
})();
