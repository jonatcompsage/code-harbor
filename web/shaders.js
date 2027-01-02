'use strict';
const {vertexSource,surfaceSource,backdrop,castSource}=(()=>{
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
  return {vertexSource,surfaceSource,backdrop,castSource};
})();
