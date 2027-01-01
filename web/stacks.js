'use strict';
// HTML says how things look, not what the code does, so its pages do not get
// buildings of their own. They are stacked in one or two wide, low buildings.
const isPage=path=>/\.html?$/i.test(path);
const docTools=[['Python docs',/^(?:pdoc|sphinx|mkdocs|pydoc|docutils)/i],['JavaScript docs',/^(?:jsdoc|typedoc|esdoc)/i],['Java docs',/^javadoc/i],['Rust docs',/^rustdoc/i],['C++ docs',/^doxygen/i],['Generated docs',/^a docs tool/]];
// Pages one tool wrote make a building once there are six. The rest share another.
function stackUp(pages,files){
  const makers=new Map(),out=[];
  for(const p of pages){const by=madeBy(p,files.get(p)?.text||'').split(' ').slice(0,3).join(' ');if(by){if(!makers.has(by))makers.set(by,[]);makers.get(by).push(p)}}
  const [tool,mine]=[...makers].sort((a,b)=>b[1].length-a[1].length||(a[0]<b[0]?-1:1))[0]||['',[]],big=mine.length>=6,rest=pages.filter(p=>!big||!mine.includes(p));
  const add=(name,list,tool='')=>out.push({name,tool,token:'html:'+name,files:[...list].sort(),app:-1});
  if(big)add(docTools.find(d=>d[1].test(tool))?.[0]||tool+' pages',mine,tool);
  if(rest.length)add(big?'Other pages':'HTML pages',rest);
  return out
}
// A new page joins the stack that holds the most of its folder.
function joinStack(world,path){
  const near=s=>Math.max(0,...s.files.map(q=>{const a=path.split('/'),b=q.split('/');let n=0;while(n<a.length-1&&a[n]===b[n])n++;return n})),app=world.start(path);
  const own=world.stacks.filter(s=>s.own!==undefined?s.own===app:true);
  if(!own.length){const s={name:'HTML pages',tool:'',token:'html:HTML pages',files:[],app:world.support.size?world.apps.length:-1};world.stacks.push(s);own.push(s)}
  own.reduce((a,b)=>near(b)>near(a)?b:a).files.push(path)
}
// Wide and low: as few storeys as fit under the code around it, with several
// pages side by side on each, half at the front and half at the back.
const lobby=1.8;
function floorsOf(stack,parcel,frames,index,first,low){
  const current=frames[index].files,here=[];
  for(const path of stack.files){
    const file=current.get(path);let prev;
    for(let i=index-1;i>=0&&!prev;i--)prev=frames[i].files.get(path);
    if(file||prev)here.push([path,file])
  }
  // Leave room for the sign on the roof.
  const n=here.length,high=Math.max(1.2,low-lobby-3.4),per=Math.max(Math.min(n,4),Math.ceil(n/Math.max(1,Math.floor(high/1.75)))),floors=Math.ceil(n/per)||1,step=Math.min(1.9,high/floors),cols=Math.ceil(per/2);
  return here.map(([path,file],order)=>{
    const floor=Math.floor(order/per),k=order%per,col=k%cols,back=k>=cols,base=lobby+floor*step,top=base+step*.88;
    return {...parcel,path,file,slot:first+order,id:parcel.seed%100003,status:statusAt(frames,index,path),stack,order,floor,floors,base,body:top,height:top,roof:lobby+floors*step,room:[-5.5+11*col/cols,-5.5+11*(col+1)/cols,back?-5:.05,back?-.05:5],copy:false,made:file&&(file.made??=madeBy(path,file.text)),cover:null,services:null}
  })
}
const stackLots=stack=>lots.filter(l=>l.stack===stack);
const stackPlaces=()=>(grid.stacks||[]).filter(s=>lots.some(l=>l.stack===s)).map(s=>s.place??={key:'stack:'+s.token,stack:s});
const stackTop=stack=>stackLots(stack)[0]?.roof||0;

