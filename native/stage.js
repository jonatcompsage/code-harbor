'use strict';
// A stand-in for the web page, so that the city's own scripts can run without one.
// direct.swift loads this first, then the scripts of index.html in their order, and
// calls `rig`. What the scripts ask of the page is kept in plain objects that
// nobody sees. What they ask of the graphics card goes on to OpenGL through `host`.
const rig={size:[1,1],scale:1,now:0,wanted:[],drawn:false,sent:'',timers:new Map(),next:1,calls:new Map(),listeners:{}};
globalThis.rig=rig;
const window=globalThis,console={log:(...a)=>host.log(a.join(' ')),warn:(...a)=>host.log(a.join(' ')),error:(...a)=>host.log(a.map(x=>x?.stack||x).join(' '))};
const performance={now:()=>host.now()},location={search:'',pathname:'/',hostname:'127.0.0.1',host:'',href:''},navigator={};
const requestAnimationFrame=run=>{rig.wanted.push(run);return rig.wanted.length};
const setTimeout=(run,wait=0,...a)=>{const id=rig.next++;rig.timers.set(id,{run:()=>run(...a),at:host.now()+wait});return id};
const setInterval=(run,wait)=>{const id=rig.next++;rig.timers.set(id,{run,at:host.now()+wait,every:wait});return id};
const clearTimeout=id=>{rig.timers.delete(id)},clearInterval=clearTimeout;
const matchMedia=()=>({matches:false,addEventListener(){}}),getComputedStyle=()=>({getPropertyValue:()=>''});
class URLSearchParams{constructor(){}get(){return null}has(){return false}delete(){}toString(){return ''}}
const addEventListener=(type,run)=>{(rig.listeners[type]??=[]).push(run)};
Object.assign(globalThis,{addEventListener,matchMedia});
Object.defineProperties(globalThis,{innerWidth:{get:()=>rig.size[0]},innerHeight:{get:()=>rig.size[1]},devicePixelRatio:{get:()=>rig.scale}});

class StageElement{
  constructor(id=''){
    Object.assign(this,{id,children:[],dataset:{},hidden:false,checked:false,disabled:false,value:'',innerHTML:'',textContent:'',offsetWidth:0,offsetHeight:0,offsetLeft:0,offsetTop:0,scrollTop:0,heard:{}});
    this.style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};this.classList={add(){},remove(){},toggle(){},contains:()=>false}
  }
  get clientWidth(){return this.id==='city'?rig.size[0]:0}
  get clientHeight(){return this.id==='city'?rig.size[1]:0}
  append(...a){this.children.push(...a)}prepend(...a){this.children.unshift(...a)}replaceChildren(...a){this.children=a}
  before(){}after(){}remove(){}focus(){}blur(){}click(){this.onclick?.({preventDefault(){}})}showModal(){}close(){}setPointerCapture(){}insertAdjacentHTML(){}setAttribute(){}removeAttribute(){}getAttribute(){return null}scrollIntoView(){}
  querySelector(){return new StageElement()}querySelectorAll(){return []}closest(){return null}contains(){return false}
  addEventListener(type,run){(this.heard[type]??=[]).push(run)}removeEventListener(){}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
  getContext(kind){return this.id==='city'&&kind==='webgl2'?rig.gl:null}
}
const document={
  hidden:false,body:new StageElement(),documentElement:new StageElement(),title:'',known:new Map(),
  getElementById(id){let e=this.known.get(id);if(!e)this.known.set(id,e=new StageElement(id));return e},
  createElement:()=>new StageElement(),createTextNode:s=>s,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},
  querySelector:q=>q.includes('code-harbor-local')?{}:null
};
// The page says which boxes are ticked and which parts are hidden at first.
rig.page=html=>{
  for(const [tag] of html.matchAll(/<[a-z]+\b[^>]*\bid="[^"]+"[^>]*>/g)){
    const e=document.getElementById(/\bid="([^"]+)"/.exec(tag)[1]),bare=tag.replace(/"[^"]*"/g,'');
    e.checked=/\schecked\b/.test(bare);e.hidden=/\shidden\b/.test(bare)
  }
  return JSON.stringify([...html.matchAll(/<script src="([\w.-]+)">/g)].map(m=>m[1]))
};

