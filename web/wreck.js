'use strict';
// How a building goes when its file is deleted. Tall ones are brought down with
// charges and fall into their own dust. Low ones meet a wrecking ball. Either
// way a heap of rubble stays for a moment, until a bulldozer clears the lot.
const wreckHits=[.2,.42,.64],rubbleStays=4200,rubbleClears=2400;
const byBall=lot=>lot.height<17;
const wreckTime=lot=>byBall(lot)?2900:1700+Math.min(1600,lot.height*19);
// The color most of a piece has, for what is left of it.
function wallTint(piece){
  const b=piece.buffer,tones=[];
  for(let i=0;i<15&&b.length;i++){const o=Math.floor((i+.5)/15*b.length/(3*STRIDE))*3*STRIDE;tones.push([b[o+3]%256,b[o+4],b[o+5]])}
  const [r,g,v]=tones.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2])[tones.length>>1]||[150,140,125];
  return (Math.round(r)<<16)+(Math.round(g)<<8)+Math.round(v)
}
// How much of it has come down at the moment `t`, from 0 to 1.
function wreckFallen(lot,t){
  if(byBall(lot))return wreckHits.reduce((n,hit)=>n+clamp((t-hit)/.09,0,1)**2/wreckHits.length,0);
  return clamp((t-.2)/.5,0,1)**2
}
function wreckPose(pose,lot,t,now){
  const fallen=wreckFallen(lot,t),w=now*.06,lean=Math.sin(lot.x*3.1+lot.z);
  const shake=byBall(lot)?Math.max(...wreckHits.map(hit=>t>hit?Math.exp((hit-t)*26):0))*.07:Math.min(1,t*6)*.014;
  pose.dy=-(lot.height+4)*fallen;
  pose.sway=[Math.sin(w)*shake+lean*.05*fallen,Math.sin(w*1.3+1)*shake*.7+lean*.03*fallen];
  if(fallen>=1)pose.up=.004;
  return pose
}
const wreckDust=()=>city.dust??0xa89c88;
// A puff of dust: round, low and wider than it is tall.
function puff(m,x,y,z,k,tone){m.drum(x,y,z,k,k*.42,tone,k*.88,6);m.drum(x,y+k*.42,z,k*.88,k*.36,tone,k*.36,6)}
// With `far` only the dust is drawn, in fewer puffs.
function wreckMesh(m,lot,t,now,far=false){
  const w=6*lot.sx,d=5.9*lot.sz,fallen=wreckFallen(lot,t),ball=byBall(lot),tone=wreckDust();
  onLot(m,lot,()=>{
    if(ball&&!far){
      // The crane stands at the corner, and the ball swings through the wall.
      const h=Math.max(13,lot.height+7),x=w+3.4,z=d+1.5,swing=Math.cos((t-wreckHits[0])/(wreckHits[1]-wreckHits[0])*2*Math.PI),reach=w*.55-(1+swing)*w*.34,out=clamp((1-t)*9,0,1)*clamp(t*9,0,1);
      if(out>0){
        const top=h*out,at=[x-4.6,top,z-2.6],low=Math.max(1.6,Math.min(top-3,lot.height*(1-fallen)*.62+1.4));
        m.box(x,.2,z,2.6,1.5,2.2,0xe0a021,0xf2b93b);m.box(x+.2,1.7,z,1.3,1.1,1.5,0x2b3138);m.beam([x,1.6,z],at,.4,0xe0a021);
        const p=[reach,low,z*.35*swing];m.beam(at,[p[0],p[1]+.9,p[2]],.11,0x2b2f33);m.drum(p[0],p[1]-.9,p[2],.75,.9,0x30353a,1.15,8);m.drum(p[0],p[1],p[2],1.15,.9,0x3b4147,.5,8)
      }
    }else if(!far&&t<.3)m.as(MAT.glow,()=>{
      for(let i=0;i<14;i++){
        const life=(t-.02-i*.014)/.05;if(life<=0||life>=1)continue;
        const side=i%4,u=Math.sin(i*5.1)*.7,y=1.5+(i*37%100)/100*lot.height*.8,s=.5+1.5*Math.sin(life*Math.PI);
        m.box(side<2?(side?w:-w):u*w,y,side<2?u*d:side===2?d:-d,s,s,s,i%3?0xffb238:0xfff0b0)
      }
    });
    // Dust rolls outward along the ground, and hangs over the lot for a while.
    const grow=ball?clamp((t-wreckHits[0])/.6,0,1):clamp((t-.24)/.5,0,1),left=1-clamp((t-.74)/.26,0,1);
    if(grow>0&&left>0){
      const big=Math.min(1.7,.8+lot.height/60)*(ball?.62:1);
      for(let i=0;i<16;i+=far?3:1){
        const a=i*.3927+lot.x,out=.72+grow*(.55+.35*Math.sin(i*2.4))*big,k=(1.5+.9*Math.sin(i*1.7+1))*(.35+.75*grow)*left*big;
        if(k>.08)puff(m,Math.cos(a)*w*out,.1+grow*(.5+.5*Math.sin(i*3.3)),Math.sin(a)*d*out,far?k*1.5:k,tone)
      }
      for(let i=0;i<6;i+=far?3:1){const a=i*1.05+lot.z,k=(1.7+.6*Math.sin(i*2.9))*grow*left*big;if(k>.08)puff(m,Math.cos(a)*w*.42,1+grow*lot.height*.1+i*.7*big,Math.sin(a)*d*.42,k*1.1,tone)}
    }
  })
}
// What is left, and the bulldozer that takes it away. Returns false when done.
function rubbleMesh(m,heap,now,far=false){
  const {lot,tint,at}=heap,age=now-at;if(age>rubbleStays+rubbleClears)return false;if(age<0)return true;
  const w=6*lot.sx,d=5.9*lot.sz,up=ease(clamp(age/700,0,1)),clear=clamp((age-rubbleStays)/rubbleClears,0,1),edge=-w-3+clear*(w*2+6);
  onLot(m,lot,()=>{
    for(let i=0;i<20;i+=far?4:1){
      const a=i*2.4+lot.x,far=Math.sqrt((i+.5)/20)*.86,x=Math.cos(a)*w*far,z=Math.sin(a)*d*far;if(clear&&x<edge+1)continue;
      const k=(1.5-far*.8)*up*Math.min(1.5,.7+lot.height/70),h=k*(.7+.5*Math.sin(i*1.9+1)),start=m.n;
      m.box(0,.15,0,k*1.7,h,k*1.15,i%4?tint:0x8b8780,i%3?undefined:0xa09a8e);m.turn(start,x,z,i*1.7)
    }
    if(up===1&&!far)for(let i=0;i<5;i++){const a=i*1.3+lot.z,x=Math.cos(a)*w*.5,z=Math.sin(a)*d*.5;if(!clear||x>edge+1)m.beam([x,.3,z],[x+Math.sin(i*2)*1.4,1.9+.5*Math.sin(i),z+Math.cos(i*3)*1.2],.13,0x6d4a35)}
    if(clear>0&&clear<1){
      const z=Math.sin(clear*9)*d*.25;
      m.box(edge-1.9,.2,z,3.2,.8,2.3,0x2c3034);m.box(edge-1.9,1,z,2.9,.9,1.7,0xe7a923,0xf4bd44);m.box(edge-2.5,1.9,z,1.2,1,1.3,0x31383f,0xe7a923);m.box(edge,.15,z,.3,1.3,3.4,0xc08a17);
      for(let i=0;i<5;i++)m.box(edge+.7,.15,z+(i-2)*.62,.7,.35+.3*Math.sin(i*2+now*.01),.6,tint)
    }
  });
  return true
}
if(typeof module!=='undefined')module.exports={wreckTime,wreckFallen};
