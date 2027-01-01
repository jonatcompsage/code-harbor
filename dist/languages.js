'use strict';
// The language of a file and the year it was first released to the public. The
// city file turns the year into an era of its own architecture, so an older
// language stands in an older style. A year says nothing about the age of a file.
// HTML is missing because its pages are stacked in buildings of their own.
// `tag` is the short name on the banner at the door, with its cloth and ink.
const languages=[
  {key:'c',name:'C',tag:'C',year:1972,ends:/\.[ch]$/,cloth:0x4a5d73,ink:0xffffff},
  {key:'sql',name:'SQL',tag:'SQL',year:1974,ends:/\.sql$/,cloth:0x1f6f6b,ink:0xffe9b0},
  {key:'shell',name:'Shell',tag:'SH',year:1979,ends:/\.sh$/,cloth:0x2c6b4a,ink:0xe8f5d0},
  {key:'objc',name:'Objective-C',tag:'OBJC',year:1984,ends:/\.mm?$/,cloth:0x3c5a9a,ink:0xffffff},
  {key:'cpp',name:'C++',tag:'C++',year:1985,ends:/\.(?:cc|cpp|hpp)$/,cloth:0x123f77,ink:0xffffff},
  {key:'perl',name:'Perl',tag:'PL',year:1987,ends:/\.pl$/,cloth:0x39457e,ink:0xe9dfc6},
  {key:'python',name:'Python',tag:'PY',year:1991,ends:/\.py$/,cloth:0xffd23f,ink:0x1f4e79},
  {key:'r',name:'R',tag:'R',year:1993,ends:/\.r$/i,cloth:0x8d97a5,ink:0x1b4fa0},
  {key:'lua',name:'Lua',tag:'LUA',year:1993,ends:/\.lua$/,cloth:0x14146e,ink:0xffffff},
  {key:'java',name:'Java',tag:'JAVA',year:1995,ends:/\.java$/,cloth:0xb23a2a,ink:0xffffff},
  {key:'javascript',name:'JavaScript',tag:'JS',year:1995,ends:/\.[cm]?jsx?$/,cloth:0x24241f,ink:0xf7df1e},
  {key:'php',name:'PHP',tag:'PHP',year:1995,ends:/\.php$/,cloth:0x6a72ab,ink:0xffffff},
  {key:'ruby',name:'Ruby',tag:'RB',year:1995,ends:/\.rb$/,cloth:0x9b1324,ink:0xffffff},
  {key:'css',name:'CSS',tag:'CSS',year:1996,ends:/\.css$/,cloth:0x663399,ink:0xffffff},
  {key:'csharp',name:'C#',tag:'C#',year:2000,ends:/\.cs$/,cloth:0x37813a,ink:0xffffff},
  {key:'scala',name:'Scala',tag:'SC',year:2004,ends:/\.scala$/,cloth:0xc22d40,ink:0xffffff},
  {key:'fsharp',name:'F#',tag:'F#',year:2005,ends:/\.fs$/,cloth:0x378bba,ink:0xffffff},
  {key:'sass',name:'Sass',tag:'SCSS',year:2006,ends:/\.scss$/,cloth:0xc6538c,ink:0xffffff},
  {key:'clojure',name:'Clojure',tag:'CLJ',year:2007,ends:/\.clj$/,cloth:0x4f7f2f,ink:0xffffff},
  {key:'go',name:'Go',tag:'GO',year:2009,ends:/\.go$/,cloth:0x00a5cc,ink:0xffffff},
  {key:'kotlin',name:'Kotlin',tag:'KT',year:2011,ends:/\.kts?$/,cloth:0x8a55e8,ink:0xffffff},
  {key:'dart',name:'Dart',tag:'DART',year:2011,ends:/\.dart$/,cloth:0x0b76b8,ink:0xffffff},
  {key:'typescript',name:'TypeScript',tag:'TS',year:2012,ends:/\.[cm]?tsx?$/,cloth:0x2f74c0,ink:0xffffff},
  {key:'elixir',name:'Elixir',tag:'EX',year:2012,ends:/\.exs?$/,cloth:0x5b3a73,ink:0xffffff},
  {key:'swift',name:'Swift',tag:'SW',year:2014,ends:/\.swift$/,cloth:0xf05138,ink:0xffffff},
  {key:'vue',name:'Vue',tag:'VUE',year:2014,ends:/\.vue$/,cloth:0x2f8f66,ink:0xffffff},
  {key:'gdscript',name:'GDScript',tag:'GD',year:2014,ends:/\.gd$/,cloth:0x3f7ea6,ink:0xffffff},
  // Rust counts from version 1.0.
  {key:'rust',name:'Rust',tag:'RS',year:2015,ends:/\.rs$/,cloth:0xa04a22,ink:0xffffff},
  {key:'zig',name:'Zig',tag:'ZIG',year:2016,ends:/\.zig$/,cloth:0xf0a020,ink:0x24241f},
  {key:'svelte',name:'Svelte',tag:'SVT',year:2016,ends:/\.svelte$/,cloth:0xd93a12,ink:0xffffff},
  {key:'astro',name:'Astro',tag:'AST',year:2021,ends:/\.astro$/,cloth:0x5a2ed6,ink:0xffffff}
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
// A banner by the door carries the exact language and its year.
function banner(m,lot,front){
  const {tag,year,cloth,ink}=lot.lang,slim=Math.abs(front.x)>2.4;
  const foot=lot.shop?4.4:Math.max(.75,Math.min(2.5,front.h-3)),k=lot.shop?1:clamp((front.h+.4-foot)/3,.55,1);
  const x=front.x-(lot.shop?3.2:lot.grand&&!slim?4.5:slim?2.2:3.1),z=front.z+.2,w=1.4,s=Math.min(.125,w*.92/(tag.length*6-1));
  m.box(x,foot+3*k,z+.03,w+.3,.1,.1,0x2c2f31);
  m.as(MAT.sign,()=>m.box(x,foot,z,w,3*k,.07,cloth));
  lettering(m,tag,x,foot+2.2*k+s*3.5,z+.06,s,ink);lettering(m,String(year),x,foot+.8*k,z+.06,.05,ink)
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
