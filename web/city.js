'use strict';
// Right-handed world, Y up. Both rendering paths use the same triangle meshes.
const V=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
function rgb(col,k=1){return [col>>16,(col>>8)&255,col&255].map(v=>Math.round(Math.min(255,v*k)))}
// Surface kinds. The first six after plain are window patterns, drawn per pixel.
const MAT={plain:0,punched:1,piers:2,curtain:3,bronze:4,ribbon:5,loft:6,roof:7,water:8,glow:9,leaf:10,paving:11,foam:12,sign:13,lamp:14,shimmer:15,screen:73};// signs keep their color at night, lamps light up, shimmer is their light on water and screen is a moving picture
const STRIDE=8;// x y z, red with the surface kind above it, green, blue, and a position on the wall
class Mesh{
  // Without WebGL there is no light, so shading is painted into the colors.
  static baked=true;
  constructor(raw){this.raw=raw||new Float32Array(1<<15);this.n=0;this.mat=0;this.cover=null}
  tri(a,b,c,col,k=1,uv=null){
    if(this.n+24>this.raw.length){const next=new Float32Array(this.raw.length*2);next.set(this.raw);this.raw=next}
    const [r,g,v]=rgb(col,Mesh.baked?k:1),R=r+256*this.mat,o=this.raw;
    let n=this.n;
    for(let i=0;i<3;i++){const p=i?i===1?b:c:a;o[n++]=p[0];o[n++]=p[1];o[n++]=p[2];o[n++]=R;o[n++]=g;o[n++]=v;o[n++]=uv?uv[i*2]:0;o[n++]=uv?uv[i*2+1]:0}
    this.n=n
  }
  quad(a,b,c,d,col,k=1){this.tri(a,b,c,col,k);this.tri(c,d,a,col,k)}
  // A wall. Its position runs across in window bays and up in floors.
  panel(a,b,c,d,col,k,cols,v0,v1){this.tri(a,b,c,col,k,[0,v0,cols,v0,cols,v1]);this.tri(c,d,a,col,k,[cols,v1,0,v1,0,v0])}
  as(mat,make){const was=this.mat;this.mat=mat;make(this);this.mat=was}
  rect(x,y,z,w,d,col){
    let l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2;
    this.quad([l,y,b],[l,y,t],[r,y,t],[r,y,b],col)
  }
  box(x,y,z,w,h,d,col,cap,base=false){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,f=y+h;
    const p=[a,y,c],q=[a,y,e],r=[b,y,e],s=[b,y,c],P=[a,f,c],Q=[a,f,e],R=[b,f,e],S=[b,f,c];
    this.quad(q,r,R,Q,col,.96);this.quad(s,p,P,S,col,.67);
    this.quad(p,q,Q,P,col,.78);this.quad(r,s,S,R,col,.65);
    this.quad(Q,R,S,P,cap||col,cap?1:1.13);
    if(base)this.quad(p,s,r,q,col,.58);
  }
  beam(a,b,w,col){
    const d=norm(sub(b,a)),u=mul(norm(cross(d,Math.abs(d[1])>.94?[1,0,0]:[0,1,0])),w/2),v=cross(u,d);
    const sides=[add(u,v),sub(v,u),mul(add(u,v),-1),sub(u,v)];
    for(let i=0;i<4;i++){const p=sides[i],q=sides[(i+1)%4];this.quad(add(a,p),add(a,q),add(b,q),add(b,p),col,[1,.79,.68,1.04][i])}
  }
  drum(x,y,z,r,h,col,top=r,n=8){
    let p=[x+r,y,z],q=[x+top,y+h,z];
    for(let i=1;i<=n;i++){
      const t=i*2*Math.PI/n,a=Math.cos(t),b=Math.sin(t);
      let P=[x+a*r,y,z+b*r],Q=[x+a*top,y+h,z+b*top];
      this.quad(p,P,Q,q,col,.84+b*.14-a*.055);if(top)this.tri([x,y+h,z],q,Q,col,1.14);
      p=P;q=Q;
    }
  }
  // Reshape everything drawn since `start`.
  bend(start,to){for(let i=start;i<this.n;i+=STRIDE){const p=to(this.raw[i],this.raw[i+2]);this.raw[i]=p[0];this.raw[i+2]=p[1]}}
  turn(start,x,z,angle=0,sx=1,sz=1){const c=Math.cos(angle),s=Math.sin(angle);this.bend(start,(u,v)=>[x+u*sx*c-v*sz*s,z+u*sx*s+v*sz*c])}
  done(){this.buffer=this.raw.slice(0,this.n);this.raw=null;return this}
}
// A piece in motion turns about its own spot, shifts, stretches and sways.
const poseSource=`
uniform vec4 spot,shift;uniform vec2 sway;
vec3 posed(vec3 p){
  vec2 q=p.xz-spot.xy;q=vec2(q.x*spot.z-q.y*spot.w,q.x*spot.w+q.y*spot.z)+spot.xy+shift.xy;
  float y=p.y*shift.z+shift.w;return vec3(q.x+sway.x*y,y,q.y+sway.y*y);
}`;
const vertexSource=`#version 300 es
precision highp float;
in vec3 position,color;in vec2 cell;in vec4 hub;in vec3 arm;
uniform vec3 eye,rightAxis,upAxis,back;uniform vec4 lens;uniform float near,clock;
out vec3 world;out vec2 grid;flat out vec3 tint;flat out float kind;out float dist;${poseSource}
void main(){
  vec3 place=position;
  if(hub.w!=0.){
    // A wheel turns around its hub, whatever way its building faces.
    vec3 r=position-hub.xyz,A=vec3(arm.x,0.,arm.y),B=vec3(0.,arm.z,0.);float a=dot(r,A)/dot(A,A),b=r.y/arm.z,c=cos(hub.w*clock),s=sin(hub.w*clock);
    place+=A*(a*c-b*s-a)+B*(a*s+b*c-b);
  }
  vec3 at=posed(place),rel=at-eye;float d=-dot(rel,back);
  gl_Position=vec4(dot(rightAxis,rel)*lens.x+d*lens.z,dot(upAxis,rel)*lens.y+d*lens.w,1.00002*d-2.*near,d);
  kind=floor(color.r/256.+.0005);tint=pow(vec3(color.r-kind*256.,color.gb)/255.,vec3(2.2));
  world=at;grid=cell;dist=d;
}`;
const skySource=`
uniform vec3 sun,sunTone,zenith,horizon,glow,strip,grade,air;uniform float night;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.3+7.)*.3+noise(p*5.1+19.)*.15;}
vec3 sky(vec3 d){
  float s=max(dot(d,sun),0.);
  vec3 c=mix(horizon,zenith,pow(clamp(d.y,0.,1.),.45))+glow*(pow(s,4.)*.42+pow(s,220.)*2.)*(1.-night);
  // A break under the clouds, near the horizon.
  if(strip.r>0.)c+=strip*exp(-pow((d.y-.085)/.04,2.))*(.3+.9*noise(d.xz*2.6+5.));
  return c;
}
vec3 film(vec3 c){c*=.86;c=mix(vec3(dot(c,vec3(.25,.6,.15))),c,.93);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
`;
const surfaceSource=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 world;in vec2 grid;flat in vec3 tint;flat in float kind;in float dist;out vec4 pixel;
uniform vec3 eye,skyFill,groundFill,deep,arch,hood,rooms,rooms2,gleam;uniform float range,clock,wash;uniform mat4 lightView;uniform sampler2DShadow shade;
${skySource}
float sunlit(vec3 n){
  vec3 s=(lightView*vec4(world+n*.45,1.)).xyz*.5+.5;
  if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;
  float t=1./float(textureSize(shade,0).x),sum=0.;
  for(int i=0;i<4;i++)for(int j=0;j<4;j++)sum+=texture(shade,vec3(s.xy+(vec2(i,j)-1.5)*t*1.3,s.z-.0006));
  return smoothstep(.06,.94,sum/16.);
}
// Light and smoke in the air: 1 a beam, 2 a puff, 3 a signal thrown on a cloud.
vec4 inAir(int s){
  vec3 light=pow(tint,vec3(.4545));
  if(s==1){float a=pow(max(0.,1.-abs(grid.x)),1.4)*mix(1.,.3,grid.y)*smoothstep(1.,.86,grid.y);return vec4(light*a,0.);}
  // A mark is drawn on a sheet a little wider than its disc.
  vec2 p=s==3?grid*1.4:grid;float r=length(p),cloud=fbm(p*1.9+world.xz*.013);
  if(s==2){float a=smoothstep(1.,.15,r+(cloud-.5)*.9)*.62;return vec4(film(tint*(skyFill+sunTone*.25)*(.8+.7*cloud))*a,a);}
  // A plain bat, cut out of the light: two ears, arched wings and a scalloped edge.
  float x=abs(p.x),up=x<.045?.14:x<.085?mix(.14,.27,(x-.045)/.04):x<.14?mix(.27,.09,(x-.085)/.055):.09+.2*sin(clamp((x-.14)/.62,0.,1.)*3.1416)*step(x,.45)+.2*step(.45,x)*sin(clamp((x-.14)/.62,0.,1.)*3.1416);
  float k=x<.2?x/.2:x<.46?(x-.2)/.26:(x-.46)/.3,low=x<.2?mix(-.36,-.2,k):x<.46?mix(-.2,-.1,k):mix(-.1,.09,clamp(k,0.,1.));
  low+=(x<.2?.07:.12)*sin(clamp(k,0.,1.)*3.1416);
  float e=max(fwidth(p.y),.012),bat=smoothstep(-e,e,up-p.y)*smoothstep(-e,e,p.y-low)*step(x,.76);
  float disc=smoothstep(1.,.93,r)*(.42+.62*cloud)+.2*smoothstep(1.4,.95,r)*smoothstep(.97,1.,r);
  return vec4(light*disc*(1.-.97*bat),0.);
}
// A pointed arch: how much of a cell lies under it, by height above the spring.
float under(float x,float half_,float y,float spring,float top,float w){float u=abs(x)/half_;return 1.-smoothstep(-w,w,y-spring-(top-spring)*sqrt(max(0.,4.-(1.+u)*(1.+u)))/1.732);}
float slot(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
// The picture on the great display: an invented face, drawn from curves. p runs
// from -1 to 1 across the face and e is how soft an edge has to be.
float within(float d,float e){return smoothstep(e,-e,d);}
float oval(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
vec3 portrait(vec2 p,float t,float e){
  float blink=max(smoothstep(.16,.0,abs(mod(t,4.7)-3.9)),smoothstep(.13,.0,abs(mod(t,11.3)-7.1))),smile=.5+.5*sin(t*.55-1.2),look=.022*sin(t*.43)+.014*sin(t*1.1);
  float ax=abs(p.x),side=sign(p.x);
  vec3 c=mix(vec3(.01,.05,.085),vec3(.05,.012,.07),smoothstep(-1.2,1.2,p.y+p.x*.5));
  c+=vec3(.0,.16,.2)*exp(-3.*abs(length(p-vec2(0.,.2))-1.02))*.6;
  // Hair behind, a neck and shoulders, and then the face.
  float hair=min(oval(p-vec2(0.,.3),vec2(.83,.86)),max(ax-.8-.05*sin(p.y*5.),max(-.86-p.y-.25*ax,p.y-.35)));
  float strand=.5+.5*sin(p.x*46.+sin(p.y*3.)*3.);
  c=mix(c,vec3(.012,.014,.035)+vec3(.05,.1,.16)*pow(max(0.,1.-abs(p.y-.78+p.x*.16)*4.),2.)*(.5+.5*strand)+vec3(.02,.008,.03)*strand,within(hair,e));
  float body=max(oval(p-vec2(0.,-1.95),vec2(1.08,.78)),-9.);
  c=mix(c,vec3(.16,.02,.08)+vec3(.3,.03,.14)*smoothstep(.5,-.7,p.x),within(body,e));
  c=mix(c,vec3(.34,.19,.22)*(.55+.6*smoothstep(.25,-.25,p.x)),within(max(ax-.235-.12*smoothstep(-1.,-1.35,p.y),max(p.y+.5,-1.3-p.y)),e));
  vec2 f=vec2(p.x/(.6*(1.+.2*clamp(p.y,-1.,.45))),(p.y-.02)/.91);float r=dot(f,f);
  float bulge=sqrt(max(0.,1.-r)),key=clamp(.26+.6*bulge-.74*f.x+.1*f.y,0.,1.);
  // The nose throws the far cheek into shade.
  key*=1.-.42*smoothstep(0.,.05,p.x-.015-.05*smoothstep(.2,-.2,p.y))*smoothstep(.2,.03,p.x)*smoothstep(-.29,-.2,p.y)*smoothstep(.34,.1,p.y);
  key*=1.-.3*exp(-pow((ax-.27)/.17,2.)-pow((p.y-.2)/.1,2.));
  vec3 skin=mix(vec3(.05,.028,.075),vec3(.62,.36,.4),smoothstep(.08,.62,key));skin=mix(skin,vec3(.98,.8,.84),smoothstep(.55,1.,key));
  skin+=vec3(.0,.14,.19)*smoothstep(.55,1.,f.x)*(1.-bulge);
  skin+=vec3(.25,.03,.09)*exp(-pow((ax-.36)/.15,2.)-pow((p.y+.14)/.13,2.))*key;
  skin+=vec3(.3)*exp(-pow((p.x+.018)/.022,2.))*slot(p.y,-.15,.2,.08)*key;
  skin*=1.-.75*exp(-pow((ax-.062)/.03,2.)-pow((p.y+.262)/.016,2.));
  skin*=1.-.35*exp(-pow(p.x/.1,2.)-pow((p.y+.69)/.03,2.));
  // Brows, eyes and lips.
  float u=(ax-.275)/.175,arch=.355+.045*(1.-u*u)+.02*u;
  skin=mix(skin,vec3(.02,.014,.03),within(max(abs(p.y-arch)-.02*(1.-.55*smoothstep(-.6,1.1,u)),abs(u)-1.05),e)*.9);
  float w=clamp(1.-u*u,0.,1.),lift=.022*u,top=.16+lift+mix(.082,-.03,blink)*pow(w,.7),low=.16+lift-.046*w;
  skin=mix(skin,mix(vec3(.5,.06,.3),vec3(.06,.35,.42),smoothstep(-.3,1.,u)),.62*slot(p.y,top,.165+lift+.125*w,.02)*step(abs(u),1.));
  float open=within(max(max(p.y-top,low-p.y),abs(u)-1.),e*.7);
  vec2 iris=vec2(p.x-side*.275-look,p.y-.172);float q=length(iris);
  vec3 ball=vec3(.78,.84,.9)*(.5+.5*smoothstep(0.,.07,top-p.y))*(.45+.6*key);
  ball=mix(ball,mix(vec3(.02,.5,.62),vec3(.01,.1,.2),smoothstep(.02,.066,q)),within(q-.066,e*.7));ball=mix(ball,vec3(.004),within(q-.028,e*.7));
  ball+=vec3(1.3)*within(length(iris-vec2(-.022,.026))-.014,e*.6);
  skin=mix(skin,ball,open);
  skin=mix(skin,vec3(.008,.006,.014),within(max(abs(p.y-top-.006)-.013-.01*max(u,0.),max(-1.-u,u-1.18)),e*.8));
  float v=p.x/(.2+.022*smile),m=clamp(1.-v*v,0.,1.),line=-.475+.05*smile*v*v;
  float up=line+.062*pow(m,.8)-.022*exp(-v*v*60.),dn=line-.088*pow(m,.65);
  vec3 lip=vec3(.62,.012,.07)*(.35+.9*key);lip+=vec3(.75,.3,.4)*exp(-pow((p.y-line+.042)/.016,2.)-pow((v+.15)/.4,2.))*key;
  lip*=1.-.8*exp(-pow((p.y-line)/.01,2.));
  skin=mix(skin,lip,within(max(max(p.y-up,dn-p.y),abs(v)-1.),e));
  c=mix(c,skin,within((sqrt(r)-1.)*.6,e));
  // A fringe, and two bright earrings.
  float fringe=.56+.05*cos(p.x*4.)-.24*smoothstep(.36,.62,ax);
  c=mix(c,vec3(.014,.016,.04)+vec3(.06,.12,.19)*exp(-pow((p.y-.78+p.x*.1)/.07,2.))*(.4+.6*strand),within(max(fringe-p.y,hair),e));
  float ring=abs(length(p-vec2(side*.63,-.36+.01*sin(t*1.3+side)))-.085)-.014;
  return c+vec3(.1,1.,1.2)*(within(ring,e)+.35*exp(-max(ring,0.)*26.));
}
// Marks like writing. Each cell has its own, made of a few bars, and says nothing.
float marks(vec2 p,float seed,float e){
  vec2 id=floor(p),f=fract(p)*1.3-.15;float h=hash(id+seed),on=0.;
  for(int i=0;i<3;i++){float a=fract(h*(7.3+float(i)*5.1)),b=fract(h*(3.7+float(i)*9.7));
    if(a>.25)on=max(on,slot(f.y,.12+.34*float(i),.22+.34*float(i),e)*slot(f.x,.1,.55+.4*b,e));
    if(b>.35)on=max(on,slot(f.x,.1+.35*float(i),.21+.35*float(i),e)*slot(f.y,.1+.3*a,.92,e));}
  return on*step(0.,f.x)*step(f.x,1.)*step(0.,f.y)*step(f.y,1.);
}
vec3 billboard(vec2 p){
  const float lines=34.;
  float fw=max(fwidth(p.x),fwidth(p.y)),far=smoothstep(.3,.85,fw*lines),t=clock;
  // Up close the picture breaks into rows of lights.
  vec2 s=mix((floor(p*lines)+.5)/lines,p,max(far,.35)),dots=fract(p*lines)-.5;
  float e=max(fw,.011),show=mod(t,30.),wipe=1.;int scene=show<12.?0:show<18.?1:show<23.?2:3;
  float since=show-(scene==0?0.:scene==1?12.:scene==2?18.:23.);
  // Slats turn from the top down to change the picture.
  if(t>1.)wipe=smoothstep(0.,.12,since*1.5-(1.7-s.y)*.28-fract(s.y*5.)*.12);
  vec3 c;
  if(scene==0)c=portrait((s-vec2(.03*sin(t*.2),.02))*(.98-.03*sin(t*.31))+vec2(0.,-.16),t,e);
  else if(scene==1)c=portrait((s-vec2(0.,-.05))*(.6-.012*since)+vec2(-.05+.012*since,.17),t,e*.5);
  else if(scene==3)c=portrait((s-vec2(0.,.05))*(.4+.012*since)+vec2(-.02,-.42),t,e*.45);
  else{
    vec2 g=vec2(s.x*2.,s.y*2.+t*.9*(mod(floor(s.x*2.),2.)*2.-1.));
    float a=marks(g,3.,e*2.),b=marks(vec2(s.x*1.,s.y)+vec2(0.,floor(t*1.5)*3.),9.,e);
    c=mix(vec3(.3,.01,.14),vec3(.05,.01,.16),.5+.5*s.y/1.7)+vec3(.05,.7,.9)*a*.55+vec3(1.3,.5,.9)*b*slot(s.y,-1.,1.,.02);
  }
  // A column of marks runs beside the face.
  if(scene==0){float a=marks(vec2((s.x-.7)*4.,s.y*4.-floor(t*1.6)),5.,e*4.)*step(.7,s.x)*step(s.x,.95)*slot(s.y,-1.5,1.5,.01);c=c*(1.-.6*step(.68,s.x)*step(s.x,.97))+vec3(1.3,.12,.62)*a;}
  c*=wipe;
  float glow=mix(1.75*exp(-pow(dots.y*2.7,2.))*(.72+.5*exp(-dots.x*dots.x*9.)),1.,far);
  c=c*glow*1.25+vec3(.006,.01,.016);
  // Seams between the panels, and a slow band of brightness.
  vec2 seam=abs(fract(p*vec2(2.,1.47)+.5)-.5)/vec2(2.,1.47);
  c*=1.-.5*within(min(seam.x,seam.y)-.006,max(fw,.004));
  c*=.93+.1*sin(p.y*2.2-t*1.7)+.03*sin(t*23.)*step(.86,hash(vec2(floor(t*9.),4.)));
  // Small white bulbs run down both edges.
  float edge=abs(p.x)-.965;
  if(edge>0.){float k=p.y*9.,b=exp(-pow((fract(k)-.5)*4.6,2.)-pow((edge-.0175)*70.,2.)),run=.5+.5*sin(floor(k)*.9+t*3.);c=vec3(.012,.014,.024)+vec3(1.1,1.25,1.5)*mix(b,.22,smoothstep(.3,1.,fw*9.))*(.45+1.1*run);}
  return c;
}
void main(){
  int m=int(mod(kind,16.)+.5),state=int(kind/16.+.01);
  if(m==9&&state<4){pixel=state>0?inAir(state):vec4(pow(tint,vec3(.4545)),1.);return;}
  // Lamps and signs are lit at night, and partly under a dark sky.
  float lamps=max(night,grade.z);
  vec3 to=normalize(eye-world),n=normalize(cross(dFdx(world),dFdy(world)));
  if(dot(n,to)<0.)n=-n;
  float lit=sunlit(n)*(1.-night*.9),facing=max(dot(n,sun),0.);
  vec3 c;
  if(m==8||m==12||m==15){
    // Fine wind ripples that settle into a sheen with distance, and drift.
    vec2 p=world.xz;float t=clock;float near=exp(-dist/260.),mid=exp(-dist/900.);
    vec2 wave=(vec2(noise(p*vec2(.62,.9)+t*vec2(.42,.27)),noise(p*vec2(.8,.66)+31.+t*vec2(-.3,.38)))-.5)*.2*mid+(vec2(noise(p*vec2(1.9,2.7)+9.+t*vec2(.85,-.5)),noise(p*vec2(2.4,2.)+57.+t*vec2(-.55,-.9)))-.5)*.24*near+(vec2(fbm(p*.035+t*.03),fbm(p*.035+80.-t*.024))-.5)*.05;
    vec3 w=normalize(vec3(wave.x,1.,wave.y)),r=reflect(-to,w);r.y=abs(r.y);
    float edge=.025+.8*pow(1.-max(dot(w,to),0.),5.);
    c=deep*(.8+.45*fbm(p*.011))*(.66+.34*lit)+sky(r)*edge*.85+sunTone*pow(max(dot(r,sun),0.),160.)*lit*.5;
    if(m==12)c=mix(c,vec3(.75,.8,.82)*(.45+.55*lit)*(1.-night*.85),smoothstep(.36,.7,fbm(p*vec2(.9,1.3)+t*vec2(.3,-.2)))*clamp(1.-grid.x,0.,1.)*.9*wash);
    if(m==15)c+=tint*lamps*.15*pow(clamp(1.-grid.x,0.,1.),2.)*(.45+.9*smoothstep(.25,.8,fbm(p*.6+3.)));
  }else{
    vec3 wall=tint;float crowd=smoothstep(-3.,17.,world.y),shadeIn=n.y>.6?mix(.8,1.,crowd):mix(.5,1.,crowd);
    if(grade.x!=1.&&m<13)wall=mix(vec3(dot(tint,vec3(.3,.5,.2))),tint,grade.x)*grade.y;
    if(m==7)wall*=.76+.44*fbm(world.xz*.8);
    if(m==10)wall*=.55+.9*noise(world.xz*2.3+world.y*1.9);
    if(m==11)wall*=.84+.3*fbm(world.xz*.4);
    vec3 fill=mix(groundFill,skyFill,n.y*.5+.5)*shadeIn;
    c=wall*(sunTone*facing*lit+fill);
    if(m==13)c=mix(c*.95+tint*.2,tint*(.42+.12*n.y),lamps);
    if(m==14)c=mix(mix(vec3(dot(c,vec3(.3,.5,.2))),c,.3),tint*1.25+.04,lamps);
    if(m==11&&air.z>0.){
      // Wet streets hold some of the sky, and lamplight where there are lamps.
      float wet=air.z*(.3+.7*smoothstep(.36,.66,fbm(world.xz*.21)));
      vec3 ray=reflect(-to,normalize(n+(vec3(noise(world.xz*1.7),0.,noise(world.zx*1.9+7.))-.5)*.07));ray.y=abs(ray.y);
      c=c*(1.-.42*wet)+sky(ray)*wet*(.05+.7*pow(1.-max(dot(n,to),0.),4.));
      if(grid.y>.5)c+=gleam*lamps*(.16+.5*wet)*exp(-pow((fract(grid.x)-.5)*5.,2.)-pow(1.-abs(grid.y-2.),2.)*2.2);
    }
    if(m>=1&&m<=6){
      vec2 w=max(fwidth(grid),vec2(.003)),f=fract(grid),id=floor(grid);
      float blur=smoothstep(.4,1.05,max(w.x,w.y)),win,mean,mirror=.1;vec2 e=w*.65;
      if(m==1){win=slot(f.x,.25,.75,e.x)*slot(f.y,.24,.8,e.y);mean=.28;}
      else if(m==2){win=slot(f.x,.2,.8,e.x)*mix(1.,.55,1.-slot(f.y,.3,1.1,e.y));mean=.5;}
      else if(m==3){win=slot(f.x,.05,1.05,e.x)*mix(.72,1.,slot(f.y,.2,1.1,e.y));mean=.88;mirror=.42;}
      else if(m==4){float x=fract(grid.x*2.);win=slot(x,.16,1.1,e.x*2.)*slot(f.y,.24,1.1,e.y);mean=.64;mirror=.2;}
      else if(m==5){win=slot(f.y,.32,.86,e.y)*mix(.86,1.,slot(f.x,.07,1.1,e.x));mean=.5;mirror=.22;}
      else{win=slot(f.x,.13,.87,e.x)*slot(f.y,.15,.86,e.y)*(1.-.55*slot(f.x,.47,.53,e.x));mean=.46;}
      if(grid.y<1.&&m!=3){win=slot(f.y,.14,.7,e.y)*slot(f.x,.07,.93,e.x);mean=.45;}
      if(arch.x>0.&&m!=3&&m!=5){
        // Tall pointed openings, two lights to a bay, with a small one above them.
        float two=m==4||m==6?fract(f.x*2.):f.x,wide=m==2?.36:.33,c=f.x-.5;
        win=slot(f.y,.1,1.2,e.y)*slot(two,.5-wide,.5+wide,e.x*2.)*under(two-.5,wide,f.y,.42,m==4||m==6?.72:.92,e.y*1.3);mean=m==4?.46:.36;
        // Stone bars, and lead between the panes.
        win*=1.-.8*(1.-blur)*max(slot(two,.47,.53,e.x*2.),slot(f.y,.4,.435,e.y));
        if(m==4||m==6)win=max(win,1.-smoothstep(.075,.1+e.y*1.5,length(vec2(c,(f.y-.82)*.8))));
      }
      // Others build arched windows under a raised hood, with tinted glass.
      if(hood.x>0.&&m==1&&grid.y>=1.){
        float a=abs(f.x-.5),in1=.58+.25*sqrt(max(0.,1.-pow(a/.25,2.))),out1=.6+.33*sqrt(max(0.,1.-pow(a/.35,2.)));
        win=slot(f.x,.25,.75,e.x)*smoothstep(-e.y,e.y,f.y-.2)*smoothstep(-e.y,e.y,in1-f.y);
        c*=1.+hood.x*(1.-blur)*(step(a,.35)*step(.5,f.y)*smoothstep(-e.y,e.y,out1-f.y)+slot(f.x,.19,.81,e.x)*slot(f.y,.12,.2,e.y));
      }
      win=mix(win,mean,blur);
      float r=mix(hash(id+floor(world.xz*.02)),.5,blur);
      vec3 tilt=(vec3(r,fract(r*7.3),fract(r*13.7))-.5)*.05*(1.-blur),ray=reflect(-to,normalize(n+tilt));
      vec3 seen=mix(groundFill*.55,sky(vec3(ray.x,abs(ray.y),ray.z)),smoothstep(-.14,.12,ray.y));
      float edge=mirror+(1.-mirror)*pow(1.-max(dot(n,to),0.),4.);
      vec3 body=m==3?tint*.34:m==4?tint*.5:mix(vec3(.021,.03,.041),vec3(.016,.11,.155),hood.y);
      vec3 pane=body*(.65+.8*r)*(fill+sunTone*facing*lit*.4)*1.5+seen*edge*mix(.72,1.,lit)+(r>.84&&m!=3&&m!=4?wall*fill*.6:vec3(0.));
      // The top of each opening sits in the shade of the wall above it.
      if(m!=3)pane*=1.-.45*slot(f.y,.66,.9,e.y)*(1.-blur);
      // At night some rooms are lit, in the city's own two colors. Gold is kept for tested code.
      if(state==0&&lamps>.2)pane+=mix(rooms,rooms2,mix(step(.5,fract(r*5.7)),.5,blur))*lamps*mix(step(.62,r)*(.3+.7*fract(r*9.1)),.34,blur);
      if(state==1)pane=vec3(1.15,.6,.13)*(.75+.5*r);
      if(state==2)pane=vec3(.008,.011,.02);
      if(state==3)pane=vec3(.035,.065,.1);
      c=mix(c*(m<=2?1.-.1*slot(f.y,-.1,.07,e.y)*(1.-blur):1.),pane,win);
    }
  }
  if(m==9)c=billboard(grid)*tint;
  // Mist lies between the buildings, thicker further off.
  if(air.y>0.)c=mix(c,horizon*1.05,air.y*exp(-max(world.y,0.)/10.)*smoothstep(range*.3,range*1.7,dist)*(.3+.7*smoothstep(.3,.7,fbm(world.xz*.017+2.))));
  float haze=1.-exp(-pow(max(0.,dist-range*.62)/(1000.+range*1.25),1.3));
  c=mix(c,sky(normalize(vec3(-to.x,.035,-to.z))),min(haze,.95));
  pixel=vec4(film(c),1.);
}`;
const backdrop=[`#version 300 es
precision highp float;out vec2 at;
void main(){at=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(at,1.,1.);}`,`#version 300 es
precision highp float;in vec2 at;out vec4 pixel;
uniform vec3 rightAxis,upAxis,back;uniform vec4 lens;
${skySource}
void main(){
  vec3 d=normalize(rightAxis*(at.x-lens.z)/lens.x+upAxis*(at.y-lens.w)/lens.y-back);
  vec3 c=sky(d);
  if(d.y>.01){vec2 p=d.xz/(d.y+.12);float streak=smoothstep(.5,.85,fbm(p*vec2(.55,1.5)+4.));c=mix(c,mix(horizon*1.12,glow+zenith,.35),streak*.4*smoothstep(.01,.2,d.y)*(1.-night*.8));}
  if(air.x>0.&&d.y>0.){
    // Heavy low cloud.
    vec2 p=d.xz/(d.y+.17);float a=fbm(p*.8+3.),b=fbm(p*1.9+a*2.+11.);
    c=mix(c,mix(zenith*.6,horizon*1.2,smoothstep(.3,.72,a*.5+b*.5)),air.x*smoothstep(.05,.2,d.y));
  }
  pixel=vec4(film(c),1.);
}`];
const castSource=[`#version 300 es
in vec3 position;uniform mat4 lightView;${poseSource}
void main(){gl_Position=lightView*vec4(posed(position),1.);}`,`#version 300 es
precision mediump float;void main(){}`];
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
    this.surface=link([vertexSource,surfaceSource]);this.backdrop=link(backdrop);this.caster=link(castSource);
    this.dynamic=gl.createBuffer();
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
    for(const p of all)if(p.page&&!pages.includes(p.page))p.page=null;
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
    // Wheels have buffers of their own, which go when their piece does.
    const spun=new Set(all.filter(p=>p.spin));for(const p of this.spun||[])if(!spun.has(p))this.drop({spin:p.spin});this.spun=spun;
    // Pieces at rest that lie side by side are drawn together.
    for(const page of pages){page.runs=[];page.posed=[]}
    for(const p of all.sort((a,b)=>a.first-b.first)){
      if(p.hidden)continue;
      if(p.pose){p.page.posed.push(p);continue}
      const {runs}=p.page,last=runs.at(-1);if(last&&last[1]===p.first)last[1]+=p.buffer.length;else runs.push([p.first,p.first+p.buffer.length])
    }
  }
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
const C={road:0x475566,path:0xd6d6c8,kerb:0xeceada,park:0x85b956,rail:0x364f62,red:0xe4583b,white:0xfff7e9,yellow:0xffb52d,blue:0x30bbcb,glass:0x357899,water:0x458faa,ink:0x233d53};
const stateColors={changed:0xfa9d2c,retired:0xef8e34,added:0x17cc99,rebuilt:0x0ac59a,deleted:0xea6744};
function colorHex(val){return '#'+val.toString(16).padStart(6,'0')}
function ring(m,x,y,z,w,d,c,s=.26){
  for(let a of [-1,1]){m.box(x+a*w/2,y,z,s,s,d,c);m.box(x,y,z+a*d/2,w,s,s,c)}
}
function interior(m,x,z){
  const y=.3;
  m.box(x,y,z,11.8,.35,10.7,0xb39979,0xf0d4ad);
  for(let j=-4;j<=4;j++)m.rect(x,.665,z+j,11.8,.028,0xc5a077);
  for(let side of [-1,1]){
    m.box(x+side*5.78,.65,z,.28,1.64,10.65,0x81b6bf,0xf8fcf1);
    m.box(x,.65,z+side*5.24,11.8,side>0?.54:2.4,.29,0x6c939f,0xf8fcf1);
  }
  for(let j=-4;j<=4;j+=2)m.box(x+j,.92,z-5.03,1.54,1.73,.17,0x345c78,0xadddef);
  for(let k of [-1,1]){
    m.box(x,.68,z+k*3.14,.2,2.35,4.1,0xdad1b8,0xffffff);
    m.box(x+k*4.15,.68,z,3.5,2.1,.19,0xc6c4ad,0xffffff);
    for(let r of [-1,1]){
      const u=x+k*2.95,v=z+r*2.56;
      m.rect(u,.69,v,3.6,3.8,r===k?0x518790:0xbab8a6);
      for(let a of [-1.13,1.13])m.box(u+a,.72,v,.17,.92,1.3,C.ink);
      m.box(u,1.6,v,2.86,.16,1.55,0xa46746,0xf5ecd1);
      m.box(u,1.77,v-.24,.15,.42,.15,C.ink);
      m.box(u,2.04,v-.24,1.26,.84,.16,C.ink);
      m.box(u,2.12,v-.145,1.12,.67,.04,0x62d9dc);
      m.box(u,1.77,v+.35,.82,.06,.33,C.rail);
      m.drum(u+.92,1.78,v+.22,.13,.26,C.red);
      m.box(u,.96,v+1.32,1.17,.35,1,C.ink);m.box(u,1.3,v+1.8,1.23,1.03,.2,0x2e6d81);
      m.box(u,1.3,v+1.21,.75,.8,.5,k>0?C.red:C.blue);
      m.drum(u,2.06,v+1.19,.34,.55,0xcb8761);m.drum(u,2.52,v+1.19,.38,.22,0x57362e);
      m.drum(x+5*k,.68,z+r*4.5,.36,.6,0xd66939,.5);
      m.drum(x+5*k,1.24,z+r*4.5,.56,1,0x4b9c59,.29);
    }
  }
  ring(m,x,.67,z,12,10.88,C.yellow,.23);
}
function demolition(m,x,z){
  m.rect(x,.29,z,11.7,11.7,0xbb9872);
  for(let i=0;i<15;i++)m.box(x-4.2+(i*37%84)*.1,.29,z-4+i*23%9,1.1,i%3*.44+.46,1.36,[0x9d7e69,0x9ba5a3,0xd99b70][i%3]);
  for(let i=-1;i<=1;i++)m.box(x+i*4,.3,z+5.5,2.8,.55,.4,C.red,C.white);
  const a=x+3,b=z-3;
  for(let side of [-1,1])m.box(a+side*.65,.3,b,.21,12,.42,C.yellow);
  for(let i=0;i<9;i++)m.beam([a-.61,.4+i*1.28,b],[a+.61,1.7+i*1.28,b],.16,C.yellow);
  m.box(a-2,12,b,14,.7,1.1,0xffb52d);m.box(a+.2,11,b+1,1.64,1.57,1.2,C.glass,C.yellow);
  m.box(x-3,5,z-3,.09,7,.09,C.rail);
}
function car(m,x,z,tint){
  if(city.carriage){city.carriage(m,x,z,tint);return}
  m.box(x,.2,z,2.3,.5,1.05,tint);
  m.box(x-.1,.7,z,1.3,.42,.92,C.ink,tint);
  if(tint===city.cabs[0])m.box(x-.1,1.12,z,.4,.14,.26,C.white);
}
// Hull, decks and a widening wake. Heading is an angle on the water.
function boat(m,x,z,k,turn=0,tint=0xd9792f){
  const start=m.n;
  m.box(0,-2.06,0,9*k,k*.95,3*k,tint,C.white);m.tri([4.5*k,-1.15*k,-1.5*k],[4.5*k,-1.15*k,1.5*k],[6.4*k,-1.05*k,0],tint);
  m.tri([4.5*k,-2.06,1.5*k],[6.4*k,-1.05*k,0],[4.5*k,-1.12*k,1.5*k],tint);m.tri([4.5*k,-2.06,-1.5*k],[4.5*k,-1.12*k,-1.5*k],[6.4*k,-1.05*k,0],tint,.8);
  m.box(-.3*k,-2.06+k*.95,0,6.6*k,k*.85,2.4*k,0xe9e4d8,C.white);m.box(-.3*k,-2.06+k*1.1,0,6.7*k,k*.42,2.44*k,0x2f3d48);
  m.box(.7*k,-2.06+k*1.8,0,3*k,k*.7,1.9*k,0xe9e4d8,C.white);m.box(-1.6*k,-2.06+k*1.8,0,.8*k,1.1*k,.8*k,0x33383d);
  if(!Mesh.baked)m.as(MAT.foam,()=>{
    for(let i=0;i<9;i++){
      const a=i/9,b=(i+1)/9,u=-3*k-a*46*k,v=-3*k-b*46*k,p=(1.2+a*5.4)*k,q=(1.2+b*5.4)*k;
      m.panel([u,-1.93,-p],[u,-1.93,p],[v,-1.93,q],[v,-1.93,-q],C.white,1,1,0,1);
      for(let j=m.n-48;j<m.n;j+=8)m.raw[j+6]=(-m.raw[j]-3*k)/(46*k)
    }
  });
  m.turn(start,x,z,turn)
}
