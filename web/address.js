'use strict';
// The name of its file at the foot of every building, like an address. The signs
// show from close by only: behind a car, or zoomed in. Each one hangs on the wall
// that is really there, which is read from the shape of the building.
const plateReach=115,plateHeights=[2.7,3.3,2.1,4.5,5.4],plateStep=.4,plateCols=30;
// The name in one line or two. Names that many files have come with their folder.
function plateLines(path){
  const parts=path.split('/'),file=parts.pop(),name=(common.test(stemOf(path))&&parts.length?parts.at(-1)+'/':'')+file,text=name.replace(/[^\w.\/#+-]+/g,' ').trim()||'FILE';
  if(text.length<=17)return [text.toUpperCase()];
  // Break where a word ends, as near to the middle as possible.
  let cut=0;for(let i=3;i<text.length-2;i++)if(/[-_.\/ ]/.test(text[i-1])&&!/[-_.\/ ]/.test(text[i])||/[a-z\d]/.test(text[i-1])&&/[A-Z]/.test(text[i]))if(Math.abs(i-text.length/2)<Math.abs(cut-text.length/2))cut=i;
  cut||=Math.ceil(text.length/2);
  return [text.slice(0,cut),text.slice(cut)].map(l=>{l=l.trim().toUpperCase();return l.length>26?l.slice(0,25)+'.':l})
}
// The four sides of a lot, as [along, out] in its own directions. Along runs to the
// right for someone who stands in front.
const plateSides=[(u,v)=>[u,v],(u,v)=>[-u,-v],(u,v)=>[-v,u],(u,v)=>[v,-u]],plateBack=[(a,o)=>[a,o],(a,o)=>[-a,-o],(a,o)=>[o,-a],(a,o)=>[-o,a]];
// How far out the walls stand, for each side, at a few heights and every few steps along.
function wallsOf(piece){
  const o=piece.buffer,{x,z,turn}=piece.home,c=Math.cos(turn),s=Math.sin(turn),n=plateCols*2+1,out=plateSides.map(()=>plateHeights.map(()=>new Float32Array(n).fill(-Infinity))),low=Math.min(...plateHeights),high=Math.max(...plateHeights),step=plateStep/2;
  const p=[0,1,2].map(()=>[0,0,0]);
  for(let i=0;i<o.length;i+=STRIDE*3){
    const a=o[i+1],b=o[i+1+STRIDE],d=o[i+1+STRIDE*2];if(Math.max(a,b,d)<low||Math.min(a,b,d)>high||Math.floor(o[i+3]/256)===MAT.leaf)continue;
    for(let k=0;k<3;k++){const q=i+k*STRIDE,X=o[q]-x,Z=o[q+2]-z;p[k][0]=X*c+Z*s;p[k][1]=o[q+1];p[k][2]=Z*c-X*s}
    for(let side=0;side<4;side++){
      const [[A,Ao],[B,Bo],[D,Do]]=p.map(t=>plateSides[side](t[0],t[2])),area=(B-A)*(d-a)-(D-A)*(b-a);if(Math.abs(area)<1e-4)continue;
      const from=Math.max(0,Math.ceil(Math.min(A,B,D)/step)+plateCols),to=Math.min(n-1,Math.floor(Math.max(A,B,D)/step)+plateCols);
      plateHeights.forEach((y,h)=>{
        for(let j=from;j<=to;j++){
          const u=(j-plateCols)*step,v=((u-A)*(d-a)-(D-A)*(y-a))/area,w=((B-A)*(y-a)-(u-A)*(b-a))/area;if(v<-1e-4||w<-1e-4||v+w>1.0001)continue;
          const far=Ao+(Bo-Ao)*v+(Do-Ao)*w;if(far>out[side][h][j]&&far<7.4)out[side][h][j]=far
        }
      })
    }
  }
  return out
}
// The best place for a sign of this shape on one side: wide enough, flat, and over
// the door, and not over the banner. Without a wall it stands on two posts in front.
function plateSpot(rows,lines,front,flag=null){
  const long=Math.max(...lines.map(l=>l.length))*6+2.4,step=plateStep/2;let best=null;
  rows.forEach((raw,h)=>{
    // A single pole is no wall.
    const row=raw.map((v,i)=>[raw[i-1]??v,v,raw[i+1]??v].sort((a,b)=>a-b)[1]);
    for(let i=0;i<row.length;i++)if(row[i]>.5){
      let j=i;while(j+1<row.length&&row[j+1]>.5&&Math.abs(row[j+1]-row[j])<1.2)j++;
      // Smaller, where the banner leaves less room.
      const wide=(j-i)*step,full=Math.min(city.real?.048:.082,(wide-.3)/long);
      for(const size of flag?[full,full*.8,full*.62]:[full])if(size>.035){
        // Anywhere along the wall, where no pole, stair or pipe is in front.
        const half=long*size/2/step,first=i+half,last=Math.max(first,j-half);
        for(let mid=first;mid<=last+.01;mid+=Math.max(1,(last-first)/8)){
          let most=-Infinity,least=Infinity,hidden=0,ahead=0;const a=Math.max(i,Math.floor(mid-half)),b=Math.min(j,Math.ceil(mid+half));
          for(let k=a;k<=b;k++){most=Math.max(most,row[k]);least=Math.min(least,row[k])}
          for(let k=a;k<=b;k++)for(const r of [raw,rows[h-1],rows[h+1]])if(r&&r[k]>most+.12){hidden+=r===raw?1:.35;ahead=Math.max(ahead,r[k])}
          // In front of a thin pipe or a ledge, if there is one.
          const over=hidden&&ahead-most<.8?ahead-most:0;if(over)hidden=0;
          const tall=(lines.length*8.6+1.2)*size,covers=flag&&Math.abs((mid-plateCols)*step-flag.x)<(long*size+flag.size)/2&&Math.abs(plateHeights[h]-flag.y)<(tall+flag.size)/2;
          const score=(covers?-2:0)+size*36-(most-least)*.8-h*.3-Math.abs(mid-plateCols)*step*.08-Math.max(0,front-1.5-most)*.3-hidden*.4-over*.6;
          if(!best||score>best.score)best={score,hidden,covers,x:(mid-plateCols)*step,y:plateHeights[h],out:most+over+.06,size}
        }
      }
      i=j
    }
  });
  return best||{x:0,y:1.5,out:front+.2,size:Math.min(.082,9/long),posts:true}
}
function plateMesh(piece,lot){
  const lines=plateLines(lot.stack?lot.stack.name:lot.path),walls=wallsOf(piece),G=city.titles;
  return plateSides.map((_,side)=>{
    const spot=plateSpot(walls[side],lines,(side<2?5.5:5.9)*(side<2?lot.sz:lot.sx),side?null:piece.flag),{x,y,out,size:s}=spot,m=new Mesh(new Float32Array(1<<12)),w=(Math.max(...lines.map(l=>l.length))*6+1.6)*s,h=(lines.length*8.6+1.2)*s;
    if(spot.posts)for(const k of [-.4,.4])m.box(x+w*k,.1,out-.08,.12,y-h/2,.12,G.frame);
    m.as(MAT.sign,()=>{m.box(x,y-h/2-.05,out-.06,w+.1,h+.1,.14,G.trim);m.box(x,y-h/2,out-.04,w,h,.14,G.board)});
    lines.forEach((l,i)=>lettering(m,l,x,y+h/2-s*1.3-i*8.6*s,out+.05,s,G.letters,1,MAT.lamp));
    const raw=m.raw.slice(0,m.n);for(let i=0;i<raw.length;i+=STRIDE){const [u,v]=plateBack[side](raw[i],raw[i+2]);raw[i]=u;raw[i+2]=v}
    return {raw,out,spot}
  })
}
// The signs to draw from here. They are made a few at a time, and put together again
// only when others come into view.
function addressMesh(scene,lots,view,few=4){
  const [ex,ey,ez]=view.eye,picked=[];let key=city.name;
  for(const l of lots){
    const dx=ex-l.x,dz=ez-l.z;if(dx*dx+dz*dz+ey*ey>plateReach**2||!l.file||l.file.retired||l.stack&&l.order||!view.seen(l.x,l.z))continue;
    const name='lot '+l.isle.app+' '+l.path,piece=scene.pieces.get(name),at=scene.spots.get(name);if(!piece?.buffer||piece.hidden||!at||scene.moves.has(name))continue;
    if(!piece.plates){if(few--<=0){dirty=true;continue}piece.plates=plateMesh(piece,l)}
    const c=Math.cos(at.turn),s=Math.sin(at.turn),u=dx*c+dz*s,v=dz*c-dx*s;
    piece.plates.forEach((p,side)=>{if(plateSides[side](u,v)[1]>p.out){picked.push([p.raw,at,c,s]);key+=name+side+at.x.toFixed(2)+at.z.toFixed(2)}})
  }
  if(!picked.length)return null;
  if(scene.plates?.key===key)return scene.plates.mesh;
  const buffer=new Float32Array(picked.reduce((n,[raw])=>n+raw.length,0));let n=0;
  for(const [raw,at,c,s] of picked){buffer.set(raw,n);for(const end=n+raw.length;n<end;n+=STRIDE){const u=buffer[n],v=buffer[n+2];buffer[n]=at.x+u*c-v*s;buffer[n+2]=at.z+u*s+v*c}}
  scene.plates={key,mesh:{dynamic:true,buffer}};return scene.plates.mesh
}
