'use strict';
class HarborRenderer{
  constructor(canvas){
    this.canvas=canvas;
    let gl;
    try{gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){}
    this.gl=gl;Mesh.baked=!gl;
    if(!gl){this.ctx=canvas.getContext('2d');return}
    const link=(sources)=>{
      const p=gl.createProgram();
      sources.forEach((src,i)=>{
        const s=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(s,src);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(p,s)
      });
      ['position','color','cell','hub','arm'].forEach((name,i)=>gl.bindAttribLocation(p,i,name));
      gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const at={};
      for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const {name}=gl.getActiveUniform(p,i);at[name]=gl.getUniformLocation(p,name)}
      return {p,at}
    };
    this.link=link;
    this.surface=link([vertexSource,surfaceSource]);this.backdrop=link(backdrop);this.caster=link(castSource);
    this.dynamic=gl.createBuffer();
    // The fuller light of a realistic city, where the graphics card can draw it.
    this.real=Lighting.fits(gl)?new Lighting(this):null;
    // The sun never moves, so its shadows are drawn once for each city mesh.
    const size=this.shadeSize=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    this.shade=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shade);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.shadeTarget=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadeTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shade,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  resize(w,h,sharp=0){
    let s=sharp||(this.gl?Math.min(2,window.devicePixelRatio||1,2600/w):Math.min(1,1250/w));
    this.w=w;this.h=h;this.W=this.canvas.width=Math.round(w*s);this.H=this.canvas.height=Math.round(h*s);
    if(!this.gl){this.img=this.ctx.createImageData(this.W,this.H);this.depth=new Float32Array(this.W*this.H)}
  }
  camera(cam,dx,dy){
    const {az,el,target,dist}=cam,c=Math.cos(az),s=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
    this.range=dist;this.right=[c,0,-s];this.up=[-s*se,ce,-c*se];this.back=[s*ce,se,c*ce];
    this.eye=add(target,mul(this.back,dist));this.f=this.h*1.18;this.cx=this.w*.5+dx;this.cy=this.h*.5+dy;
  }
  project(p){
    const rel=sub(p,this.eye),d=-dot(rel,this.back);
    return [this.cx+dot(rel,this.right)*this.f/d,this.cy-dot(rel,this.up)*this.f/d,d];
  }
  // 0 outside the picture, 1 far away, 2 near enough to see details.
  seen(x,z){
    const [u,v,d]=this.project([x,4,z]),edge=this.f*9/Math.max(d,1);
    return d<1||u<-edge||u>this.w+edge||v<-edge||v>this.h+edge?0:d>340?1:2
  }
  pick(x,y,lots){
    const ray=norm(add(add(mul(this.right,(x-this.cx)/this.f),mul(this.up,(this.cy-y)/this.f)),mul(this.back,-1)));
    let best=Infinity,chosen=null;
    for(let lot of lots){
      const {x,z,height,turn=0,base=0,room=[-5.94,5.94,-5.55,5.55]}=lot,least=[room[0]*lot.sx,base,room[2]*lot.sz],most=[room[1]*lot.sx,height,room[3]*lot.sz],c=Math.cos(turn),s=Math.sin(turn);let lo=0,hi=Infinity;
      // Look at the lot in its own directions.
      const ex=this.eye[0]-x,ez=this.eye[2]-z,eye=[ex*c+ez*s,this.eye[1],ez*c-ex*s],dir=[ray[0]*c+ray[2]*s,ray[1],ray[2]*c-ray[0]*s];
      for(let j=0;j<3;j++){
        const o=eye[j],r=dir[j]||1e-8,a=(least[j]-o)/r,b=(most[j]-o)/r;
        lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
      }
      if(hi>=lo&&lo<best){best=lo;chosen=lot}
    }
    return chosen;
  }
  drop(mesh){
    const s=mesh?.spin;for(const b of [mesh?.gpu,s?.gpu,s?.hubGpu])if(b)this.gl.deleteBuffer(b);
    if(s){if(s.vao)this.gl.deleteVertexArray(s.vao);s.gpu=s.hubGpu=s.vao=null}
  }
  bind(m,all=true){
    const gl=this.gl,create=!m.gpu;
    if(create&&!m.dynamic)m.gpu=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,m.gpu||this.dynamic);
    if(create)gl.bufferData(gl.ARRAY_BUFFER,m.buffer,m.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    [[3,0],[3,12],[2,24]].forEach(([n,at],i)=>{
      if(i&&!all){gl.disableVertexAttribArray(i);return}
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,STRIDE*4,at)
    });
    if(!m.hubs){gl.disableVertexAttribArray(3);gl.disableVertexAttribArray(4);gl.vertexAttrib4f(3,0,0,0,0);return}
    const fresh=!m.hubGpu;if(fresh)m.hubGpu=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,m.hubGpu);if(fresh)gl.bufferData(gl.ARRAY_BUFFER,m.hubs,gl.STATIC_DRAW);
    for(const [i,n,at] of [[3,4,0],[4,3,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,at)}
  }
  // A city in pieces is kept in a few large pages on the graphics card. A page
  // is used again once nothing on it is left standing, and one that is mostly
  // empty is cleared by moving what remains.
  stock(scene){
    if(scene===this.stocked&&!scene.stirring&&!this.restless)return;
    this.stocked=scene;this.restless=scene.stirring;
    const gl=this.gl,pages=this.pages??=[],all=[...scene.pieces.values(),...[...scene.ghosts.values()].map(g=>g.piece)].filter(p=>p.buffer.length);
    for(const page of pages)page.held=0;
    const valid=new Set(pages);
    for(const p of all)if(p.page&&!valid.has(p.page))p.page=null;
    for(const p of all)if(p.page)p.page.held+=p.buffer.length;
    for(const page of pages)if(!page.held)page.end=0;
    const thin=pages.find(p=>p.end>p.room*.8&&p.held<p.room*.35);
    if(thin){for(const p of all)if(p.page===thin)p.page=null;thin.held=0;thin.closed=true}
    for(const p of all)if(!p.page){
      const size=p.buffer.length;let page=pages.find(q=>!q.closed&&q.room-q.end>=size);
      if(!page){page={gpu:gl.createBuffer(),room:Math.max(size,3<<20),end:0,held:0};pages.push(page);gl.bindBuffer(gl.ARRAY_BUFFER,page.gpu);gl.bufferData(gl.ARRAY_BUFFER,page.room*4,gl.STATIC_DRAW)}
      gl.bindBuffer(gl.ARRAY_BUFFER,page.gpu);gl.bufferSubData(gl.ARRAY_BUFFER,page.end*4,p.buffer);
      p.page=page;p.first=page.end;page.end+=size
    }
    if(thin){thin.closed=false;thin.end=0}
    // Release surplus GPU storage when a smaller project replaces a large city.
    // Keep one normal page for the next edits to avoid allocation churn.
    let spare=false;
    this.pages=pages.filter(page=>{
      if(page.end)return true;
      if(!spare&&page.room===(3<<20)){spare=true;return true}
      gl.deleteBuffer(page.gpu);return false
    });
    // Wheels have buffers of their own, which go when their piece does.
    const spun=new Set(all.filter(p=>p.spin));for(const p of this.spun||[])if(!spun.has(p))this.drop({spin:p.spin});this.spun=spun;
    // Pieces at rest that lie side by side are drawn together.
    for(const page of this.pages){page.runs=[];page.posed=[]}
    for(const p of all.sort((a,b)=>a.first-b.first)){
      if(p.hidden)continue;
      if(p.pose){p.page.posed.push(p);continue}
      const {runs}=p.page,last=runs.at(-1);if(last&&last[1]===p.first)last[1]+=p.buffer.length;else runs.push([p.first,p.first+p.buffer.length])
    }
  }
  stockedPieces(){const s=this.stocked;return s?[...s.pieces.values(),...[...s.ghosts.values()].map(g=>g.piece)].filter(p=>p.buffer.length):[]}
  paint(m,at,all=true){
    const gl=this.gl,set=p=>{
      gl.uniform4f(at.spot,p?p.x:0,p?p.z:0,p?Math.cos(p.turn):1,p?Math.sin(p.turn):0);
      gl.uniform4f(at.shift,p?p.dx:0,p?p.dz:0,p?p.up:1,p?.dy||0);gl.uniform2f(at.sway,p?p.sway[0]:0,p?p.sway[1]:0);if(at.wash)gl.uniform1f(at.wash,p?.wash??1)
    };
    set(null);
    if(!m.pieces){this.bind(m,all);gl.drawArrays(gl.TRIANGLES,0,m.buffer.length/STRIDE);return}
    for(const page of this.pages)if(page.runs.length+page.posed.length){
      this.bind(page,all);
      for(const [from,to] of page.runs)gl.drawArrays(gl.TRIANGLES,from/STRIDE,(to-from)/STRIDE);
      // A boat leaves its shadow out, because shadows are drawn only when the city changes.
      for(const p of page.posed)if(all||!p.sail){set(p.pose);gl.drawArrays(gl.TRIANGLES,p.first/STRIDE,p.buffer.length/STRIDE)}
      set(null)
    }
    // Wheels turn, so like boats they leave their shadows out.
    if(!all||!this.spun?.size)return;
    let moved=false;
    for(const p of this.spun){
      if(p.hidden)continue;
      const s=p.spin;if(p.pose||moved){set(p.pose);moved=!!p.pose}
      if(s.vao)gl.bindVertexArray(s.vao);else{s.vao=gl.createVertexArray();gl.bindVertexArray(s.vao);this.bind(s)}
      gl.drawArrays(gl.TRIANGLES,0,s.buffer.length/STRIDE)
    }
    gl.bindVertexArray(null);if(moved)set(null)
  }
  castShadows(mesh,sun){
    const gl=this.gl,[x1,x2,z1,z2,top]=mesh.bounds,right=norm(cross([0,1,0],sun)),up=cross(sun,right),axes=[right,up,mul(sun,-1)];
    const spans=axes.map(a=>{let lo=Infinity,hi=-Infinity;for(const x of [x1,x2])for(const y of [-3,top])for(const z of [z1,z2]){const v=dot(a,[x,y,z]);lo=Math.min(lo,v);hi=Math.max(hi,v)}return [lo,hi]});
    const view=this.lightView=new Float32Array(16);view[15]=1;
    axes.forEach((a,row)=>{const [lo,hi]=spans[row],k=2/(hi-lo);for(let col=0;col<3;col++)view[col*4+row]=a[col]*k;view[12+row]=-(hi+lo)/(hi-lo)});
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadeTarget);gl.viewport(0,0,this.shadeSize,this.shadeSize);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);
    gl.useProgram(this.caster.p);gl.uniformMatrix4fv(this.caster.at.lightView,false,view);
    this.paint(mesh,this.caster.at,false);
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.cast=mesh
  }
  draw(meshes,night,light){
    let gl=this.gl;
    if(!gl){this.software(meshes.filter(m=>!m?.blend),night,light);return}
    if(city.real&&this.real){this.real.draw(meshes,night,light);return}
    const tone=night?light.night:light.day,sun=norm(light.sun);
    if(meshes[0]?.pieces)this.stock(meshes[0]);
    if(meshes[0]?.bounds&&(meshes[0]!==this.cast||meshes[0].stirring))this.castShadows(meshes[0],sun);
    gl.viewport(0,0,this.W,this.H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const lens=[this.f*2/this.w,this.f*2/this.h,2*this.cx/this.w-1,1-2*this.cy/this.h];
    const set=({p,at})=>{
      gl.useProgram(p);
      const values={eye:this.eye,rightAxis:this.right,upAxis:this.up,back:this.back,sun,strip:[0,0,0],grade:[1,1,0],air:[0,0,0],arch:[city.arches?1:0,0,0],hood:[0,0,0],rooms:[.2,.25,.31],rooms2:tone.rooms||[.2,.25,.31],gleam:[1,.5,.16],...tone};
      for(const [name,v] of Object.entries(values))if(at[name])gl.uniform3fv(at[name],v);
      gl.uniform4fv(at.lens,lens);if(at.night)gl.uniform1f(at.night,night?1:0);
      if(at.range)gl.uniform1f(at.range,this.range);if(at.clock)gl.uniform1f(at.clock,this.clock||0);if(at.near)gl.uniform1f(at.near,clamp(this.range*.02,.36,36))
    };
    set(this.backdrop);gl.disable(gl.DEPTH_TEST);for(let i=0;i<5;i++)gl.disableVertexAttribArray(i);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);set(this.surface);
    if(this.lightView)gl.uniformMatrix4fv(this.surface.at.lightView,false,this.lightView);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shade);gl.uniform1i(this.surface.at.shade,0);
    for(const m of meshes){
      if(!m?.pieces&&!m?.buffer.length)continue;
      if(m.blend){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
      this.paint(m,this.surface.at);
      if(m.blend){gl.disable(gl.BLEND);gl.depthMask(true)}
    }
  }
  // Perspective triangle rasterizer for browsers without hardware 3D support.
  software(meshes,night,light){
    const w=this.W,h=this.H,ds=this.depth,pix=this.img.data,eye=this.eye,R=this.right,U=this.up,B=this.back;
    const f=this.f*w/this.w,cx=this.cx*w/this.w,cy=this.cy*h/this.h;
    const sky=light?.flat?.[night?1:0]||(night?[30,49,69]:[198,230,237]);
    ds.fill(0);new Uint32Array(pix.buffer).fill(0xff000000|(sky[2]<<16)|(sky[1]<<8)|sky[0]);
    const v=new Float64Array(9);
    const clipped=[];
    for(const mesh of [...meshes,{buffer:clipped}]){
      if(!mesh)continue;
      const a=mesh.buffer;
      outer:for(let t=0;t<a.length;t+=24){
        let md=0;
        for(let j=0;j<3;j++){
          let i=t+j*8,x=a[i]-eye[0],y=a[i+1]-eye[1],z=a[i+2]-eye[2],d=-(x*B[0]+y*B[1]+z*B[2]);
          if(d<.35){
            if(a!==clipped){
              const points=[];
              for(let k=0;k<3;k++){
                const q=t+8*k;
                const p=[a[q],a[q+1],a[q+2]];
                points.push({p,d:-dot(sub(p,eye),B)})
              }
              const poly=[];
              for(let k=0;k<3;k++){
                const A=points[k],B=points[(k+1)%3];
                if(A.d>=.36)poly.push(A.p);
                if((A.d>=.36)!==(B.d>=.36))poly.push(add(A.p,mul(sub(B.p,A.p),(.36-A.d)/(B.d-A.d))))
              }
              for(let k=2;k<poly.length;k++)for(const p of [poly[0],poly[k-1],poly[k]])clipped.push(...p,a[t+3],a[t+4],a[t+5],0,0);
            }
            continue outer;
          }
          md+=d;
          v[j*3]=cx+f*(x*R[0]+y*R[1]+z*R[2])/d;v[j*3+1]=cy-f*(x*U[0]+y*U[1]+z*U[2])/d;v[j*3+2]=1/d
        }
        if(Math.floor(a[t+3]/256)%16===15)continue;
        const x=v[0],y=v[1],x1=v[3],y1=v[4],x2=v[6],y2=v[7];
        const l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(w-1,Math.floor(Math.max(x,x1,x2))),top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bot=Math.min(h-1,Math.floor(Math.max(y,y1,y2)));
        if(l>r||top>bot)continue;
        const ar=(x1-x)*(y2-y)-(x2-x)*(y1-y);if(Math.abs(ar)<.01)continue;
        const u0=(y2-y)/ar,u1=(x-x2)/ar,w0=(y-y1)/ar,w1=(x1-x)/ar;
        const fog=a[t+1]===-2?0:clamp((md/3-this.range*.9)/(175+this.range*.5),0,.67);
        let cr=a[t+3]%256,cg=a[t+4],cb=a[t+5];
        const kind=Math.floor(a[t+3]/256)%16;
        if(night&&kind!==9&&kind!==13&&kind!==14&&!(cr>234&&cg>105&&cb<155)){cr=cr*.34+4;cg=cg*.43+11;cb=cb*.56+21}
        let k=(.935+.065*clamp(a[t+1]/13,0,1))*(1-fog);
        cr=cr*k+sky[0]*fog;cg=cg*k+sky[1]*fog;cb=cb*k+sky[2]*fog;
        for(let yy=top;yy<=bot;yy++){
          let u=(l-x)*u0+(yy-y)*u1,b=(l-x)*w0+(yy-y)*w1,i=yy*w+l;
          for(let xx=l;xx<=r;xx++,i++,u+=u0,b+=w0){
            if(u<-.000001||b<-.000001||u+b>1.000001)continue;
            let depth=v[2]*(1-u-b)+u*v[5]+b*v[8];if(depth<ds[i])continue;
            ds[i]=depth;pix[4*i]=cr;pix[4*i+1]=cg;pix[4*i+2]=cb;
          }
        }
      }
    }
    this.ctx.putImageData(this.img,0,0);
  }
}
