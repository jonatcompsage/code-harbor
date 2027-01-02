'use strict';
const $=id=>document.getElementById(id);
const icons={
  grid:'M3 4h8v7H3z M14 4h7v4h-7z M14 11h7v9h-7z M3 14h8v6H3z',moon:'M20 14.500A8.500 8.500 0 1 1 9.500 4 6.500 6.500 0 0 0 20 14.500z',
  city:'M3 21h18 M5 21V9h5v12 M10 21V4l4-2v19 M14 21V11h5v10',
  shop:'M4 9h16v11H4z M3 9l2-5h14l2 5 M10 20v-6h4v6',
  code:'M8 7l-5 5 5 5 M16 7l5 5-5 5 M13.5 5l-3 14',
  title:'M3 5h18v8H3z M7 13v7 M17 13v7 M8 9h8',
  ship:'M3 15h18l-3 5H6z M7 15v-4h10v4 M12 11V5h4',
  link:'M3 17V9 M21 17V9 M3 12c6 5 12 5 18 0 M2 17h20 M8 15v2 M12 15.700v1.300 M16 15v2',
  cube:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
  down:'m6 9 6 6 6-6',side:'M3 5h18v14H3z M9 5v14',search:'M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0 M15 15l6 6',
  folder:'M3 5h7l2 3h9v12H3z M4 11h16',layers:'m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5',
  walk:'M14.5 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0 M5 13l2-4 5-2 3 5 4 1 M12 8l-2 6 5 3 1 5 M10 14l-2 5-4 2',
  check:'M20 12v8H4V4h12 M9 11l3 3 9-10',pulse:'M2 12h5l3-8 4 16 3-8h5',home:'M3 10l9-7 9 7v10h-6v-7H9v7H3z',
  plus:'M12 5v14 M5 12h14',minus:'M5 12h14',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
  close:'m6 6 12 12 M18 6 6 18',play:'M8 5l11 7-11 7z',back:'M16 5 5 12l11 7z',pause:'M8 5v14 M16 5v14',film:'M4 5h16v14H4z M9 9.500l6 2.500-6 3.500z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2 M12 17h.01',
  bat:'M12 8.500l.9-2 .6 1.700c1.300-.2 2-1.300 2.100-3.200C19.500 6 22.300 9 23 14c-1.600-1.100-3.300-1-4.400.5-1.300-1-2.800-.7-3.600.8C13.700 15.600 12.700 16.800 12 19c-.7-2.200-1.700-3.400-3-3.700-.8-1.500-2.300-1.800-3.600-.8C4.300 13 2.600 12.900 1 14c.7-5 3.500-8 7.400-9 .1 1.900.8 3 2.100 3.200l.6-1.700z',
  car:'M5 17H2.500v-4.500l2.500-1 2.500-5h9l2.500 5 2.500 1V17H19 M9.500 17h5 M5 11.500h14 M12 6.500v5 M9.500 17a2.250 2.250 0 1 1-4.500 0 2.250 2.250 0 0 1 4.500 0 M19 17a2.250 2.250 0 1 1-4.500 0 2.250 2.250 0 0 1 4.500 0',
  address:'M3 5h18v8H3z M7 13v8 M17 13v8 M7 9h10',
  heli:'M2 4h16 M10 4v4 M3 14c0-3.500 3-6 7-6 4 0 5.500 2 6 4.500.4 2-.7 4-3 4H6c-2 0-3-1-3-2.500z M16 11h6 M22 8v6 M5 20.500h11',
  camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',download:'M12 3v12 M7 11l5 5 5-5 M4 20h16',copy:'M9 9h11v12H9z M15 9V3H4v12h5',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 9a4 4 0 0 1 0 6 M18.500 6a8 8 0 0 1 0 12',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M22 9l-6 6',
  file:'M5 3h9l5 5v13H5z M14 3v5h5 M9 13h6 M9 17h4',aim:'M5 9V5h4 M15 5h4v4 M5 15v4h4 M15 19h4v-4 M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
};
function icon(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'}
document.querySelectorAll('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canvas=$('city'),view=new HarborRenderer(canvas),motion=matchMedia('(prefers-reduced-motion: reduce)');
const short=p=>p.split('/').pop(),dir=p=>p.split('/').slice(0,-1).join('/')||'Project root';
const mobile=()=>innerWidth<=720;
let frames=[],index=0,slots=[],grid={},lots=[],mesh,highlight,selected='',hovered='',cutaway=false,mode='',tab='code',projectName='',source='';
let building=null,following=true,epoch=0,lastScan='',skipped=0,paused=false,noticeTimer,dirty=true,transition=null,markers=[],sim=0,last=0;
let limits=snapshotLimits;
// Connections in the selected snapshot, what they look like, and the picked one.
let web=null,sites={list:[],ports:[]};
let links=null,fix=fixtures({solo:true}),routes=[],place=null,jump=0;
const cam={az:-.61,el:.68,dist:180,target:[0,6,0]},keys=new Set();
const active=()=>frames[index],isLatest=()=>index===frames.length-1;
const focusLot=()=>lots.find(l=>l.path===selected);
// Reading connections takes a moment, so each snapshot is read once, when shown.
const webOf=f=>f.web??=connect(f.files,grid.apps?.length?grid.apps:undefined,manifestsOf(f));
const linksOf=f=>grid.solo?null:webOf(f);
// Past commits carry no compose file, so they show the latest one.
const composeOf=f=>f.compose??frames.at(-1).compose??[];
const places=()=>[...fix.spans,...fix.necks,...fix.docks,...fix.models,...fix.trunks,...areaPlaces(),...stackPlaces(),...servicePlaces(),...languagePlaces(),...formPlaces(),...libraryPlaces()];
// Places without a spot of their own. Picking one fades every other building, as
// picking a service does.
const spread=p=>p?.lang||p?.form||p?.book;
// These light up their own buildings, with their names.
const ownLit=p=>p?.form||p?.book;
//
const fades=p=>p?.service||spread(p);
function toast(text,ms=3600){
  clearTimeout(noticeTimer);$('notice').textContent=text;$('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,ms)
}
function layerOptions(){return {coverage:$('coverage').checked,changes:$('changes').checked,ghost:$('ghost').checked,cut:cutaway?focusLot():null,pick:focusLot(),names:$('names').checked,night:$('night').checked,fixtures:fix,ports:sites.ports,sheds:sites.sheds,only:place?.service?new Set([...place.service.opens.keys(),...place.service.uses.keys()]):spread(place)?new Set(place.files):null,walks:$('names').checked?walksOf(lots,web):[],library:sites.library}}
function prior(path){
  for(let i=index-1;i>=0;i--){let p=frames[i].files.get(path);if(p)return p}
}
function makeLots(moving=false){
  web=webOf(active());links=linksOf(active());grid.bare=!!building;weigh(grid,active().files,web);setLimits(grid,active().files);
  if(moving&&!(Math.abs(grid.low/grid.steady-1)<.25))grid.steady=grid.low;
  fix=fixtures(grid,links);
  const shown=$('services').checked,list=outside(web,composeOf(active()));const library=placeLibrary(grid,shelfOf(active()));placePorts(grid,list);placeSheds(grid,list);
  sites={list,library,ports:shown?portsFor(grid,list):[],sheds:shown?shedsFor(grid,list):[]};
  lots=buildLots(grid,frames,index,links,shown?web.services.of:null);
  fix.patrols=patrolsFor(grid,lots,fix.spans,fix.necks);
  if($('titles').checked)giveTitles(lots);
  if($('shops').checked)giveShops(lots,web);
  if(selected&&!focusLot()){selected='';mode='';cutaway=false;hidePanel()}
  if(place&&!(place=places().find(p=>p.key===place.key))&&mode==='place')hidePanel();
  if(!focusLot()?.file)cutaway=false;
  reroute()
}
function reroute(){
  if(!$('flow').checked){routes=[];return}
  const l=focusLot();
  routes=l&&(!l.file||l.file.retired)?[]:routesFor(grid,lots,fix,{counts:active().requests,focus:selected||null,place:spread(place)||place?.shelf?null:place,stores:[...sites.ports.filter(p=>p.here.some(s=>holds.has(s.key))),...sites.sheds].map(p=>({...p,here:p.here.filter(s=>holds.has(s.key))}))})
}
// What hangs in the air of a city that has any: smoke, steam and the signal.
let weather=null;
function readAir(){
  if(!city.signal&&!city.air)return weather=null;
  const works=lots.filter(l=>l.file?.style==='Factory'&&!l.file.retired&&l!==focusLot()),steam=[];
  const smoke=[...mesh.smoke||[],...works.map(l=>{const c=Math.cos(l.turn),s=Math.sin(l.turn),u=-3.3*l.sx,v=-2*l.sz;return [l.x+u*c-v*s,l.body+5,l.z+u*s+v*c]})];
  for(const isle of grid.islands)for(const b of isle.plan.blocks)if(b.i%3===1){const [x,z]=isle.at(b.mid+2,1);steam.push([x,0,z])}
  const signal=city.signal?signalFor(lots,changesAt(frames,index)):null;
  weather={signal,at:signal&&skyAt(),smoke,steam,shafts:city.air?.shafts?.(mesh)||[]}
}
// A spot high in the opening view, beyond the city, for the signal to land on.
function skyAt(){
  const {az,el,dist,target}=openingView(),c=Math.cos(az),s=Math.sin(az),back=[s*Math.cos(el),Math.sin(el),c*Math.cos(el)],right=[c,0,-s],up=cross(back,right);
  const ray=norm(add(add(mul(back,-1),mul(up,.24)),mul(right,mobile()?.02:-.34)));
  // Nearer when the view is steep, so that it stays clear of the water.
  const eye=add(target,mul(back,dist)),far=Math.min(1.3,(eye[1]-10)/(dist*Math.max(.01,.1-ray[1]))),p=add(eye,mul(ray,dist*far)),r=dist*far*.083;
  return {p,r,foot:add(p,mul(up,-r*1.25))}
}
// A change to the files is drawn over a few pictures, while the city as it was
// stays in view and keeps moving. Everything else is drawn at once.
let drawing=null;
function rebuild(moving){
  const settings=layerOptions(),old=mesh,late=drawing;
  if(grid.steady)settings.detail=grid.detail??=lots.length<=170;
  const calm=!old?.pieces||motion.matches;drawing=null;
  if(moving&&!calm){drawing={settings,draft:late?.draft||new Map()};dirty=true;return}
  if(view.gl){
    mesh=cityPieces(old,lots,grid,settings,late?.draft);
    if(!calm&&moving===undefined&&(late||old.moves.size))stir(old,mesh,performance.now());else settleDown(mesh)
  }else mesh=sceneMesh(lots,grid,settings);
  redrawn()
}
function redrawn(){readAir();resetHighlight();pins();dirty=true;soundDue()}
function drawOn(now){
  const old=mesh;
  try{mesh=cityPieces(old,lots,grid,drawing.settings,drawing.draft,now+9)}catch(err){if(err!==later)throw err;return}
  drawing=null;stir(old,mesh,performance.now());redrawn()
}
function resetHighlight(){
  view.drop(highlight);highlight=null;const chosen=lots.find(l=>l.path===(hovered||selected)),spot=!hovered&&place||places().find(p=>p.key===hovering);
  if(!chosen&&spot&&!((spot.area||spot.service)&&spot!==place)){const m=new Mesh();m.as(MAT.glow,()=>spot.area?areaOverlay(m,spot):spot.stack?stackOverlay(m,spot):spot.service?serviceOverlay(m,spot):spread(spot)?0:spot.shelf?sites.library&&onLot(m,sites.library,()=>{const q=sites.library,[l,r,b,f]=q.room;ring(m,(l+r)/2*q.sx,.6,(b+f)/2*q.sz,(r-l+.3)*q.sx,(f-b+.3)*q.sz,0xffc84a,.6)}):overlay(m,spot));highlight=m.done()}
  if(chosen){
    const m=new Mesh(),h=cutaway&&chosen===focusLot()?3:chosen.height;
    onLot(m,chosen,()=>m.as(MAT.glow,()=>{
      if(chosen.stack){
        pageFrame(m,chosen);return
      }
      ring(m,0,.7,0,12.4*chosen.sx,12.1*chosen.sz,0xffeb79,.47);
      for(let q of [-1,1])for(let r of [-1,1])m.box(q*chosen.sx*6.12,.7,r*chosen.sz*5.95,.27,Math.min(3,h*.17),.27,0xffdc48)
    }));
    highlight=m.done();
  }
  reroute();dirty=true;
}
function pins(){
  const el=$('markers');el.replaceChildren();markers=[];markArea();listServices();listLanguages();listForms();
  const primary=lots.filter(l=>l.path===selected||l.path===hovered);
  // The buildings of a construct carry their names while it is picked.
  const own=ownLit(place)&&new Set((place.main.length?place.main:place.also).map(q=>q[0]));
  if(own)primary.push(...lots.filter(l=>l.file&&own.has(l.path)&&!primary.includes(l)).sort((a,b)=>b.height-a.height).slice(0,28));
  // A building with a sign needs no floating name.
  let rest=lots.filter(l=>!primary.includes(l)&&!cutaway&&!l.title&&!l.stack);
  const weight=l=>($('changes').checked&&stateColors[l.status]?50:0)+(l.file?.style?20:0)+l.height;
  rest.sort((a,b)=>weight(b)-weight(a));
  for(let lot of [...primary,...own?[]:rest.slice(0,16)]){
    const elmt=document.createElement('button');elmt.className='marker';
    elmt.innerHTML='<span>'+esc(short(lot.path))+'</span>';elmt.title=lot.path;
    elmt.style.setProperty('--mark',colorHex(($('changes').checked&&stateColors[lot.status])||0x0d8379));
    elmt.classList.toggle('focus',lot.path===selected);elmt.onclick=()=>openFile(lot.path,true);
    elmt.classList.toggle('pick',!!own);elmt.hidden=true;el.append(elmt);markers.push({lot,el:elmt,stem:!!own});
  }
  if(!cutaway)placePins(el);
  dirty=true
}
// Names for islands, bridges and models. They give way to the chosen building.
function placePins(el){
  const make=(text,kind,note,at,go,small='')=>{
    const tag=document.createElement('button');tag.className='marker '+kind;tag.title=note;
    tag.innerHTML='<span>'+esc(text)+(small?'<small>'+esc(small)+'</small>':'')+'</span>';if(small.length*.78>text.length)text=small.slice(0,Math.ceil(small.length*.78));tag.onclick=go;tag.hidden=true;el.append(tag);
    return {el:tag,at,text,tall:small?14:0,sign:kind==='sign',api:kind.startsWith('api')}
  };
  const out=[],named=$('names').checked,parts=$('areas').checked?areaPins(make):[],ports=servicePins(make);
  if(place){
    const p=places().find(p=>p.key===place.key);
    if(p)out.push(Object.assign(make(placeName(p),'focus','',placeAt(p),()=>openPlace(p.key)),{first:true}))
  }
  if(!grid.solo&&(named||parts.length))for(const isle of grid.islands){
    const name=isle.name||projectName;
    out.push(Object.assign(make(name,'sign','Go to '+name,[(isle.box[0]+isle.box[1])/2,0,isle.app<0?isle.box[2]-34:isle.box[3]+9],()=>frameIsland(isle)),{isle}))
  }
  if(weather?.at&&view.gl){const {borough:b,files}=weather.signal;out.push(make(b?b.name+' · '+files+' changed':'No changes','signal','The signal shines from the borough with the most changed files',weather.at.foot,()=>mode==='activity'||activity()))}
  if(sites.library&&place?.key!=='library'){const s=sites.library,pin=make('Library · '+s.count,'service','The outside libraries that the code imports',[s.x,s.height+1,s.z],()=>openPlace('library'));pin.el.style.setProperty('--mark','#b98b56');out.push(Object.assign(pin,{area:true,reach:60}))}
  if(named)out.push(...providerPins(make));
  out.push(...ports.filter(p=>p.service&&!(place?.port&&place.port.port.key===p.port)),...parts.filter(p=>p.big));
  if(named){
    for(const p of fix.models)out.push(make(p.model.name,'model',[...p.model.roles].join(', '),placeAt(p),()=>openPlace(p.key)))
  }
  if(named)for(const s of [...fix.spans].sort((a,b)=>b.api.endpoints.length-a.api.endpoints.length))out.push(make(s.api.key+' · '+s.api.endpoints.length,'api '+s.kind,placeName(s)+' API',placeAt(s),()=>openPlace(s.key)));
  out.push(...parts.filter(p=>p.area&&!p.big));
  if(named)for(const d of [...fix.docks].sort((a,b)=>b.api.endpoints.length-a.api.endpoints.length))out.push(make(d.api.key+' · '+d.api.endpoints.length,'api '+d.kind,d.api.key+' API. No call to it was found.',placeAt(d),()=>openPlace(d.key)));
  if(named)for(const n of fix.necks)out.push(make('Land bridge'+(n.shared.length?' · '+n.shared.length+' shared':''),'api land',landName(n),placeAt(n),()=>openPlace(n.key)));
  out.push(...ports.filter(p=>p.hood),...parts.filter(p=>p.hood));
  if(ownLit(place)){markers=[...markers,...out.filter(p=>p.sign)];return}
  markers=[...out.filter(p=>p.first),...markers.filter(p=>p.lot.path===selected||p.lot.path===hovered),...out.filter(p=>!p.first),...markers.filter(p=>p.lot.path!==selected&&p.lot.path!==hovered)]
}
const farEnd=(p,n)=>p.b||[p.a[0]+p.out[0]*n,p.a[1]+p.out[1]*n];
const placeName=p=>p.area?p.area.name:p.stack?p.stack.name:p.service?p.service.name:p.lang?p.lang.name:p.form?p.form.name:p.book?p.book.name:p.shelf?'Library':p.land?landName(p):p.model?p.model.name:p.bed?providerOf(p.bed.key).name:p.api.key;
function placeAt(p){
  if(spread(p))return [0,-999,0];
  if(p.shelf)return sites.library?[sites.library.x,sites.library.height+1,sites.library.z]:[0,-999,0];
  if(p.service&&!p.port&&p.shed)return [p.shed.x,p.shed.height+3,p.shed.z];
  if(p.service)return p.port?[p.port.x,p.port.height+3,p.port.z]:p.service.at&&grid.beds.has(p.service.at)?bedPoint(grid.beds.get(p.service.at),30):[0,-999,0];
  if(p.stack){const [l]=stackLots(p.stack);return l?[l.x,stackTop(p.stack)+($('titles').checked?5:3),l.z]:[0,-999,0]}
  if(p.area){const s=areaSpot(p.isle,p.area);return [s.x,topOf(p.isle,p.area)+3,s.z]}
  if(p.model)return [p.x,p.height+2,p.z];
  if(p.style){const q=spanPoint(p,.5);return [q[0],q[2]+(['viaduct','deck'].includes(p.style)?1.5:p.rise*.5),q[1]]}
  const b=farEnd(p,12);
  return [(p.a[0]+b[0])/2,p.b?p.rise*.5+1:4,(p.a[1]+b[1])/2]
}
function movePins(){
  let files=0,places=0,apis=0;
  const used=[],panel=!$('panel').hidden,narrow=mobile(),margin=panel&&!narrow?$('panel').offsetWidth+85:65,side=$('side');
  const far=cam.dist/Math.max(1,grid.span),max=ownLit(place)?narrow?5:28:panel?1:narrow?2:far>.62&&!grid.solo?0:Math.min(6,Math.max(3,Math.round(520/cam.dist))),most=far>.62?narrow?1:7:99;
  // Look for a free place above the point first, on a longer stem.
  const tries=[0,-27,-54,-81,-108],boxes=[];
  if(side.offsetWidth)for(const box of side.children)if(!box.hidden)boxes.push([side.offsetLeft+box.offsetWidth+14,side.offsetTop+box.offsetTop+box.offsetHeight+34]);
  const bar=$('film'),barred=bar.hidden||!bar.offsetWidth?null:[view.w/2,bar.offsetWidth,bar.offsetTop+bar.offsetHeight+34];
  for(const pin of markers){
    const {el,lot}=pin,chosen=lot&&(lot.path===selected||lot.path===hovered);
    let h=lot&&((cutaway&&lot.path===selected)?3.7:lot.height);
    const [x,y,d]=view.project(pin.at||[lot.x,h,lot.z]),w=lot?Math.max(90,Math.min(210,short(lot.path).length*7.2+37)):pin.text.length*(pin.sign?9.5:pin.area?7.3:6.8)+(pin.area?31:28),wide=pin.reach*view.f/d;
    let u=y-(pin.at?9:16),lift=0;
    const out=d<1||x<w/2+10||x>view.w-margin-w/2||u>view.h*(panel&&narrow?.41:1)-(panel&&narrow?3:105)||
      (pin.hood?wide<w*1.15||wide>view.w*1.6:pin.area&&narrow&&wide<w*.8)||
      (lot?!chosen&&files>=max:pin.api&&!pin.first&&apis>=(panel?4:most));
    const taken=v=>v<37||barred&&v<barred[2]&&Math.abs(x-barred[0])<(w+barred[1])/2+8||boxes.some(([r,b])=>x<r+w/2&&v<b)||used.some(([a,b,c,low,tall])=>Math.abs(x-a)<(w+c)/2+(lot?8:4)&&Math.abs(v-b)<(lot||!low?49:pin.sign?34:27)+(v>b?pin.tall||0:tall));
    let bad=out;
    if(!out){const spot=(pin.area||pin.stem?tries:[0]).find(t=>!taken(u+t));if(spot===undefined)bad=true;else{lift=-spot;u+=spot}}
    el.hidden=!!bad;
    if(!bad){
      el.style.left=x+'px';el.style.top=u+'px';if(pin.area||pin.stem)el.style.setProperty('--stem',lift+9+'px');
      used.push([x,u,w,!lot,pin.tall||0]);if(lot){if(!chosen)files++}else{places++;if(pin.api)apis++}
    }
  }
}
function fly(dest,duration=590){
  endFlight();
  const from={...cam,target:[...cam.target]};
  const to={...from,...dest};to.dist=clamp(to.dist,12,Math.max(330,grid.span*5,grid.depth*8));
  transition={from,to,start:performance.now(),duration:motion.matches?0:duration};dirty=true
}
// Room taken by the lists at the left, when they are open.
const sideWidth=()=>mobile()||$('side').hidden||$('areaBody').hidden&&$('layerBody').hidden?0:$('side').offsetWidth*.86;
// Center islands and boxes in the clear part of the view, as close as they fit.
function frameBoxes(boxes,az,el){
  const back=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],right=[Math.cos(az),0,-Math.sin(az)],up=cross(back,right);
  const f=view.h*1.18,wide=(view.w-sideWidth())*.5-(mobile()?14:40),high=view.h*.5-(mobile()?70:86),points=[];
  for(const box of boxes){
    if(box.plan)for(const [x,z] of [...coasts(box.plan,-1),...coasts(box.plan,1)].map(p=>box.at(...p)))points.push([x,0,z],[x,22,z]);
    else{const [x1,x2,z1,z2,top]=box;for(const x of [x1,x2])for(const z of [z1,z2])for(const y of [0,top])points.push([x,y,z])}
  }
  let target=mul(points.reduce(add),1/points.length),dist=60;
  for(let round=0;round<9;round++){
    dist=60;
    for(const p of points){const v=sub(p,target),d=dot(v,back);dist=Math.max(dist,d+Math.abs(dot(v,right))*f/wide,d+Math.abs(dot(v,up))*f/high)}
    const at=points.map(p=>{const v=sub(p,target),d=dist-dot(v,back);return [dot(v,right)/d,dot(v,up)/d]});
    const mid=i=>(Math.min(...at.map(a=>a[i]))+Math.max(...at.map(a=>a[i])))/2*dist;
    const across=mid(0),along=mid(1)/Math.sin(el);
    target=[target[0]+right[0]*across-Math.sin(az)*along,target[1],target[2]+right[2]*across-Math.cos(az)*along]
  }
  return {az,el,dist,target}
}
function frameIsland(isle){
  closePanel();fly(frameBoxes([isle],cam.az,.46))
}
// Open on the sunlit side, low enough to see the horizon.
function openingView(){
  const tall=view.w/view.h<.95,boxes=[...grid.islands];
  for(const p of fix.trunks){
    const b=p.bed,[x,z]=bedMiddle(b);
    const [x1,x2,z1,z2]=bedBox(b),k=b.deep*.2;boxes.push([x1,x2,z1+k,z2-k,30])
  }
  for(const {port:p} of sites.ports)boxes.push([p.x-p.R*.7,p.x+p.R*.7,p.z-p.R*.7,p.z+p.R*.7,8]);
  if(grid.solo){const {a,b}=gate(grid),z=(a[1]*2+b[1])/3;boxes.push([a[0]-4,a[0]+6,a[1],z,20])}
  const dest=grid.solo?frameBoxes(boxes,tall?1.23:-.46,tall?.9:.36):frameBoxes(boxes,tall?-1.25:-.46,tall?.8:.49);
  return dest
}
function home(immediate=false){
  // A new size or a new city does not end the tour.
  if(immediate&&flight)return;
  following=true;
  const dest=openingView();
  if(immediate){transition=null;Object.assign(cam,dest);dirty=true}else fly(dest)
}
function focusBuilding(framed=false){
  const l=focusLot();if(!l)return;
  if(l.stack){const back=l.room[2]<0;fly({target:[l.x,(l.base+l.body)/2,l.z],az:-(l.turn||0)+(back?Math.PI:0)+.25,el:.32,dist:mobile()?52:36});return}
  const h=cutaway?3:l.height;
  fly({target:[l.x,h*.45,l.z],el:cutaway?1.08:framed?.91:.84,dist:cutaway?(mobile()?60:32):Math.max(42,h*1.85+25)*(mobile()?1.32:1)})
}
function focusPlace(p){
  if(p.shelf){if(sites.library)fly({target:[sites.library.x,5,sites.library.z],az:-(sites.library.turn||0)+.5,el:.5,dist:mobile()?74:54});return}
  if(ownLit(p)){const own=new Set((p.main.length?p.main:p.also).map(q=>q[0])),every=lots.filter(l=>own.has(l.path)&&l.file),on=new Map();for(const l of every)on.set(l.isle,(on.get(l.isle)||0)+1);
    // Close to the island with the most of them, if that is nearly all.
    const [isle,n]=[...on].sort((a,b)=>b[1]-a[1])[0]||[],all=n>every.length*.6?every.filter(l=>l.isle===isle):every;if(all.length){const view=frameBoxes(all.map(l=>[l.x-8,l.x+8,l.z-8,l.z+8,l.height]),cam.az,.66);fly({...view,dist:Math.max(70,view.dist*1.06)})}return}
  if(p.lang){home();return}
  if(p.service&&p.shed&&!p.port){fly({target:[p.shed.x,3,p.shed.z],el:.55,dist:105});return}
  if(p.service){const all=frameBoxes([grid.islands[0],...(p.port?[[p.port.x-20,p.port.x+20,p.port.z-20,p.port.z+20,20]]:[])],cam.az,.66);fly({...all,dist:all.dist*1.12});return}
  if(p.area){fly(frameArea(p.isle,p.area));return}
  if(p.stack){const [l]=stackLots(p.stack),h=stackTop(p.stack);fly({target:[l.x,h*.5,l.z],el:.4,dist:h*1.5+34});return}
  if(p.model){fly({target:[p.x,p.height*.4,p.z],el:.5,dist:p.height*1.5+58});return}
  const b=farEnd(p,12),L=Math.hypot(b[0]-p.a[0],b[1]-p.a[1]);
  fly({target:[(p.a[0]+b[0])/2,p.rise*.3,(p.a[1]+b[1])/2],az:p.llm?.35:.95,el:.52,dist:Math.max(62,L*(p.llm?1.5:1.35)+p.rise)})
}
function zoom(factor){
  following=false;
  const dist=clamp((transition?.to.dist||cam.dist)*factor,12,Math.max(320,grid.span*5,grid.depth*8));
  fly({...(transition?.to||{}),dist},160)
}
function pan(x,y){
  endFlight();following=false;
  const dx=x*cam.dist/view.f,dz=y*cam.dist/view.f/Math.max(.28,Math.sin(cam.el));
  cam.target[0]=clamp(cam.target[0]-dx*Math.cos(cam.az)-dz*Math.sin(cam.az),grid.minX-40,grid.maxX+68);
  cam.target[2]=clamp(cam.target[2]+dx*Math.sin(cam.az)-dz*Math.cos(cam.az),grid.minZ-55,grid.maxZ+110);
  dirty=true
}
// One step to the left or right, an eighth of the view wide.
function slide(way){
  const at=cam.target,to=transition?.to;cam.target=[...(to?.target||at)];pan(way*view.w/8,0);
  const target=cam.target;cam.target=at;fly({...to,target},220)
}
// Panels cover part of the map, so the city moves to the middle of what is left.
function lensShift(){
  let dx=$('panel').hidden?sideWidth()*.5:0,dy=-Math.min(view.h*.07,48);
  if(!$('panel').hidden&&(selected||place)){
    if(mobile())dy=-view.h*.276;
    else dx=-$('panel').offsetWidth*.5;
  }
  return [dx,dy]
}
function render(now,[dx,dy]=lensShift()){
  const data=$('flow').checked,calm=!view.gl||motion.matches&&!flight?.car;
  view.camera(cam,dx,dy);
  const flow=data?trafficMesh(routes,sim,!!active().requests):null,air=weather&&view.gl&&frames.length?airMesh(view,weather):null;
  const cars=mesh?.pieces&&!data?carsMesh(mesh,fix,calm?0:now/1000,$('night').checked||!!city.signal||!!city.dim,(x,z)=>view.seen(x,z)):null;
  const plates=mesh?.pieces&&view.gl&&$('address').checked?addressMesh(mesh,lots,view):null;
  view.draw([mesh,plates,mesh?.pieces?null:mesh?.spin,mesh&&fleetMesh(mesh,view.clock||0),cars,mesh?.pieces&&!motion.matches&&!veiled?siteMesh(mesh,now,isLatest()?building?.sites:[],(x,z)=>view.seen(x,z)):null,highlight,flow,air],$('coverage').checked||$('night').checked,city.light);
}
function tick(now){
  requestAnimationFrame(tick);
  if(document.hidden)return;
  if(flight)flyOn(now);
  if(transition){
    const {from,to,start,duration}=transition;
    const t=duration?clamp((now-start)/duration,0,1):1,u=t*t*(3-2*t);
    for(const p of ['az','el','dist'])cam[p]=from[p]+(to[p]-from[p])*u;
    cam.target=add(from.target,mul(sub(to.target,from.target),u));dirty=true;
    if(t>=1)transition=null;
  }
  if(keys.size){
    const speed=clamp((now-last)/16,0,3)*5;
    pan((keys.has('a')-keys.has('d'))*speed,(keys.has('w')-keys.has('s'))*speed)
  }
  if(drawing)drawOn(performance.now());
  if(mesh?.pieces){const was=mesh.stirring;mesh.stirring=moveOn(mesh,now);if(mesh.stirring||was)dirty=true}
  // The water and the boats keep moving, at about 30 pictures a second.
  const data=$('flow').checked,calm=!view.gl||motion.matches;
  if(!dirty&&(motion.matches||!data&&calm||now-last<(view.gl?31:75)))return;
  if(!calm&&mesh?.pieces){view.clock=now/1000;sailOn(mesh,view.clock)}
  if(data&&!motion.matches)sim+=Math.min(.12,(now-last)/1000);
  last=now;
  render(now);
  if(dirty)movePins();
  dirty=false;
}
function resize(){
  view.resize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight));dirty=true;
}
function showLayerKey(){
  const hints=[];
  if($('flow').checked)hints.push(active().requests?'Reported request volume · animated routes':'Simulated requests');
  if(grid.spans?.size&&$('names').checked)hints.push('Bridges: wide has more endpoints, tall has deeper code. Arch reads, towers also write, mast streams.');
  if($('ghost').checked)hints.push('Orange outlines show past sizes.');
  if(weather?.signal){const {borough:b,files}=weather.signal;hints.push(b?'Signal: shines from '+b.name+', the borough with the most changed files ('+files+').':'Signal: dim, because nothing changed in this snapshot.')}
  if($('coverage').checked)hints.push(lots.some(l=>l.cover!=null)?'Gold shows LCOV line coverage.':'No lcov.info in this snapshot.');
  $('layerKey').textContent=hints.join('  ·  ');$('layerKey').hidden=!hints.length;
}
function updateScene(moving=false){
  makeLots(moving);for(const l of lots)l.cover=coverageOf(l.file);
  rebuild(moving);showLayerKey();listAreas();listServices();
  $('when').textContent=active().title;
  $('time').max=Math.max(1,frames.length-1);$('time').disabled=frames.length<2;$('time').value=index;$('time').setAttribute('aria-valuetext',active().title);
  $('prev').disabled=!index;$('next').disabled=isLatest();$('latest').disabled=isLatest();$('latest').textContent=source==='watch'&&!paused?'Live':'Latest';
  $('count').textContent=changesAt(frames,index).length;
  if(mode==='file')showFile();if(mode==='place')showPlace();if(mode==='activity')activity();
}
function gotoFrame(n){
  index=clamp(n,0,frames.length-1);hovered='';updateScene();
  if(cutaway)focusBuilding();
}
function projectUI(){
  $('repo').textContent=projectName||'No project';$('kind').hidden=!origin;$('kind').textContent=source==='watch'?(paused?'Paused':'Watching'):'Snapshot';
  $('kind').className=source==='watch'?(paused?'warn':'live'):'';
  $('connect').querySelector('span').textContent=origin?'Project':'Open project';
  $('connect').setAttribute('aria-label',origin?'Project options':'Open project');
}
// Nothing is open: an island that waits for a project.
function noProject(){
  epoch++;hush();endFilm();showWork();endFlight();origin=whole=null;source='';paused=false;skipped=0;projectName='';
  frames=[{files:new Map(),title:'No project'}];slots=[];index=0;grid=cityPlan(slots,active().files);
  selected=hovered='';place=null;cutaway=false;hidePanel();projectUI();updateScene();home(true)
}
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
    frames.forEach((f,n)=>{
      const exists=f.files.has(l.path);if(!exists&&!frames[n-1]?.files.has(l.path))return;
      const row=document.createElement('button');
      row.innerHTML='<div class="grow">'+esc(f.title)+'<small>'+(exists?f.files.get(l.path).count+' lines':'Site cleared')+'</small></div>'+statusPill(statusAt(frames,n,l.path));
      row.onclick=()=>{tab='code';gotoFrame(n);focusBuilding()};read.prepend(row)
    });return
  }
  const diff=tab==='diff';
  if(diff&&!index){read.innerHTML='<p class="sub">This is the first snapshot in the timeline.</p>';return}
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
  for(let i=index;i>=0;i--){
    const h=document.createElement('h3');h.textContent=frames[i].title+(i===index?' · Selected':'');list.append(h);
    const changes=changesAt(frames,i);
    if(i===0){
      const note=document.createElement('button');note.textContent='Browse '+frames[0].files.size+' original files';note.onclick=()=>{gotoFrame(0);searchFiles()};list.append(note)
    }else if(!changes.length){
      const note=document.createElement('small');note.textContent=frames[i].title==='Working tree'?'No source edits against the last commit.':'No source changes in this snapshot.';list.append(note)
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
function layOut(files,web=null,manifests=[]){
  web||=connect(files,undefined,manifests);
  const all=new Map();for(const f of [...frames,{files}])for(const [path,item] of f.files)all.set(path,item);
  slots=[...all.keys()];grid=cityPlan(slots,all,all.size===files.size?web:connect(all,undefined,manifests));
  grid.planned=slots.length;grid.streets=streetsOf(web);grid.since=performance.now()
}
function applyBatch(batch,same,history=[]){
  const time=clock();lastScan=time;skipped=batch.skipped;
  const prev=frames.at(-1),next=batch.files;
  const changed=!same||setupOf(batch)!==setupOf(prev)||next.size!==prev.files.size||[...next].some(([path,item])=>{
    const was=prev.files.get(path);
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
    frames=history;
    const all=new Map();
    for(const f of [...frames,batch])for(const [path,item] of f.files)all.set(path,item);
    slots=[...all.keys()];
    layOut(all,null,batch.manifests);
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
  frames.push({title:batch.title&&(!same||building||origin?.commits)?batch.title:time,files:next,detail:batch.detail||'Local changes',link:batch.link,requests:batch.requests,compose:batch.compose,manifests:batch.manifests||[],skipped,web:batch.web});
  // What a file connects to can be worked out again for an older moment.
  if(frames.length>3)frames.at(-4).web=undefined;
  if(frames.length>keep){frames.shift();index=Math.max(0,index-1)}
  if(!same||follow)index=frames.length-1;
  projectUI();updateScene(same&&follow);if(was)hearChange(was,moved);
  if(same&&follow&&moved&&following&&!flight&&!selected&&!place)fly(openingView(),1700);
  if(building&&(!same||!building.over)){if(!same){home(true);$('notice').hidden=true}}
  else if(!same){home(true);toast(!next.size?'No source files yet. The city grows as you save them.':next.size+' files mapped'+(skipped?' · '+skipped+' skipped':'')+(source==='watch'?' · Watching for '+(origin?.commits?'commits':'edits'):' · Snapshot loaded'),5000)}
  else{
    const n=changesAt(frames,frames.length-1).length;
    toast((origin?.commits?batch.title+' · ':'')+(n?n+' file'+(n===1?'':'s')+' changed':setupOf(batch)!==setupOf(prev)?'Project setup updated':'Coverage updated')+(follow?'':' · Select Latest to see updates'));
  }
}
function help(){
  const part=(title,text)=>'<p><strong>'+title+'</strong> · '+text+'</p>';
  dialog('Explore Code Harbor',
    part('Move around','Drag to orbit. Pan with the arrow keys or W A S D, the arrows at the right, a sideways swipe on a trackpad, Shift-drag or right-drag. On a touch screen, drag with two fingers. Scroll or pinch to zoom. Press H to return to the skyline, and L to hide or show the lists at the left.')+
    part('Inspect a file','Click a building or use Ctrl/⌘ K. Open Cutaway for the office floor. Choose Changes for a line comparison or History to revisit the file.')+
    part('Boroughs','A borough is a folder. It is one connected area, sized by its files, with its own colors. Smaller names on zoom are its subfolders. Files loose in a large folder are grouped by name and use. Those groups carry a ~ and are not folders. Click a name to outline a borough and see what it imports and what imports it.')+
    part('Read the skyline','Size comes from two things: how long a file is, and how much depends on it. That second part counts the files that import it (for Swift, the files that mention its types, extension members or global names), tests aside, then the endpoints it serves, the connections it opens and whether it is a way in. So a short file that everything needs is broad and tall with columns at the door, and a long file nothing needs is slim. The biggest in each borough carry their name on the roof. HTML is about how things look, so its pages are stacked in one or two wide white buildings, a pane for each. Click the building for the list, then a pane for its page. Code is always the tallest. Styles, pages, terminals, landmarks and scenery stay under the typical code building. Exterior stairs suggest decision points, capped at 11 flights and by the height of the front. These are visual estimates. Low houses, parks, boats at sea and the far shore are scenery.')+
    part('City','Choose New York, Gotham, Steampunk or Cyberpunk at the top of the page. They share one plan and one set of rules, so each building keeps its place, its size and its meaning. Only the style and the light differ.'+(city.signal?' The signal on the cloud is bright while the snapshot has changes, and its beam rises from the borough with the most changed files. With no changes it is dim. The gargoyles, the wheel windows, the works in the harbor, the smoke and the steam are scenery.':'')+(city.scenery?' '+city.scenery:''))+
    part('Built from','The shape of a building shows what its code is mostly made of. '+constructs.filter(c=>c.body).map(c=>c.name+': '+c.body).join('. ')+'. A file with some of another construct gets a part for it, such as a small tank on the roof for a cache or pipes up the wall for parallel work. Design patterns add signs of their own, such as scaffolding for a Builder or a radio mast for an Observer. Pick one in the list to fade everything else. All of it is a guess from the words in the code.')+
    part('Library','The public library in the park holds one book for each outside library that the code imports. A book has the color of its language, and it is thicker when more files use it. The building grows with the number of libraries, up to 100: it gains a wing on the right, one on the left, a hall at the back and a hall on top, one for every 20. Click the building for the list, then a name to light up every file that uses it. A library that is only listed in a file such as package.json, and never imported, gets no book. What comes with the language itself is left out.')+
    part('Walkways','Two buildings are joined when their files use each other a lot, stand close, and have nothing between them. More uses give the walkway more floors. Connections in Layers hides them.')+
    part('Languages','The older a language is, the older its buildings look. '+city.ages+' A banner by the door has the logo of the language. The list at the left has the year it was first released, which is not the age of the file. Pick a language in the list to fade everything else.')+
    part('Services','A colored roof means the file opens a connection to that service. A colored edge means it works through a connection opened elsewhere. Pick a service in the list to fade everything else. In the port, each ship is a container from a compose file, and a longer ship with more crates has more configuration. Six lie along the quay and the rest wait at anchor. Amazon services have their own quay.')+
    part('Warehouses','A warehouse is a store the code keeps data in, with its name on the wall and its roof in the color of the service. Databases and Amazon stores are on the water. Browser storage and local files are on the island whose code uses them.')+
    part('Shops','A shop front says what a building works with: a bookstore for documents, a post office for messages, a restaurant for code that takes a request and has a model prepare the answer. They are guesses from names and use, on one or two buildings in a borough.')+
    part('Islands and bridges','A user interface kept apart from its server gets its own island. So do docs and tools that the running code never imports, and the app clips and widgets of an Xcode project. All its other targets stay with the app, unit and UI tests included. All islands are connected. Where no API call joins one to the main island, a land bridge does, with cars for the code they share. Click it to see what that is. Each bridge is one API and lands near the code it serves. It is wider with more endpoints and taller with more layers of code behind it. An arch or truss only reads, towers with hanging cables also write, and a mast with straight cables streams. Other differences only tell bridges apart. Amber lanterns mean the code can reach a model. An API that nothing on the map calls is left out. In a project with no interface of its own, the bridges lead to the mainland, half of them on each shore.')+
    part('Traffic','Cars keep to the streets, the waterfront and the bridges. What drives over a bridge shows what its calls are like, read from the code. Cars and scooters are small reads, and vans are small changes. Trucks carry files and long lists. Buses are small calls that take a while, such as a question to a model. Tractor trailers are both big and slow, and everybody queues behind them. More vehicles mean more places in the code that make the call. Two police cars with flashing lights go round the streets when the code handles passwords, SSH, signing in or secrets, close to those buildings. In Gotham, the Batmobile is out as well, at all hours. Calls that push live updates, such as server-sent events, WebSockets and webhooks, run an elevated train with a station on each shore. Open a bridge to see what each endpoint sends across.')+
    part('Models','A thick bridge leads to each model provider that the code calls. A provider that nothing calls is not on the map. An organ is Opus, a columned hall is Sonnet, a three-storey pagoda is Haiku and a field of bars makes embeddings. Flags count the jobs each model has. A purple ring marks reused code, modeled the same wherever it appears.')+
    part('Timelapse','Choose Timelapse at the bottom to see the project built from nothing, or taken down again. The buttons at the top work like a tape: take it down, pause, build it. Files come in the order they were first committed.')+
    part('Live changes','A new file goes up under a crane, an edited one shakes and takes its new size, and a deleted one is demolished. A folder shows saved files, and a GitHub repository shows new commits.')+
    part('Sound','Changes make a sound: a rumble when the ground shifts or a building comes down, hammers when one goes up, two knocks when one changes, a swell of water for a new island and plucked cables for a new bridge. Sound starts muted. Turn it on, or off again, with the speaker at the right, or M. When on, changes also sound while this tab is in the background.')+
    part('Helicopter tour','The helicopter at the right, or F, flies around the city and over its roofs, round after round. Drag, zoom, pan, pick a building or press Esc to take over from there. It waits while a window like this one is open, and it also flies during a timelapse.')+
    part('Ride along','The gold button at the right, or C, puts you right behind the car of the city on its round through the streets, and from time to time over a bridge and back: a yellow cab in New York, the Batmobile in Gotham, a steam carriage in Steampunk and a hover car in Cyberpunk. Choose another city on the way, and its car takes over. Use the button again, or Esc, to zoom back out to the whole city. Drag or zoom to stay where you are. A timelapse has to be paused or done first, as it keeps changing the streets.')+
    part('Photo','The camera at the right, or P, takes a picture of what you see, without the panels. Turn and zoom the city first. Save or copy it, with or without the names. With several islands, you can leave some of them out of the picture.')+
    part('Time and tests','Green marks new or rebuilt files. Amber marks edits and retirements. Cleared lots represent deletions. Old outlines trace the previous size. Test coverage shows tested lines as gold windows after dark. Night alone uses cool lamps, never gold.')+
    part('Data','People carry requests, and a gold badge marks arrival over the bridge. Data travels in tractor trailers. They bring answers back over the bridges, and run between warehouses and the files that open them, in the color of the store. Click a building to follow its routes. Without an activity file the traffic is only an illustration.'))
}
$('find').onclick=searchFiles;$('help').onclick=help;$('activity').onclick=()=>mode==='activity'?closePanel():activity();
$('dismiss').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
$('closePanel').onclick=closePanel;
// Slides the lists at the left in or out. The choice lasts as long as the tab.
function toggleSide(show){
  $('side').hidden=!show;
  const tab=$('sideTab'),label=(show?'Hide':'Show')+' the lists';
  tab.setAttribute('aria-expanded',String(show));tab.setAttribute('aria-label',label);tab.title=label+' (L)';
  try{sessionStorage.setItem('side',show?'open':'closed')}catch(err){}
  dirty=true
}
// A narrow window has room for the lists or the panel, but not for both.
$('sideTab').onclick=()=>{const covered=!$('side').hidden&&!$('side').offsetWidth;if(covered)closePanel();toggleSide(covered||$('side').hidden)};
function toggleLayers(expand){
  if(!expand!==$('layerBody').hidden&&expand&&innerHeight<1100)toggleAreas(false);
  $('layerBody').hidden=!expand;$('layerTitle').setAttribute('aria-expanded',String(expand));dirty=true
}
$('layerTitle').onclick=()=>toggleLayers($('layerBody').hidden);
function toggleAreas(expand){
  if(expand&&(innerHeight<1100||mobile()))toggleLayers(false);
  $('areaBody').hidden=!expand;$('areaTitle').setAttribute('aria-expanded',String(expand));dirty=true
}
$('serviceTitle').onclick=()=>{const b=$('serviceBody');b.hidden=!b.hidden;$('serviceTitle').setAttribute('aria-expanded',String(!b.hidden));dirty=true};
$('formTitle').onclick=()=>{const b=$('formBody');b.hidden=!b.hidden;$('formTitle').setAttribute('aria-expanded',String(!b.hidden));dirty=true};
$('tongueTitle').onclick=()=>{const b=$('tongueBody');b.hidden=!b.hidden;$('tongueTitle').setAttribute('aria-expanded',String(!b.hidden));dirty=true};
$('areaTitle').onclick=()=>toggleAreas($('areaBody').hidden);
// Another city in the same plan: every lot, size and view stays where it is.
// The panels take the stone, the band and the lettering of the city.
function wearCity(){const root=document.documentElement;if(root)root.dataset.city=Object.keys(cities).find(k=>cities[k]===city)}
function setCity(key){
  const next=Object.hasOwn(cities,key)&&cities[key],from=city;if(!next||next===from)return;
  city=next;wearCity();showFlight();$('style').value=key;try{sessionStorage.setItem('city',key)}catch(err){}
  for(const isle of grid.islands||[])for(const b of isle.plan.boroughs)b.quarter=b.quarter===from.gallery?next.gallery:next.quarters[from.quarters.indexOf(b.quarter)];
  if(frames.length)updateScene()
}
$('style').innerHTML=Object.entries(cities).map(([key,c])=>'<option value="'+key+'">'+esc(c.name)+'</option>').join('');
$('style').onchange=e=>setCity(e.target.value);
wearCity();
for(const name of ['coverage','changes','ghost','flow','names','areas','night','services','titles','address','shops'])$(name).onchange=()=>{
  if(name==='titles'||name==='shops')makeLots();
  if(name==='services'){if(place?.service)closePanel();makeLots()}
  if(name==='flow'&&$('flow').checked)toast(active().requests?'Data · Reported counts, illustrative routes':'Data · Simulated traffic');
  reroute();rebuild();showLayerKey();if(mode==='file')showFile()
};
$('prev').onclick=()=>gotoFrame(index-1);$('next').onclick=()=>gotoFrame(index+1);
$('latest').onclick=()=>gotoFrame(frames.length-1);$('time').oninput=e=>gotoFrame(Number(e.target.value));
$('home').onclick=()=>{closePanel();home()};$('plus').onclick=()=>zoom(.78);$('minus').onclick=()=>zoom(1.28);
const pointers=new Map(),arrows={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'};
let startPoint=null,drag=false;
function cursor(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
let hovering='';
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
  if(k==='h')$('home').click();if(k==='f'&&!e.repeat)takeOff();if(k==='c'&&!e.repeat)ride();if(k==='l')$('sideTab').click();if(k==='p'){e.preventDefault();photoDialog()}if(k==='m'&&!e.repeat)switchSound();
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
window.addEventListener('resize',()=>{resize();if(!mode&&frames.length)home(true)});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Graphics paused. Waiting for the display to reconnect.')});
canvas.addEventListener('webglcontextrestored',()=>{Object.assign(view,new HarborRenderer(canvas));resize();rebuild()});
try{setCity(sessionStorage.getItem('city'))}catch(err){}
{let was=null;try{was=sessionStorage.getItem('side')}catch(err){}toggleSide(was?was==='open':!mobile())}
resize();if(mobile()||innerHeight<800)for(const k of ['service','tongue','form'])$(k+'Title').onclick();
else if(innerHeight<1080)$('tongueTitle').onclick();
toggleLayers(!mobile()&&innerHeight>=1100);toggleAreas(!mobile()&&innerHeight>540);if(innerHeight>=1100&&!mobile())toggleLayers(true);
