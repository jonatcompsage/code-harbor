'use strict';
// The islands and everything around them. Occupied parcels are source files.
// Streets, row houses on vacant parcels, parks, boats, the monument and the city
// across the river are scenery. Ground is drawn on the straight plan, then bent.
function segment(m,x,z,u,v,y,width,tint){
  const n=Math.hypot(u-x,v-z)||1,s=width*(v-z)/n*.5,t=width*(x-u)/n*.5;
  m.quad([x+s,y,z+t],[u+s,y,v+t],[u-s,y,v-t],[x-s,y,z-t],tint)
}
function polyline(m,points,y,width,c){
  for(let i=1;i<points.length;i++)segment(m,...points[i-1],...points[i],y,width,c)
}
// Points along a line, close enough together to follow the island's bend.
function dense(points,step=13){
  const out=[points[0]];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/step));
    for(let k=1;k<=n;k++)out.push([a+(c-a)*k/n,b+(d-b)*k/n])
  }
  return out
}
// Draw one lot's contents at the origin, then turn it to face its street.
function onLot(m,lot,make,sx=1,sz=1){
  const start=m.n;m.sx=sx;m.sz=sz;make();m.sx=m.sz=1;m.turn(start,lot.x,lot.z,lot.turn||0,sx,sz)
}
function pier(m,x,z,side,rand){
  const G=city.ground,kind=rand(),d=10+rand()*17,w=kind<.3?5+rand()*2.5:2.2+rand()*2,mid=z+side*(d/2-.6);
  m.box(x,-1.7,mid,w,1.5,d,0x5d5346,G.deck);
  for(let f of [-1,1])for(let j=1;j<=4;j++)m.box(x+f*w*.47,-2,z+side*j*d*.23,.3,2.2,.3,0x46403a);
  if(kind<.3){
    // A shed with a pitched roof.
    const h=1.9+rand(),l=d*.62,c=z+side*d*.58,p=x-w*.42,q=x+w*.42;
    m.box(x,-.2,c,w*.84,h,l,(G.shed??0xb8b0a0));
    m.as(MAT.roof,()=>{for(const [e,k] of [[p,.9],[q,1.05]])m.quad([e,h-.2,c-l/2],[e,h-.2,c+l/2],[x,h+1,c+l/2],[x,h+1,c-l/2],G.shedRoof??0x6d7f80,k)});
    for(const v of [-1,1])m.tri([p,h-.2,c+v*l/2],[q,h-.2,c+v*l/2],[x,h+1,c+v*l/2],(G.shed??0xb8b0a0))
  }else if(kind<.5){
    // Tied-up boats.
    for(let j=0;j<3;j++)for(const f of [-1,1])if(rand()<.7){const v=z+side*(4+j*4.4),u=x+f*(w/2+1.5);if(Math.abs(v-z)<d){m.box(u,-2,v,2.4,.7,.95,0xe8e4da,0xf2efe6);m.box(u-.2,-1.3,v,.9,.4,.7,0x44525c)}}
  }else if(kind<.66){
    // A cross pier with a lawn or courts.
    const c=z+side*d,u=8+rand()*6;m.box(x+u*.2,-1.7,c,u,1.5,5,0x5d5346,G.deck);m.rect(x+u*.2,-.17,c,u*.8,3.6,rand()<.5?0x5f8c4a:0x3f6f8a);m.rect(x+u*.2,-.15,c,.14,3.6,C.white)
  }
}
function coastMesh(m,plan,rand,{land,quiet=[],roads=[],clear=()=>true}){
  const G=city.ground,n=coasts(plan,-1),s=coasts(plan,1);
  for(let i=1;i<s.length;i++){
    const p=n[i-1],q=n[i],r=s[i],t=s[i-1],vert=([x,z],y=0)=>[x,y,z];
    m.as(MAT.paving,()=>m.quad(vert(p),vert(q),vert(r),vert(t),land));
    for(const [a,b,side] of [[p,q,-1],[t,r,1]]){
      m.quad(vert(a),vert(b),vert(b,-2.4),vert(a,-2.4),G.wall);
      m.beam(vert(a),vert(b),.5,G.quay);
      m.as(MAT.paving,()=>segment(m,a[0],a[1]-side*1.3,b[0],b[1]-side*1.3,.072,2,G.quay));
      if(i>2&&i<s.length-3){
        // The waterfront drive, between the street grid and the promenade.
        segment(m,a[0],a[1]-side*5.4,b[0],b[1]-side*5.4,.1,2.7,G.avenue);segment(m,a[0],a[1]-side*5.4,b[0],b[1]-side*5.4,.115,.12,G.line);
        if(rand()<.55){
          const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2-side*5.4,lane=rand()<.5?-.68:.68,tint=pickOf(city.cabs,rand());
          if(offRoad(roads,x,z,2.6)){const at=m.n;car(m,0,lane,tint);m.turn(at,x,z,Math.atan2(b[1]-a[1],b[0]-a[0]))}
        }
      }
      const free=!quiet.includes(side)&&Math.abs((side<0?plan.back:plan.bridge).right-a[0])>9;
      if(i>2&&i<s.length-3&&free&&rand()<.6)pier(m,a[0]+(b[0]-a[0])*(.25+rand()*.5),(a[1]+b[1])/2,side,rand);
      for(let j=0;j<4;j++){
        const f=.1+.25*j+rand()*.08;
        const x=a[0]+f*(b[0]-a[0]),z=a[1]+f*(b[1]-a[1])-side*2.9;
        if(rand()<.74&&clear(x,z))tree(m,x,z-side*rand()*.7,.7+rand()*.55,true,.1)
      }
    }
  }
  // The harbor end: a park of old trees, curving paths and a round lawn.
  const start=plan.blocks.at(-1).right,tip=plan.tip,inside=(x,z,pad)=>z>shoreline(n,x)+pad&&z<shoreline(s,x)-pad;
  m.as(MAT.paving,()=>{
    polyline(m,Array.from({length:11},(_,i)=>[start+tip*i/11,7*Math.sin(i*.55+.6)-3]),.13,1.5,G.path);
    polyline(m,Array.from({length:9},(_,i)=>[start+tip*(.12+i*.08),-9+Math.sin(i*.8)*5]),.13,1.1,G.path)
  });
  m.drum(start+tip*.4,.1,6.5*tip/30,tip*.13,.14,G.path,tip*.13,16);m.drum(start+tip*.4,.2,6.5*tip/30,tip*.09,.12,G.lawn,tip*.09,14);
  for(let i=0;i<tip*4.2;i++){
    const x=start+rand()*tip*.94,z=(rand()-.5)*70;
    if(!inside(x,z,3.6)||Math.abs(z-(7*Math.sin((x-start)/tip*6.05+.6)-3))<1.7||Math.hypot(x-start-tip*.4,z-6.5*tip/30)<tip*.15||Math.abs(z)<(quiet.includes('tip')?11:0)||!clear(x,z))continue;
    tree(m,x,z,.8+rand()*.95,i%3>0,.1)
  }
}
// Whole blocks of the plan without buildings. Lawns run together across streets.
function park(m,plan,rand){
  const cells=plan.park.cells,G=city.ground;if(!cells.length)return;
  const own=new Set(cells),{side,avenue}=city.streets,lawns=[];
  const joins=(c,i,j)=>own.has(cellAt(plan,c.i+i,c.j+j));
  for(const c of cells){
    const x1=c.b.left+(joins(c,-1,0)?0:1.7),x2=c.b.right-(joins(c,1,0)?0:1.7);
    const z1=rowLine(c.j)+(c.j===0?avenue:joins(c,0,-1)?0:side),z2=rowLine(c.j+1)-(c.j===-1?avenue:joins(c,0,1)?0:side);
    lawns.push({c,x1,x2,z1,z2,x:(x1+x2)/2,z:(z1+z2)/2})
  }
  const pond=pondOf(plan,lawns),wet=(x,z)=>Math.hypot((x-pond.x-1)/6.4,(z-pond.z)/3.7)<1;
  const paths=[];
  for(const l of lawns)for(const [i,j] of [[1,0],[0,1]]){
    const q=lawns.find(o=>o.c.i===l.c.i+i&&o.c.j===l.c.j+j);if(!q||j&&q.c.j===0)continue;
    const wave=(rand()-.5)*5,line=Array.from({length:7},(_,k)=>{const t=k/6,w=Math.sin(t*Math.PI)*wave;return [l.x+(q.x-l.x)*t+j*w,l.z+(q.z-l.z)*t+i*w]});
    if(l!==pond&&q!==pond)paths.push(line.filter(p=>!onShelf(plan,...p,.3)))
  }
  m.as(MAT.paving,()=>{for(const l of lawns)m.box(l.x,.085,l.z,l.x2-l.x1+.02,.17,l.z2-l.z1+.02,0x6b6a5c,G.lawn);for(const p of paths)if(p.length>1)polyline(m,p,.275,1.1,G.path)});
  m.as(MAT.water,()=>{for(const [a,b,k] of [[-2.6,-.5,2.3],[0,.2,3],[2.6,.5,2.7],[4.8,-.3,2]])m.drum(pond.x+a,.24,pond.z+b,k,.07,0x2f6f7f,k,11)});
  const near=(x,z)=>paths.some(p=>p.some(q=>Math.abs(q[0]-x)<1.3&&Math.abs(q[1]-z)<1.3));
  for(const l of lawns){
    const w=l.x2-l.x1,d=l.z2-l.z1,meadow=l.c.lot===undefined&&rand()<.22;
    for(let k=0;k<Math.min(58,w*d/4.4);k++){
      const x=l.x1+.8+rand()*(w-1.6),z=l.z1+.8+rand()*(d-1.6);
      if(wet(x,z)||near(x,z)||onShelf(plan,x,z,1.1)||meadow&&Math.hypot((x-l.x)/w,(z-l.z)/d)<.36)continue;
      tree(m,x,z,.72+rand()*1.05,k%4>0,.25)
    }
  }
}
// Low houses on lots without a file, in the borough's own brick. They share walls.
function rowHouses(m,p,rich,quarter){
  const rand=randomStream(p.seed),room=12*p.sx,count=room>12.5?3:2,w=room/count,d=Math.min(8.4,11.8*p.sz*.86);
  for(let j=0;j<count;j++){
    const h=2.6+rand()*2.6,x=p.x+(j-(count-1)/2)*w,z=p.z+(rand()-.5)*Math.max(0,11.8*p.sz-d)*.8,wall=pickOf(quarter.walls,rand());
    block(m,x,.24,z,w-.04,h,d,{mat:MAT.punched,wall,roof:pickOf(quarter.roofs,rand()),bay:1.35,floor:1.45},{ground:true});
    m.box(x,h-.02,z+d/2,w,.34,.42,quarter.trim);
    if(city.crowned){gableRoof(m,x,h+.2,z,w-.3,d,w*.85,pickOf(city.copper,rand()),wall,quarter.trim,false);continue}
    if(rich||rand()<.4)m.box(x+w*(rand()-.5)*.4,h+.24,z-d*.2,1.2,.9,1.3,0x8a8680,0x6b6966)
  }
}
// A wide street with a tree-lined walk down the middle, where two boroughs meet.
function promenades(m,plan,rand,rich,streets){
  const G=city.ground,strip=(x,z,w,d)=>{
    if(w<1.5||d<1.5)return;
    const along=w>d,n=Math.floor((along?w:d)/(rich?3.4:4.6));
    m.as(MAT.paving,()=>{m.box(x,.11,z,w,.15,d,0x6b6a5c,G.lawn);m.rect(x,.275,z,along?w:1.15,along?1.15:d,G.path)});
    for(let k=0;k<n;k++){const t=((k+.5)/n-.5)*(along?w:d),s=k%2?1:-1;tree(m,x+(along?t:s*.98),z+(along?s*.98:t),.62+rand()*.3,true,.2)}
  };
  for(const c of plan.cells.values()){
    const e=c.edge;if(!e)continue;
    const [z1,z2]=[rowLine(c.j),rowLine(c.j+1)],gapTop=c.j===0?city.streets.avenue+.5:2.1,gapLow=c.j===-1?city.streets.avenue+.5:2.1;
    if(e.w&&boroughAt(cellAt(plan,c.i-1,c.j))!==plan.park&&!streets.some(([x,z])=>Math.abs(x-c.b.left)<1&&(z>0)===(c.j>=0)))strip(c.b.left,(z1+gapTop+z2-gapLow)/2,2.7,z2-z1-gapTop-gapLow);
    if(e.n&&c.j!==0&&boroughAt(cellAt(plan,c.i,c.j-1))!==plan.park)strip(c.b.mid,z1,c.b.right-c.b.left-4.4,2.7)
  }
}
// Street lamps down the avenue. The road under them, drawn just before, learns
// where they stand so that it can hold their light.
function lampRow(m,b,w){
  const {gap,post}=city.lamps,tints=[city.lamps.tint].flat();let count=0;
  for(let i=m.n-6*STRIDE;i<m.n;i+=STRIDE){m.raw[i+6]=m.raw[i]/gap;m.raw[i+7]=2+m.raw[i+2]/2.3}
  for(let x=(Math.ceil((b.mid-w/2)/gap-.5)+.5)*gap;x<b.mid+w/2;x+=gap)for(const s of [-1,1]){
    if(city.lamps.make){city.lamps.make(m,x,s,post,tints[count++%tints.length]);continue}
    m.box(x,.1,s*2.45,.11,2.3,.11,post);m.box(x,2.3,s*2.2,.09,.09,.55,post);
    m.as(MAT.lamp,()=>m.box(x,2.05,s*1.98,.3,.26,.3,tints[count++%tints.length]))
  }
}
function groundMesh(m,isle,rand,rich,{ui,quiet,streets,clear,roads=[],drives=[],beat=[],paths=[]}){
  const plan=isle.plan,G=city.ground,start=m.n;
  const parked=(x,z,tint)=>{if(!onBeat(beat,x,z))car(m,x,z,tint)};
  coastMesh(m,plan,rand,{land:ui?G.uiLand:G.land,quiet,roads,clear});
  paveRoads(m,roads);
  for(const d of drives)for(let i=1;i<d.length;i++){const [a,b]=[d[i-1],d[i]];m.as(MAT.paving,()=>segment(m,...a,...b,.14,2.9,G.avenue));if(i<d.length-1)segment(m,...a,...b,.155,.12,G.line)}
  const promenade=(i,j)=>{const a=cellAt(plan,i,j-1),b=cellAt(plan,i,j);return a&&b&&(boroughAt(a)!==boroughAt(b)||a.area===plan.park)};
  const tone=c=>blend(G.walk,boroughAt(c).quarter.color,.42);
  for(const b of plan.blocks){
    const z1=rowLine(-b.north),z2=rowLine(b.south),w=b.right-b.left;
    m.as(MAT.paving,()=>{m.rect(b.mid,.045,(z1+z2)/2,w+.02,z2-z1+2.8,G.road);m.rect(b.mid,.091,0,w+.05,4.6,G.avenue)});
    if(city.lamps)lampRow(m,b,w);
    for(let z=z1+1;z<z2;z+=3.3)m.rect(b.left,.1,z,.1,1.2,G.line);
    for(let x=b.left+2;x<b.right;x+=3.3)m.rect(x,.116,0,1.5,.12,G.line);
    for(const s of [-1,1])if(b.left>plan.blocks[0].left)for(let j=-2;j<=2;j++)m.rect(b.left+.54*j,.12,2.3*s,.3,.85,0xd8d4c8);
    for(let j=-b.north;j<=b.south;j++)if(j&&rand()<.42&&!promenade(b.i,j)&&!(cellAt(plan,b.i,j)?.area===plan.park&&cellAt(plan,b.i,j-1)?.area===plan.park))parked(b.left+3+rand()*(w-6),rowLine(j)+(rand()<.5?-.45:.45),pickOf(city.cabs,rand()));
    for(let k=0;k<2;k++)if(rand()<.6)parked(b.left+2+rand()*(w-4),rand()<.5?1.15:-1.15,pickOf(city.cabs,rand()))
  }
  m.as(MAT.paving,()=>{
    for(const p of plan.parcels)m.box(p.slab.x,.09,p.slab.z,p.slab.w,.14,p.slab.d,0x87837a,tone(p.cell));
    for(const p of plan.plazas)m.box(p.slab.x,.08,p.slab.z,p.slab.w,.12,p.slab.d,0x87837a,p.seed%3?0x7d8c5c:tone(p.cell))
  });
  promenades(m,plan,rand,rich,streets);
  if(plan.diagonal){
    const way=dense(plan.diagonal,9);
    m.as(MAT.paving,()=>polyline(m,way,.245,4.5,G.avenue));
    for(let i=1;i<way.length;i++){const [a,b]=way[i-1],[c,d]=way[i];segment(m,a+(c-a)*.2,b+(d-b)*.2,a+(c-a)*.65,b+(d-b)*.65,.262,.13,G.line);if(rand()<.4){const at=m.n;car(m,0,rand()<.5?1:-1,pickOf(city.cabs,rand()));if(onBeat(beat,(a+c)/2,(b+d)/2))m.n=at;for(let k=at;k<m.n;k+=STRIDE)m.raw[k+1]+=.16;m.turn(at,(a+c)/2,(b+d)/2,Math.atan2(d-b,c-a))}}
    const [[x1,z1],[x2,z2]]=plan.diagonal,L=Math.hypot(x2-x1,z2-z1);
    for(const p of plan.plazas)for(let k=0;k<5;k++){
      const x=p.slab.x+(rand()-.5)*p.slab.w*.9,z=p.slab.z+(rand()-.5)*p.slab.d*.9;
      if(Math.abs((z-z1)*(x2-x1)-(x-x1)*(z2-z1))/L>3.6)tree(m,x,z,.75+rand()*.5,!rich,.2)
    }
  }
  // A street runs from the avenue to every bridge and landing.
  for(const [x1,x2] of paths)m.as(MAT.paving,()=>{const line=dense([[x1,0],[x2,0]],6);for(let i=1;i<line.length;i++)segment(m,...line[i-1],...line[i],.14,3.3,G.walk)});
  for(const [x,z] of streets)m.as(MAT.paving,()=>{for(const [a,b] of dense([[x,0],[x,z]]).map((p,i,all)=>[p,all[i+1]]))if(b)segment(m,...a,...b,.13,3.3,G.avenue)});
  for(const p of plan.parcels){
    const r=randomStream(p.seed),{x,z,w,d}=p.slab;
    if(rich||p.seed%3)tree(m,x-w/2+.5,z+d*.38,.55+r()*.45,!rich,.2);
    if(p.seed%2)tree(m,x+w/2-.7,z+d*.4,.5+r()*.4,true,.2)
  }
  park(m,plan,rand);
  m.bend(start,isle.at)
}
// A lot with no building has a lawn with trees, or a row of houses.
function freeLot(m,isle,p,rich){
  const start=m.n,r=randomStream(p.seed);
  // The two street trees beside it, drawn with the ground, come first.
  if(rich||p.seed%3)r();if(p.seed%2)r();
  if(p.seed%5<3){m.rect(p.x,.25,p.z,11*p.sx,10*p.sz,city.ground.lawn);for(let k=0;k<6;k++)tree(m,p.x+(r()-.5)*9*p.sx,p.z+(r()-.5)*8*p.sz,.8+r()*.75,k%2>0,.22)}
  else rowHouses(m,p,rich,boroughAt(p.cell).quarter);
  m.bend(start,isle.at)
}
// Drain the color from a building that has nothing to do with what is picked.
function fade(m,from){
  for(let i=from;i<m.n;i+=STRIDE){
    const kind=Math.floor(m.raw[i+3]/256),r=m.raw[i+3]-kind*256,g=m.raw[i+4],b=m.raw[i+5],v=(r*.3+g*.55+b*.15)*.34+44;
    m.raw[i+3]=kind*256+Math.round(r*.12+v*.88);m.raw[i+4]=g*.12+v*.88;m.raw[i+5]=b*.12+v*.88
  }
}
function lotMesh(m,lot,settings,rich){
  const w=12*lot.sx,d=11.8*lot.sz,from=m.n;
  if(lot.stack){onLot(m,lot,()=>addFloor(m,lot,settings),lot.sx,lot.sz);if(settings.only)fade(m,from);return}
  onLot(m,lot,()=>addBuilding(m,lot,settings.coverage,lot===settings.cut,rich||lot===settings.pick),lot.sx,lot.sz);
  if(settings.only&&!settings.only.has(lot.path))fade(m,from);
  const mark=settings.changes&&stateColors[lot.status]||settings.names&&(lot.copy||lot.twins)&&0x9a7bea;
  if(mark)onLot(m,lot,()=>m.as(MAT.glow,()=>ring(m,0,.27,0,w+.35,d+.3,mark,.4)));
  if(settings.ghost&&lot.old)onLot(m,lot,()=>m.as(MAT.glow,()=>{
    const high=lot.old.body;
    for(let i=0;i<high;i+=1.68)for(let s of [-1,1])for(let a of [-1,1])m.box(s*w*.5,i+.4,a*d*.5,.24,1.02,.24,0xff9a21);
    ring(m,0,high+.3,0,w,d,0xff9220,.27)
  }))
}
// The low city across the water. Streets near the shore, then larger blocks that
// thin out into the haze. `line` is the shore, `side` the direction inland.
function farCity(m,line,side,rand,{deep=1500,cap=40,clear=()=>false}={}){
  const under=h=>h>cap?cap*(.82+.18*Math.abs(Math.sin(h*7))):h;
  const G=city.ground;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    m.as(MAT.paving,()=>m.quad([a,0,b],[c,0,d],[c+(c-a)*.2,0,d+side*deep*1.9],[a,0,b+side*deep*1.9],G.far));
    m.quad([a,0,b],[c,0,d],[c,-2.4,d],[a,-2.4,b],G.wall);
    segment(m,a,b+side*1.4,c,d+side*1.4,.07,2.2,G.quay);segment(m,a,b+side*7,c,d+side*7,.09,3,G.road);
    const len=Math.hypot(c-a,d-b);
    for(let t=4;t<len;t+=6.5+rand()*4)if(rand()<.7)tree(m,a+(c-a)*t/len,b+(d-b)*t/len+side*(3.4+rand()),.9+rand()*.8,true,.05);
    if(rand()<.3)pier(m,(a+c)/2,(b+d)/2,-side,rand)
  }
  const first=line[0][0],last=line.at(-1)[0],shore=x=>shoreline(line,x);
  // Streets here run at their own angle.
  const slant=.16;
  for(let row=0;row<11;row++)for(let x=first+rand()*9;x<last;){
    const w=6+rand()*7,z0=13+row*12.4,X=x+w/2+z0*slant,Z=shore(clamp(X,first,last))+side*(z0+4);
    x+=w+(rand()<.16?4.5:.5);
    if(rand()<.08+row*.014||clear(X,Z))continue;
    const cluster=Math.max(0,Math.sin(X*.011+row*.2+2)-.72)*3.4,h=under(2.3+rand()**2*6+cluster*rand()*38);
    const start=m.n;
    block(m,0,0,0,w,h,8+rand()*2,{mat:h>17?pickOf([MAT.ribbon,MAT.piers,MAT.curtain],rand()):MAT.punched,wall:pickOf(city.farRows,rand()),roof:pickOf(city.roofs,rand()),bay:1.6,floor:1.6},{ground:true});
    if(city.farSpire&&h>6)m.drum(0,h,0,w*.24,Math.min(h*.5,cap*1.08-h),0x23282e,.06,4);
    if(city.farStack&&h>5)m.drum(w*.3,h,0,.55,Math.max(.4,Math.min(4.5,cap*1.08-h)),city.farStack,.42,6);
    city.farTower?.(m,h,cap,X,Z,1);
    if(rand()<.35)m.box((rand()-.5)*w*.5,h,0,1.6,1.1,1.8,0x827e77,0x6a6865);
    m.turn(start,X,Z,-slant*side*.9);
    if(rand()<.22)tree(m,X+w/2+1,Z+side*2,1+rand()*.8,true,.05)
  }
  const wide=(last-first)*.62,mid=(first+last)/2;
  for(let i=0;i<2300;i++){
    const u=rand(),z0=150+u*u*(deep-150),X=mid+(rand()-.5)*2*wide,Z=shore(clamp(X,first,last))+side*z0,k=1+z0/330;
    const cluster=Math.max(0,Math.sin(X*.006+z0*.004)-.86)*7,h=under((2.6+rand()**2*6)*(.8+k*.3)+cluster*rand()*40),start=m.n;
    if(clear(X,Z))continue;
    if(rand()<.2)m.as(MAT.leaf,()=>m.box(0,0,0,(9+rand()*10)*k,1.5*k,(7+rand()*8)*k,pickOf(city.trees,rand())));
    else block(m,0,0,0,(6+rand()*8)*k,h,(6+rand()*6)*k,{mat:MAT.punched,wall:pickOf(city.farRows,rand()),roof:pickOf(city.roofs,rand()),bay:2,floor:2}),city.farSpire&&h>9&&m.drum(0,h,0,2*k,Math.min(h*.5,cap*1.08-h),0x23282e,.06,4);
    city.farTower?.(m,h,cap,X,Z,k);
    m.turn(start,X,Z,.16*Math.sin(X*.004))
  }
}
// Each part is drawn by `put`. Without one they all go into a single mesh. The
// second argument lists what the part's look depends on. See live.js.
function sceneMesh(lots,world,settings,put=null){
  const m=put?null:new Mesh(),rand=dice(1968),rich=settings.detail??lots.length<=170,low=lowOf(world);
  put||=(key,about,draw)=>draw(m);
  if(m)m.wheels=[];city.stage?.(lots,world);const plumes=[];
  const home=world.islands[0],main=home.plan,last=main.blocks.at(-1).right;
  const fix=settings.fixtures||{spans:[],docks:[],models:[],trunk:null},joined=callsOver(world);
  // Reach the horizon behind the largest islands too.
  const even=evenly(world),sea=even(Math.max(9000,world.span*18),900),midZ=even((world.minZ+world.maxZ)/2),center=even(world.middle),gates=gatesOf(world),necks=fix.necks||[];
  put('sea',[center,midZ,sea],m=>m.as(MAT.water,()=>m.rect(center,-2,midZ,sea,sea,city.ground.water??C.water)));
  const drives=(settings.ports||[]).map(p=>driveTo(main,p.port));
  for(const isle of world.islands){
    const ui=isle.app>=0,s=ui?-1:1;
    const roads=roadsOf(isle,[...fix.spans,...necks],isle===home?gates:[]),busy=[...fix.spans,...necks.filter(n=>!n.avenue),...fix.docks];
    const streets=roads.filter(r=>r.street).map(r=>[r.x,shoreline(coasts(isle.plan,r.s),r.x)]);
    if(!ui)for(const d of fix.docks)streets.push([d.ax,shoreline(coasts(isle.plan,d.side),d.ax)]);
    // Footbridges for shared files use the cross streets too. One at the end of an
    // island has a path to the avenue.
    const shared=(fix.shares||[]).filter(p=>p.from===undefined?!ui||p.app===isle.app:p.from===isle.app||p.app===isle.app);
    for(const p of shared){
      const own=p.from===isle.app?'ax':'bx';
      if(p.from===undefined)streets.push([ui?p.bx:p.ax,shoreline(coasts(isle.plan,s),ui?p.bx:p.ax)]);
      else if(!p.tip)streets.push([p[own],shoreline(coasts(isle.plan,1),p[own])])
    }
    const paths=shared.filter(p=>p.tip).map(p=>p.from===isle.app?[isle.plan.blocks.at(-1).right,isle.plan.maxX]:[isle.plan.minX+2,isle.plan.blocks[0].left]);
    const beat=(fix.patrols||[]).filter(p=>p.isle===isle),options={ui,streets,roads,beat,paths,quiet:ui?[-1,...(shared.some(p=>p.from!==undefined&&!p.tip)?[1]:[]),...(isle.side||shared.some(p=>p.tip&&p.from===isle.app)?['tip']:[])]:[...[1,-1].filter(s=>joined&&s>0||[...busy,...shared].some(p=>(p.side||1)===s)),...(isle.side||fix.trunk?['tip']:[])],
      // Nothing grows through the bridge to the models or on a causeway.
      drives:isle===home?drives:[],
      clear:(x,z)=>{const p=isle.at(x,z);return offRoad(roads,x,z,.9)&&(ui||!drives.some(d=>d.some((q,i)=>i&&toLine([x,z],d[i-1],q)<2.6))&&!(fix.trunks||[]).some(t=>toLine(p,t.a,t.b)<t.width/2+2.6)&&!(settings.ports||[]).some(({port})=>Math.hypot(p[0]-port.shore[0],p[1]-port.shore[1])<5))}},own=lots.filter(l=>l.isle===isle),plan=isle.plan;
    isle.live=new Set(own.map(l=>l.stack?.token||l.path));
    put('ground '+isle.app,[plan.mark,plan.grown,streets,paths,roads,beat.map(p=>p.ring),options.quiet,drives,ui?0:[(fix.trunks||[]).map(t=>[t.a,t.b,t.width]),(settings.ports||[]).map(p=>p.port.shore)]],m=>groundMesh(m,isle,rand,rich,options),{rand,at:{x:isle.dx,z:isle.dz,turn:0}});
    const taken=new Set(plan.address.values());
    for(const p of plan.parcels)if(!p.shed&&!(taken.has(p)&&isle.live.has(p.path)))put('free '+isle.app+' '+p.cell.i+' '+p.cell.j,[p.seed,p.x,p.z,plan.mark,boroughAt(p.cell).quarter.color],m=>freeLot(m,isle,p,rich),{at:{x:isle.dx,z:isle.dz,turn:0}});
    for(const lot of own){const flue=put('lot '+isle.app+' '+lot.path,[lot,settings.ghost&&lot.old?.body,lot===settings.cut,lot===settings.pick,!!settings.only&&(!!lot.stack||!settings.only.has(lot.path)),settings.coverage,settings.changes,settings.names,settings.ghost],m=>{m.flue=null;lotMesh(m,lot,settings,rich);return m.flue},{lot});
      // A furnace smokes where its building stands now.
      if(flue){const c=Math.cos(lot.turn||0),s=Math.sin(lot.turn||0),u=flue[0]*lot.sx,v=flue[2]*lot.sz;plumes.push([lot.x+u*c-v*s,flue[1],lot.z+u*s+v*c])}}
  }
  for(const w of settings.walks||[]){
    const off=!!settings.only&&!(settings.only.has(w.a)&&settings.only.has(w.b));
    put('walk '+w.key,[w.long,w.open,w.y,w.floors,w.wall,w.trim,off],m=>{const from=m.n;walkMesh(m,w);if(off)fade(m,from)},{at:{x:w.x,z:w.z,turn:w.turn},built:w})
  }
  for(const s of fix.spans)put('span '+s.key,[s.a,s.b,s.width,s.rise,s.style,s.paint,s.light,s.curve,s.lift,s.kind,s.app,s.api.llm,s.api.kind],m=>spanMesh(m,s),{built:s});
  for(const s of fix.shares||[])put(s.key,[s.a,s.b,s.width,s.curve,s.lift,s.share.files.length,city.name],m=>shareMesh(m,s),{built:s});
  for(const n of necks)put(n.key,[n.a,n.b,n.wide,n.edges,n.lead],m=>landMesh(m,n,world.islands[n.app+1].app>=0&&!n.avenue),{built:n});
  // An elevated line over each bridge whose calls push live updates.
  for(const s of fix.spans)if(s.api.load?.train)put('rail '+s.key,[s.a,s.b,s.width,s.curve,s.lift,s.ax,s.bx,coachesOf(s.api.load)],m=>railMesh(m,s,s.api.load,carWay(world,s)),{built:s});
  for(const t of fix.trunks||[])if(t.llm.load?.train)put('rail '+t.key,[t.a,t.b,t.width,coachesOf(t.llm.load)],m=>railMesh(m,t,t.llm.load,trunkWay(world,t)),{built:t});
  for(const d of fix.docks)put('dock '+d.key,[d.a,d.out,d.width,d.rise,d.kind,d.api.llm,d.api.kind],m=>dockMesh(m,d),{built:d});
  // The far shore swings round behind the island and leaves the harbor open.
  const x2=even(home.box[1]),x1=even(Math.min(home.box[0],...world.islands.filter(i=>i.side).map(i=>i.box[0]))),wide=even(Math.max(700,world.span*.9),200),far=farLine(world);
  // Streets on the mainland carry on from the bridges, with no house in the way.
  const north=[...fix.spans.filter(s=>s.side<0).map(s=>[...s.b,s.width]),...gates.filter(g=>g.side<0).map(g=>[...g.b,6.4])],south=[...fix.spans.filter(s=>s.app<0&&s.side>0).map(s=>[...s.b,s.width]),...gates.filter(g=>g.side>0).map(g=>[...g.b,6.4])];
  const onward=(m,ends,s)=>{for(const [x,z,w] of ends)m.rect(x,.12,z+s*22,Math.min(w,6.4),44,city.ground.road)},open=(ends,s)=>(x,z)=>ends.some(([a,b,w])=>Math.abs(x-a)<Math.min(w,6.4)/2+4.5&&(z-b)*s<48);
  world.far=far;world.near=null;
  put('far shore',[far,low,north],m=>{farCity(m,far,-1,rand,{cap:low*.9,deep:Math.max(1500,wide*2),clear:open(north,-1)});onward(m,north,-1)},{rand});
  if(!world.apps.length){
    // Across the East River: one shore for the gateway or for outside callers.
    const z=joined?home.box[3]+channel:gates[0].b[1],from=world.middle-wide*.75,to=world.middle+wide*.62,near=[];
    for(let i=0;i<=36;i++){const x=from+(to-from)*i/36,edge=Math.max(0,home.box[0]-30-x,x-home.box[1]-20);near.push([x,z+edge*.3+Math.sin(i*1.7)*Math.min(14,edge*.2)])}
    world.near=near;
    put('near shore',[near,low,south,z],m=>{farCity(m,near,1,rand,{cap:low*.9,deep:900,clear:open(south,1)});onward(m,south,1)},{rand});
  }
  for(const g of gates)put('gate'+(g.side<0?' north':''),g,m=>spanMesh(m,{...g,width:6.4,rise:20,style:'stone',lift:2.6,curve:0,api:{}}));
  if(settings.library)put('library',[settings.library.count,settings.library.high,settings.library.wide,settings.library.tier,settings.library.wing,settings.library.hall,settings.library.top,settings.library.books,settings.library.sx,settings.library.sz],m=>libraryMesh(m,settings.library),{at:settings.library,built:settings.library});
  for(const p of settings.sheds||[])put('shed '+p.shed.key,p,m=>shedMesh(m,p),{built:p});
  for(const p of settings.ports||[])put('port '+p.key,[p,low],m=>{const from=m.n,k=Math.min(1,low/16);portMesh(m,p);if(k<1)for(let i=from;i<m.n;i+=STRIDE)if(m.raw[i+1]>0)m.raw[i+1]*=k},{built:p});
  putProviders(put,world,fix);
  const [tx,tz]=home.at(main.maxX,0);
  let {smoke,beacon}=put('landmark',[tx,tz,low,!!fix.trunk],m=>{
    const from=m.n,tops=landmarks[city.landmark]?.(m,...(fix.trunk?[tx+44,tz-62]:[tx+30,tz+46]))||[];
    let peak=0;for(let i=from;i<m.n;i+=STRIDE)peak=Math.max(peak,m.raw[i+1]);
    const squat=Math.min(1,low*.9/(peak||1));
    if(peak>low*.9)for(let i=from;i<m.n;i+=STRIDE)if(m.raw[i+1]>0)m.raw[i+1]*=low*.9/peak;
    for(const c of m.fleet||[])c.high=squat;
    const lower=([x,y,z])=>[x,y*squat,z];return {smoke:tops.map(lower),beacon:m.relay&&lower(m.relay)}
  });
  // The tallest few furnaces smoke.
  smoke=[...smoke,...plumes.sort((a,b)=>b[1]-a[1]||a[0]-b[0]).filter((_,i)=>i%2===0).slice(0,12)];
  if(city.sky)put('sky',[far,low,home.box,world.maxX,world.islands.some(i=>i.side),!!fix.trunk],m=>{city.sky(m,world)});
  // Ferries and work boats, none on a parallel course.
  let fleet=0;
  const at=(x,z,k,turn,tint)=>put('boat '+fleet++,[k,tint],m=>boat(m,x,z,k,turn,tint),{at:{x,z,turn},sail:{x,z,k,turn}}),[a1,a2,b1,b2]=[world.minX,world.maxX,world.minZ,world.maxZ];
  at(tx+16,tz+(fix.trunk?58:26),1.25,.9,0xd9772c);at(tx+(fix.trunk?70:62),tz+(fix.trunk?92:-22),1,2.5,0x3b4a55);
  at(a1-34,b1+(b2-b1)*.55,1,1.2,0x7e3b2f);at(a1+(a2-a1)*.36,home.box[2]-50,1.15,3.3,0xd9772c);at(a1+(a2-a1)*.72,home.box[2]-38,.85,.2,0x47525a);
  for(const isle of world.islands.slice(1)){const [c1,c2,,d2]=isle.box;at(c1+(c2-c1)*.62,d2+26,1.1,-.35,0xd9772c);at(c1+(c2-c1)*.2,d2+44,.8,2.8,0xe9e4d8);at(c2+30,d2-20,.9,1.9,0x3b4a55)}
  if(world.solo)at(home.box[0]+(x2-x1)*.3,home.box[3]+30,1,.25,0xe9e4d8);
  const bounds=[world.minX-70,world.maxX+70,world.minZ-110,world.maxZ+(world.solo?110:60),78];
  if(m)parkWheels(m);
  return Object.assign(m?m.done():{},{bounds,smoke,beacon})
}
// The conceptual gateways, used when no API bridge is known: one on each shore,
// or only the north one when interfaces are to the south.
const callsOver=world=>[...world.spans.values()].some(s=>!s.share);
const gatesOf=world=>callsOver(world)?[]:world.apps.length?[gate(world,-1)]:[gate(world),gate(world,-1)];
function gate(world,side=1){
  const isle=world.islands[0],x=(side<0?isle.plan.back:isle.plan.bridge).right,a=landfall(isle,x,side,-side);
  return {ax:x,a,side,b:side<0?mainland(world,{a,ax:x}):[a[0]+9,Math.max(a[1]+70,isle.box[3]+58)]}
}
// What a city may put in its harbor. It returns the places that smoke, if any.
const landmarks={liberty};
function liberty(m,x,z){
  // Small copper monument on a star fort on the harbor side.
  m.drum(x,-2,z,9.5,2.18,0x738783,8.85,10);
  m.drum(x,.16,z,8.9,.36,0x88b678,8.57,10);
  for(let i=0;i<11;i++){
    const a=i*2*Math.PI/11;
    m.tri([x+7.7*Math.cos(a),.55,z+7.7*Math.sin(a)],[x+5.4*Math.cos(a-.33),.55,z+5.4*Math.sin(a-.33)],[x+5.4*Math.cos(a+.33),.55,z+5.4*Math.sin(a+.33)],0xd5bc99)
  }
  const c=0x54a78d,b=0x397c70;
  for(const [base,w,h] of [[.56,7,.6],[1.16,5.2,2.1],[3.26,5.9,.61],[3.87,4.6,2.4],[6.27,5.3,.55]])m.box(x,base,z,w,h,w,0xceab7c,0xf4deb6);
  m.drum(x,6.82,z,2.22,5.9,c,1.05,9);m.drum(x,12.6,z,1.06,2.5,c,1.4,9);
  for(let i=-1;i<=1;i++)m.beam([x+i*1.06,7,z+1.5],[x+i*.45+.27,14.6,z+.91],.38,b);
  m.drum(x,15.05,z,.77,1.6,c,.93);m.drum(x,16.44,z,1.17,.65,b,.4);
  for(let i=0;i<7;i++){let a=i*Math.PI*2/7;m.beam([x,16.37,z],[x+1.76*Math.sin(a),17.28,z+1.76*Math.cos(a)],.18,c)}
  m.beam([x-1.1,14.37,z],[x-2.22,18.56,z],.83,c);
  m.drum(x-2.24,18.5,z,.55,.68,b,.9);m.drum(x-2.27,19.18,z,.64,1.63,0xffbf35,.12);
  m.beam([x+1.08,14.5,z],[x+1.7,13.2,z+1.42],.84,b);
  m.box(x+1.35,13.26,z+1.2,1.48,2,.55,0x70b293);
  m.box(x-10.4,-1,z,5.81,1,2.1,0x927f65)
}
// Walking routes. Each is a line of points from a caller to its destination.
function walk(points,badge=0,extra={}){
  const edges=[];let length=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],size=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(size>.001){edges.push({a,b,size,from:length});length+=size}
  }
  return {edges,length,badge,weight:1,...extra}
}
// Streets as walked, on the straight plan and then on the map.
const onStreets=(isle,points)=>dense(points).map(p=>isle.at(...p));
// From a building's door to the avenue.
function toAvenue(l){
  const v=rowLine(l.j+1),turn=l.b.right;
  return [[l.flat.x,l.flat.z+5.2*l.sz],[l.flat.x,v],[turn,v],[turn,0]]
}
function gateway(world,l){
  const all=gatesOf(world),side=l.flat.z<0?-1:1,g=all.find(g=>g.side===side)||all[0]||gate(world,side);
  return walk([g.b,g.a,...onStreets(l.isle,[[g.ax,0],...toAvenue(l).reverse()])],Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]))
}
function across(world,span,from,to){
  const isle=world.islands[span.app+1],main=world.islands[0],start=from?onStreets(isle,[...toAvenue(from),[span.bx,0]]):[];
  const over=spanLine(span).reverse(),lead=walk([...start,...over]).length;
  return walk([...start,...over,...onStreets(main,[[span.ax,0],...(to?toAvenue(to).reverse():[])])],lead)
}
function toModel(world,trunk,from,item){
  const gate=trunk.bed.from;
  const start=[...onStreets(from.isle,[...toAvenue(from),[gate,0]]),trunk.a,trunk.b];
  return walk([...start,item.road,item.stop],walk(start).length,{prompt:true})
}
function routesFor(world,lots,fix,{counts=null,focus=null,place=null,stores=[]}){
  const at=new Map();for(const l of lots)if(l.file&&!l.file.retired&&!(l.copy&&at.has(l.path)))at.set(l.path,l);
  const routes=[],push=(r,weight)=>{r.weight=weight;if(weight>0&&r.length)routes.push(r)};
  if(!fix.spans.length){
    let live=[...at.values()].filter(l=>l.isle.app<0);
    if(focus)live=live.filter(l=>l.path===focus);
    else live=counts?live.filter(l=>counts.get(l.path)):live.slice(0,6);
    for(const l of live)push(gateway(world,l),counts?counts.get(l.path)||0:1)
  }else for(const s of fix.spans){
    if(place&&(place.area?!touches(place.area,s):place.key!==s.key))continue;
    const servers=[...s.api.servers].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter(p=>at.has(p));
    if(!servers.length)continue;
    let callers=s.callers.filter(([p])=>at.has(p));
    if(focus){if(!servers.includes(focus))callers=callers.filter(([p])=>p===focus);if(!callers.length&&!servers.includes(focus))continue}
    else if(!place)callers=callers.slice(0,1);
    const door=at.get(focus&&servers.includes(focus)?focus:servers[0]);
    const load=counts?servers.reduce((n,p)=>n+(counts.get(p)||0)*s.api.servers.get(p),0):0;
    if(!callers.length)push(across(world,s,null,door),counts?load:1);
    for(const [p,lines] of callers.slice(0,6))push(across(world,s,at.get(p).isle.app===s.app||s.app<0?at.get(p):null,door),counts?load/callers.length:lines.length)
  }
  // Data moves between the warehouses and the files that open them.
  if(!place||place.service||place.area)for(const store of stores)for(const s of store.here){
    if(place?.service&&place.service!==s)continue;
    let files=[...s.opens.keys()].filter(p=>at.get(p)?.isle===store.isle);
    if(focus){files=files.filter(p=>p===focus);if(!files.length&&s.uses.has(focus)&&at.get(focus)?.isle===store.isle)files=[focus]}
    if(place?.area)files=files.filter(p=>place.area.set.has(p));
    if(counts)files.sort((a,b)=>(counts.get(b)||0)-(counts.get(a)||0));
    for(const p of files.slice(0,place?.service?10:focus?1:3)){const r=toStore(world,at.get(p),store);if(r){r.truck=s.color;push(r,counts?counts.get(p)||0:1)}}
  }
  for(const trunk of fix.trunks||[])for(const item of [...fix.models.filter(p=>p.at===trunk.llm.key),...(trunk.llm.models.some(m=>m.roles.size)?[]:[{road:bedSpot(trunk.bed,30,0),stop:bedSpot(trunk.bed,34,0)}])]){
    if(place&&!place.area&&place.key!==item.key&&place.key!==trunk.key)continue;
    // The bridge leaves from the main island, so that is where the walkers start.
    const here=p=>at.get(p)?.isle===world.islands[0];
    let callers=item.model?[...item.model.callers].filter(here):trunk.llm.gateways.filter(here);
    if(!callers.length&&item.model)callers=item.model.uses.filter(u=>u.role&&here(u.path)).map(u=>u.path);
    if(focus)callers=callers.filter(p=>p===focus);if(place?.area)callers=callers.filter(p=>place.area.set.has(p));
    for(const p of callers.slice(0,place||focus?8:2))push(toModel(world,trunk,at.get(p),item),counts?0:2)
  }
  return routes
}
function trafficMesh(routes,t,counted=false){
  const m=new Mesh();m.dynamic=true;
  // Share a bounded set of walkers by weight. Stagger both directions of a
  // full trip and hide each visitor briefly inside the door.
  let total=0;
  const weights=routes.map(r=>total+=r.weight);
  if(!total)return m.done();
  const crowd=routes.length>6?132:48,walkers=counted?Math.min(Math.max(72,crowd),Math.ceil(total)):crowd;
  for(let j=0;j<walkers;j++){
    const share=(j+.5)*total/walkers;
    const route=routes[weights.findIndex(w=>w>=share)],cycle=route.length*2+4;
    const progress=(t*(route.length>260?16:7)+(j*.618034%1)*cycle)%cycle;
    const p=progress-route.length;
    if(p>0&&p<4)continue;
    const d=p>0?cycle-progress:progress;
    const edge=route.edges.find(e=>d<=e.from+e.size)||route.edges.at(-1);
    const {a,b,from,size}=edge,f=(d-from)/size;
    const lane=(p>0?-.63:.63)*Math.min(1,(route.length-d)/2)*(route.prompt?2:1);
    const X=a[0]+(b[0]-a[0])*f+lane*(a[1]-b[1])/size,Z=a[1]+(b[1]-a[1])*f+lane*(b[0]-a[0])/size;
    const k=route.prompt?1.7:routes.length>6?1.35:1;
    const up=(a[2]||0)*(1-f)+(b[2]||0)*f;
    // People carry the request. Data travels by truck, in the color of its store.
    if(route.truck||p>0){
      const from=m.n,way=p>0?-1:1;truck(m,route.truck||(route.prompt?0xffb02e:0xe9e6dc),k*.82);
      m.turn(from,X,Z,Math.atan2((b[1]-a[1])*way,(b[0]-a[0])*way));for(let i=from;i<m.n;i+=STRIDE)m.raw[i+1]+=.27+up;continue
    }
    walker(m,X,Z,up,k,t,j,route.prompt?0xffb02e:[0x037fff,0xff7845,0x24c6ce,0xffdc39][j%4],progress>route.badge)
  }
  return m.done()
}
function walker(m,X,Z,up,k,t,j,shirt,badge){
  const Y=.31+up,step=Math.sin(t*10+j)*.23*k;
  for(let s of [-1,1])m.beam([X,Y+.58*k,Z+s*.13*k],[X+s*step,Y+.02,Z+s*.13*k],.2*k,C.ink);
  m.box(X,Y+.51*k,Z,.56*k,.81*k,.58*k,shirt);m.box(X,Y+1.34*k,Z,.46*k,.46*k,.47*k,0xf6b480);
  m.box(X,Y+1.74*k,Z,.68*k,.16*k,.57*k,shirt);
  if(badge)m.box(X-.27*k,Y+.81*k,Z+.19*k,.18*k,.34*k,.28*k,C.yellow);
}