// Reading from the local server.
const fetch=(url,{headers}={})=>new Promise((done,fail)=>{
  const id=rig.next++;rig.calls.set(id,{done,fail});host.fetch(id,url)
}).then(({status,text})=>({status,ok:status>=200&&status<300,text:async()=>text,json:async()=>JSON.parse(text)}));
rig.fetched=(id,status,text)=>{const c=rig.calls.get(id);rig.calls.delete(id);if(status)c?.done({status,text});else c?.fail(Error(text))};
class EventSource{
  constructor(url){this.url=url;this.readyState=0;this.heard={};this.last='';this.join()}
  join(){this.id=rig.next++;this.rest='';rig.calls.set(this.id,this);host.listen(this.id,this.url,this.last)}
  addEventListener(type,run){(this.heard[type]??=[]).push(run)}
  close(){this.readyState=2;rig.calls.delete(this.id);host.hush(this.id)}
  opened(ok){if(this.readyState===2)return;if(ok){this.readyState=1;this.onopen?.()}else{this.close();this.onerror?.()}}
  took(text){
    const parts=(this.rest+text).split('\n\n');this.rest=parts.pop();
    for(const part of parts){
      let type='message',data=[];
      for(const line of part.split('\n')){if(line.startsWith('event: '))type=line.slice(7);else if(line.startsWith('data: '))data.push(line.slice(6));else if(line.startsWith('id: '))this.last=line.slice(4)}
      if(data.length)for(const run of this.heard[type]||[])run({data:data.join('\n')})
    }
  }
  ended(){if(this.readyState===2)return;this.readyState=0;rig.calls.delete(this.id);this.onerror?.();setTimeout(()=>{if(this.readyState!==2)this.join()},1500)}
}
rig.opened=(id,ok)=>rig.calls.get(id)?.opened(ok);rig.took=(id,text)=>rig.calls.get(id)?.took(text);rig.ended=id=>rig.calls.get(id)?.ended();

// The part of WebGL 2 that the city uses, over OpenGL 4.1.
rig.gl=(()=>{
  const C={ACTIVE_UNIFORMS:0x8B86,ARRAY_BUFFER:0x8892,BLEND:0xBE2,CLAMP_TO_EDGE:0x812F,COLOR_BUFFER_BIT:0x4000,COMPARE_REF_TO_TEXTURE:0x884E,COMPILE_STATUS:0x8B81,DEPTH_ATTACHMENT:0x8D00,DEPTH_BUFFER_BIT:0x100,DEPTH_COMPONENT24:0x81A6,DEPTH_TEST:0xB71,DYNAMIC_DRAW:0x88E8,FLOAT:0x1406,FRAGMENT_SHADER:0x8B30,FRAMEBUFFER:0x8D40,LEQUAL:0x203,LINEAR:0x2601,LINK_STATUS:0x8B82,MAX_TEXTURE_SIZE:0xD33,NONE:0,ONE:1,ONE_MINUS_SRC_ALPHA:0x303,POLYGON_OFFSET_FILL:0x8037,STATIC_DRAW:0x88E4,TEXTURE0:0x84C0,TEXTURE_2D:0xDE1,TEXTURE_COMPARE_FUNC:0x884D,TEXTURE_COMPARE_MODE:0x884C,TEXTURE_MAG_FILTER:0x2800,TEXTURE_MIN_FILTER:0x2801,TEXTURE_WRAP_S:0x2802,TEXTURE_WRAP_T:0x2803,TRIANGLES:4,VERTEX_SHADER:0x8B31};
  const g=host.gl,flat=v=>v instanceof Float32Array?v:Float32Array.from(v),gl={...C};
  for(const k of ['activeTexture','attachShader','bindAttribLocation','blendFunc','clear','compileShader','createBuffer','createFramebuffer','createProgram','createShader','createTexture','createVertexArray','deleteBuffer','deleteVertexArray','depthFunc','disable','disableVertexAttribArray','enable','enableVertexAttribArray','framebufferTexture2D','getActiveUniformName','getProgramInfoLog','getProgramParameter','getShaderInfoLog','getShaderParameter','getParameter','linkProgram','polygonOffset','readBuffer','texParameteri','vertexAttrib4f','vertexAttribPointer','viewport','useProgram'])gl[k]=g[k];
  for(const k of ['bindBuffer','bindFramebuffer','bindTexture'])gl[k]=(at,x)=>g[k](at,x||0);
  gl.bindVertexArray=x=>g.bindVertexArray(x||0);gl.depthMask=on=>g.depthMask(on?1:0);gl.drawBuffers=()=>g.drawNone();
  gl.shaderSource=(s,text)=>g.shaderSource(s,text.replace('#version 300 es','#version 410 core'));
  gl.texStorage2D=(at,levels,kind,w,h)=>g.depthTexture(at,kind,w,h);
  gl.getActiveUniform=(p,i)=>({name:g.getActiveUniformName(p,i)});
  gl.getUniformLocation=(p,name)=>{const at=g.getUniformLocation(p,name);return at<0?null:{at}};
  for(const k of ['uniform1f','uniform1i','uniform2f','uniform4f'])gl[k]=(u,...v)=>{if(u)g[k](u.at,...v)};
  for(const k of ['uniform3fv','uniform4fv'])gl[k]=(u,v)=>{if(u)g[k](u.at,flat(v))};
  gl.uniformMatrix4fv=(u,turned,v)=>{if(u)g.uniformMatrix4fv(u.at,flat(v))};
  gl.bufferData=(at,what,use)=>typeof what==='number'?g.bufferRoom(at,what,use):g.bufferData(at,what,use);
  gl.bufferSubData=(at,from,what)=>g.bufferSubData(at,from,what);
  gl.drawArrays=(kind,from,n)=>{rig.drawn=true;g.drawArrays(kind,from,n)};
  return gl
})();

