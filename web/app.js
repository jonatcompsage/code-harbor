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
const timeline=new Timeline();
let hovering='';
let slots=[],grid={},lots=[],mesh,highlight,selected='',hovered='',cutaway=false,mode='',tab='code',projectName='',source='';
let building=null,following=true,epoch=0,lastScan='',skipped=0,paused=false,noticeTimer,dirty=true,transition=null,markers=[],sim=0,last=0;
let limits=snapshotLimits;
// Connections in the selected snapshot, what they look like, and the picked one.
let web=null,sites={list:[],ports:[]};
let links=null,fix=fixtures({solo:true}),routes=[],place=null,jump=0;
const cam={az:-.61,el:.68,dist:180,target:[0,6,0]},keys=new Set();
const active=()=>timeline.active,isLatest=()=>timeline.latest;
const focusLot=()=>lots.find(l=>l.path===selected);
// Reading connections takes a moment, so each snapshot is read once, when shown.
const webOf=f=>f.web??=connect(f.files,grid.apps?.length?grid.apps:undefined,manifestsOf(f));
const linksOf=f=>grid.solo?null:webOf(f);
// Past commits carry no compose file, so they show the latest one.
const composeOf=f=>f.compose??timeline.frames.at(-1).compose??[];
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
  for(let i=timeline.index-1;i>=0;i--){let p=timeline.frames[i].files.get(path);if(p)return p}
}
function makeLots(moving=false){
  web=webOf(active());links=linksOf(active());grid.bare=!!building;weigh(grid,active().files,web);setLimits(grid,active().files);
  if(moving&&!(Math.abs(grid.low/grid.steady-1)<.25))grid.steady=grid.low;
  fix=fixtures(grid,links);
  const shown=$('services').checked,list=outside(web,composeOf(active()));const library=placeLibrary(grid,shelfOf(active()));placePorts(grid,list);placeSheds(grid,list);
  sites={list,library,ports:shown?portsFor(grid,list):[],sheds:shown?shedsFor(grid,list):[]};
  lots=buildLots(grid,timeline.frames,timeline.index,links,shown?web.services.of:null);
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
  const signal=city.signal?signalFor(lots,changesAt(timeline.frames,timeline.index)):null;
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
function render(now,[dx,dy]=lensShift()){
  const data=$('flow').checked,calm=!view.gl||motion.matches&&!flight?.car;
  view.camera(cam,dx,dy);
  const flow=data?trafficMesh(routes,sim,!!active().requests):null,air=weather&&view.gl&&timeline.frames.length?airMesh(view,weather):null;
  const cars=mesh?.pieces&&!data?carsMesh(mesh,fix,calm?0:now/1000,$('night').checked||!!city.signal||!!city.dim,(x,z)=>view.seen(x,z)):null;
  const plates=mesh?.pieces&&view.gl&&$('address').checked?addressMesh(mesh,lots,view):null;
  if(view.real)view.real.survey=$('coverage').checked&&!$('night').checked;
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
  if(!dirty&&!view.real?.refining&&(motion.matches||!data&&calm||now-last<(view.gl?31:75)))return;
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
  makeLots(moving);
  rebuild(moving);showLayerKey();listAreas();listServices();
  $('when').textContent=active().title;
  $('time').max=Math.max(1,timeline.frames.length-1);$('time').disabled=timeline.frames.length<2;$('time').value=timeline.index;$('time').setAttribute('aria-valuetext',active().title);
  $('prev').disabled=!timeline.index;$('next').disabled=isLatest();$('latest').disabled=isLatest();$('latest').textContent=source==='watch'&&!paused?'Live':'Latest';
  $('count').textContent=changesAt(timeline.frames,timeline.index).length;
  if(mode==='file')showFile();if(mode==='place')showPlace();if(mode==='activity')activity();
}
function gotoFrame(n){
  timeline.select(n);hovered='';updateScene();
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
  timeline.reset([{files:new Map(),title:'No project'}]);slots=[];grid=cityPlan(slots,active().files);
  selected=hovered='';place=null;cutaway=false;hidePanel();projectUI();updateScene();home(true)
}
function help(){
  const part=(title,text)=>'<p><strong>'+title+'</strong> · '+text+'</p>';
  dialog('Explore Code Harbor',
    part('Move around','Drag to orbit. Pan with the arrow keys or W A S D, the arrows at the right, a sideways swipe on a trackpad, Shift-drag or right-drag. On a touch screen, drag with two fingers. Scroll or pinch to zoom. Press H to return to the skyline, and L to hide or show the lists at the left.')+
    part('Inspect a file','Click a building or use Ctrl/⌘ K. Open Cutaway for the office floor. Choose Changes for a line comparison or History to revisit the file.')+
    part('Boroughs','A borough is a folder. It is one connected area, sized by its files, with its own colors. Smaller names on zoom are its subfolders. Files loose in a large folder are grouped by name and use. Those groups carry a ~ and are not folders. Click a name to outline a borough and see what it imports and what imports it.')+
    part('Read the skyline','Size comes from two things: how long a file is, and how much depends on it. That second part counts the files that import it (for Swift, the files that mention its types, extension members or global names), tests aside, then the endpoints it serves, the connections it opens and whether it is a way in. So a short file that everything needs is broad and tall with columns at the door, and a long file nothing needs is slim. The biggest in each borough carry their name on the roof. HTML is about how things look, so its pages are stacked in one or two wide white buildings, a pane for each. Click the building for the list, then a pane for its page. Code is always the tallest. Styles, pages, terminals, landmarks and scenery stay under the typical code building. Exterior stairs suggest decision points, capped at 11 flights and by the height of the front. These are visual estimates. Low houses, parks, boats at sea and the far shore are scenery.')+
    part('City','Choose New New York, New York, Gotham, Steampunk or Cyberpunk at the top of the page. They share one plan and one set of rules, so each building keeps its place, its size and its meaning. Only the style and the light differ.'+(city.signal?' The signal on the cloud is bright while the snapshot has changes, and its beam rises from the borough with the most changed files. With no changes it is dim. The gargoyles, the wheel windows, the works in the harbor, the smoke and the steam are scenery.':'')+(city.scenery?' '+city.scenery:''))+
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
    part('Ride the ferry','New New York has a ferry. The ship at the right, or B, puts you on its top deck, where you look over the rail at the skyline while it crosses the harbor. Use the button again, or Esc, to zoom back out.')+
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
function wearCity(){Mesh.detailed=!!(city.real&&view.real&&!Mesh.baked);const root=document.documentElement;if(root)root.dataset.city=Object.keys(cities).find(k=>cities[k]===city)}
function setCity(key){
  const next=Object.hasOwn(cities,key)&&cities[key],from=city;if(!next||next===from)return;
  city=next;wearCity();showFlight();$('style').value=key;try{sessionStorage.setItem('city',key)}catch(err){}
  // Cities with as many looks trade them one for one. A realistic city has its own
  // few, so the others remember what each borough wore.
  for(const isle of grid.islands||[]){
    if(!from.real)for(const b of isle.plan.boroughs)b.worn=from.quarters.indexOf(b.quarter);
    if(next.real||isle.plan.boroughs.some(b=>b.worn==null))dress(isle.plan);
    else for(const b of isle.plan.boroughs)b.quarter=b.worn<0?next.gallery:next.quarters[b.worn]
  }
  if(timeline.frames.length)updateScene()
}
// The realistic city opens first wherever the browser can draw it, and New York elsewhere.
const firstCity=was=>Object.hasOwn(cities,was||'')?was:view.real?'realistic':'new-york';
$('style').innerHTML=Object.entries(cities).sort(([a],[b])=>(b==='realistic')-(a==='realistic')).map(([key,c])=>'<option value="'+key+'">'+esc(c.name)+'</option>').join('');
$('style').onchange=e=>setCity(e.target.value);
$('style').value='new-york';wearCity();
for(const name of ['coverage','changes','ghost','flow','names','areas','night','services','titles','address','shops'])$(name).onchange=()=>{
  if(name==='titles'||name==='shops')makeLots();
  if(name==='services'){if(place?.service)closePanel();makeLots()}
  if(name==='flow'&&$('flow').checked)toast(active().requests?'Data · Reported counts, illustrative routes':'Data · Simulated traffic');
  reroute();rebuild();showLayerKey();if(mode==='file')showFile()
};
$('prev').onclick=()=>gotoFrame(timeline.index-1);$('next').onclick=()=>gotoFrame(timeline.index+1);
$('latest').onclick=()=>gotoFrame(timeline.frames.length-1);$('time').oninput=e=>gotoFrame(Number(e.target.value));
$('home').onclick=()=>{closePanel();home()};$('plus').onclick=()=>zoom(.78);$('minus').onclick=()=>zoom(1.28);
{let was=null;try{was=sessionStorage.getItem('side')}catch(err){}toggleSide(was?was==='open':!mobile())}
resize();if(mobile()||innerHeight<800)for(const k of ['service','tongue','form'])$(k+'Title').onclick();
else if(innerHeight<1080)$('tongueTitle').onclick();
toggleLayers(!mobile()&&innerHeight>=1100);toggleAreas(!mobile()&&innerHeight>540);if(innerHeight>=1100&&!mobile())toggleLayers(true);
