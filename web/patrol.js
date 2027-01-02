'use strict';
// Police cars, for code that guards something: passwords, SSH, signing in, and
// secrets. Two of them go round the streets by its buildings. The car
// the city is known for, from cars.js, is out as well, whatever the code does.
// From time to time it takes a bridge and has a look at the other side.
//
// What counts: a library the file imports, or words in its code. Comments and
// patterns to search for are left out, and so are tests and docs.
//   [name, libraries, words in the code]
const guards=[
  ['passwords',/^(?:bcrypt\w*|@node-rs\/(?:bcrypt|argon2)|argon2\w*|passlib|scrypt\w*)(?:$|[./])|crypto\/bcrypt$/,/\b(?:hash|verify|check|compare|validate|reset)_?passwords?\s*\(|\b(?:pbkdf2\w*|scrypt\w*|password_(?:hash|verify)|PasswordHash\w*|PasswordEncoder|getpass\.getpass)\s*\(|\bbcrypt\.\w+\(/i],
  ['SSH',/^(?:paramiko|asyncssh|fabric|ssh2|node-ssh|ssh2-sftp-client)(?:$|[./])|crypto\/ssh/,/\bSSHClient\s*\(|\.ssh\/|\b(?:known_hosts|authorized_keys|id_(?:rsa|ed25519)|ssh-(?:keygen|agent|add|keyscan)|sshpass)\b|^\s*(?:ssh|scp|sftp)\s+\S|["'](?:ssh|scp|sftp)["']\s*,/m],
  ['signing in',/^(?:jsonwebtoken|jose|jwt|pyjwt|passport\S*|next-auth|@auth\/\S+|@clerk\/\S+|authlib|oauthlib|openid-client|msal|@azure\/msal\S*|flask_login|django\.contrib\.auth|fastapi\.security|golang-jwt\S*)(?:$|[./])|golang-jwt|golang\.org\/x\/oauth2/,/\b(?:jwt\.(?:sign|verify|encode|decode)|jwtVerify|OAuth2\w*|HTTPBearer|HTTPBasic\w*|signInWith\w+|navigator\.credentials\.\w+)\s*\(|@(?:login_required|PreAuthorize|requires_auth)\b|\bSecurityFilterChain\b/],
  ['secrets',/^(?:cryptography|nacl|tweetnacl|libsodium\S*|hvac|keyring|secrets)(?:$|[./])/,/\b(?:Fernet|create(?:Cipheriv|Decipheriv|Hmac)|hmac\.(?:new|compare_digest|digest|New)|timingSafeEqual|secrets\.(?:token_\w+|compare_digest|choice)|randomBytes|crypto\.subtle\.\w+|crypto\.getRandomValues|get_secret_value|SecretManagerServiceClient|SecretClient)\s*\(|\bSecretStr\b/],
  ['safe requests',/^(?:helmet|csurf|csrf-csrf|flask_wtf\.csrf)(?:$|[./])/,/\bcsrf_?\w*(?:\s*\(|["'])|["']Content-Security-Policy["']|\bhelmet\(/i]
];
function guardsOf(path,file){
  if(file.guards)return file.guards;
  if(!codeFile.test(path)&&!/\.sh$/i.test(path)||sideFile(path)||file.text.length>400000)return file.guards=[];
  const text=codeOnly(path,file.text).replace(/([=(,:[!&|?{;]\s*)\/(?![*/\s])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/g,'$1 '),{imports,packages}=factsOf(path,file);
  const libs=[...[...imports.values()].map(i=>i.spec),...packages,...Array.from(text.matchAll(/\brequire\(\s*["']([^"']+)|^\s*(?:from|import)\s+([\w.]+)/gm),m=>m[1]||m[2])].filter(Boolean);
  return file.guards=guards.filter(([,lib,words])=>libs.some(l=>lib.test(l))||words.test(text)).map(g=>g[0])
}
// The streets of an island that a car can go round, as corners [block, street].
// A street under a lawn or between two boroughs, where trees grow, is closed.
function cornersOf(plan,busy){
  const B=plan.blocks,last=B.length-1,key=(k,j)=>k*4096+j+2048,out=new Map();
  const shut=(a,b)=>!a&&!b||[a,b].some(c=>c?.area===plan.park)||a&&b&&boroughAt(a)!==boroughAt(b);
  const join=(k,j,q,i,cost)=>{for(const [a,b,c,d] of [[k,j,q,i],[q,i,k,j]]){const id=key(a,b);if(!out.has(id))out.set(id,{id,k:a,j:b,x:B[a].left,z:rowLine(b),next:[]});out.get(id).next.push([key(c,d),cost,c-a,d-b])}};
  for(let k=1;k<=last;k++){
    const b=B[k],a=B[k-1];
    if(k<last)for(let j=-b.north;j<=b.south;j++)if(!j||!shut(cellAt(plan,b.i,j-1),cellAt(plan,b.i,j)))join(k,j,k+1,j,b.right-b.left);
    for(let j=-Math.min(a.north,b.north);j<Math.min(a.south,b.south);j++){const c=cellAt(plan,a.i,j),d=cellAt(plan,b.i,j);if(c&&d&&!shut(c,d))join(k,j,k,j+1,rowLine(j+1)-rowLine(j)+(busy.some(x=>Math.abs(x-b.left)<1)?70:0))}
  }
  // Only what hangs together with the avenue.
  const start=[...out.values()].find(c=>!c.j);if(!start)return [];
  const list=[start],seen=new Set([start.id]);for(const c of list)for(const [id] of c.next)if(!seen.has(id)){seen.add(id);list.push(out.get(id))}
  return list
}
// The shortest way between two corners. Turning back in the road is a last resort.
// With `end`, the car goes on that way, so it should not arrive from there.
function legOf(corners,from,to,dir,end=null){
  const at=new Map(corners.map(c=>[c.id,c])),best=new Map(),open=[{c:from,dir,cost:0,by:null}];
  while(open.length){
    let n=0;for(let i=1;i<open.length;i++)if(open[i].cost<open[n].cost)n=i;
    const [s]=open.splice(n,1);if(s.c===to&&s.by&&!(end&&s.dir[0]===-end[0]&&s.dir[1]===-end[1])){const out=[];for(let p=s;p;p=p.by)out.push(p);return out.reverse()}
    for(const [id,cost,u,v] of s.c.next){
      const back=s.dir&&s.dir[0]===-u&&s.dir[1]===-v,turn=s.dir&&(s.dir[0]!==u||s.dir[1]!==v),all=s.cost+cost+(back?500:turn?5:0),k=id+':'+u+v;
      if(all<(best.get(k)??Infinity)){best.set(k,all);open.push({c:at.get(id),dir:[u,v],cost:all,by:s})}
    }
  }
  return null
}
// How far to the right of the middle a patrol keeps in a street.
const keepRight=.74;
// Round a corner: in along (u,v), out along (p,q).
function bendAt(line,{x,z},[u,v],[p,q]){
  const off=keepRight;if(u===p&&v===q)return;
  if(u===-p&&v===-q)line.push([x-v*off,z+u*off],[x+v*off,z-u*off]);else line.push([x-(v+q)*off,z+(u+p)*off])
}
// A round trip past some corners, on the right side of the road.
function roundTrip(isle,corners,stops){
  const mx=stops.reduce((n,c)=>n+c.x,0)/stops.length,mz=stops.reduce((n,c)=>n+c.z,0)/stops.length,order=[...stops].sort((a,b)=>Math.atan2(a.z-mz,a.x-mx)-Math.atan2(b.z-mz,b.x-mx));
  let dir=null;const path=[];
  for(let i=0;i<order.length;i++){const leg=legOf(corners,order[i],order[(i+1)%order.length],dir);if(!leg)return null;dir=leg.at(-1).dir;path.push(...leg.slice(1))}
  const n=path.length,line=[];
  for(let i=0;i<n;i++)bendAt(line,path[i].c,path[i].dir,path[(i+1)%n].dir);
  if(line.length<3)return null;
  // Begin halfway along the longest stretch, where the loop closes unseen.
  const size=i=>Math.hypot(line[i][0]-line[(i+1)%line.length][0],line[i][1]-line[(i+1)%line.length][1]);let k=0;for(let i=1;i<line.length;i++)if(size(i)>size(k))k=i;
  const a=line[k],b=line[(k+1)%line.length],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],ring=[mid,...line.slice(k+1),...line.slice(0,k+1),mid];
  return {way:walk(onRoad(isle,ring.map(p=>[...p,streetHalf]))),beats:[{app:isle.app,ring,past:[...path,path[0]].map(p=>p.c)}],over:[]}
}
// From one bridge to the next, past some corners. Both ends are on the road of a
// bridge: the corner it leads to, the way the car goes there, and a place short of it.
function stretch(isle,corners,stops,from,to){
  const path=[{c:from.c,dir:from.dir}],left=[...stops];
  while(left.length){const {c}=path.at(-1);left.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));const leg=legOf(corners,c,left.shift(),path.at(-1).dir);if(!leg)return null;path.push(...leg.slice(1))}
  const {c,dir}=path.at(-1);
  if(c!==to.c||stops.length){const leg=legOf(corners,c,to.c,dir,to.dir)||legOf(corners,c,to.c,dir);if(!leg)return null;path.push(...leg.slice(1))}
  const beside=({at:[x,z],dir:[u,v]})=>[x-v*keepRight,z+u*keepRight],line=[beside(from)];
  path.forEach((p,i)=>bendAt(line,p.c,p.dir,path[i+1]?.dir||to.dir));line.push(beside(to));
  return {points:onRoad(isle,line.map(p=>[...p,streetHalf])),beat:{app:isle.app,ring:line,past:path.map(p=>p.c)}}
}
// Where a bridge meets the streets of an island, for a car on its way out.
function gateAt(isle,corners,s){
  const {blocks}=isle.plan,home=isle.app<0;
  if(s.avenue){const row=corners.filter(c=>!c.j).sort((a,b)=>a.k-b.k),c=home?row[0]:row.at(-1);return c&&{c,dir:[home?-1:1,0],at:[home?blocks[0].left:blocks.at(-1).right,0],skip:.6}}
  const l=landOf(s,isle),c=corners.find(c=>!c.j&&Math.abs(c.x-l.x)<.1);
  return c&&streetEnd(isle.plan,l.x,l.s)!=null?{c,dir:[0,l.s],at:[l.x,l.s*6],skip:4.3}:null
}
const turned=gate=>({...gate,dir:gate.dir.map(n=>-n)});
// Every bridge a car can take: those of the APIs, the land between the islands,
// and, where there are none, the gateways to the mainland.
const bridgesOf=(world,spans,necks)=>[...spans,...necks,...gatesOf(world).map(g=>({...g,key:'gate'+g.side,app:-1,width:6.4,lift:2.6,curve:0}))];
// The middle of the road over a bridge, from the avenue to the other side. On the
// mainland it goes on for a bit, and ends where the car turns round.
function overWay(world,s){
  const [way]=carWays(world,s);if(s.app>=0)return way;
  const pts=[way.edges[0].a,...way.edges.map(e=>e.b)],[x,z]=s.b,side=s.side||1;
  return walk([...pts,[x,z+side*12,0,streetHalf],[x,z+side*30,0,streetHalf]])
}
// The lane of the slow traffic, which is the one that meets the street. Of two decks
// it is the upper one, which is free and has nothing over it.
function laneOver(way,s,from,to){
  const out=[],full=s.width/2,lane=s.width>6.4?s.width*.35:Math.min(s.width*.24,1.3),n=Math.ceil(Math.abs(to-from)/2),sign=Math.sign(to-from),long=s.style==='double'?walk(spanLine(s,20)).length:0;
  for(let i=0;i<=n;i++){
    const d=from+(to-from)*i/n,[x,z,,up,half]=pointOn(way,d),a=pointOn(way,d+1.2*sign),b=pointOn(way,d-1.2*sign),l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;
    const off=half>=full?lane:keepRight+(lane-keepRight)*clamp((half-streetHalf)/(full-streetHalf||1),0,1);
    out.push([x-(a[1]-b[1])/l*off,z+(a[0]-b[0])/l*off,up+(long?upperDeck(d-s.shores[0],long)*1.02:0),half])
  }
  return out
}
// Chosen anew with every visit, so the car doesn't take the same bridges each time.
let luck=Math.random();
// Some streets, a bridge, a look around on the other side and back, and so on.
// Every place that can be reached gets its turn before one comes twice.
function outing(world,corners,bridges,cornersAt){
  const main=world.islands[0],dice=s=>chance(luck+s.key+'over'),seen=new Set(),open=[];
  // Under the tracks of a train, nobody would see the car.
  const clear=bridges.filter(s=>!s.api?.load?.train);
  for(const s of [...clear.length?clear:bridges].sort((a,b)=>dice(a)-dice(b))){const out=gateAt(main,corners,s);if(out)open.push({s,out,again:seen.has(s.app)});seen.add(s.app)}
  const picks=[...open.filter(b=>!b.again),...open.filter(b=>b.again)].slice(0,3);if(!picks.length)return null;
  const points=[],beats=[],over=[];let length=0;
  const add=list=>{for(const p of list){const q=points.at(-1);if(q)length+=Math.hypot(p[0]-q[0],p[1]-q[1]);points.push(p)}};
  for(let i=0;i<picks.length;i++){
    const {s,out}=picks[i],last=picks.at(i-1).out,way=overWay(world,s),isle=s.app>=0?world.islands[s.app+1]:null;
    const town=stretch(main,corners,stopsFor(corners,[],3,main.plan.maxX*.4,Infinity,luck+'round'+i).filter(c=>c!==last.c&&c!==out.c),turned(last),out);if(!town)return null;
    add(town.points);beats.push(town.beat);
    // Around the other island, or back from the end of the road.
    const there=isle&&cornersAt(isle),gate=isle&&gateAt(isle,there,s),a=out.skip,b=way.length-(gate?.skip||.6);
    const tour=gate&&stretch(isle,there,stopsFor(there,[[gate.c.x,0]],3,40,90,luck+s.key).slice(1),turned(gate),gate);
    const go=laneOver(way,s,a,b),home=laneOver(way,s,b,a),trip={key:s.key,app:s.app,a:s.a,b:s.b,curve:s.curve||0,lift:s.lift||0,width:s.width,ways:[a,b]};
    add(go.slice(0,1));const from=length;add(go.slice(1));trip.go=[from,length];
    if(tour){add(tour.points);beats.push(tour.beat)}
    add(home.slice(0,1));const turn=length;add(home.slice(1));trip.home=[turn,length];over.push(trip)
  }
  return {way:walk([...points,points[0]]),beats,over}
}
// Whether every street and bridge of a trip is still there, and open.
function stillOpen(trip,cornersAt,bridges=[]){
  return trip.beats.every(({app,past})=>{
    const at=new Map((cornersAt(app)||[]).map(c=>[c.id,c]));
    return past.every((c,i)=>{const now=at.get(c.id),next=past[i+1];return now&&Math.hypot(now.x-c.x,now.z-c.z)<.01&&(!next||now.next.some(n=>n[0]===next.id))})
  })&&trip.over.every(o=>bridges.some(s=>s.key===o.key&&[[s.a[0],o.a[0]],[s.a[1],o.a[1]],[s.b[0],o.b[0]],[s.b[1],o.b[1]],[s.curve||0,o.curve],[s.lift||0,o.lift],[s.width,o.width]].every(([n,m])=>Math.abs(n-m)<.4)))
}
// Corners for a trip: those by the given places, then others some way apart.
function stopsFor(corners,places,count,apart,reach,seed){
  const out=[],far=(c,d)=>out.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>=d);
  for(const [x,z] of places){const c=corners.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<=Math.hypot(b.x-x,b.z-z)?a:b);if(!out.includes(c))out.push(c)}
  const rest=[...corners].sort((a,b)=>chance(seed+a.id)-chance(seed+b.id));
  for(let d=apart;out.length<count&&d>8;d*=.7)for(const c of rest)if(out.length<count&&far(c,d)&&(!out.length||Math.hypot(c.x-out[0].x,c.z-out[0].z)<reach))out.push(c);
  return out
}
function patrolsFor(world,lots,spans=[],necks=[]){
  const kept=world.beats??=new Map(),out=[],wanted=[],groups=new Map();
  for(const l of lots)if(l.file&&!l.file.retired&&!l.copy&&!l.stack&&l.flat&&guardsOf(l.path,l.file).length){if(!groups.has(l.isle))groups.set(l.isle,[]);groups.get(l.isle).push(l)}
  const [isle,own]=[...groups].sort((a,b)=>b[1].length-a[1].length)[0]||[];
  if(own){const some=own.sort((a,b)=>b.file.guards.length-a.file.guards.length||chance(a.path)-chance(b.path)).slice(0,3);wanted.push({key:'police',isle,lots:some,count:4,apart:48,reach:130,cars:2,pace:6.4})}
  if(city.ownCar)wanted.push({key:'own car',isle:world.islands[0],lots:[],count:6,apart:world.islands[0].plan.maxX*.4,reach:Infinity,cars:1,pace:10.5});
  for(const w of wanted){
    const plan=w.isle.plan,busyOn=isle=>spans.filter(s=>!s.avenue&&(isle.app<0||s.app===isle.app)).map(s=>landOf(s,isle).x),busy=busyOn(w.isle);
    const roams=w.key==='own car',bridges=roams?bridgesOf(world,spans,necks):[],town=new Map(),cornersAt=isle=>{if(!town.has(isle))town.set(isle,cornersOf(isle.plan,busyOn(isle)));return town.get(isle)};
    const sign=[w.isle.app,plan.mark,plan.grown,...w.lots.map(l=>l.path),...busy.map(Math.round),...roams?world.islands.map(i=>[i.plan.mark,i.plan.grown]):[],...bridges.map(s=>[s.key,s.style,...[...s.a,...s.b,s.lift||0,s.width].map(n=>n.toFixed(1))])].join();
    let trip=kept.get(w.key);
    if(trip?.sign!==sign){
      const corners=cornersAt(w.isle),stops=corners.length>2?stopsFor(corners,w.lots.map(l=>[l.flat.x,l.flat.z]),w.count,w.apart,w.reach,w.key+plan.name):[];
      const next=roams&&corners.length>2&&outing(world,corners,bridges,cornersAt)||(stops.length>1?roundTrip(w.isle,corners,stops):null);
      // With someone along for the ride, the car keeps to its round while the city
      // grows, until there is one twice as long to take.
      if(roams&&flight?.car&&trip?.way&&stillOpen(trip,app=>world.islands[app+1]&&cornersAt(world.islands[app+1]),bridges)&&!(next?.way.length>trip.way.length*2))trip.sign=sign;
      else kept.set(w.key,trip={sign,...next})
    }
    if(trip.way)out.push({key:w.key,isle:w.isle,beats:trip.beats.map(b=>({isle:world.islands[b.app+1],ring:b.ring})),over:trip.over,way:trip.way,cars:w.cars,pace:w.pace,files:own||[]})
  }
  return out
}
// A parked car would be in the way there.
const onBeat=(patrols,x,z)=>patrols.some(p=>p.ring.some((q,i)=>i&&toLine([x,z],p.ring[i-1],q)<2.1));
// The lights on the roof take turns. The last bit of the color says whose turn it is.
Object.assign(rides,{
  police:{kind:'police',long:2.5,wide:1.1,draw(m,t,lit){
    const dark=(t&0xff)<0x80,door=dark?0xe6e8e8:t,line=dark?0x3d4c66:0x1f55b5;
    m.box(0,.2,0,2.5,.5,1.1,t);m.box(-.2,.7,0,1.35,.44,.96,C.ink,t);
    for(const s of [-1,1]){m.box(-.1,.24,s*.555,1.1,.44,.02,door);m.box(0,.42,s*.57,2.3,.12,.02,line)}
    m.box(-.2,1.14,0,.34,.08,.94,0x23282d);
    for(const [s,on,off] of [[-1,0xff2f26,0x6a1f1c],[1,0x2f74ff,0x1b2f66]]){const now=(t&1)===(s>0?1:0),b=()=>m.box(-.2,1.22,s*.27,.34,now?.32:.2,.42,now?on:off);now?m.as(MAT.glow,b):b()}
  }}
});
// How far car `i` of a patrol has come on its round.
function gone(p,i,clock){const L=p.way.length;return ((clock*p.pace+L*i/p.cars)%L+L)%L}
// Whether the car of the city would run into something slower on a bridge. What it
// would meet stays away for that whole crossing, so nothing vanishes in the road.
// The other one is at `at` on the middle of the bridge road and moves by `speed`. It
// came `since` seconds ago, and is gone in `left`.
function inTheWay(p,key,clock,at,speed,since,left,room=10){
  const now=gone(p,0,clock),lap=p.way.length/p.pace;
  return p.over.some(o=>{
    if(o.key!==key)return false;
    const [from,to]=speed>0?o.go:o.home,[a,b]=speed>0?o.ways:[o.ways[1],o.ways[0]],long=(to-from)/p.pace,pace=(b-a)/long,first=(from-now)/p.pace;
    for(let t=first+Math.ceil((-since-long-first)/lap)*lap;t<left;t+=lap){
      const gap=u=>a+pace*(u-t)-at-speed*u,c=gap(Math.max(t,-since)),d=gap(Math.min(t+long,left));if(c*d<=0||Math.min(Math.abs(c),Math.abs(d))<room)return true
    }
    return false
  })
}
function drivePatrols(m,patrols,clock,lit,seen){
  for(const p of patrols)for(let i=0;i<p.cars;i++){
    const L=p.way.length,d=gone(p,i,clock),[x,z,,up]=pointOn(p.way,d),near=seen?seen(x,z):2;if(!near)continue;
    // The heading looks a little ahead and back, so corners are taken smoothly.
    const a=pointOn(p.way,(d+1)%L),b=pointOn(p.way,(d-1+L)%L),turn=Math.atan2(a[1]-b[1],a[0]-b[0]),own=p.key==='own car'&&city.ownCar,ride=own&&rides[own.ride],flash=Math.floor(clock*2.6+i)&1;
    stamp(m,own?shapeOf(own.ride,own.tint,lit,near<2):shapeOf('police',city.police&~1|flash,lit,near<2),x,.27+up+(ride?.rise?.(clock)||0),z,turn,city.real?.95:own?1.45:1.4,(a[3]-b[3])/2);
    if(near>1)ride?.trail?.(m,p,d,clock)
  }
}
