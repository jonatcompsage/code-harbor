'use strict';
// Shops at street level say what kind of thing a building works with. They are a
// reading of names, what a file uses and who calls it, so they are guesses. The
// building above keeps its size, its roof and its title. Change a row to give a
// kind of shop another meaning.
const shops=[
  {key:'post',name:'Post office',sign:'POST OFFICE',means:'messages',why:'queues, events and notices',
    words:/^(?:queue|event|message|messaging|mail|mailer|email|inbox|outbox|notification|notif(?:y|ier)|webhook|publisher|subscriber|broker|pubsub|sse|socket|websocket|relay)s?$/,services:/^(?:queue|sqs|mail|slack)$/},
  {key:'food',name:'Restaurant',sign:'DINER',means:'answers made to order',why:'takes a request and has a model prepare the answer',
    words:/^(?:query|queries|chat|answer|ask|assistant|completion|generate|generation|synthesis|writer|draft|summary|summarize)s?$/,model:true},
  {key:'books',name:'Bookstore',sign:'BOOKS',means:'documents',why:'reads, keeps or shows documents',
    words:/^(?:document|corpus|corpora|reader|binder|pdf|chapter|article|manuscript|book|attachment)s?$/}
];
// One in a borough, two in a large one, on the files that matter most.
function giveShops(lots,web){
  const calls=new Set((web?.llms||[]).flatMap(l=>l.callers)),groups=new Map();
  for(const l of lots){
    if(!l.file||!l.code||l.stack||l.copy||l.file.retired||l.file.style||l.grand||sideFile(l.path))continue;
    if(!groups.has(l.borough))groups.set(l.borough,[]);groups.get(l.borough).push(l)
  }
  for(const [b,list] of groups){
    const home=wordsOf(b.name),got=[];
    const fit=l=>{
      const stem=wordsOf(l.path.split('/').pop());
      for(const s of shops){
        if(s.model&&!calls.has(l.path))continue;
        const byService=s.services&&l.services?.some(o=>s.services.test(o.service.key)),own=stem.some(w=>s.words.test(w)),near=home.some(w=>s.words.test(w));
        if(byService||own||near)return {shop:s,rank:(byService?30:0)+(own?14:0)+(near?6:0)+l.body*.5+(l.weight?.score||0)}
      }
    };
    const all=list.map(l=>({l,...fit(l)})).filter(o=>o.shop).sort((a,b)=>b.rank-a.rank||(a.l.path<b.l.path?-1:1));
    for(const {l,shop} of all){if(got.length>=(list.length>=12?2:1))break;if(got.some(o=>o.shop===shop&&list.length<20))continue;l.shop=shop;got.push(l)}
  }
}
// The shop front, across the ground floor by the door.
function shopFront(m,shop,x,z){
  const w=8.4,look={post:[0x2f5f9e,0xe8ecef,0xc94a3a],food:[0xa8322d,0xf4ead2,0x2f6b4f],books:[0x2e5a46,0xe9d8a6,0x7a3b2c]}[shop.key],[main,letters,extra]=look;
  m.box(x,.3,z+.1,w,2.5,.34,blend(main,0x14181b,.35));
  for(const a of [-2.9,2.9]){m.box(x+a,.75,z+.3,2.2,1.5,.1,0x9fc3cc);m.as(MAT.lamp,()=>m.box(x+a,.8,z+.33,2.05,1.35,.08,0xffe6b0))}
  m.box(x,.3,z+.32,1.3,2,.12,0x20282d);
  m.box(x,2.75,z+.3,w+.2,1.05,.4,main);const s=Math.min(.115,w*.9/(shop.sign.length*6));lettering(m,shop.sign,x,3.27+s*3.5,z+.54,s,letters,1,MAT.lamp);
  // Striped awning.
  const n=12;for(let i=0;i<n;i++){const a=x-w/2+w*i/n,b=a+w/n,c=i%2?letters:main;m.quad([a,2.72,z+.4],[b,2.72,z+.4],[b,2.24,z+1.5],[a,2.24,z+1.5],c,1.05);m.quad([a,2.24,z+1.5],[b,2.24,z+1.5],[b,2.02,z+1.5],[a,2.02,z+1.5],c,.9)}
  if(shop.key==='books'){
    // Books in the window and a stall outside.
    for(let i=0;i<9;i++)for(const a of [-2.9,2.9])m.box(x+a-.85+i*.21,.8,z+.42,.15,.55+(i*7%4)*.13,.1,[0xb8452f,0x2f6f9c,0xd0a03c,0x4c8a5a,0xe8e2d2][i%5]);
    m.box(x+2.6,.3,z+1.5,2.3,.75,.6,0x8a5f3c);for(let i=0;i<8;i++)m.box(x+1.65+i*.27,1.05,z+1.5,.2,.3,.44,[0x2f6f9c,0xb8452f,0xe8e2d2,0x4c8a5a][i%4])
  }else if(shop.key==='post'){
    for(const a of [-3.3,-2.2]){m.box(x+a,.3,z+1.6,.72,1.15,.62,0x24508f);m.drum(x+a,1.4,z+1.6,.36,.26,0x24508f,.2,8);m.box(x+a,1.02,z+1.94,.5,.12,.04,0xe8ecef)}
    m.box(x+3.9,.3,z+1,.13,6.4,.13,0xd7dadb);m.box(x+4.65,5.5,z+1,1.45,.95,.06,extra);m.box(x+4.65,5.9,z+1.02,1.45,.2,.07,0xf4f4f0)
  }else for(const a of [-3,-1.7,2.4,3.7]){
    m.box(x+a,.92,z+1.75,.8,.08,.8,0xf4ead2);m.box(x+a,.3,z+1.75,.12,.64,.12,0x3a3f43);for(const k of [-1,1])m.box(x+a+k*.62,.3,z+1.75,.32,.5,.36,extra);
    m.box(x+a,1,z+1.75,.07,1.35,.07,0xe5e0d3);m.drum(x+a,2.2,z+1.75,.95,.42,a%2>0?main:extra,.08,8)
  }
}
