'use strict';
// Sounds for what changes in the city. Each one is made here, out of noise and
// plain tones, so there is nothing to download. They follow saved changes, new
// commits and the timelapse, never a click on the timeline or another city.
//   shift   the ground moves, or a building comes down: a rumble
//   up      a building goes up: hammers, then a thud as it lands
//   edit    a building changes: two knocks
//   island  an island comes up out of the water
//   bridge  a bridge is strung
const soundOrder=[['shift',0],['edit',0],['up',.05],['island',.15],['bridge',.7]];
// How long, in seconds, before the same sound may start again.
const soundGap={shift:1.6,edit:.25,up:.3,island:1.5,bridge:1.2};
const soundLength={shift:2.1,edit:.4,up:1,island:2.9,bridge:1.7};

// What the city is like now, to compare with after a change. The plan itself is
// changed in place, so this keeps its own copy.
function cityNow(){
  const at=new Map(),islands=new Set((grid.islands||[]).slice(1).map(i=>i.name)),on=app=>grid.islands?.[app+1]?.name||'',bridges=new Set();
  for(const l of lots)if(l.file&&!l.stack)at.set((l.copy?'copy ':'')+l.path,[l.x,l.z]);
  for(const b of fix.beds)islands.add('bed '+b.key);
  for(const s of fix.spans)bridges.add(s.api.key+' to '+on(s.app));
  for(const n of fix.necks)bridges.add('land to '+on(n.app));
  for(const t of fix.trunks)bridges.add(t.key);
  return {files:active()?.files||new Map(),at,islands,bridges}
}
// How many of each sound the step from one city to the next calls for. `moved` says
// that the land itself was laid out again or has grown.
function soundsFor(was,now,moved=false){
  const out={shift:moved?1:0,edit:0,up:0,island:0,bridge:0};
  for(const [path,f] of now.files){const old=was.files.get(path);if(!old)out.up++;else if(old.text!==f.text)out.edit++}
  for(const path of was.files.keys())if(!now.files.has(path)){out.shift=1;break}
  for(const [key,[x,z]] of now.at){if(out.shift)break;const a=was.at.get(key);if(a&&Math.hypot(a[0]-x,a[1]-z)>.5)out.shift=1}
  for(const k of now.islands)if(!was.islands.has(k))out.island++;
  for(const k of now.bridges)if(!was.bridges.has(k))out.bridge++;
  return out
}

// A change is heard when it is drawn. A tab in the background draws nothing, so
// there it is heard at once.
let soundPlan=null;
function hearChange(was,moved){
  const found=soundsFor(was,cityNow(),moved);
  if(soundPlan)for(const k in found)found[k]+=soundPlan[k];
  soundPlan=found;if(!drawing||document.hidden)soundDue()
}
function soundDue(){const plan=soundPlan;soundPlan=null;if(plan)playSounds(plan)}