// Long white storeys set a little off each other, like a pile of paper. Each
// pane is one page.
function addFloor(m,lot,settings){
  const {floor,order,file,stack,base,body,roof,room}=lot,r=(k,f=floor)=>chance(stack.token+f+k),dx=(r('x')-.5)*.8,dz=(r('z')-.5)*.7;
  if(!order){
    block(m,0,.3,0,9.4,lobby,8.6,{...city.looks.glass,mat:MAT.curtain,wall:0x5d7078,roof:0x5a5e60},{ground:true});
    for(const a of [-1,1])for(const b of [-1,1])m.box(a*4.9,.3,b*4.5,.42,lobby,.42,0xc9c6bd);
    m.box(0,.3,4.35,2.4,1.4,.3,0x1f2a31);
    const step=(roof-lobby)/lot.floors;
    for(let f=0;f<lot.floors;f++)m.box((r('x',f)-.5)*.8,lobby+.3+f*step,(r('z',f)-.5)*.7,10.7,step*.9,9.7,0x4c5357,0xaaa9a1);
    const x=(r('x',lot.floors-1)-.5)*.8,z=(r('z',lot.floors-1)-.5)*.7,top=roof+.18;
    m.box(x,top,z,11.2,.14,10.2,0xc9c6bd,0xaaa9a1);m.box(x+3,top,z-2.4,2.6,.9,2.2,0x8f9291);
    if(city.crowned)corners.pinnacle(m,x,top,z,11,10,{trim:0x6f7274},'flat');
    m.deck={x,y:top,z,w:11,d:10};if(lot.title)roofSign(m,lot.title)
  }
  const state=settings.changes&&stateColors[lot.status],[x1,x2,z1,z2]=room,gap=Math.min(.16,(x2-x1)*.12),x=(x1+x2)/2+dx,w=x2-x1-gap,z=(z1<0?-5:5)+dz,out=z1<0?-1:1,y=base+.3,h=body-base;
  if(!file){for(const a of [-1,1])m.box(x+a*w*.46,y,z,.14,h,.2,state||0x8b8f90);return}
  const plain=city.sheets[(order+floor)%city.sheets.length],wall=file.retired?blend(plain,0x6a5c4c,.6):state?blend(plain,state,.78):plain;
  // A sheet with its heading and a few lines of text.
  m.box(x,y,z-out*.1,w,h,.42,wall);
  const face=z+out*.13;m.box(x-w*.12,y+h*.74,face,w*.58,h*.12,.04,0x55707c);
  for(let i=0;i<3;i++)m.box(x-w*(i===2?.14:.03),y+h*(.52-.17*i),face,w*(i===2?.54:.76),h*.06,.04,0x9aa3a3);
  if(state)m.as(MAT.glow,()=>m.box(x,y-.06,z+out*.16,w,.12,.12,state))
}
// A frame around one page.
function pageFrame(m,l){
  const [x1,x2,z1]=l.room,dx=(chance(l.stack.token+l.floor+'x')-.5)*.8,dz=(chance(l.stack.token+l.floor+'z')-.5)*.7,z=((z1<0?-5:5)+dz)*l.sz+(z1<0?-.2:.2),a=(x1+dx)*l.sx,b=(x2+dx)*l.sx,y=l.base+.2,h=l.body-l.base+.2;
  for(const x of [a,b])m.box(x,y,z,.16,h,.3,0xffdc48);for(const q of [y,y+h])m.box((a+b)/2,q,z,b-a,.16,.3,0xffeb79)
}
function stackOverlay(m,p){
  const [l]=stackLots(p.stack),top=stackTop(p.stack)+.4;
  onLot(m,l,()=>{for(const y of [.6,top+.4])ring(m,0,y,0,12.4*l.sx,12.1*l.sz,0xffeb79,.42);for(const a of [-1,1])for(const b of [-1,1])m.box(a*l.sx*6.12,.6,b*l.sz*5.95,.26,top,.26,0xffdc48)})
}
function showStack(p,add){
  const s=p.stack,mine=stackLots(s),live=mine.filter(l=>l.file),lines=live.reduce((n,l)=>n+l.file.count,0);
  const starts=live.map(l=>[l.path,startOf(l.path)]).filter(x=>x[1]);
  add('Start pages',starts.map(([q,isle])=>[isle.name+' starts here',q]));
  add('Pages',mine.slice(0,400).map(l=>[short(l.path)+(l.file?'':' · deleted'),l.path]));
  return {
    top:s.tool?'Written by '+s.tool:'HTML',name:s.name,facts:[count(live.length,'page'),lines.toLocaleString('en-US')+' lines'],
    note:'Each white pane is one HTML file. HTML is about how things look, so pages are stacked here and not mixed with the code. The building stays lower than the code around it. Click a pane to open its page.'
  }
}
// The island whose interface begins with this page.
function startOf(path){
  if(!/(?:^|\/)index\.html?$/i.test(path)||grid.solo)return null;
  const app=grid.start(path);return app>=0&&grid.islands[app+1]||null
}
