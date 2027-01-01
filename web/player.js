'use strict';
// The timelapse. It builds a project from nothing, or takes it down to nothing,
// by handing out its real files a piece at a time. Where the files come from
// makes no difference. Every moment follows from how many steps are done, so it
// can stop, turn round and go the other way at any time.
if(typeof require!=='undefined')globalThis.sourceFile??=require('./project.js').sourceFile;

function seeded(seed){return ()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296}

// Files of one commit are built by a few crews, each busy in its own folder:
// code before tests, tests before pages, and the way in before the rest.
function inOrder(names,born){
  const rounds=new Map();
  for(const name of names){
    const round=born.get(name)??Infinity;
    if(!rounds.has(round))rounds.set(round,[]);
    rounds.get(round).push(name)
  }
  const late=n=>/\.(html?|css|scss)$/i.test(n)||/(^|\/)(docs?|examples?)\//i.test(n)?2:/(^|\/)(tests?|__tests__|specs?)\/|[._-](test|spec)\.|(^|\/)test_/i.test(n)?1:0;
  const first=n=>/(^|\/)(main|app|index|__init__|server|settings|config)\.\w+$/i.test(n)?0:1;
  const deep=n=>n.split('/').length,out=[];
  for(const round of [...rounds.keys()].sort((a,b)=>a-b)){
    const folders=new Map();
    for(const name of rounds.get(round)){
      const key=late(name)+' '+name.split('/').slice(0,-1).join('/');
      if(!folders.has(key))folders.set(key,[]);
      folders.get(key).push(name)
    }
    const queues=[...folders].sort(([a,x],[b,y])=>a[0]-b[0]||deep(x[0])-deep(y[0])||(a<b?-1:1))
      .map(([kind,list])=>Object.assign(list.sort((a,b)=>first(a)-first(b)||(a<b?-1:1)),{kind:kind[0]}));
    while(queues.length){
      // No crew starts on the tests while there is code to write.
      const {kind}=queues[0];
      for(let i=0;i<3&&queues[i]?.kind===kind;){
        out.push(queues[i].shift());
        if(queues[i].length)i++;else queues.splice(i,1)
      }
    }
  }
  return out
}
// A file starts as its first lines. Longer ones are opened again and added to.
// Each step knows the share it came from, which is what makes it reversible.
function stepsFor(names,files,born){
  const random=seeded(1968),steps=[];
  inOrder(names,born).forEach((name,i)=>{
    const lines=files.get(name).text.split('\n').length,more=lines<25?0:lines<120?1:lines<400?2:3;
    for(let k=0,was=0,at=i*3;k<=more;k++,at+=20+random()*90){
      const share=more?.35+.65*k/more:1;
      steps.push({at,name,share,was});was=share
    }
  });
  return steps.sort((a,b)=>a.at-b.at)
}
function draft(text,share){
  if(share>=1)return text;
  const lines=text.split('\n');
  return lines.slice(0,Math.max(1,Math.ceil(lines.length*share))).join('\n')+'\n'
}

const shortestFilm=6,longestFilm=600;
// `whole` is the finished project, as applyChange returns it.
function filmOf(whole,{seconds,reverse=false,born=new Map()}={}){
  const steps=stepsFor([...whole.files.keys()],whole.files,born),shares=new Map(),drafts=new Map();
  const lengthFor=seconds=>clampFilm(seconds||Math.min(240,Math.max(45,40+whole.files.size*.25)))*1000;
  let length=lengthFor(seconds);
  let built=new Map(),done=0,clock=0,back=false,held=false;
  const over=()=>done===steps.length,empty=()=>!done;
  const stepTo=target=>{
    const touched=new Set();
    for(;done<target;done++){const s=steps[done];shares.set(s.name,s.share);touched.add(s.name)}
    for(;done>target;done--){const s=steps[done-1];if(s.was)shares.set(s.name,s.was);else shares.delete(s.name);touched.add(s.name)}
    return touched
  };
  const fileAt=name=>{
    const file=whole.files.get(name),share=shares.get(name);
    if(!file||!share)return null;
    if(share>=1){drafts.delete(name);return file}
    const was=drafts.get(name);if(was?.share===share&&was.of===file.text)return was.file;
    const part=sourceFile(name,draft(file.text,share));drafts.set(name,{share,of:file.text,file:part});return part
  };
  // The files as they are now. Only the named ones are looked at again.
  const show=names=>{
    const next=new Map(built);
    for(const name of names){const file=fileAt(name);if(file)next.set(name,file);else next.delete(name)}
    built=next;return batch()
  };
  function batch(){
    const state=film.about(),settled=done>steps.length*.1;
    return {...whole,files:built,title:state.over?whole.title:state.files+' of '+state.of+' files',detail:state.over?whole.detail:'Timelapse',
      requests:whole.requests&&new Map([...whole.requests].filter(([name])=>built.has(name))),compose:settled?whole.compose:[],manifests:(whole.manifests||[]).filter(([path])=>settled||isXcode(path))}
  }
  const film={
    about:()=>({files:built.size,of:whole.files.size,part:steps.length?done/steps.length:1,over:over(),empty:empty()&&!!steps.length,back,held,
      // A crane stands beside files that are partly written.
      sites:over()?[]:[...shares].filter(([,share])=>share<1).map(([name])=>name)}),
    batch,
    // Moves on by `time` ms. Returns the next batch, or null when nothing changed.
    step(time){
      if(held||(back?empty():over()))return null;
      clock=Math.min(length,Math.max(0,clock+(back?-time:time)));
      // A file that came in on the way can put this a little ahead of the clock.
      // It starts slowly, so the first buildings can be seen one by one.
      const target=clock>=length?steps.length:Math.min(steps.length,Math.ceil(steps.length*(clock/length)**1.6)),touched=stepTo(back?Math.min(done,target):Math.max(done,target));
      return touched.size?show(touched):null
    },
    // The project itself changed. A new file is ready at once, and it is the last
    // to go when the city comes down.
    take(next){
      const before=whole;whole=next;const changed=new Set();
      for(const name of before.files.keys())if(!next.files.has(name)){changed.add(name);shares.delete(name)}
      for(const [name,file] of next.files){
        const was=before.files.get(name);
        if(!was){steps.splice(back?0:done,0,{name,share:1,was:0});done++;shares.set(name,1);changed.add(name)}
        else if(was!==file)changed.add(name)
      }
      // Steps of files that are gone have nothing left to do.
      for(let i=steps.length-1;i>=0;i--)if(!next.files.has(steps[i].name)){steps.splice(i,1);if(i<done)done--}
      return show(changed)
    },
    play(down=back){back=!!down;held=false},
    hold(){held=true},
    // Another length for the whole of it, from where it is.
    last(seconds){const now=lengthFor(seconds);clock*=now/length;length=now},
    // Starts over: from nothing, or from the finished city when it comes down.
    again(down=false){back=!!down;held=false;clock=back?length:0;stepTo(back?steps.length:0);return show(whole.files.keys())}
  };
  film.again(reverse);
  return film
}
const clampFilm=seconds=>Math.min(longestFilm,Math.max(shortestFilm,seconds));
if(typeof module!=='undefined')module.exports={inOrder,stepsFor,draft,filmOf,shortestFilm,longestFilm};
