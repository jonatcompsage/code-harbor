'use strict';
// Police cars, for code that guards something: passwords, SSH, signing in, and
// secrets. Two of them go round the streets by its buildings. In Gotham the
// Batmobile is out as well, at all hours, whatever the code does.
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
function legOf(corners,from,to,dir){
  const at=new Map(corners.map(c=>[c.id,c])),best=new Map(),open=[{c:from,dir,cost:0,by:null}];
  while(open.length){
    let n=0;for(let i=1;i<open.length;i++)if(open[i].cost<open[n].cost)n=i;
    const [s]=open.splice(n,1);if(s.c===to&&s.by){const out=[];for(let p=s;p;p=p.by)out.push(p);return out.reverse()}
    for(const [id,cost,u,v] of s.c.next){
      const back=s.dir&&s.dir[0]===-u&&s.dir[1]===-v,turn=s.dir&&(s.dir[0]!==u||s.dir[1]!==v),all=s.cost+cost+(back?500:turn?5:0),k=id+':'+u+v;
      if(all<(best.get(k)??Infinity)){best.set(k,all);open.push({c:at.get(id),dir:[u,v],cost:all,by:s})}
    }
  }
  return null
}
// A round trip past some corners, on the right side of the road.
function roundTrip(isle,corners,stops){
  const mx=stops.reduce((n,c)=>n+c.x,0)/stops.length,mz=stops.reduce((n,c)=>n+c.z,0)/stops.length,order=[...stops].sort((a,b)=>Math.atan2(a.z-mz,a.x-mx)-Math.atan2(b.z-mz,b.x-mx));
  let dir=null;const path=[];
  for(let i=0;i<order.length;i++){const leg=legOf(corners,order[i],order[(i+1)%order.length],dir);if(!leg)return null;dir=leg.at(-1).dir;path.push(...leg.slice(1))}
  const n=path.length,off=.74,line=[];
  for(let i=0;i<n;i++){
    const {c,dir:[u,v]}=path[i],[p,q]=path[(i+1)%n].dir;
    if(u===p&&v===q)continue;
    if(u===-p&&v===-q)line.push([c.x-v*off,c.z+u*off],[c.x+v*off,c.z-u*off]);else line.push([c.x-(v+q)*off,c.z+(u+p)*off])
  }
  if(line.length<3)return null;
  // Begin halfway along the longest stretch, where the loop closes unseen.
  const size=i=>Math.hypot(line[i][0]-line[(i+1)%line.length][0],line[i][1]-line[(i+1)%line.length][1]);let k=0;for(let i=1;i<line.length;i++)if(size(i)>size(k))k=i;
  const a=line[k],b=line[(k+1)%line.length],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],ring=[mid,...line.slice(k+1),...line.slice(0,k+1),mid];
  return {ring,way:walk(onRoad(isle,ring.map(p=>[...p,streetHalf])))}
}
// Corners for a trip: those by the given places, then others some way apart.
function stopsFor(corners,places,count,apart,reach,seed){
  const out=[],far=(c,d)=>out.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>=d);
  for(const [x,z] of places){const c=corners.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<=Math.hypot(b.x-x,b.z-z)?a:b);if(!out.includes(c))out.push(c)}
  const rest=[...corners].sort((a,b)=>chance(seed+a.id)-chance(seed+b.id));
  for(let d=apart;out.length<count&&d>8;d*=.7)for(const c of rest)if(out.length<count&&far(c,d)&&(!out.length||Math.hypot(c.x-out[0].x,c.z-out[0].z)<reach))out.push(c);
  return out
}
function patrolsFor(world,lots,spans=[]){
  const kept=world.beats??=new Map(),out=[],wanted=[],groups=new Map();
  for(const l of lots)if(l.file&&!l.file.retired&&!l.copy&&!l.stack&&l.flat&&guardsOf(l.path,l.file).length){if(!groups.has(l.isle))groups.set(l.isle,[]);groups.get(l.isle).push(l)}
  const [isle,own]=[...groups].sort((a,b)=>b[1].length-a[1].length)[0]||[];
  if(own){const some=own.sort((a,b)=>b.file.guards.length-a.file.guards.length||chance(a.path)-chance(b.path)).slice(0,3);wanted.push({key:'police',isle,lots:some,count:4,apart:48,reach:130,cars:2,pace:6.4})}
  if(city.nightCar)wanted.push({key:'night car',isle:world.islands[0],lots:[],count:6,apart:world.islands[0].plan.maxX*.4,reach:Infinity,cars:1,pace:10.5});
  for(const w of wanted){
    const plan=w.isle.plan,busy=spans.filter(s=>!s.avenue&&(w.isle.app<0||s.app===w.isle.app)).map(s=>landOf(s,w.isle).x);
    const sign=[w.isle.app,plan.mark,plan.grown,...w.lots.map(l=>l.path),...busy.map(Math.round)].join();
    let trip=kept.get(w.key);
    if(trip?.sign!==sign){
      const corners=cornersOf(plan,busy),stops=corners.length>2?stopsFor(corners,w.lots.map(l=>[l.flat.x,l.flat.z]),w.count,w.apart,w.reach,w.key+plan.name):[];
      kept.set(w.key,trip={sign,...stops.length>1?roundTrip(w.isle,corners,stops):null})
    }
    if(trip.way)out.push({key:w.key,isle:w.isle,ring:trip.ring,way:trip.way,cars:w.cars,pace:w.pace,files:own||[]})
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
  }},
  night:{kind:'night',long:4.4,wide:1.5,draw(m,t){
    const edge=blend(t,0x8fa0b5,.24),rim=blend(t,0x9fb2c8,.55),deep=0x0b0d10;
    // A long nose, a low cabin, and two scalloped fins at the back.
    m.box(.15,.16,0,3.9,.34,1.5,t,edge);m.box(1.2,.5,0,1.7,.14,1,edge,t);m.box(-1.35,.5,0,1.5,.26,1.3,t,edge);m.box(-.25,.5,0,1.25,.46,.86,0x2c3a48,t);m.box(2.12,.2,0,.3,.22,.9,deep);
    for(const s of [-1,1]){
      // Each fin is a wing: one long edge up to the tip, then two bites out of the back.
      const z=s*.62,wing=[[-.55,.6],[-1.5,1.15],[-2.75,2.1],[-2.3,1.4],[-2.75,1.25],[-2.25,.9],[-2.4,.6]],lean=y=>z+s*(y-.6)*.16;
      for(const k of [-.07,.07])for(let i=1;i<wing.length-1;i++){const [a,b,c]=[wing[0],wing[i],wing[i+1]];m.tri([a[0],a[1],lean(a[1])+k],[b[0],b[1],lean(b[1])+k],[c[0],c[1],lean(c[1])+k],edge,1)}
      for(let i=1;i<wing.length;i++){const [a,b]=[wing[i-1],wing[i]];m.quad([a[0],a[1],lean(a[1])-.07],[b[0],b[1],lean(b[1])-.07],[b[0],b[1],lean(b[1])+.07],[a[0],a[1],lean(a[1])+.07],rim,1)}
      for(const x of [-1.25,1.3])m.box(x,.03,s*.7,.72,.46,.2,deep);
      m.as(MAT.glow,()=>{m.box(2.1,.38,s*.52,.12,.1,.34,0xfff0c0);m.box(-2.02,.4,s*.45,.1,.1,.3,0xff3a22)})
    }
    m.as(MAT.glow,()=>m.drum(-2.08,.34,0,.16,.16,0xffa13a,.16,7));
    m.drum(-1.95,.28,0,.26,.26,0x3a4048,.26,8)
  }}
});
function drivePatrols(m,patrols,clock,lit,seen){
  for(const p of patrols)for(let i=0;i<p.cars;i++){
    const L=p.way.length,d=((clock*p.pace+L*i/p.cars)%L+L)%L,[x,z]=pointOn(p.way,d),near=seen?seen(x,z):2;if(!near)continue;
    // The heading looks a little ahead and back, so corners are taken smoothly.
    const a=pointOn(p.way,(d+1)%L),b=pointOn(p.way,(d-1+L)%L),turn=Math.atan2(a[1]-b[1],a[0]-b[0]),night=p.key==='night car',flash=Math.floor(clock*2.6+i)&1;
    stamp(m,night?shapeOf('night',city.nightCar,lit,near<2):shapeOf('police',city.police&~1|flash,lit,near<2),x,.27,z,turn,night?1.45:1.4)
  }
}
