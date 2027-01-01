'use strict';
// How traffic gets from a bridge into the streets. A bridge that meets the end of
// a cross street leads onto it, and its fast lane turns off along the
// waterfront. Any other bridge uses the waterfront alone. The ground paves the
// same ways, so cars always have a road under them. Points are on the
// straight plan: [x, z, half the width].
const streetHalf=1.72;
// A cross street is open when no lawn of the park covers it.
function streetEnd(plan,x,s){
  const i=plan.blocks.findIndex(b=>Math.abs(b.right-x)<.01),a=plan.blocks[i],b=plan.blocks[i+1];if(!a||!b)return null;
  const rows=Math.max(s>0?a.south:a.north,s>0?b.south:b.north),green=c=>c?.area===plan.park;
  for(let k=0;k<rows;k++){const j=s>0?k:-1-k;if(green(cellAt(plan,a.i,j))&&green(cellAt(plan,b.i,j)))return null}
  return rowLine(s*rows)
}
// `gap` is the distance to the next bridge, which has cars of its own.
function landRoad(plan,x,s,width,gap=60){
  const coast=coasts(plan,s),shore=shoreline(coast,x)-s,drive=x=>shoreline(coast,x)-s*5.4,half=width/2,end=streetEnd(plan,x,s),way=chance(plan.name+x+'turn')<.5?-1:1;
  const along=(dir,long)=>{
    const to=clamp(x+dir*long,plan.blocks[0].left+4,plan.blocks.at(-1).right-4),mid=coast.map(p=>p[0]).filter(c=>(c-x)*dir>.5&&(to-c)*dir>.5);if(dir<0)mid.reverse();
    return [...mid,to].map(c=>[c,drive(c),streetHalf])
  };
  const long=clamp(gap*.42,5,15),turn=[x,drive(x),streetHalf];
  if(end==null)return {street:false,slow:[[x,shore,half],turn,...along(way,long)],fast:[[x,shore,half],turn,...along(-way,long)]};
  const narrow=(drive(x)-shore)/(end-shore),middle=[x,drive(x),half+(streetHalf-half)*clamp(narrow,0,1)];
  return {street:true,slow:[[x,shore,half],middle,[x,end,streetHalf],[x,s*2.7,streetHalf]],fast:[[x,shore,half],turn,...along(way,long)]}
}
// The same on the map, with the corners rounded for the wheels.
function onRoad(isle,points){
  const out=[];
  for(let i=1;i<points.length;i++){
    const [a,b,h]=points[i-1],[c,d,k]=points[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/4));
    for(let j=i>1?1:0;j<=n;j++){const t=j/n;out.push([...isle.at(a+(c-a)*t,b+(d-b)*t),0,h+(k-h)*t])}
  }
  return soften(out,2.4)
}
function soften(points,r){
  const out=[points[0]];
  for(let i=1;i<points.length-1;i++){
    const [a,p,b]=[points[i-1],points[i],points[i+1]],u=Math.hypot(a[0]-p[0],a[1]-p[1]),v=Math.hypot(b[0]-p[0],b[1]-p[1]);
    if(Math.abs((p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0]))<.35*u*v){out.push(p);continue}
    const k=Math.min(r,u*.48),q=Math.min(r,v*.48),from=p.map((n,j)=>n+(a[j]-n)*k/u),to=p.map((n,j)=>n+(b[j]-n)*q/v);
    for(let n=0;n<=5;n++){const t=n/5;out.push(p.map((c,j)=>from[j]*(1-t)**2+2*c*t*(1-t)+to[j]*t*t))}
  }
  out.push(points.at(-1));return out
}
// Where a span touches an island: the place on the plan, and the shore.
const landOf=(s,isle)=>isle.app>=0?{x:s.bx,s:-1}:{x:s.ax,s:s.side||1};
function roadsOf(isle,spans,gates=[]){
  const out=spans.filter(s=>!s.avenue&&(isle.app<0||s.app===isle.app)).map(s=>{const l=landOf(s,isle);return {...l,...landRoad(isle.plan,l.x,l.s,s.width,s.gap)}});
  for(const g of gates)out.push({x:g.ax,s:g.side,...landRoad(isle.plan,g.ax,g.side,6.4)});
  return out
}
// Paving. A lane that needs no road of its own gets none.
function paveRoads(m,roads){
  const G=city.ground;
  for(const r of roads)for(const line of r.street?[r.fast,r.slow.slice(0,3)]:[r.fast,r.slow]){
    const mark=line===r.fast||!r.street;
    for(let i=1;i<line.length;i++){
      const [a,b,h]=line[i-1],[c,d,k]=line[i],n=Math.hypot(c-a,d-b)||1,u=(d-b)/n,v=(a-c)/n;
      m.as(MAT.paving,()=>m.quad([a+u*h,.14,b+v*h],[c+u*k,.14,d+v*k],[c-u*k,.14,d-v*k],[a-u*h,.14,b-v*h],G.avenue));
      if(i>1){if(mark)segment(m,a,b,c,d,.155,.12,G.line);m.as(MAT.paving,()=>m.drum(a,.125,b,Math.min(h,streetHalf),.015,G.avenue,Math.min(h,streetHalf),10))}
    }
  }
}
// Whether a point of the plan is off every one of these ways.
const offRoad=(roads,x,z,room)=>!roads.some(r=>Math.abs(r.x-x)<30&&[r.slow,r.fast].some(line=>line.some((p,i)=>i&&toLine([x,z],line[i-1],p)<Math.max(p[2],line[i-1][2])+room)));
