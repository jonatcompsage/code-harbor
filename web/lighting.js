'use strict';
// Draws a realistic city. Each picture is made in high dynamic range: shadows,
// then the city from above, its mirror image in the water, the city itself, and
// last the glare and exposure of a camera. While the view moves it stays quick.
// At rest it averages many pictures, and a photo averages more. Pixels with water,
// boats or cars are marked and always show the newest picture, so nothing smears.
class Lighting{
  static fits(gl){return !!(gl.getExtension&&gl.getExtension('EXT_color_buffer_float')&&gl.renderbufferStorageMultisample&&gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)!==undefined)}
  constructor(view){
    this.view=view;this.gl=view.gl;this.ready=false;this.sets=new Map();this.rest=0;this.still='';this.quality=1;this.times=[];this.stats={};this.survey=false;this.refining=false
  }
  // Nothing here is made until a realistic city is shown.
  begin(){
    const gl=this.gl,v=this.view;this.ready=true;
    this.surface=v.link([realVertex,realSurface(false)]);this.lower=v.link([realVertex,realSurface(true)]);this.first=v.link([realVertex,realDepth]);this.above=v.link(planSource);
    this.sheet=v.link(skySheet);this.back=v.link(skyBack);this.down=v.link(bloomDown);this.up=v.link(bloomUp);this.end=v.link(finish);
    this.gather=v.link([skySheet[0],`#version 300 es
      precision highp float;in vec2 at;out vec4 pixel;uniform sampler2D from,was;uniform float fresh,all;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy),end=textureSize(from,0)-1;vec4 a=texelFetch(from,p,0),b=texelFetch(was,p,0);float low=a.a,high=a.a;
        // Where a shore or a bridge meets the water the edge is averaged too, but over
        // a shorter time. Otherwise every outline on the water would shake.
        for(int i=0;i<4;i++){float k=texelFetch(from,clamp(p+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0),ivec2(0),end),0).a;low=min(low,k);high=max(high,k);}
        float most=all>.5||low>.985?128.:high>.015?32.:0.,n=fresh>.5?1.:min(b.a+1.,max(most,1.));
        pixel=vec4(mix(b.rgb,min(a.rgb,vec3(60.)),1./n),most<1.?0.:n);}`]);
    // Apple's chips find out what is hidden by themselves. On others a pass of depth alone saves work.
    const about=gl.getExtension('WEBGL_debug_renderer_info');this.sorts=/apple/i.test(String((about&&gl.getParameter(about.UNMASKED_RENDERER_WEBGL))||gl.getParameter(gl.RENDERER)));
    this.blank=gl.createVertexArray();this.timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.asked=[];
    this.sky=this.texture(1024,512,gl.RGBA16F,10,gl.LINEAR_MIPMAP_LINEAR,gl.REPEAT);this.skyInto=this.target(this.sky);
    this.near=this.depthMap(2048);
    this.table=this.texture(recipes.texels,recipes.rows,gl.RGBA32F,1,gl.NEAREST)
  }
  texture(w,h,kind,levels=1,filter,wrap){
    const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,levels,kind,w,h);filter??=gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter===gl.NEAREST?gl.NEAREST:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return Object.assign(t,{w,h})
  }
  target(texture,depth=false){
    const gl=this.gl,f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    if(depth){f.depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,f.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,texture.w,texture.h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,f.depth)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);return Object.assign(f,{texture,w:texture.w,h:texture.h})
  }
  depthMap(size){
    const gl=this.gl,t=this.texture(size,size,gl.DEPTH_COMPONENT24),f=gl.createFramebuffer();
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return {t,f,size}
  }
  // Everything a picture of one size needs. Two sizes are kept: moving and at rest.
  setOf(w,h,samples){
    const key=w+'x'+h+'x'+samples;let s=this.sets.get(key);if(s){this.sets.delete(key);this.sets.set(key,s);return s}
    while(this.sets.size>1){const [k,old]=this.sets.entries().next().value;this.free(old);this.sets.delete(k)}
    const gl=this.gl;s={w,h,samples};
    if(samples){
      s.many=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,s.many);s.buffers=[[gl.RGBA16F,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].map(([kind,spot])=>{const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,kind,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,spot,gl.RENDERBUFFER,b);return b})
    }
    s.one=this.target(this.texture(w,h,gl.RGBA16F),!samples);s.sums=[0,1].map(()=>this.target(this.texture(w,h,gl.RGBA16F)));
    s.mirror=this.target(this.texture(Math.max(8,w>>1),Math.max(8,h>>1),gl.RGBA16F,4,gl.LINEAR_MIPMAP_LINEAR),true);
    s.glare=[];for(let i=0,a=Math.max(1,w>>1),b=Math.max(1,h>>1);!i||i<6&&a>3&&b>3;i++,a>>=1,b>>=1)s.glare.push(this.target(this.texture(a,b,gl.RGBA16F)));
    this.sets.set(key,s);return s
  }
  free(s){const gl=this.gl;for(const t of [s.one,...s.sums,s.mirror,...s.glare]){gl.deleteTexture(t.texture);if(t.depth)gl.deleteRenderbuffer(t.depth);gl.deleteFramebuffer(t)}if(s.many){gl.deleteFramebuffer(s.many);for(const b of s.buffers)gl.deleteRenderbuffer(b)}}
  // A photo is large, so what it needed goes at once.
  forget(){for(const [k,s] of this.sets){this.free(s);this.sets.delete(k)}this.still=''}
  // A picture drawn over the whole target from other pictures.
  cover(program,into,values,textures={}){
    const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,into);gl.viewport(0,0,into?into.w:this.view.W,into?into.h:this.view.H);gl.useProgram(program.p);this.give(program,values,textures);
    gl.bindVertexArray(this.blank);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null)
  }
  give({at},values,textures={}){
    const gl=this.gl;let unit=0;
    for(const [name,v] of Object.entries(values)){const u=at[name];if(!u)continue;if(typeof v==='number')gl.uniform1f(u,v);else if(v.length===2)gl.uniform2f(u,v[0],v[1]);else if(v.length===3)gl.uniform3fv(u,v);else if(v.length===4)gl.uniform4fv(u,v);else gl.uniformMatrix4fv(u,false,v)}
    for(const [name,t] of Object.entries(textures)){if(at[name]){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(at[name],unit)}unit++}
    gl.activeTexture(gl.TEXTURE0)
  }
  // Pieces know the room they take, so what is out of view is not drawn.
  boxOf(p){
    if(p.boxed===p.buffer)return p.box;p.boxed=p.buffer;return p.box=this.around(p.buffer,0,p.buffer.length)
  }
  around(b,from,to){
    const o=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    for(let i=from;i<to;i+=STRIDE)for(let k=0;k<3;k++){const v=b[i+k];if(v<o[k])o[k]=v;if(v>o[k+3])o[k+3]=v}
    return o
  }
  // Large pieces, such as the ground, are put in order by place before they are sent
  // to the card, with cars last in each place. Places out of view are left out, and
  // so are cars too far away to see.
  tile(p){
    const b=p.buffer,step=STRIDE*3,size=64,bins=new Map(),n=b.length/step,keys=new Int32Array(n);p.tiled=b;p.tiles=null;if(n<9000)return;
    const [x1,,z1]=this.boxOf(p);
    for(let i=0;i<n;i++){const o=i*step,key=((Math.floor((b[o]-x1)/size)*4096+Math.floor((b[o+2]-z1)/size))*2)+(b[o+3]<256&&b[o+4]>=256?1:0);keys[i]=key;bins.set(key,(bins.get(key)||0)+1)}
    const order=[...bins.keys()].sort((a,b)=>a-b),next=new Map();let at=0;for(const k of order){next.set(k,at);at+=bins.get(k)}
    const out=new Float32Array(b.length);for(let i=0;i<n;i++){const k=keys[i],to=next.get(k);out.set(b.subarray(i*step,i*step+step),to*step);next.set(k,to+1)}
    b.set(out);at=0;p.tiles=order.map(k=>{const from=at*step,to=(at+=bins.get(k))*step;const box=this.around(b,from,to);return {from,to,cars:k&1,flat:box[4]<5,box}})
  }
  // The five sides of what the camera sees, as planes through the eye.
  sides(){
    const v=this.view,{right:R,up:U,back:B,f,cx,cy,w,h}=v,plane=(a,k)=>{const n=add(mul(a,1),mul(B,k));return [...n,-dot(n,v.eye)]};
    return [plane(R,-cx/f),plane(mul(R,-1),-(w-cx)/f),plane(U,-(h-cy)/f),plane(mul(U,-1),-cy/f)]
  }
  inside(box,sides){for(const [a,b,c,d] of sides)if(a*(a>0?box[3]:box[0])+b*(b>0?box[4]:box[1])+c*(c>0?box[5]:box[2])+d<0)return false;return true}
  // `parts`: 0 everything, 1 only what stands still, for shadows and the plan.
  paint(m,at,{still=false,sides=null,all=true,low=false}={}){
    const gl=this.gl,v=this.view,set=p=>{gl.uniform4f(at.spot,p?p.x:0,p?p.z:0,p?Math.cos(p.turn):1,p?Math.sin(p.turn):0);gl.uniform4f(at.shift,p?p.dx:0,p?p.dz:0,p?p.up:1,p?.dy||0);gl.uniform2f(at.sway,p?p.sway[0]:0,p?p.sway[1]:0);if(at.wash)gl.uniform1f(at.wash,p?.wash??1)},mark=on=>{if(at.moving)gl.uniform1f(at.moving,this.whole?-1:on)};
    set(null);
    if(!m.pieces){if(still)return;mark(m.still?0:1);v.bind(m,all);gl.drawArrays(gl.TRIANGLES,0,m.buffer.length/STRIDE);return}
    mark(0);
    for(const page of v.pages)if(page.runs.length+page.posed.length){
      v.bind(page,all);
      if(!sides)for(const [from,to] of page.runs){gl.drawArrays(gl.TRIANGLES,from/STRIDE,(to-from)/STRIDE);this.drawn+=to-from}
      else{
        let from=-1,to=-1;const flush=()=>{if(to>from){gl.drawArrays(gl.TRIANGLES,from/STRIDE,(to-from)/STRIDE);this.drawn+=to-from}};
        const add_=(a,b)=>{if(a!==to){flush();from=a}to=b},[ex,ey,ez]=v.eye;
        for(const p of page.rest){
          if(!this.inside(this.boxOf(p),sides))continue;
          if(p.tiled!==p.buffer||!p.tiles){add_(p.first,p.first+p.buffer.length);continue}
          for(const t of p.tiles){const c=t.box,far=Math.hypot((c[0]+c[3])/2-ex,ey,(c[2]+c[5])/2-ez);if(t.cars&&(low||far>420)||low&&t.flat&&far>230||!this.inside(c,sides))continue;add_(p.first+t.from,p.first+t.to)}
        }flush()
      }
      for(const p of page.posed)if(!still||!p.sail){if(p.sail)mark(1);set(p.pose);gl.drawArrays(gl.TRIANGLES,p.first/STRIDE,p.buffer.length/STRIDE);if(p.sail)mark(0)}
      set(null)
    }
    if(still||!v.spun?.size)return;
    mark(1);let moved=false;
    for(const p of v.spun){
      if(p.hidden)continue;const s=p.spin;if(p.pose||moved){set(p.pose);moved=!!p.pose}
      if(s.vao)gl.bindVertexArray(s.vao);else{s.vao=gl.createVertexArray();gl.bindVertexArray(s.vao);v.bind(s)}
      gl.drawArrays(gl.TRIANGLES,0,s.buffer.length/STRIDE)
    }
    gl.bindVertexArray(null);mark(0);if(moved)set(null)
  }
  sunView(sun,box){
    const right=norm(cross([0,1,0],sun)),up=cross(sun,right),axes=[right,up,mul(sun,-1)],[x1,x2,y1,y2,z1,z2]=box,view=new Float32Array(16);view[15]=1;
    const spans=axes.map(a=>{let lo=Infinity,hi=-Infinity;for(const x of [x1,x2])for(const y of [y1,y2])for(const z of [z1,z2]){const v=dot(a,[x,y,z]);lo=Math.min(lo,v);hi=Math.max(hi,v)}return [lo,hi]});
    axes.forEach((a,row)=>{const [lo,hi]=spans[row],k=2/(hi-lo);for(let col=0;col<3;col++)view[col*4+row]=a[col]*k;view[12+row]=-(hi+lo)/(hi-lo)});return {view,wide:Math.max(spans[0][1]-spans[0][0],spans[1][1]-spans[1][0])}
  }
  cast(mesh,map,size,into){
    const gl=this.gl,{p,at}=this.view.caster;gl.bindFramebuffer(gl.FRAMEBUFFER,into);gl.viewport(0,0,size,size);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.4,2.5);gl.useProgram(p);gl.uniformMatrix4fv(at.lightView,false,map);this.paint(mesh,at,{still:true,all:false});gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  // Shadows of the whole city, and the city from above. Both change only with it.
  settle(mesh,sun){
    const gl=this.gl,v=this.view,[x1,x2,z1,z2,top]=mesh.bounds,high=Math.max(top,90),far=this.sunView(sun,[x1,x2,-3,high,z1,z2]);
    this.farView=far.view;this.farTexel=far.wide/v.shadeSize;this.cast(mesh,far.view,v.shadeSize,v.shadeTarget);
    const w=x2-x1,d=z2-z1,most=Math.min(2048,Math.max(512,2**Math.round(Math.log2(Math.max(w,d)*2.4)))),W=w>=d?most:Math.max(64,Math.round(most*w/d/16)*16),D=w>=d?Math.max(64,Math.round(most*d/w/16)*16):most;
    if(!this.plan||this.plan.w!==W||this.plan.h!==D){if(this.plan){gl.deleteTexture(this.plan.texture);gl.deleteRenderbuffer(this.plan.depth);gl.deleteFramebuffer(this.plan)}this.plan=this.target(this.texture(W,D,gl.RGBA16F,1+Math.floor(Math.log2(Math.max(W,D))),gl.LINEAR_MIPMAP_LINEAR),true)}
    this.planBox=[x1,z1,1/w,1/d];gl.bindFramebuffer(gl.FRAMEBUFFER,this.plan);gl.viewport(0,0,W,D);gl.clearColor(.03,.04,.05,-2);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.clearColor(0,0,0,1);
    gl.useProgram(this.above.p);this.give(this.above,{planBox:this.planBox,planTop:high});this.paint(mesh,this.above.at,{still:true});
    gl.bindTexture(gl.TEXTURE_2D,this.plan.texture);gl.generateMipmap(gl.TEXTURE_2D);this.settled=mesh;this.nearKey=''
  }
  // Sharper shadows around what the camera looks at.
  nearby(mesh,sun){
    const v=this.view,r=clamp(v.range*.62,24,260),step=r*.22,ahead=mul(v.back,-Math.min(v.range*.72,r)),c=[0,2].map(i=>Math.round((v.eye[i]+ahead[i])/step)*step),key=[...c,Math.round(Math.log2(r)*3),v.stocked===mesh].join();
    if(key===this.nearKey)return;this.nearKey=key;const R=2**(Math.round(Math.log2(r)*3)/3)*1.15,near=this.sunView(sun,[c[0]-R,c[0]+R,-3,Math.max(mesh.bounds[4],90),c[1]-R,c[1]+R]);
    this.nearView=near.view;this.nearTexel=near.wide/this.near.size;this.cast(mesh,near.view,this.near.size,this.near.f)
  }
  // The time the graphics card needed, known a few pictures later.
  clockOn(){
    const gl=this.gl,t=this.timer;if(!t)return;
    while(this.asked.length&&gl.getQueryParameter(this.asked[0],gl.QUERY_RESULT_AVAILABLE)){const q=this.asked.shift();if(!gl.getParameter(t.GPU_DISJOINT_EXT))this.stats.card=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q)}
    if(this.asked.length<4){this.query=gl.createQuery();gl.beginQuery(t.TIME_ELAPSED_EXT,this.query)}
  }
  clockOff(){if(this.query){this.gl.endQuery(this.timer.TIME_ELAPSED_EXT);this.asked.push(this.query);this.query=null}}
  draw(meshes,night,light){
    const gl=this.gl,v=this.view,began=performance.now();if(!this.ready)this.begin();
    const tone=this.survey?light.survey||light.day:night?light.night:light.day,sun=norm(tone.sun||light.sun),mesh=meshes[0],photo=v.sharpest;
    if(mesh?.pieces){for(const p of mesh.pieces.values())if(p.buffer&&p.tiled!==p.buffer&&!p.sail)this.tile(p);v.stock(mesh)}this.drawn=0;
    for(const page of v.pages||[])if(page.rested!==page.runs){page.rested=page.runs;page.rest=[...v.stockedPieces()].filter(p=>p.page===page&&!p.hidden&&!p.pose).sort((a,b)=>a.first-b.first)}
    gl.disable(gl.BLEND);gl.depthMask(true);
    if(this.toned!==tone){this.toned=tone;this.cover(this.sheet,this.skyInto,{...tone,sun});gl.bindTexture(gl.TEXTURE_2D,this.sky);gl.generateMipmap(gl.TEXTURE_2D);this.settled=null}
    if(recipes.fresh){recipes.fresh=false;gl.bindTexture(gl.TEXTURE_2D,this.table);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,recipes.texels,recipes.rows,gl.RGBA,gl.FLOAT,recipes.data)}
    // While a building rises its shadow follows a few times a second.
    const stirring=mesh?.stirring;
    if(mesh?.bounds&&(mesh!==this.settled&&!(stirring&&this.settled&&began-this.settledAt<90)||stirring&&began-this.settledAt>90)){this.settle(mesh,sun);this.settledAt=began}
    if(mesh?.bounds)this.nearby(mesh,sun);
    // At rest when the same view of the same city is asked for again.
    const pose=[...v.eye,...v.back,v.cx,v.cy,v.W,v.H,night,this.survey].map(x=>typeof x==='number'?x.toFixed(3):x).join()+(stirring?began:'');
    const same=pose===this.still&&mesh===this.shown&&meshes[6]===this.lit;if(!same){this.still=pose;this.shown=mesh;this.lit=meshes[6];this.rest=0;this.since=began}
    const calm=began-this.since>160||photo,most=photo?24:64;
    const size=photo?[v.W,v.H,0]:[Math.round(v.W*(calm?1:this.quality)),Math.round(v.H*(calm?1:this.quality)),4],s=this.setOf(...size);
    this.clockOn();
    for(let shot=0;shot<(photo?most:1);shot++){
      if(photo)this.rest=shot;
      this.picture(s,meshes,tone,sun,night,photo,calm);
      // While the view moves there is nothing to average.
      if(!calm)s.last=s.one;else{const k=this.rest%2,into=s.sums[k],was=s.sums[1-k];this.cover(this.gather,into,{fresh:this.rest?0:1,all:photo?1:0},{from:s.one.texture,was:was.texture});s.last=into}
      if(photo)gl.flush();
      if(calm)this.rest=Math.min(this.rest+1,most*100)
    }
    this.develop(s,tone);this.clockOff();
    this.refining=calm?this.rest<most:true;
    if(!calm&&same)this.refining=true;
    this.pace(began,calm);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,v.W,v.H)
  }
  // Fewer pixels while moving when the graphics card falls behind, more when it has room.
  pace(began,calm){
    const st=this.stats;st.processor=performance.now()-began;st.triangles=Math.round(this.drawn/24);st.quality=this.quality;st.refined=this.rest;
    if(calm||!st.card)return;this.slow=(this.slow??st.card)*.8+st.card*.2;
    if(began-(this.changed||0)<700)return;
    // Fewer pixels that don't help are given back. Then the triangles take the time.
    if(this.tried&&this.slow>this.tried*.92){this.quality=this.least=Math.min(1,this.quality+.17);this.changed=began;this.tried=this.slow=null;return}
    this.tried=null;
    if(this.slow>15&&this.quality>Math.max(.5,this.least||0)){this.tried=this.slow;this.quality=Math.max(.5,this.quality-.17);this.changed=began;this.slow=null}else if(this.slow<7&&this.quality<1){this.quality=Math.min(1,this.quality+.17);this.changed=began;this.slow=null}
  }
  picture(s,meshes,tone,sun,night,photo,calm){
    const gl=this.gl,v=this.view,i=this.rest,halton=(n,b)=>{let f=1,r=0;for(n++;n;n=Math.floor(n/b)){f/=b;r+=f*(n%b)}return r-.5};
    const shake=calm&&i?[halton(i,2)*2/s.w*(photo?1.3:1),halton(i,3)*2/s.h*(photo?1.3:1)]:[0,0],lens=[v.f*2/v.w,v.f*2/v.h,2*v.cx/v.w-1,1-2*v.cy/v.h];
    this.whole=!!photo;
    const near=clamp(v.range*.02,.12,36),common={...tone,sun,eye:v.eye,rightAxis:v.right,upAxis:v.up,back:v.back,lens,jitter:shake,near,clock:v.clock||0,range:v.range,planBox:this.planBox||[0,0,1,1],nearTexel:[this.nearTexel||1,this.farTexel||1],lightView:this.farView,nearView:this.nearView,lamps:night&&!this.survey?1:tone.lamps||0,clip:0,spin:calm?i*2.399963:.4,frame:[v.right[0],v.right[2]],pane:[s.w,s.h],wind:tone.wind||[.8,.6,1]};
    for(const k of ['lightView','nearView'])if(!common[k])delete common[k];
    const maps={shade:v.shade,shadeNear:this.near.t,plan:this.plan?.texture,skies:this.sky,recipes:this.table,mirrored:s.mirror.texture};
    // The sky comes after everything solid, and before what can be seen through.
    const heaven=()=>{gl.useProgram(this.back.p);this.give(this.back,common);gl.bindVertexArray(this.blank);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.bindVertexArray(null)};
    const pass=(program,values,textures,sides)=>{let sky=!!values.clip;
      gl.useProgram(program.p);this.give(program,values,textures);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
      for(const m of meshes){
        if(!m?.pieces&&!m?.buffer.length)continue;
        if(m.blend&&!sky){heaven();sky=true;gl.useProgram(program.p);this.give(program,values,textures)}
        if(m.blend){if(values.clip)continue;gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,photo?gl.ONE:gl.ZERO);gl.depthMask(false)}
        this.paint(m,program.at,{sides:m.pieces?sides:null,low:program===this.lower});
        if(m.blend){gl.disable(gl.BLEND);gl.depthMask(true)}
      }
      if(!sky)heaven()
    };
    // The same city as the water shows it: the camera below the surface, looking up.
    if(!calm||i%2===0||photo){
      const flip=a=>[a[0],-a[1],a[2]],low={...common,eye:[v.eye[0],-4-v.eye[1],v.eye[2]],rightAxis:flip(v.right),upAxis:flip(v.up),back:flip(v.back),clip:1,pane:[s.mirror.w,s.mirror.h],...photo?{}:{jitter:[0,0],spin:.4}};
      gl.bindFramebuffer(gl.FRAMEBUFFER,s.mirror);gl.viewport(0,0,s.mirror.w,s.mirror.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.clearColor(0,0,0,1);
      const keep=this.whole;this.whole=true;const real={eye:v.eye,right:v.right,up:v.up,back:v.back};Object.assign(v,{eye:low.eye,right:low.rightAxis,up:low.upAxis,back:low.back});const sides=this.sides();Object.assign(v,real);
      pass(this.lower,low,{...maps,mirrored:null},sides);this.whole=keep;gl.bindTexture(gl.TEXTURE_2D,s.mirror.texture);gl.generateMipmap(gl.TEXTURE_2D)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,s.many||s.one);gl.viewport(0,0,s.w,s.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const sides=this.sides();
    if(!this.sorts){
      gl.useProgram(this.first.p);this.give(this.first,common);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.colorMask(false,false,false,false);
      for(const m of meshes)if(m?.pieces)this.paint(m,this.first.at,{sides});
      gl.colorMask(true,true,true,true)
    }
    pass(this.surface,common,maps,sides);
    if(s.many){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,s.many);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,s.one);gl.blitFramebuffer(0,0,s.w,s.h,0,0,s.w,s.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)}
  }
  develop(s,tone){
    const gl=this.gl,g=s.glare;let from=s.last.texture;
    for(const t of g){this.cover(this.down,t,{},{from});from=t.texture}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);for(let i=g.length-1;i>0;i--)this.cover(this.up,g[i-1],{part:.62},{from:g[i].texture});gl.disable(gl.BLEND);
    this.cover(this.end,null,{develop:tone.develop||[1,.06,1],shadows:tone.shadows||[0,0,0],size:[this.view.W,this.view.H]},{from:s.last.texture,glare:g[0].texture})
  }
}
