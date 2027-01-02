'use strict';
const {fly,frameBoxes,frameIsland,openingView,home,focusBuilding,focusPlace,zoom,pan,slide,lensShift}=(()=>{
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
  return {fly,frameBoxes,frameIsland,openingView,home,focusBuilding,focusPlace,zoom,pan,slide,lensShift};
})();
