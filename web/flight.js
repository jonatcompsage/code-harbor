'use strict';
// The helicopter tour. It flies a closed loop: one turn around the city from
// outside, then one over its roofs, and out again. Each round ends where the
// next begins. The camera can also ride behind the car of the city. Any other
// move of the camera ends either one, right where it is.
let flight=null;
const flightSteps=240;

// The land to fly around, and everything that stands in the way.
function flightGround(){
  const tall=lots.filter(l=>l.file).map(l=>[l.x,l.z,l.height]);if(!tall.length)return null;
  const xs=tall.map(t=>t[0]),zs=tall.map(t=>t[1]),x1=Math.min(...xs)-10,x2=Math.max(...xs)+10,z1=Math.min(...zs)-10,z2=Math.max(...zs)+10;
  const top=Math.max(...tall.map(t=>t[2])),rx=Math.max((x2-x1)/2,(z2-z1)*.24,42),rz=Math.max((z2-z1)/2,(x2-x1)*.24,42);
  for(const m of fix.models)tall.push([m.x,m.z,m.height]);
  for(const p of sites.ports)tall.push([p.x,p.z,30]);
  // Bridges, up to the tops of their towers.
  for(const p of [...fix.spans,...fix.trunks]){const b=farEnd(p,12);for(let i=0;i<=8;i++)tall.push([p.a[0]+(b[0]-p.a[0])*i/8,p.a[1]+(b[1]-p.a[1])*i/8,(p.rise||0)+38])}
  return {x:(x1+x2)/2,z:(z1+z2)/2,rx,rz,top,tall}
}
// Where the helicopter is at each step, and what it looks at.
function flightPath(){
  const land=flightGround();if(!land)return null;
  const n=flightSteps,{x,z,rx,rz,top,tall}=land,round=i=>(i%n+n)%n,eye=[],look=[],floor=[],wish=[];
  const out=i=>{const s=(1+Math.cos(i/n*Math.PI*2))/2;return s*s*(3-2*s)};
  for(let i=0;i<n;i++){
    const turn=i/n*Math.PI*4+.5,s=out(i),far=.34+.86*s;
    eye.push([x+Math.sin(turn)*(rx*far+46*s),0,z+Math.cos(turn)*(rz*far+46*s)])
  }
  for(let i=0;i<n;i++){
    // From outside it looks across to the middle, and from above along its way.
    const [ex,,ez]=eye[i],s=out(i),a=eye[round(i-2)],b=eye[round(i+2)],L=Math.hypot(b[0]-a[0],b[2]-a[2])||1,way=[(b[0]-a[0])/L,(b[2]-a[2])/L];
    const near=[ex+way[0]*84,ez+way[1]*84],mid=[x+(ex-x)*.24+way[0]*22,z+(ez-z)*.24+way[1]*22],at=[near[0]+(mid[0]-near[0])*s,8+top*.14*s,near[1]+(mid[1]-near[1])*s];
    look.push(at);
    const away=Math.hypot(at[0]-ex,at[2]-ez),low=at[1]+away*.24;
    wish.push(Math.max(low,at[1]+away*.3*s,(top*.8+16)*(1-s)+(top*.5+18)*s));
    floor.push(Math.max(0,...tall.filter(t=>Math.hypot(t[0]-ex,t[1]-ez)<24).map(t=>t[2]))+13)
  }
  // It climbs before a tall building and not at its wall: the highest floor near
  // each step, made smooth over the same reach, never gets below the floor.
  const reach=9,high=wish.map((w,i)=>{let m=w;for(let j=-reach;j<=reach;j++)m=Math.max(m,floor[round(i+j)]);return m});
  for(let i=0;i<n;i++){let sum=0;for(let j=-reach;j<=reach;j++)sum+=high[round(i+j)];eye[i][1]=sum/(reach*2+1)}
  const miles=[0];for(let i=0;i<n;i++)miles.push(miles[i]+Math.hypot(...sub(eye[round(i+1)],eye[i])));
  return {eye,look,miles,seconds:clamp(miles[n]/15,70,180)}
}
// A point of the loop, by the part of its length that is behind.
function flightAt(path,part){
  const {eye,look,miles}=path,n=eye.length,gone=(part-Math.floor(part))*miles[n];
  let lo=0,hi=n;while(hi-lo>1){const mid=(lo+hi)>>1;if(miles[mid]<=gone)lo=mid;else hi=mid}
  const t=(gone-miles[lo])/(miles[lo+1]-miles[lo]||1);
  const curve=list=>{const [a,b,c,d]=[-1,0,1,2].map(k=>list[(lo+k+n)%n]);return [0,1,2].map(i=>b[i]+.5*t*(c[i]-a[i]+t*(2*a[i]-5*b[i]+4*c[i]-d[i]+t*(3*(b[i]-c[i])+d[i]-a[i]))))};
  return {eye:curve(eye),look:curve(look)}
}
const cameraEye=()=>add(cam.target,[Math.sin(cam.az)*Math.cos(cam.el)*cam.dist,Math.sin(cam.el)*cam.dist,Math.cos(cam.az)*Math.cos(cam.el)*cam.dist]);
// From here on the camera moves by itself.
function handOver(){endFlight();if(mode)closePanel();transition=null;keys.clear();following=false}
function takeOff(){
  if(flight&&!flight.car)return endFlight();
  const path=flightPath();if(!path){toast('Open a project first, then take the tour.');return}
  handOver();
  // Join the loop where it is nearest.
  const at=cameraEye();let best=0,least=Infinity;
  path.eye.forEach((e,i)=>{const d=Math.hypot(...sub(e,at));if(d<least){least=d;best=i}});
  const part=path.miles[best]/path.miles[path.eye.length],spot=flightAt(path,part);
  flight={path,lots,part,age:0,at:performance.now(),offEye:sub(at,spot.eye),offLook:sub(cam.target,spot.look)};
  dirty=true;showFlight();toast('Helicopter tour · drag, zoom or press Esc to take over')
}
function endFlight(){if(!flight)return;flight=null;dirty=true;showFlight()}
function flyOn(now){
  if(flight.car)return rideOn(now);
  const f=flight,dt=clamp((now-f.at)/1000,0,.1);f.at=now;
  // It hovers while a dialog is open.
  if($('dialog').open)return;
  if(f.lots!==lots){
    // The city changed. Go on along the new loop from the same place. A timelapse
    // starts with no buildings at all, and until the first one the old loop will do.
    const path=flightPath();
    if(path){const was=flightAt(f.path,f.part),spot=flightAt(path,f.part);f.offEye=add(f.offEye,sub(was.eye,spot.eye));f.offLook=add(f.offLook,sub(was.look,spot.look));f.path=path}
    f.lots=lots
  }
  f.age+=dt;f.part=(f.part+dt/f.path.seconds*Math.min(1,f.age/2))%1;
  // The way from where the camera was to the loop shrinks to nothing. It goes up
  // faster than it goes along, to be over the roofs in time.
  const pull=dt*1.2*Math.min(1,f.age/1.5),ease=Math.exp(-pull),lift=f.offEye[1]<0?Math.exp(-pull*2.5):ease;
  f.offEye=[f.offEye[0]*ease,f.offEye[1]*lift,f.offEye[2]*ease];f.offLook=mul(f.offLook,ease);
  const spot=flightAt(f.path,f.part),eye=add(spot.eye,f.offEye),target=add(spot.look,f.offLook),v=sub(eye,target),dist=Math.max(12,Math.hypot(...v)),az=Math.atan2(v[0],v[2]);
  // The nearest way to say the same direction keeps the trip home short.
  Object.assign(cam,{target,dist,el:clamp(Math.asin(clamp(v[1]/dist,-1,1)),.17,1.54),az:az>Math.PI-.46?az-Math.PI*2:az});dirty=true
}
// Behind the car of the city, from cars.js.
// A timelapse that runs lays new streets all the time.
const roadWorks=()=>!!building&&!building.held&&!(building.back?building.empty:building.over);
// Cars are only drawn with WebGL.
function carsShown(){return !!view.gl}
// The view from behind the car. The camera keeps to the road the car came along,
// so it never cuts through a corner building. Both ends are the middle of a short
// stretch, which makes the turns round and keeps the car in a narrow picture too.
// Where the car turns back, it looks down from higher up.
function rideView(p,clock){
  const L=p.way.length,d=gone(p,0,clock),mid=(from,to)=>{let x=0,y=0,z=0;for(let i=0;i<=8;i++){const q=pointOn(p.way,((d+from+(to-from)*i/8)%L+L)%L);x+=q[0]/9;y+=q[3]/9;z+=q[1]/9}return [x,z,y]};
  const [ex,ez,ey]=city.real?mid(-9.5,-5.5):mid(-14,-8),[tx,tz,ty]=city.real?mid(-2.5,3.5):mid(-3,5),v=[ex-tx,ey-ty+(city.real?.9:2.6)+Math.max(0,9-Math.hypot(ex-tx,ez-tz))*.9,ez-tz],dist=Math.hypot(...v);
  return {target:[tx,ty+(city.real?1.25:2.3),tz],dist,el:Math.asin(v[1]/dist),az:Math.atan2(v[0],v[2])}
}
function ride(){
  // Out of the car, and back to the whole city.
  if(flight?.car&&!flight.deck)return home();
  if(!lots.some(l=>l.file)){toast('Open a project first, then ride along.');return}
  if(!carsShown()){toast('The cars need WebGL, which this browser has turned off.');return}
  if(roadWorks()){toast('The streets are still being built. Pause the timelapse to ride along.');return}
  const p=ownCar();if(!p){toast('This city has too few streets for a ride yet.');return}
  // Requests take the place of the cars while Data is on.
  if($('flow').checked){$('flow').checked=false;$('flow').onchange()}
  handOver();flight={car:true,way:p.way,from:{...cam,target:[...cam.target]},start:performance.now()};
  dirty=true;showFlight();toast('Riding behind the '+city.ownCar.name+' · drag, zoom or press Esc to get out')
}
// From where the camera was to where it rides, `t` from 0 to 1.
function comeDown(f,to,t){
  if(t>=1)return;const soft=u=>u*u*(3-2*u);
  // It comes down from above, and turns in behind the car before it is low.
  const {from}=f,u=soft(t),w=soft(Math.min(1,t*1.4)),turn=Math.atan2(Math.sin(to.az-from.az),Math.cos(to.az-from.az));
  to.target=add(mul(from.target,1-w),mul(to.target,w));to.az-=turn*(1-w);to.dist=from.dist*(to.dist/from.dist)**u+Math.max(0,90-from.dist)*Math.sin(Math.PI*u);to.el=Math.min(1.5,from.el+(to.el-from.el)*u+.7*Math.sin(Math.PI*u))
}
function rideOn(now){
  if(flight.deck)return sailWith(now);
  const f=flight,p=ownCar();
  if($('flow').checked)return endFlight();
  if(!p||roadWorks())return home();
  // New streets, a new round: rise over the roofs, to where the car is now.
  if(p.way!==f.way){f.way=p.way;f.from={...cam,target:[...cam.target]};f.start=now}
  const to=rideView(p,now/1000);comeDown(f,to,clamp((now-f.start)/3400,0,1));
  Object.assign(cam,to);dirty=true
}
function showFlight(){
  const on=!!flight&&!flight.car,along=!!flight?.car&&!flight.deck;
  for(const [id,now,key,say] of [['fly',on,'F',on?'End the helicopter tour':'Helicopter tour'],['along',along,'C',along?'End the ride and zoom out':'Ride behind the '+city.ownCar.name]]){
    const b=$(id);b.title=say+' ('+key+')';b.setAttribute('aria-label',say);b.setAttribute('aria-pressed',String(now))
  }
  if(typeof showDeck==='function')showDeck();
  const b=$('along');b.innerHTML=icon(city.ownCar.icon);b.dataset.icon=city.ownCar.icon;
  b.disabled=roadWorks();if(b.disabled)b.title='Ride behind the '+city.ownCar.name+' when the timelapse is paused or done'
}
$('fly').onclick=takeOff;$('along').onclick=ride;showFlight();
