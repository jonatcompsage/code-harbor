'use strict';
// The surfaces of a realistic city under one sun. Every wall, roof, leaf and wave
// is lit by the sun, by the part of the sky it can see, and by what it mirrors.
const {realVertex,realDepth,realSurface,planSource}=(()=>{
  const pose=`
  uniform vec4 spot,shift;uniform vec2 sway;
  vec3 posed(vec3 p){
    vec2 q=p.xz-spot.xy;q=vec2(q.x*spot.z-q.y*spot.w,q.x*spot.w+q.y*spot.z)+spot.xy+shift.xy;
    float y=p.y*shift.z+shift.w;return vec3(q.x+sway.x*y,y,q.y+sway.y*y);
  }`;
  // Green and blue carry the recipe of a wall and the number of its building above
  // the color, as red carries the kind of surface.
  const unpack=`
    kind=floor(color.r/256.+.0005);recipe_=int(floor(color.g/256.+.0005));building_=int(floor(color.b/256.+.0005));
    tint=pow(vec3(color.r-kind*256.,color.g-float(recipe_)*256.,color.b-float(building_)*256.)/255.,vec3(2.2));`;
  const realVertex=`#version 300 es
  precision highp float;
  in vec3 position,color;in vec2 cell;in vec4 hub;in vec3 arm;
  uniform vec3 eye,rightAxis,upAxis,back;uniform vec4 lens;uniform vec2 jitter;uniform float near,clock,moving;invariant gl_Position;
  out vec3 world;out vec2 grid;flat out vec3 tint;flat out float kind;flat out int recipe_,building_;out float dist;${pose}
  void main(){
    vec3 place=position;
    if(hub.w!=0.){
      vec3 r=position-hub.xyz,A=vec3(arm.x,0.,arm.y),B=vec3(0.,arm.z,0.);float a=dot(r,A)/dot(A,A),b=r.y/arm.z,c=cos(hub.w*clock),s=sin(hub.w*clock);
      place+=A*(a*c-b*s-a)+B*(a*s+b*c-b);
    }
    // A wake stays on the water while its boat rides up and down.
    int m=int(mod(floor(color.r/256.+.0005),16.)+.5);vec3 at=posed(place);if(m==12)at.y=-1.95;
    // Only what is averaged may shift by part of a pixel. Water, boats and cars would shake.
    vec2 nudge=moving<-.5||moving<.5&&m!=8&&m!=12&&m!=15?jitter:vec2(0.);vec3 rel=at-eye;float d=-dot(rel,back);
    gl_Position=vec4(dot(rightAxis,rel)*lens.x+d*(lens.z+nudge.x),dot(upAxis,rel)*lens.y+d*(lens.w+nudge.y),1.00002*d-2.*near,d);${unpack}
    world=at;grid=cell;dist=d;
  }`;
  // Depth alone, drawn first. Leaves have holes, so they wait for their own light.
  const realDepth=`#version 300 es
  precision highp float;flat in float kind;out vec4 pixel;
  void main(){if(int(mod(kind,16.)+.5)==10)discard;pixel=vec4(0.);}`;
  // The city from straight above: what color stands at each spot, and how high.
  const planSource=[`#version 300 es
  precision highp float;in vec3 position,color;uniform vec4 planBox;uniform float planTop;flat out vec3 tint;flat out float kind;flat out int recipe_,building_;out float high;${pose}
  void main(){vec3 p=posed(position);high=p.y;gl_Position=vec4((p.xz-planBox.xy)*planBox.zw*2.-1.,1.-2.*(p.y+4.)/(planTop+8.),1.);${unpack}}`,`#version 300 es
  precision highp float;flat in vec3 tint;flat in float kind;in float high;out vec4 pixel;
  void main(){int m=int(mod(kind,16.)+.5);if(m==9||m==12||m==15)discard;pixel=vec4(tint,high);}`];
  const realSurface=(few)=>`#version 300 es
  precision highp float;precision highp sampler2DShadow;precision highp int;
  ${few?'#define FEW':''}
  in vec3 world;in vec2 grid;flat in vec3 tint;flat in float kind;flat in int recipe_,building_;in float dist;out vec4 pixel;
  #define recipe (recipe_>0?recipe_:int(mod(kind,16.)+.5))
  #define building building_
  uniform vec3 eye,sun,sunTone,groundFill,deep,mist;uniform vec4 planBox;uniform vec2 nearTexel,frame;
  uniform float range,clock,wash,lamps,moving,clip,spin,hazeBlue;
  float turn_;uniform mat4 lightView,nearView;uniform sampler2DShadow shade,shadeNear;uniform sampler2D plan,skies,mirrored;
  NOISE
  FACADE
  float taps(sampler2DShadow map,vec3 s,float t,float turn){
    float sum=0.;
    #ifdef FEW
    for(int i=0;i<4;i++)sum+=texture(map,vec3(s.xy+(vec2(i%2,i/2)-.5)*t*1.6,s.z));return sum*.25;
    #else
    float c=cos(turn),d=sin(turn);
    for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 o=(vec2(i,j)-1.5)*1.15;sum+=texture(map,vec3(s.xy+vec2(o.x*c-o.y*d,o.x*d+o.y*c)*t,s.z));}
    return sum*.0625;
    #endif
  }
  float sunlit(vec3 p,vec3 n){
    vec3 s=(nearView*vec4(p+n*nearTexel.x*2.2,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5);
    if(max(e.x,e.y)<.49&&s.z<1.)return smoothstep(.03,.97,taps(shadeNear,vec3(s.xy,s.z-.0004),1./float(textureSize(shadeNear,0).x),turn_));
    s=(lightView*vec4(p+n*nearTexel.y*2.2,1.)).xyz*.5+.5;
    if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;
    return smoothstep(.03,.97,taps(shade,vec3(s.xy,s.z-.0005),1./float(textureSize(shade,0).x),turn_));
  }
  vec2 onPlan(vec2 p){return (p-planBox.xy)*planBox.zw;}
  float inPlan(vec2 u){vec2 e=abs(u-.5);return smoothstep(.5,.47,max(e.x,e.y));}
  // How much of the sky a spot can see over the roofs around it.
  float openness(vec3 p,vec3 n){
    vec2 u=onPlan(p.xz);float in_=inPlan(u);if(in_<=0.)return .9;
    float texel=float(textureSize(plan,0).x)*planBox.z,hid=0.,all=0.;
    #ifdef FEW
    const int rings=2,ways=4;
    #else
    const int rings=4,ways=6;
    #endif
    for(int k=0;k<rings;k++){
      float r=rings==2?(k==0?4.:14.):1.4*pow(2.5,float(k)),lod=log2(max(r*.55*texel,1.));
      for(int i=0;i<ways;i++){
        float a=(float(i)+float(k)*.5)*6.2831853/float(ways)+turn_*2.4;vec2 d=vec2(cos(a),sin(a));
        float w=mix(.55,1.,clamp(dot(d,n.xz)+.3,0.,1.))*step(-.35,dot(d,n.xz)),up=textureLod(plan,onPlan(p.xz+n.xz*min(r*.4,1.6)+d*r),lod).a-p.y-.15;
        float h=max(up,0.)/r;hid+=w*h/sqrt(1.+h*h);all+=w;
      }
    }
    return mix(.9,clamp(1.-hid/max(all,.01)*(n.y>.6?1.5:1.3),.1,1.),in_);
  }
  vec3 skyIn(vec3 d,float lod){return textureLod(skies,skyAt(d),lod).rgb;}
  vec3 ambient(vec3 n,float open){
    vec3 up=skyIn(normalize(n*vec3(1.,.6,1.)+vec3(0.,.45,0.)),5.);
    return up*(.52+.48*n.y)*open*1.15+groundFill*(.62-.4*n.y)*(.35+.65*open);
  }
  // What a ray meets: another building, lit from where the ray comes, or the sky.
  vec3 seenAlong(vec3 p,vec3 r,float lod){
    vec3 far=skyIn(vec3(r.x,max(r.y,.004),r.z),lod);
    #ifdef FEW
    return far;
    #else
    float t=1.1,step_=1.35;if(r.y>.75)return far;
    for(int i=0;i<15;i++){
      vec3 q=p+r*t;vec2 u=onPlan(q.xz);vec2 e=abs(u-.5);if(max(e.x,e.y)>.5||q.y>90.)break;
      vec4 c=textureLod(plan,u,i<5?0.:float(i)*.16);
      if(q.y<c.a-.25){
        vec3 w=-normalize(vec3(r.x,0.,r.z)+1e-4);float f=max(dot(w,sun),0.);
        float l=f>0.?texture(shade,((lightView*vec4(q-r*step_*t*.12+w*1.2,1.)).xyz*.5+.5)-vec3(0.,0.,.002)):0.;
        vec3 b=mix(c.rgb,vec3(.2,.19,.18),.35),lit=b*(sunTone*f*l*.8+ambient(w,clamp(.25+q.y*.022,.2,.8)));
        // Floors, seen from far off.
        lit*=.78+.3*step(.45,fract(q.y*.95));
        return mix(lit,far,smoothstep(90.,260.,t)*.6);
      }
      if(q.y<-1.9)return mix(deep*2.,far,.25);
      t*=step_;
    }
    return far;
    #endif
  }
  float shine(vec3 n,vec3 to,float rough){vec3 h=normalize(sun+to);float a=rough*rough,c=max(dot(n,h),0.),d=c*c*(a*a-1.)+1.;return a*a/(d*d*3.14159+1e-5)*.25;}
  vec3 hazed(vec3 c,vec3 to){
    float d=max(0.,dist-range*.3),thin=mix(1.,.62,smoothstep(0.,70.,world.y)),f=1.-exp(-pow(d/(1150.+range*1.9),1.2)*thin);
    vec3 air=mix(skyIn(normalize(vec3(-to.x,.03,-to.z)),3.),mist,hazeBlue);
    return mix(c,air,min(f,.97));
  }
  WATER
  void main(){
    int m=int(mod(kind,16.)+.5);turn_=moving<-.5||moving<.5&&m!=8&&m!=12&&m!=15?spin:.4;if(clip>.5&&(world.y<-1.9||m==8||m==12||m==15))discard;
    int state=int(kind/16.+.01);vec3 to=normalize(eye-world);
    if(m==9&&state<4){
      if(state==0){pixel=vec4(hazed(tint*(1.15+lamps*2.2),to),1.-moving);return;}
      float r=length(grid),a=smoothstep(1.,.1,r+(fbm(grid*1.9+world.xz*.013)-.5)*.9)*.5;pixel=vec4(mix(mist,skyIn(vec3(0,1,0),5.),.4)*a,a);return;
    }
    vec3 n=normalize(cross(dFdx(world),dFdy(world)));if(dot(n,to)<0.)n=-n;
    if(m==8||m==12||m==15){pixel=vec4(hazed(waterOf(m,to),to),moving<0.?1.:0.);return;}
    float open=openness(world,n),face=dot(n,sun),sunny=face>0.?sunlit(world,n):0.;vec3 c,base=tint;
    vec3 amb=ambient(n,open);float px=max(length(dFdx(world)),length(dFdy(world)));
    if(m>=1&&m<=6){
      Wall w=wallOf(n,to);
      float h=hash(w.id+vec2(float(building)*.37,float(building%61))),h2=fract(h*17.3),h3=fract(h*41.7);vec4 mo=row(6);
      vec3 stone=w.tint*(sunTone*max(face,0.)*sunny*w.sunny+amb*w.hollow);
      if(w.metal>0.||w.rough<.6)stone+=mix(vec3(.04),w.tint,w.metal)*(skyIn(reflect(-to,n),w.rough*6.)*open*.6+sunTone*shine(n,to,max(w.rough,.2))*max(face,0.)*sunny*w.sunny);
      // Glass: the room, a blind, and a mirror that is a little bent in every pane.
      vec3 bent=normalize(n+(w.along*(h-.5)+w.up*(h2-.5)*.7)*w.tilt*2.*(1.-w.far)),ray=reflect(-to,bent);
      float fresnel=w.mirror+(1.-w.mirror)*pow(1.-max(dot(bent,to),0.),5.);
      vec3 room=w.pane*.5;
      #ifndef FEW
      if(w.far<.9)room=mix(roomOf(w,to,n,h)*(w.pane*2.2+.03),room,w.far);
      #endif
      vec3 inside=room*(amb*.55+sunTone*max(face,0.)*sunny*w.sunny*.14);
      float blind=step(1.-mo.y,h2)*smoothstep(1.-h3*.95-.01,1.-h3*.95+.01,w.in_.y);blind=mix(blind,mo.y*.45,w.far);
      inside=mix(inside,vec3(.55,.52,.46)*(amb*.6+sunTone*max(face,0.)*sunny*w.sunny*.5),blind*(1.-w.mirror)*.8);
      float on=mix(step(1.-mo.x*(1.+lamps*5.),h3),mo.x*(1.+lamps*3.),w.far);
      if(state==0||state==3)inside+=mix(vec3(1.,.62,.3),vec3(.85,.9,1.),step(.7,h2))*on*(.28+lamps*1.1)*(w.far>.5?1.:.6+.5*w.in_.y)*(1.-w.mirror);
      if(w.shop>.5)inside+=vec3(1.,.72,.42)*(.18+lamps*1.1)*step(.25,h);
      vec3 glass=inside*(1.-fresnel)+seenAlong(world+n*.25,ray,w.far*2.2+.3)*fresnel*mix(vec3(1.),w.pane*2.+.35,min(w.mirror*1.6,.75));
      glass+=sunTone*shine(bent,to,.07)*sunny*fresnel*.5*step(0.,face);
      if(state==1)glass=vec3(1.5,.78,.12)*(.8+.5*h)+glass*.25;
      if(state==2)glass=glass*.25+vec3(.004,.006,.012);
      if(state==3)glass=glass*.5+vec3(.02,.035,.05);
      c=mix(stone,glass,w.glass);
    }else{
      float rough=.85,metal=0.,sss=0.;
      if(m==0&&recipe_==0){base*=.9+.2*noise(world.xz*2.3+world.y*1.7);rough=.6;}
      if(m==0&&recipe_>0&&recipe_<5){
        // Paint under lacquer, glass, steel and rubber.
        float f0=recipe_==3?.55:recipe_==4?.02:.045,fr=f0+(1.-f0)*pow(1.-max(dot(n,to),0.),5.);if(recipe_==4)fr*=.3;vec3 r=reflect(-to,n);
        vec3 body=base*(recipe_==2?.35:1.)*(sunTone*max(face,0.)*sunny+amb);
        c=mix(body,recipe_<3?seenAlong(world+n*.1,normalize(r),1.2):skyIn(r,3.)*open,fr)+sunTone*shine(n,to,recipe_==4?.6:.16)*max(face,0.)*sunny*(recipe_==4?.05:.35);
        pixel=vec4(hazed(c,to),1.-max(moving,0.));return;
      }
      if(m==7){float a=fbm(world.xz*.55+float(building%41)),b=noise(world.xz*6.);base*=.72+.5*a+.12*(b-.5)*(1.-smoothstep(.05,.3,px));base=mix(base,base*.6,smoothstep(.62,.7,fbm(world.xz*.9+40.))*.5);}
      if(m==10){
        // Leaves: clumps that catch light one by one, and glow with the sun behind them.
        vec3 q=world*3.4;float a=noise(q.xz+q.y*1.3),b=noise(q.zy*1.9+q.x);
        if(dot(grid,grid)>1e-5){
          // Clumps are round, and their outline breaks up into leaves.
          vec3 soft=normalize(vec3(grid.x,sign(n.y+.15)*sqrt(max(0.,1.-dot(grid,grid))),grid.y));float rim=abs(dot(soft,to));
          float leaf=noise(world.xz*13.+world.y*11.)*.5+noise(world.zy*29.+world.x*23.)*.5,cut=smoothstep(.3,.06,px);
          if(leaf>mix(.95,.36+rim*.42,cut))discard;
          vec3 turned=vec3(noise(world.zy*31.)-.5,noise(world.xz*33.)-.5,noise(world.xy*29.)-.5);
          n=normalize(mix(n,soft,.85)+turned*2.1*cut);base*=mix(1.,.6+.9*noise(world.xz*37.+world.y*19.),cut);
        }
vec3 k=vec3(a-.5,(b-.5)*.8,noise(q.xy*1.7+q.z)-.5);
        n=normalize(n+k*1.9*(1.-smoothstep(.25,1.2,px)));face=dot(n,sun);base*=.5+1.*a*b*1.6;open*=.55+.45*smoothstep(.1,.6,b);amb=ambient(n,open);sss=.35*pow(max(dot(-to,sun),0.),2.)+.12;
      }
      if(m==11){
        float a=fbm(world.xz*.5),b=noise(world.xz*9.),near_=1.-smoothstep(.03,.2,px);
        if(tint.g>tint.r*1.12){
          // Grass: patches of different green, worn spots and blades up close.
          float p=fbm(world.xz*.16+9.),blade=noise(world.xz*vec2(31.,27.));base*=.55+.75*a+.35*(p-.5)+.3*(blade-.5)*near_;base=mix(base,vec3(.16,.125,.06),smoothstep(.64,.8,fbm(world.xz*.23+31.))*.6);
        }else if(dot(tint,vec3(.333))<.05){
          // Asphalt: patches, tar lines and a polish where wheels run.
          float crack=smoothstep(.02,.0,abs(noise(world.xz*.9+a*1.4)-.5))*near_;base*=.72+.5*a+.22*(noise(world.xz*23.)-.5)*near_;base=mix(base,base*.55,step(.78,hash(floor(world.xz*.21)))*.35);base*=1.-.45*crack;rough=.62;
        }else{vec2 f=abs(fract(world.xz*.72)-.5);base*=.78+.34*a+.16*(b-.5)*near_;base*=1.-.16*near_*max(smoothstep(.485,.495,f.x),smoothstep(.485,.495,f.y));}
      }
      c=base*(sunTone*max(face,0.)*sunny+amb)+base*sunTone*sss*sunny*vec3(1.2,1.,.4);
      if(rough<.7)c+=(skyIn(reflect(-to,n),4.)*.035*open+sunTone*shine(n,to,rough)*max(face,0.)*sunny*.04);
      if(m==11&&grid.y>.5)c+=vec3(1.,.5,.16)*lamps*.3*exp(-pow((fract(grid.x)-.5)*5.,2.)-pow(1.-abs(grid.y-2.),2.)*2.2);
      if(m==13)c=mix(c,tint*(.55+lamps*1.3),.25+.75*lamps);
      if(m==14)c=mix(c,tint*3.2+.04,.25+.75*lamps);
    }
    pixel=vec4(hazed(c,to),1.-max(moving,0.));
  }`.replace('NOISE',noiseSource).replace('FACADE',facadeSource).replace('WATER',waterSource);
  return {realVertex,realDepth,realSurface,planSource}
})();