// Called by direct.swift once the scripts have run.
rig.ready=()=>{
  // There are no panels here, so a click on a building or a bridge opens nothing.
  openFile=openPlace=()=>{};
  // No light is left on in an empty panel column.
  document.getElementById('panel').hidden=true
};
rig.resize=(w,h,scale)=>{rig.size=[w,h];rig.scale=scale;rig.tell('resize',{})};
rig.tell=(type,e)=>{e.preventDefault=()=>{};for(const run of rig.listeners[type]||[])run(e);globalThis['on'+type]?.(e)};
// It takes no input until the project has been read and the first picture is drawn.
rig.early=()=>document.body.inert||!view.right;
rig.mouse=(type,x,y,buttons,shift,dx=0,dy=0)=>{
  if(rig.early())return;
  const c=document.getElementById('city'),e={clientX:x,clientY:y,pointerId:1,pointerType:'mouse',button:buttons===2?2:0,buttons,shiftKey:shift,ctrlKey:false,deltaX:dx,deltaY:dy,deltaMode:0,preventDefault(){}};
  if(type==='wheel')for(const run of c.heard.wheel||[])run(e);else c['onpointer'+type]?.(e)
};
rig.key=(type,key)=>{if(!rig.early()&&!['p','l','m'].includes(key.toLowerCase()))rig.tell(type,{key,ctrlKey:false,metaKey:false,altKey:false,shiftKey:false,target:null})};
rig.frame=hidden=>{
  document.hidden=hidden;const now=host.now();
  for(const [id,t] of [...rig.timers])if(t.at<=now&&rig.timers.has(id)){if(t.every)t.at=now+t.every;else rig.timers.delete(id);t.run()}
  const wanted=rig.wanted;rig.wanted=[];rig.drawn=false;for(const run of wanted)run(now);
  const canvas=document.getElementById('city');
  return rig.drawn?[canvas.width,canvas.height]:null
};
rig.shown=()=>timeline.frames.length>0&&!!mesh&&!drawing;
// The names on screen, or nothing when they stand where they were.
rig.names=()=>{
  const all=markers.filter(m=>!m.el.hidden).map(m=>[m.lot?short(m.lot.path):m.text,Math.round(parseFloat(m.el.style.left)*2)/2,Math.round(parseFloat(m.el.style.top)*2)/2,m.sign?1:0]);
  const text=JSON.stringify(all);if(text===rig.sent)return null;rig.sent=text;return text
};
rig.title=()=>(projectName?projectName+' · ':'')+'Code Harbor';
