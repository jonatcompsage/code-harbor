'use strict';
const {canvasWheel,pickAt}=(()=>{
  const pointers=new Map(),arrows={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'};
  let startPoint=null,drag=false;
  function cursor(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}

  function hover(path,spot=''){
    if(path===hovered&&spot===hovering)return;
    hovered=path;hovering=spot;canvas.style.cursor=hovered||hovering?'pointer':'grab';resetHighlight();pins()
  }
  // Buildings and landmarks first, then the nearest bridge deck under the pointer.
  function pickAt(x,y){
    const marks=[...fix.models,...sites.ports,...sites.sheds,...sites.library?[sites.library]:[],...providerMarks()].map(p=>({...p,file:null})),hit=view.pick(x,y,[...lots,...marks]);
    // The first click on a stack of pages opens the building, the next a floor.
    if(hit?.stack&&place?.stack!==hit.stack&&focusLot()?.stack!==hit.stack)return {place:'stack:'+hit.stack.token};
    if(hit)return hit.model||hit.port||hit.shed||hit.bed||hit.shelf?{place:hit.key}:{lot:hit};
    // Compare on screen, where roads rise and curve. The nearer deck wins.
    let best=null;
    for(const p of places())if(p.a&&!p.model&&!p.area&&!p.stack&&!p.service&&!spread(p))for(const up of [0,p.rise*.35]){
      const line=(p.style?spanLine(p,10):[[...p.a,.5],[...farEnd(p,14),.5]]).map(q=>view.project([q[0],q[2]+.3+up,q[1]]));
      for(let i=1;i<line.length;i++){
        const a=line[i-1],b=line[i];if(a[2]<1||b[2]<1)continue;
        const depth=(a[2]+b[2])/2,off=Math.max(0,toLine([x,y],a,b)-(p.wide||p.width)*.5*view.f/depth)+(up?3:0);
        if(off<7&&(!best||off<best.off-.5||off<best.off+.5&&depth<best.depth))best={off,depth,place:p.key}
      }
    }
    return best||{}
  }
  canvas.onpointerdown=e=>{
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    const p=cursor(e);pointers.set(e.pointerId,p);transition=null;endFlight();
    startPoint=p;drag=pointers.size>1||e.button!==0;hover('');canvas.style.cursor='grabbing'
  };
  canvas.onpointermove=e=>{
    const p=cursor(e),old=pointers.get(e.pointerId);
    if(!old){if(e.pointerType==='mouse'){const at=pickAt(...p);hover(at.lot?.path||'',at.place||'')}return}
    const dx=p[0]-old[0],dy=p[1]-old[1];pointers.set(e.pointerId,p);
    if(Math.hypot(...sub(p,startPoint))>4)drag=true;
    if(!drag)return;
    following=false;
    if(pointers.size>1){
      const q=[...pointers.values()].find(x=>x!==p);
      cam.dist=clamp(cam.dist*Math.hypot(...sub(old,q))/Math.max(1,Math.hypot(...sub(p,q))),12,Math.max(345,grid.span*5));
      pan(dx*.5,dy*.5)
    }else if(e.shiftKey||e.buttons===2||e.buttons===4)pan(dx,dy);
    else{cam.az-=dx*.007;cam.el=clamp(cam.el+dy*.006,.17,1.54)}
    dirty=true
  };
  canvas.onpointerup=e=>{
    const p=cursor(e);pointers.delete(e.pointerId);
    if(!drag){const at=pickAt(...p);if(at.lot)openFile(at.lot.path);else if(at.place)openPlace(at.place);else if(mode)closePanel()}
    canvas.style.cursor='grab';
  };
  canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.onpointerleave=()=>{if(!pointers.size)hover('')};
  canvas.oncontextmenu=e=>e.preventDefault();
  function canvasWheel(e){
    e.preventDefault();
    // Sideways on a trackpad, or Shift with a wheel, pans. Pinching comes with Ctrl set.
    const across=e.ctrlKey?0:e.shiftKey&&!e.deltaX?e.deltaY:Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:0;
    if(across){transition=null;pan(-across*(e.deltaMode===1?30:1),0);return}
    zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.039:.00136),-.5,.5)))
  }
  canvas.addEventListener('wheel',canvasWheel,{passive:false});
  window.addEventListener('keydown',e=>{
    if($('dialog').open)return;
    const k=e.key.toLowerCase();
    if((e.metaKey||e.ctrlKey)&&k==='k'){e.preventDefault();searchFiles();return}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(k==='escape'){if(flight?.car)home();else if(flight)endFlight();else closePanel();return}
    if(k==='h')$('home').click();if(k==='f'&&!e.repeat)takeOff();if(k==='c'&&!e.repeat)ride();if(k==='b'&&!e.repeat)board();if(k==='l')$('sideTab').click();if(k==='p'){e.preventDefault();photoDialog()}if(k==='m'&&!e.repeat)switchSound();
    if(k==='+'||k==='=')zoom(.82);if(k==='-')zoom(1.24);
    if(['w','a','s','d'].includes(k)){transition=null;keys.add(k)}
    // The timeline, the lists and the panel keep the arrow keys for themselves.
    if(arrows[k]&&!e.shiftKey&&!e.target?.closest?.('input,select,textarea,#panel,#side')){e.preventDefault();transition=null;keys.add(arrows[k])}
  });
  window.onkeyup=e=>{const k=e.key.toLowerCase();keys.delete(arrows[k]||k)};
  // A tap goes one step. Holding the button keeps going.
  for(const [id,k,way] of [['panLeft','a',1],['panRight','d',-1]]){
    const b=$(id);let wait=0,held=false;
    const stop=()=>{clearTimeout(wait);if(held)keys.delete(k)};
    b.onpointerdown=e=>{if(e.button)return;held=false;wait=setTimeout(()=>{held=true;transition=null;keys.add(k)},260)};
    b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.oncontextmenu=e=>e.preventDefault();
    b.onclick=e=>{if(!held||!e.detail)slide(way);held=false}
  }
  window.addEventListener('blur',()=>keys.clear());
  window.addEventListener('resize',()=>{resize();if(!mode&&timeline.frames.length)home(true)});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Graphics paused. Waiting for the display to reconnect.')});
  canvas.addEventListener('webglcontextrestored',()=>{Object.assign(view,new HarborRenderer(canvas));resize();rebuild()});
  return {canvasWheel,pickAt};
})();
