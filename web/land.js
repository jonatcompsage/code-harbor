'use strict';
// Land between the islands. An island that no API bridge reaches is joined to the
// main one by a land bridge, so nothing on the map stands alone. The docs and
// tools are upstream, and the avenue runs on to them. An interface without a
// known call to an API has a strip of land between two cross streets.

// What the files of an island share with the others: imports, and copied code.
function sharedBy(world,links,app){
  const kept=(links.shared??=new Map()).get(app);if(kept)return kept;
  const at=links.places??=new Map(),home=p=>{if(!at.has(p))at.set(p,world.home(p));return at.get(p)},out=[],seen=new Set();
  for(const [from,to] of links.uses||[])for(const q of to){const a=home(from),b=home(q);if(a!==b&&(a===app||b===app))out.push({from,to:q})}
  for(const [p,group] of links.twins||[])if(home(p)===app)for(const q of group)if(home(q)!==app&&!seen.has(p+'\n'+q)){seen.add(p+'\n'+q);out.push({from:p,to:q,twin:true})}
  links.shared.set(app,out);return out
}
// Where the main island ends upstream and the next one begins, on the plans.
const westEnd=plan=>[plan.minX+3.5,0],eastEnd=plan=>[plan.maxX-plan.tip*.45,-1];
// Both ends of a land bridge: a place on the shore, the way out, and five points
// along the shore that the land grows from. `lead` is the road on the island.
function shapeLand(world,n){
  const main=world.islands[0],isle=world.islands[n.app+1],unit=([a,b],[c,d])=>{const l=Math.hypot(c-a,d-b)||1;return [(c-a)/l,(d-b)/l]},five=[-1,-.5,0,.5,1];
  n.wide=18+4*chance(n.key+'wide');
  if(n.avenue){
    const [x,z]=westEnd(main.plan),[u,v]=eastEnd(isle.plan),from=main.plan.blocks[0].left,to=isle.plan.blocks.at(-1).right;
    const north=shoreline(coasts(isle.plan,-1),u),south=shoreline(coasts(isle.plan,1),u),half=Math.min(v-north,south-v)-.8;
    n.a=main.at(x,z);n.b=isle.at(u,v);n.out=unit(main.at(x+4,z),n.a);n.into=unit(n.b,isle.at(u-4,v));
    n.edges=[five.map(k=>main.at(x,z-k*10.5)),five.map(k=>isle.at(u,v-k*half))];
    n.lead=[[main.at(from,0),n.a],[n.b,isle.at((u+to)/2,v/2),isle.at(to,0)]]
  }else{
    const edge=(o,x,s)=>five.map(k=>landfall(o,x-k*12,s,-s*1.3));
    n.out=unit(landfall(main,n.ax,1,-5),n.a);n.into=unit(n.b,landfall(isle,n.bx,-1,5));n.edges=[edge(main,n.ax,1),edge(isle,n.bx,-1)];n.lead=null
  }
  return n
}
// A point on the middle line, as [x, z, height]. It leaves each shore head on.
const landTop=.27;
function landPoint(n,t){
  const L=Math.hypot(n.b[0]-n.a[0],n.b[1]-n.a[1])*.9,p=2*t**3-3*t*t+1,q=t**3-2*t*t+t,r=3*t*t-2*t**3,s=t**3-t*t;
  return [0,1].map(i=>p*n.a[i]+q*L*n.out[i]+r*n.b[i]+s*L*n.into[i]).concat(.2)
}
// The land bridge of an island, if it needs one. While no bridge of an interface
// is on the map, it takes the place of the middle one.
function landFor(world,links,app){
  let n=world.necks.get(app);
  if(!n){
    const own=[...world.spans.values()].filter(s=>s.app===app&&s.a&&s.b).sort((a,b)=>a.a[0]-b.a[0]),s=own[own.length>>1];if(!s)return null;
    n=shapeLand(world,{key:'land:'+app,app,ax:s.ax,bx:s.bx,a:s.a,b:s.b,gap:s.gap})
  }
  const shared=sharedBy(world,links,app);
  return {...n,land:true,style:'land',kind:'land',width:streetHalf*2,rise:3,curve:0,lift:0,shared,load:{car:4,van:1},callers:[]}
}
// The ways for cars. They end where the avenue begins.
function landWays(world,n){
  const half=streetHalf,line=spanLine(n,20).map(p=>[...p,half]);
  if(n.avenue){const on=p=>dense(p,4).map(q=>[...q,0,half]);return [walk([...on(n.lead[0]).slice(0,-1),...line,...on(n.lead[1]).slice(1)])]}
  const end=isle=>{const l=landOf(n,isle);return landRoad(isle.plan,l.x,l.s,n.width,n.gap)},[a,b]=[world.islands[0],world.islands[n.app+1]].map(isle=>[isle,end(isle)]);
  n.shores=['slow','fast'].map(k=>walk(onRoad(a[0],a[1][k])).length);
  return ['slow','fast'].map(k=>walk([...onRoad(a[0],a[1][k]).reverse(),...line.slice(1,-1),...onRoad(b[0],b[1][k])]))
}
function landMesh(m,n,ui){
  const G=city.ground,long=Math.hypot(n.b[0]-n.a[0],n.b[1]-n.a[1]),rows=Math.max(10,Math.round(long/5)),r=randomStream(streetSeed(n.key)),p=r()*6,sand=G.sand;
  const middle=t=>landPoint(n,t),side=t=>{const [a,b]=middle(Math.max(0,t-.01)),[c,d]=middle(Math.min(1,t+.01)),l=Math.hypot(c-a,d-b)||1;return [-(d-b)/l,(c-a)/l]};
  const half=(t,k)=>n.wide/2*(1+.1*Math.sin(t*9+p+k*2))+3.5*Math.abs(2*t-1)**3;
  // Near a shore the edge of the land turns into the shore itself.
  const spot=(t,k,far=0)=>{
    const [x,z]=middle(t),[u,v]=side(t),h=(half(t,k)+far)*k,out=[x+u*h,z+v*h];
    for(const [e,near] of [[0,Math.max(0,1-t*4)**2],[1,Math.max(0,1-(1-t)*4)**2]])if(near){
      const i=Math.round(k*2+2),q=n.edges[e][i],[a,b]=middle(e),[c,d]=side(e),w=half(e,k)*k;out[0]+=(q[0]-a-c*w)*near;out[1]+=(q[1]-b-d*w)*near
    }
    return out
  };
  const at=([x,z],y)=>[x,y,z],columns=[-1,-.5,0,.5,1];
  for(let i=0;i<rows;i++){
    const s=i/rows,t=(i+1)/rows,tint=blend(G.land,ui?G.uiLand:G.land,(s+t)/2);
    m.as(MAT.paving,()=>{for(let c=1;c<5;c++)m.quad(at(spot(s,columns[c-1]),landTop),at(spot(t,columns[c-1]),landTop),at(spot(t,columns[c]),landTop),at(spot(s,columns[c]),landTop),tint)});
    // A beach, and then the slope under the water.
    for(const k of [-1,1]){const [a,b]=[spot(s,k),spot(t,k)],[c,d]=[spot(s,k,1.5),spot(t,k,1.5)],[e,f]=[spot(s,k,3.4),spot(t,k,3.4)];m.quad(at(a,landTop),at(b,landTop),at(d,-.5),at(c,-.5),sand);m.quad(at(c,-.5),at(d,-.5),at(f,-2.5),at(e,-2.5),blend(sand,0x1f2a2c,.45))}
  }
  for(const [e,s] of [[0,1],[1,-1]])for(let c=1;c<5;c++){const [a,b]=[spot(e,columns[c-1]),spot(e,columns[c])];m.quad(at(a,landTop),at(b,landTop),at(b,0),at(a,0),sand)}
  const line=dense([...n.lead?n.lead[0].slice(0,-1):[],...Array.from({length:rows*2+1},(_,i)=>middle(i/rows/2).slice(0,2)),...n.lead?n.lead[1].slice(1):[]],3);
  m.as(MAT.paving,()=>polyline(m,line,landTop+.05,streetHalf*2,G.avenue));
  for(let i=1;i<line.length;i+=2)segment(m,...line[i-1],...line[i],landTop+.065,.13,G.line);
  // A path on one side and trees on both, with room at the ends.
  const away=r()<.5?-1:1,path=Array.from({length:rows+1},(_,i)=>{const t=i/rows,[x,z]=middle(t),[u,v]=side(t),h=away*(3.7+.7*Math.sin(t*12+p));return [x+u*h,z+v*h]});
  m.as(MAT.paving,()=>polyline(m,path,landTop+.03,1.05,G.path));
  for(let i=0;i<long*.95;i++){
    const t=.04+.92*r(),k=r()<.5?-1:1,from=k===away?5.7:3.1,room=half(t,k)-1.1,h=k*(from+(room-from)*Math.sqrt(r())),[x,z]=middle(t),[u,v]=side(t);
    if(room>from){const k=.7+r()*.75,X=x+u*h,Z=z+v*h;if(!n.lead?.some(way=>way.some((q,j)=>j&&toLine([X,Z],way[j-1],q)<4.2)))tree(m,X,Z,k,i%3>0,landTop)}
  }
  for(let i=0;i<long*.35;i++){const t=.06+.88*r(),k=r()<.5?-1:1,[x,z]=spot(t,k,.9+r()*1.8),w=.5+r()*1.1;m.drum(x,-1.4,z,w,1.1+r()*.8,G.wall,w*.55,5)}
  if(city.lamps)for(let d=3.5;d<long-2;d+=city.lamps.gap*1.3)for(const k of [-1,1]){
    const t=d/long,[x,z]=middle(t),[u,v]=side(t),X=x+u*k*2.35,Z=z+v*k*2.35;m.box(X,landTop,Z,.11,2.3,.11,city.lamps.post);m.as(MAT.lamp,()=>m.box(X,landTop+2.2,Z,.3,.26,.3,city.lamps.tint))
  }
}
function showLand(p,add){
  const isle=grid.islands[p.app+1],one=isle.name||'This island',main=grid.islands[0].name||projectName,rows=(twin,flip)=>p.shared.filter(s=>!!s.twin===twin&&(twin||(grid.home(s.from)===p.app)!==flip)),uses=rows(false,false),used=rows(false,true),same=rows(true);
  const line=s=>[short(s.from)+(s.twin?' and ':' imports ')+short(s.to),s.from];
  add('Used by '+one,uses.map(line));add('Used from '+one,used.map(line));add('The same code on both',same.map(line));
  return {top:'Land bridge · '+one+' to '+main,name:landName(p),facts:[uses.length+used.length?count(uses.length+used.length,'import'):'',same.length?count(same.length,'copied file'):'',p.shared.length?'':'nothing shared'].filter(Boolean),
    note:'Land joins these islands because no API call between them is on the map. '+(p.shared.length?'The cars stand for the code they share.':'They share no code either, so the road is empty.')}
}
const landName=p=>'Land to '+(grid.islands[p.app+1].name||'the next island');