// The parts a sound is made of. `d` holds the audio context, where to send the
// sound and a stretch of noise.
function playTone(d,at,long,from,to,peak,{type='sine',rise=.006}={}){
  const o=d.audio.createOscillator(),g=d.audio.createGain();o.type=type;
  o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+long);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+rise);g.gain.exponentialRampToValueAtTime(.0001,at+long);
  o.connect(g).connect(d.out);o.start(at);o.stop(at+long+.02)
}
function playNoise(d,at,long,kind,from,to,peak,{q=.8,rise=.004}={}){
  const s=d.audio.createBufferSource(),f=d.audio.createBiquadFilter(),g=d.audio.createGain();
  s.buffer=d.noise;s.loop=true;f.type=kind;f.Q.value=q;f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+long);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+rise);g.gain.exponentialRampToValueAtTime(.0001,at+long);
  s.connect(f).connect(g).connect(d.out);s.start(at,Math.random()*d.noise.duration);s.stop(at+long+.02)
}
// Each takes the time to start, how loud and a pitch near 1.
const soundMakers={
  shift(d,t,v,k){
    playTone(d,t,1.9,52*k,31*k,.5*v,{rise:.25});
    // Small speakers can't play the lowest part, so some of it lies higher.
    playNoise(d,t,2,'lowpass',260*k,70,1.1*v,{rise:.3});
    for(let i=0;i<6;i++)playNoise(d,t+.1+i*.24+Math.random()*.1,.42,'bandpass',(230+Math.random()*170)*k,120,1.1*v*(1-i*.11),{q:1.1,rise:.05})
  },
  edit(d,t,v,k){
    for(const [i,p] of [[0,1],[1,1.19]]){playTone(d,t+i*.12,.11,300*k*p,190*k*p,.34*v);playNoise(d,t+i*.12,.045,'bandpass',1500*k*p,900,.3*v,{q:1.4})}
  },
  up(d,t,v,k){
    for(const [i,p] of [1,1.06,1.16].entries()){const at=t+i*.17;playTone(d,at,.13,620*k*p,600*k*p,.15*v,{type:'triangle'});playTone(d,at,.1,1630*k*p,1600*k*p,.07*v,{type:'triangle'});playNoise(d,at,.05,'bandpass',2600*k*p,1700,.3*v,{q:2})}
    playTone(d,t,.58,95*k,210*k,.09*v,{type:'triangle',rise:.12});
    playTone(d,t+.6,.3,165*k,68*k,.5*v);playNoise(d,t+.6,.16,'lowpass',700,160,.4*v)
  },
  island(d,t,v,k){
    playNoise(d,t,1.5,'bandpass',260*k,1250*k,.42*v,{q:.6,rise:.9});playNoise(d,t+.9,1.9,'bandpass',1300*k,240*k,.42*v,{q:.6,rise:.35});
    playTone(d,t,2.1,48*k,84*k,.34*v,{rise:.8});
    for(const [i,f] of [110,164.8,220,277.2].entries())playTone(d,t+.5+i*.14,2.1-i*.14,f,f,.085*v,{type:'triangle',rise:.5})
  },
  bridge(d,t,v,k){
    for(const [i,f] of [146.8,220,293.7,370,440].entries()){const at=t+i*.1;playTone(d,at,1.1,f*k,f*k*.997,.17*v,{type:'triangle'});playTone(d,at,.45,f*k*3.01,f*k*3,.045*v);playNoise(d,at,.03,'bandpass',3200,2200,.12*v,{q:1.5})}
    playTone(d,t+.56,.35,130*k,62*k,.36*v)
  }
};
// Noise and a limiter, so that many sounds at once don't crackle.
function soundDesk(audio){
  const out=audio.createGain(),limit=audio.createDynamicsCompressor(),noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),raw=noise.getChannelData(0);
  for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1;
  limit.threshold.value=-9;limit.ratio.value=12;limit.attack.value=.003;out.gain.value=.95;out.connect(limit).connect(audio.destination);
  return {audio,out,noise}
}

const SoundContext=window.AudioContext||window.webkitAudioContext;
let soundOn=false,soundTouched=false,soundBox=null,soundRest=0,soundEnds=0;
const soundLast={};
// Muted, unless it was turned on here before.
try{soundOn=localStorage.getItem('sound')==='on'}catch(err){}
function playSounds(plan){
  // Browsers stay silent until the page has been clicked or a key was pressed.
  if(!soundOn||!soundTouched||!SoundContext)return;
  // A timelapse changes all the time, so there each sound comes alone and less often.
  const now=performance.now(),busy=!!building&&!building.over,due=soundOrder.filter(([k])=>plan[k]&&now-(soundLast[k]??-1e9)>=soundGap[k]*(busy?2.5:1)*1000);
  if(!due.length)return;
  for(const [k] of due)soundLast[k]=now;
  let desk;try{desk=soundBox??=soundDesk(new SoundContext())}catch(err){return}
  // It rests between sounds. An open audio device can keep a laptop awake.
  clearTimeout(soundRest);
  desk.audio.resume().then(()=>{
    if(!soundOn||performance.now()-now>1000)return;
    const start=desk.audio.currentTime+.03;let end=0;
    for(const [kind,wait] of due){
      const n=busy?1:Math.min(3,plan[kind]);
      for(let i=0;i<n;i++){const at=wait+i*.19;soundMakers[kind](desk,start+at,(busy?.6:1)/Math.sqrt(n),.94+Math.random()*.12);end=Math.max(end,at+soundLength[kind])}
    }
    soundEnds=Math.max(soundEnds,start+end);restSoon(desk)
  }).catch(()=>{})
}
function restSoon(desk){
  clearTimeout(soundRest);
  soundRest=setTimeout(()=>desk.audio.suspend().catch(()=>{}),Math.max(0,soundEnds-desk.audio.currentTime)*1000+400)
}
function showSound(){
  const b=$('sound'),say=soundOn?'Mute sounds':'Turn sounds on';
  b.hidden=!SoundContext;b.innerHTML=icon(soundOn?'sound':'mute');b.title=say+' (M)';b.setAttribute('aria-label',say)
}
function switchSound(){
  soundOn=!soundOn;soundTouched=true;showSound();
  try{localStorage.setItem('sound',soundOn?'on':'off')}catch(err){}
  // Off is off at once, also for what is still playing. On is heard.
  if(soundBox&&!soundOn){clearTimeout(soundRest);soundBox.audio.close().catch(()=>{});soundBox=null;soundEnds=0}
  if(soundOn){soundLast.edit=undefined;playSounds({edit:1})}
}
for(const type of ['pointerup','keydown','click'])window.addEventListener(type,()=>{soundTouched=true},{capture:true,passive:true});
$('sound').onclick=switchSound;showSound();
