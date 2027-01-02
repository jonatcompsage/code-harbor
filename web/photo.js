'use strict';
// A photo of the city: the view on screen, drawn again larger and without the panels.
const photoEdge=3840;
let photo=null;
// Islands left out of the picture, kept for the next one of the same project.
let veiled=false;
const leftOut={project:'',ids:new Set()};
// The islands of the map, and those of the model providers.
const photoIslands=()=>mesh?.pieces?[...grid.islands.map(isle=>({isle,name:isle.name||projectName})),...fix.beds.map(bed=>({bed,name:providerOf(bed.key).name}))].map(i=>({...i,id:(i.isle?i.isle.app:'bed '+i.bed.key)+' '+i.name})):[];
// What goes with the islands that are left out: bridges, cars, boats' quays and names.
function veilOf(gone){
  const isles=new Set(gone.filter(g=>g.isle).map(g=>g.isle)),apps=new Set([...isles].map(i=>i.app)),main=apps.has(-1),beds=new Set(gone.filter(g=>g.bed).map(g=>g.bed.key));
  const cut={spans:s=>main||apps.has(s.app),necks:n=>main||apps.has(n.app),docks:()=>main,trunks:t=>main||beds.has(t.llm.key),beds:b=>beds.has(b.key),models:p=>beds.has(p.at),patrols:p=>p.beats.some(b=>isles.has(b.isle))};
  const kept={...fix},lost=[];for(const [k,test] of Object.entries(cut)){const all=fix[k]||[];kept[k]=all.filter(p=>!test(p));if(k!=='patrols'&&k!=='beds')lost.push(...all.filter(test))}
  const quays=main?sites.ports:[],near=(x,z)=>[...isles].some(({box:b})=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])||fix.beds.some(b=>beds.has(b.key)&&Math.hypot(x-b.x,z-b.z)<b.length/2+12)||quays.some(p=>Math.hypot(x-p.x,z-p.z)<p.port.R);
  const keys=new Set(lost.flatMap(p=>[p.key,'span '+p.key,'rail '+p.key,'dock '+p.key])),spots=lost.map(placeAt);
  for(const k of beds)keys.add('island '+k);
  const piece=key=>{
    if(keys.has(key))return true;
    const [kind,app]=key.split(' ');
    if(['ground','free','lot'].includes(kind))return apps.has(+app);
    if(kind==='shed')return apps.has(+key.slice(key.lastIndexOf('@')+1));
    if(kind==='walk'){const at=mesh.spots.get(key);return !!at&&near(at.x,at.z)}
    return main&&['gate','library','port'].includes(kind)
  };
  const pin=p=>p.lot?isles.has(p.lot.isle):p.isle?isles.has(p.isle):near(p.at[0],p.at[2])||spots.some(s=>Math.hypot(s[0]-p.at[0],s[1]-p.at[1],s[2]-p.at[2])<.5);
  return {kept,near,piece,pin,lost,isles,beds}
}
// Draw without some islands. Everything is put back before the next picture.
function behindVeil(veil,draw){
  const was={fix,routes,weather,highlight,fleet:mesh.fleet},hidden=[];
  const again=()=>{view.stocked=view.cast=null;mesh.live=null};
  try{
    for(const [key,p] of mesh.pieces)if(veil.piece(key)){p.hidden=true;hidden.push(p)}
    for(const [key,g] of mesh.ghosts)if(veil.piece(key.replace(/^gone /,''))){g.piece.hidden=true;hidden.push(g.piece)}
    mesh.fleet=[...mesh.pieces.values()].filter(p=>!p.hidden).flatMap(p=>p.fleet||[]);fix=veil.kept;veiled=true;
    routes=routes.filter(r=>!r.edges.some(e=>veil.near(...e.a)||veil.near(...e.b)));
    if(weather)weather={...weather,smoke:weather.smoke.filter(p=>!veil.near(p[0],p[2])),steam:weather.steam.filter(p=>!veil.near(p[0],p[2]))};
    const lot=lots.find(l=>l.path===(hovered||selected)),p=!hovered&&place;
    if(lot?veil.isles.has(lot.isle):p&&(veil.isles.has(p.isle)||veil.lost.some(o=>o.key===p.key)||p.bed&&veil.beds.has(p.bed.key)||!spread(p)&&veil.near(placeAt(p)[0],placeAt(p)[2])))highlight=null;
    again();draw()
  }finally{
    for(const p of hidden)p.hidden=false;
    ({fix,routes,weather,highlight}=was);mesh.fleet=was.fleet;veiled=false;again()
  }
}
// The canvas is drawn again at once, so the change of size never shows.
function takePhoto(gone=[]){
  if(dirty){render(last);movePins()}
  const veil=gone.length?veilOf(gone):null,{w,h,cx,cy,W}=view,size=view.gl?Math.max(W/w,photoEdge/Math.max(w,h)):W/w,plain=document.createElement('canvas');
  try{
    if(view.gl)view.resize(w,h,size);view.sharpest=true;
    const snap=()=>{render(last,[0,0]);plain.width=view.W;plain.height=view.H;plain.getContext('2d').drawImage(canvas,0,0)};
    if(veil)behindVeil(veil,snap);else snap()
  }finally{view.sharpest=false;view.real?.forget();resize();render(last)}
  // Panels push the city aside on screen. In the photo it is in the middle, so the names move along.
  return {plain,size,tags:tagsOf(w*.5-cx,h*.5-cy,veil)}
}
// The names on screen, measured as the browser laid them out.
function tagsOf(dx,dy,veil=null){
  const at=canvas.getBoundingClientRect(),box=r=>[r.left-at.left+dx,r.top-at.top+dy,r.width,r.height],tags=[];
  for(const mark of markers){
    const {el}=mark;if(el.hidden||veil?.pin(mark))continue;
    const css=getComputedStyle(el),dot=getComputedStyle(el,'::before'),stem=getComputedStyle(el,'::after'),r=box(el.getBoundingClientRect()),px=v=>parseFloat(v)||0,words=[];
    const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walk.nextNode()){
      const own=getComputedStyle(walk.currentNode.parentElement),range=document.createRange();range.selectNodeContents(walk.currentNode);
      words.push({text:walk.currentNode.data,box:box(range.getBoundingClientRect()),font:own.fontWeight+' '+own.fontSize+' '+own.fontFamily,fade:px(own.opacity)})
    }
    tags.push({r,round:px(css.borderTopLeftRadius),fill:css.backgroundColor,ink:css.color,words,edge:[px(css.borderBottomWidth),css.borderBottomColor],clip:box((el.querySelector('span')||el).getBoundingClientRect()),
      dot:dot.display==='none'?null:{x:r[0]+px(css.borderLeftWidth)+px(css.paddingLeft),w:px(dot.width),h:px(dot.height),round:Math.min(px(dot.borderTopLeftRadius),px(dot.width)/2),fill:dot.backgroundColor},
      stem:stem.display==='none'?null:{w:px(stem.width),h:px(stem.height),fill:stem.backgroundColor}})
  }
  return tags
}
function drawTag(c,t){
  const [x,y,w,h]=t.r,plate=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  if(t.stem)plate(x+w/2,y+h,t.stem.w,t.stem.h,0,t.stem.fill);
  c.save();c.shadowColor='#0006';c.shadowBlur=6*c.getTransform().a;c.shadowOffsetY=2*c.getTransform().a;plate(x,y,w,h,t.round,t.fill);c.restore();
  if(t.edge[0]>1)plate(x,y+h-t.edge[0],w,t.edge[0],0,t.edge[1]);
  if(t.dot)plate(t.dot.x,y+(h-t.dot.h)/2,t.dot.w,t.dot.h,t.dot.round,t.dot.fill);
  // A long name is cut off where it is on screen.
  c.save();c.beginPath();c.rect(t.clip[0],y,t.clip[2]+1,h);c.clip();c.textBaseline='middle';
  for(const {text,box,font,fade} of t.words){c.globalAlpha=fade;c.font=font;c.fillStyle=t.ink;c.fillText(text,box[0],box[1]+box[3]/2)}
  c.restore()
}
function printPhoto(to,names){
  const c=to.getContext('2d');to.width=photo.plain.width;to.height=photo.plain.height;
  c.drawImage(photo.plain,0,0);if(!names)return;
  // The first name is the most important one, so it lies on top.
  c.scale(photo.size,photo.size);for(const t of [...photo.tags].reverse())drawTag(c,t)
}
function photoName(project,style,when){
  const two=n=>String(n).padStart(2,'0'),plain=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,60);
  return [plain(project)||'city',plain(style),when.getFullYear()+'-'+two(when.getMonth()+1)+'-'+two(when.getDate()),two(when.getHours())+two(when.getMinutes())+two(when.getSeconds())].join('-')+'.png'
}
function photoDialog(){
  if(!source){toast('Open a project first, then take its photo.');return}
  if(leftOut.project!==projectName){leftOut.project=projectName;leftOut.ids.clear()}
  const all=photoIslands(),pose=()=>{photo=takePhoto(all.filter(i=>leftOut.ids.has(i.id)))};pose();const name=photoName(projectName,city.name,new Date());
  dialog('Photo','<canvas id="print" role="img" aria-label="Photo of the city"></canvas><label class="tick"><input id="printNames" type="checkbox" checked> Show names</label>'+(all.length>1?'<fieldset id="photoIslands"><legend>Islands in the photo</legend>'+all.map((i,n)=>'<label class="tick"><input type="checkbox" data-n="'+n+'"'+(leftOut.ids.has(i.id)?'':' checked')+'> '+esc(i.name)+'</label>').join('')+'</fieldset>':'')+'<div class="choices"><button class="primary" id="savePhoto">'+icon('download')+' Save photo</button><button id="copyPhoto">'+icon('copy')+' Copy</button></div>');
  const print=$('print'),redo=()=>printPhoto(print,$('printNames').checked);
  const file=()=>new Promise((done,fail)=>print.toBlob(b=>b?done(b):fail(Error('The photo is empty')),'image/png'));
  $('printNames').onchange=redo;redo();
  if(all.length>1)$('photoIslands').onchange=e=>{const {id}=all[e.target.dataset.n];if(e.target.checked)leftOut.ids.delete(id);else leftOut.ids.add(id);pose();redo()};
  $('savePhoto').focus();
  $('savePhoto').onclick=async()=>{
    try{
      const link=document.createElement('a'),url=URL.createObjectURL(await file());
      link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      $('dialog').close();toast('Saved as '+name)
    }catch(err){$('dialog').close();toast('The photo could not be saved.')}
  };
  // Browsers only copy pictures on a secure page, which this computer's own address is.
  $('copyPhoto').hidden=!(navigator.clipboard?.write&&window.ClipboardItem);
  $('copyPhoto').onclick=async()=>{
    let said='Photo copied.';try{await navigator.clipboard.write([new ClipboardItem({'image/png':file()})])}catch(err){said='The browser did not allow copying. Save the photo instead.'}
    $('dialog').close();toast(said)
  }
}
$('camera').onclick=photoDialog;
$('dialog').addEventListener('close',()=>{photo=null;$('print')?.remove()});
