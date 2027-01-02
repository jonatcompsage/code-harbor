'use strict';
// On the deck of the ferry, in a realistic city. The camera stands at the open end of
// the top deck, before the pilot house, and looks across the rail at the skyline. The
// ferry is the same at both ends, so when the city falls behind, it walks across.
// It is a ride like the one behind the car: the same ways in and out end it.
const ferryOf=()=>{const piece=mesh?.pieces?.get('boat 0'),b=mesh?.harbor?.fleet?.get('boat 0');return piece&&b?{piece,b}:null};
function deckView({piece,b},f){
  const k=b.k,box=grid.islands[0].box,dx=(box[0]+box[1])/2-b.x,dz=(box[2]+box[3])/2-b.z,to=Math.atan2(dz,dx),off=Math.atan2(Math.sin(to-b.turn),Math.cos(to-b.turn));
  // Which end faces the city. It changes late, so that a small turn changes nothing.
  if(f.end==null)f.end=f.place=Math.cos(off)>=0?1:-1;else if(Math.cos(off)*f.end<-.25)f.end=-f.end;
  const side=Math.tanh(Math.sin(off)*3),u=f.place*(5.42+.2*Math.abs(side))*k,v=-side*.42*k,c=Math.cos(b.turn),s=Math.sin(b.turn);
  const eye=[b.x+u*c-v*s,-2+3.84*k+(piece.pose?.dy||0)+3*k*Math.max(0,1-f.place*f.place),b.z+u*s+v*c],el=.01,dist=14,az=Math.atan2(-Math.cos(to),-Math.sin(to));
  return {target:sub(eye,mul([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],dist)),dist,el,az}
}
function board(){
  if(flight?.deck)return home();
  if(!city.real)return;
  if(!lots.some(l=>l.file)){toast('Open a project first, then take the ferry.');return}
  if(!carsShown()||!ferryOf()){toast('The ferry needs WebGL, which this browser has turned off.');return}
  const now=performance.now();handOver();flight={car:true,deck:true,from:{...cam,target:[...cam.target]},start:now,at:now};
  dirty=true;showFlight();toast('On the deck of the ferry · drag, zoom or press Esc to get off')
}
function sailWith(now){
  const f=flight,host=city.real&&ferryOf();if(!host)return home();
  const dt=clamp((now-f.at)/1000,0,.1);f.at=now;
  const to=deckView(host,f);if(f.place!==f.end)f.place=clamp(f.place+Math.sign(f.end-f.place)*dt*.55,-1,1);
  comeDown(f,to,clamp((now-f.start)/3400,0,1));Object.assign(cam,to);dirty=true
}
// The button is there when the city has a ferry to ride.
function showDeck(){
  const b=$('deck'),on=!!flight?.deck,say=on?'Leave the ferry and zoom out':'Ride the ferry';
  b.hidden=!city.real;b.title=say+' (B)';b.setAttribute('aria-label',say);b.setAttribute('aria-pressed',String(on))
}
$('deck').onclick=board;showFlight();
