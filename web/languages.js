'use strict';
// The language of a file and the year it was first released to the public. The
// city file turns the year into an era of its own architecture, so an older
// language stands in an older style. A year says nothing about the age of a file.
// HTML is missing because its pages are stacked in buildings of their own.
// `cloth` is its color in the lists. Its logo, in logos.js, is on the banner at the door.
const languages=[
  {key:'c',name:'C',year:1972,ends:/\.[ch]$/,cloth:0x4a5d73},
  {key:'sql',name:'SQL',year:1974,ends:/\.sql$/,cloth:0x1f6f6b},
  {key:'shell',name:'Shell',year:1979,ends:/\.sh$/,cloth:0x2c6b4a},
  {key:'objc',name:'Objective-C',year:1984,ends:/\.mm?$/,cloth:0x3c5a9a},
  {key:'cpp',name:'C++',year:1985,ends:/\.(?:cc|cpp|hpp)$/,cloth:0x123f77},
  {key:'perl',name:'Perl',year:1987,ends:/\.pl$/,cloth:0x39457e},
  {key:'python',name:'Python',year:1991,ends:/\.py$/,cloth:0xffd23f},
  {key:'r',name:'R',year:1993,ends:/\.r$/i,cloth:0x8d97a5},
  {key:'lua',name:'Lua',year:1993,ends:/\.lua$/,cloth:0x14146e},
  {key:'java',name:'Java',year:1995,ends:/\.java$/,cloth:0xb23a2a},
  {key:'javascript',name:'JavaScript',year:1995,ends:/\.[cm]?jsx?$/,cloth:0x24241f},
  {key:'php',name:'PHP',year:1995,ends:/\.php$/,cloth:0x6a72ab},
  {key:'ruby',name:'Ruby',year:1995,ends:/\.rb$/,cloth:0x9b1324},
  {key:'css',name:'CSS',year:1996,ends:/\.css$/,cloth:0x663399},
  {key:'csharp',name:'C#',year:2000,ends:/\.cs$/,cloth:0x37813a},
  {key:'scala',name:'Scala',year:2004,ends:/\.scala$/,cloth:0xc22d40},
  {key:'fsharp',name:'F#',year:2005,ends:/\.fs$/,cloth:0x378bba},
  {key:'sass',name:'Sass',year:2006,ends:/\.scss$/,cloth:0xc6538c},
  {key:'clojure',name:'Clojure',year:2007,ends:/\.clj$/,cloth:0x4f7f2f},
  {key:'go',name:'Go',year:2009,ends:/\.go$/,cloth:0x00a5cc},
  {key:'kotlin',name:'Kotlin',year:2011,ends:/\.kts?$/,cloth:0x8a55e8},
  {key:'dart',name:'Dart',year:2011,ends:/\.dart$/,cloth:0x0b76b8},
  {key:'typescript',name:'TypeScript',year:2012,ends:/\.[cm]?tsx?$/,cloth:0x2f74c0},
  {key:'elixir',name:'Elixir',year:2012,ends:/\.exs?$/,cloth:0x5b3a73},
  {key:'swift',name:'Swift',year:2014,ends:/\.swift$/,cloth:0xf05138},
  {key:'vue',name:'Vue',year:2014,ends:/\.vue$/,cloth:0x2f8f66},
  {key:'gdscript',name:'GDScript',year:2014,ends:/\.gd$/,cloth:0x3f7ea6},
  // Rust counts from version 1.0.
  {key:'rust',name:'Rust',year:2015,ends:/\.rs$/,cloth:0xa04a22},
  {key:'zig',name:'Zig',year:2016,ends:/\.zig$/,cloth:0xf0a020},
  {key:'svelte',name:'Svelte',year:2016,ends:/\.svelte$/,cloth:0xd93a12},
  {key:'astro',name:'Astro',year:2021,ends:/\.astro$/,cloth:0x5a2ed6}
];
const languageOf=path=>languages.find(l=>l.ends.test(path));
const eraOf=lang=>lang&&city.eras.find(e=>lang.year<=e.until);
// How much of each language a snapshot has, the most lines first.
function usageOf(files){
  const out=new Map();
  for(const [path,file] of files){
    const lang=languageOf(path);if(!lang)continue;
    if(!out.has(lang))out.set(lang,{key:'lang:'+lang.key,lang,files:[],lines:0});
    const u=out.get(lang);u.files.push(path);u.lines+=file.count
  }
  return [...out.values()].sort((a,b)=>b.lines-a.lines||(a.key<b.key?-1:1))
}
// A logo, `size` wide and high, with its middle at x and y.
function logoOn(m,key,x,y,z,size){
  const at=(s,i,n)=>parseInt(s.substr(i*2,2),16)*n;
  m.as(MAT.sign,()=>{for(const [color,points,corners] of logos[key].slice(1))for(let i=0;i<corners.length/2;i+=3){
    const [a,b,c]=[2,1,0].map(k=>{const p=at(corners,i+k,1);return [x+at(points,p*2,size/240)-size/2,y+size/2-at(points,p*2+1,size/240),z]});m.tri(a,b,c,color)
  }})
}
// A banner by the door carries the logo of the language.
function banner(m,lot,front){
  const [cloth]=logos[lot.lang.key],slim=Math.abs(front.x)>2.4;
  const foot=lot.shop?4.4:Math.max(.75,Math.min(2.5,front.h-3)),k=lot.shop?1:clamp((front.h+.4-foot)/3,.55,1),size=1.9*Math.max(k,.7),top=foot+3*k;
  // A slim lot squeezes its building, but not the logo. It stays over its own lot.
  const start=m.n,wide=1/(lot.sx||1),x=Math.max(front.x-(lot.shop?3.2:lot.grand&&!slim?4.5:slim?2.2:3.1),(size/2+.1)*wide-6),z=front.z+.2;
  m.box(x,top,z+.03,size+.2,.1,.1,0x2c2f31);
  m.as(MAT.sign,()=>m.box(x,top-size,z,size,size,.07,cloth));
  logoOn(m,lot.lang.key,x,top-size/2,z+.06,size*.84);m.bend(start,(u,v)=>[x+(u-x)*wide,v]);m.flag={x:x*lot.sx,y:top-size/2,size}
}
// Languages: the list, and the panel for one of them.
const languagePlaces=()=>usageOf(active().files);
const shortCount=n=>n<1000?String(n):(n/1000).toFixed(n<10000?1:0)+'k';
function listLanguages(){
  const list=languagePlaces(),all=list.reduce((n,u)=>n+u.lines,0)||1,box=$('tongueList');box.replaceChildren();
  $('tongues').hidden=!list.length;$('tongueCount').textContent=list.length;
  $('tongueBar').replaceChildren(...list.map(u=>{const e=document.createElement('i');e.style.cssText='flex:'+Math.max(.004,u.lines/all)+' 0 2px;background:'+colorHex(u.lang.cloth);return e}));
  for(const u of list){
    const e=document.createElement('button');
    e.innerHTML='<i style="background:'+colorHex(u.lang.cloth)+'"></i><span>'+esc(u.lang.name)+' <small>'+u.lang.year+'</small></span><em>'+shortCount(u.lines)+'</em>';
    e.title=count(u.files.length,'file')+', '+u.lines.toLocaleString('en-US')+' lines. Language from '+u.lang.year;
    e.classList.toggle('on',place?.key===u.key);e.onclick=()=>place?.key===u.key?closePanel():openPlace(u.key);box.append(e)
  }
}
function showLanguage(u,add){
  const all=languagePlaces().reduce((n,o)=>n+o.lines,0)||1,era=eraOf(u.lang),files=active().files,size=p=>files.get(p).count,share=100*u.lines/all;
  add('Longest files',[...u.files].sort((a,b)=>size(b)-size(a)||(a<b?-1:1)).slice(0,60).map(p=>[short(p)+' · '+count(size(p),'line'),p]));
  return {
    top:'Language',name:u.lang.name,
    facts:[count(u.files.length,'file'),u.lines.toLocaleString('en-US')+' lines',(share<1?'under 1':Math.round(share))+'% of the lines','language from '+u.lang.year],
    note:'Its buildings are '+era.about+'. The older a language is, the older the style.'+' The year is when the language was first released, not when these files were written.'
  }
}
