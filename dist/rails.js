'use strict';
// Live updates travel by train. Every API that pushes news as it happens, over
// server-sent events, a WebSocket or a webhook, gets an elevated line above its
// bridge with a station on each shore. More streams make a longer train.
const railHeight=3,coach=4.3;
const railLook=()=>city.rail||{steel:0x4d6a5c,deck:0x6b5a48,body:0xbcc3c7,roof:0x8d959a,lines:[0x0039a6,0xff6319,0x6cbe45,0xfccc0a,0xee352e,0x00933c,0xb933ad]};
const lineTint=key=>pickOf(railLook().lines,chance(key+'line'));
const coachesOf=load=>clamp(2+Math.round(load.train),3,6);
// The stops are where the middle of the train stands, near each end of the line.
const stopsOf=(way,n)=>{const half=n*coach/2+1.2;return [Math.min(half,way.length*.4),Math.max(way.length-half,way.length*.6)]};
function railMesh(m,s,way){
  const look=railLook(),tint=lineTint(s.key),n=coachesOf(s.api.load),e=s.width/2+.12,step=way.length/Math.ceil(way.length/2.4),H=railHeight;
  const at=(d,side,y)=>{const [x,z,t,up]=pointOn(way,d);return [x-Math.sin(t)*side,up+y,z+Math.cos(t)*side]};
  for(let d=0,i=0;d<way.length-.01;d+=step,i++){
    const f=d+step;
    for(const k of [-.62,.62])m.beam(at(d,k,H-.28),at(f,k,H-.28),.36,look.steel);
    for(const k of [-.42,.42])m.beam(at(d,k,H+.02),at(f,k,H+.02),.1,0x9aa0a4);
    m.beam(at(d+step*.3,-.8,H-.08),at(d+step*.3,.8,H-.08),.2,look.deck);m.beam(at(d+step*.8,-.8,H-.08),at(d+step*.8,.8,H-.08),.2,look.deck);
    if(i%3===1){for(const k of [-e,e])m.beam(at(d,k,-.1),at(d,k,H-.5),.3,look.steel);m.beam(at(d,-e-.1,H-.56),at(d,e+.1,H-.56),.34,look.steel);for(const k of [-1,1])m.beam(at(d,k*e,H-1.5),at(d,k*(e-.9),H-.6),.16,look.steel)}
  }
  // Two platforms, a roof over the track and the name of the line.
  const half=n*coach/2+.2;
  stopsOf(way,n).forEach((mid,end)=>{
    const from=clamp(mid-half,0,way.length),to=clamp(mid+half,0,way.length),parts=Math.max(4,Math.round((to-from)/2.4)),k=(to-from)/parts;
    for(let i=0;i<parts;i++){
      const a=from+i*k,b=a+k;
      for(const z of [-1,1]){
        m.beam(at(a,z*1.42,H+.34),at(b,z*1.42,H+.34),.8,0x9c968a);m.beam(at(a,z*1.06,H+.76),at(b,z*1.06,H+.76),.09,0xf2c230);m.beam(at(a,z*1.86,H+1.3),at(b,z*1.86,H+1.3),.1,look.steel);
        if(i%2===0)m.beam(at(a+k/2,z*1.8,H+.6),at(a+k/2,z*1.8,H+2.75),.16,look.steel);
        const P=at(a,z*2.1,H+2.7),Q=at(b,z*2.1,H+2.7),R=at(b,0,H+3.35),S=at(a,0,H+3.35);if(z>0)m.quad(P,Q,R,S,look.roof,.96);else m.quad(S,R,Q,P,look.roof,1.1);
        m.as(MAT.lamp,()=>m.beam(at(a+k*.2,z*1.5,H+2.62),at(b-k*.2,z*1.5,H+2.62),.1,0xfff0c8))
      }
    }
    // Stairs to the street, on the landward side.
    const foot=end?Math.min(way.length,to+.1):Math.max(0,from-.1),inward=end?-1:1;
    for(const z of [-1,1])for(let i=0;i<7;i++){const d=clamp(foot+inward*i*.62,0,way.length);m.beam(at(d,z*2.15,H*i/7+.15),at(clamp(d+inward*.6,0,way.length),z*2.15,H*i/7+.15),.5,0x8b867c)}
    const [x,z,turn,up]=pointOn(way,mid),name=String(s.key).split(' ').pop().split('/').pop().toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim().slice(0,12),start=m.n;
    for(const side of [-1,1])m.box(0,H+2.05,side*2.16,Math.min(half*1.7,name.length*.62+1.9),.86,.12,0x14171a);
    m.as(MAT.lamp,()=>{for(const side of [-1,1])m.drum(-side*(Math.min(half*.85,name.length*.31+.95)-.5),H+2.48,side*2.24,.01,.02,tint,.01,4)});
    railName(m,name,tint,H+2.48);
    m.turn(start,x,z,turn);for(let i=start;i<m.n;i+=STRIDE)m.raw[i+1]+=up
  })
}
// Letters on both sides, read from left to right from the outside.
function railName(m,name,tint,y){
  for(const side of [-1,1]){
    const w=name.length*.62,x0=-w/2+.35;
    m.as(MAT.lamp,()=>{for(let a=0;a<8;a++){const p=a*Math.PI/4,q=p+Math.PI/4,c=-w/2-.3;m.tri([side*c,y,side*2.24],[side*(c+Math.cos(side>0?p:q)*.3),y+Math.sin(side>0?p:q)*.3,side*2.24],[side*(c+Math.cos(side>0?q:p)*.3),y+Math.sin(side>0?q:p)*.3,side*2.24],tint)}});
    [...name].forEach((ch,i)=>{
      const rows=glyphs?.[ch];if(!rows)return;
      rows.forEach((row,r)=>{for(let c=0;c<5;c++)if(row>>4-c&1){const u=x0+i*.62+c*.095,v=y+.33-r*.095;m.as(MAT.lamp,()=>{const a=[side*u,v,side*2.24],b=[side*(u+.095),v,side*2.24],p=[side*u,v-.095,side*2.24],q=[side*(u+.095),v-.095,side*2.24];m.quad(p,q,b,a,0xf6f4ec)})}})
    })
  }
}
function coachShape(tint,lit,first,last){
  const look=railLook(),id='coach'+tint+look.body+(lit?'n':'d')+(first?'f':'')+(last?'l':'')+(Mesh.baked?'b':'');let raw=models.get(id);if(raw)return raw;
  const m=new Mesh(new Float32Array(1<<13)),glass=lit?0xffe2a0:0x22303a,L=coach-.3;
  m.box(0,.12,0,L,.16,1.1,0x24282b);m.box(0,.28,0,L,1.3,1.34,look.body,look.roof);m.box(0,1.58,0,L-.3,.12,1,look.roof);
  m.box(0,.5,0,L+.02,.14,1.37,tint);
  const panes=()=>{for(const x of [-1.45,-.48,.48,1.45])m.box(x,.86,0,.62,.46,1.38,glass)};lit?m.as(MAT.glow,panes):panes();
  for(const x of [-.97,.97])m.box(x,.34,0,.34,1.1,1.37,blend(look.body,0x394046,.35));
  for(const [on,k] of [[first,1],[last,-1]])if(on){m.box(k*L/2,.34,0,.06,1.15,1.2,0x1c2226);m.box(k*(L/2+.02),.95,.3,.06,.4,.42,0x0f1417);m.as(MAT.lamp,()=>{m.box(k*(L/2+.03),1.12,-.28,.06,.36,.36,tint);for(const z of [-.42,.42])m.box(k*(L/2+.03),.44,z,.06,.16,.2,k>0?0xfff3cf:0xff4a30)})}
  raw=m.raw.slice(0,m.n);models.set(id,raw);return raw
}
// One train runs back and forth. It slows into each station and waits there.
function trainMesh(m,s,way,clock,lit){
  const n=coachesOf(s.api.load),[a,b]=stopsOf(way,n),run=(b-a)/11+2,wait=3.5,t=(clock+chance(s.key+'train')*60)%(2*(run+wait)),back=t>run+wait,u=clamp((back?t-run-wait:t)/run,0,1);
  const r=Math.min(.3,2/run),f=u<r?u*u/(2*r*(1-r)):u>1-r?1-(1-u)**2/(2*r*(1-r)):(u-r/2)/(1-r),mid=back?b+(a-b)*f:a+(b-a)*f,tint=lineTint(s.key);
  for(let i=0;i<n;i++){
    const [x,z,turn,up]=pointOn(way,mid+(i-(n-1)/2)*coach);
    stamp(m,coachShape(tint,lit,i===n-1,i===0),x,up+railHeight+.08,z,turn,1)
  }
}
