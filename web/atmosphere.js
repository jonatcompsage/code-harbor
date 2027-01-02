'use strict';
// The air of a realistic city: its sky, the haze between buildings, and what a
// camera does with the light. Skies are drawn once into a small map, so walls,
// windows and water can look up what is above them.
const {noiseSource,skySheet,skyBack,bloomDown,bloomUp,finish}=(()=>{
  const noiseSource=`
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.27+noise(p*4.3+19.)*.15+noise(p*8.9+31.)*.08;}
  // The sky map is finest near the horizon, where most of what is seen lies.
  vec2 skyAt(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,.5+.5*sign(d.y)*sqrt(asin(clamp(abs(d.y),0.,1.))*.63661977));}
  `;
  const heavens=`
  uniform vec3 sun,skyNear,skyFar,skyBand,skyMid,skyTop,sunGlow,cloudLit,cloudDark,mist,skyMix;
  float veil(vec2 p){vec2 w=vec2(fbm(p*.55+3.1),fbm(p*.55+8.7));return fbm(p*vec2(.62,1.15)+w*1.7);}
  // skyMix: how much cloud, how bright the sun itself is, and stars.
  vec3 heavens(vec3 d,bool whole){
    float y=max(d.y,0.),toward=.5+.5*dot(normalize(d.xz+1e-5),normalize(sun.xz)),s=max(dot(d,sun),0.);
    vec3 c=mix(mix(skyFar,skyNear,toward*toward),skyBand,smoothstep(0.,.15,y));
    c=mix(c,skyMid,smoothstep(.06,.4,y));c=mix(c,skyTop,smoothstep(.22,1.,y));
    c+=sunGlow*(pow(s,5.)*.22+pow(s,40.)*.5+(whole?pow(s,1800.)*40.*skyMix.y:0.));
    if(y>.004&&skyMix.x>0.){
      vec2 p=d.xz/(y+.1)*.5;float a=veil(p),b=veil(p+normalize(sun.xz)*.16),thick=smoothstep(.46,.76,a);
      vec3 lit=mix(cloudDark,cloudLit*(.75+.5*toward),clamp(.45+(a-b)*5.,0.,1.));
      c=mix(c,lit,thick*skyMix.x*smoothstep(.004,.1,y));
      // Thin streaks higher up.
      float high=smoothstep(.5,.85,fbm(p*vec2(.35,2.3)+21.));c=mix(c,cloudLit,high*.28*skyMix.x*smoothstep(.1,.3,y));
    }
    if(skyMix.z>0.&&whole){vec2 g=d.xz/(d.y+.4)*190.;float h=hash(floor(g));c+=vec3(.8,.9,1.)*skyMix.z*step(.9965,h)*smoothstep(.5,.1,length(fract(g)-.5))*smoothstep(.06,.4,y);}
    return mix(c,mist,smoothstep(.0,-.06,d.y));
  }`;
  const wide=`#version 300 es
  precision highp float;out vec2 at;
  void main(){at=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(at,1.,1.);}`;
  const skySheet=[wide,`#version 300 es
  precision highp float;in vec2 at;out vec4 pixel;${noiseSource}${heavens}
  void main(){
    float a=at.x*3.14159265,v=at.y,y=sin(sign(v)*v*v*1.57079633),r=sqrt(max(0.,1.-y*y));
    pixel=vec4(heavens(vec3(cos(a)*r,y,sin(a)*r),false),1.);
  }`];
  const skyBack=[wide,`#version 300 es
  precision highp float;in vec2 at;out vec4 pixel;uniform vec3 rightAxis,upAxis,back;uniform vec4 lens;${noiseSource}${heavens}
  void main(){pixel=vec4(heavens(normalize(rightAxis*(at.x-lens.z)/lens.x+upAxis*(at.y-lens.w)/lens.y-back),true),1.);}`];
  const bloomDown=[wide,`#version 300 es
  precision highp float;in vec2 at;out vec4 pixel;uniform sampler2D from;
  void main(){
    vec2 u=at*.5+.5,t=1./vec2(textureSize(from,0));vec3 c=texture(from,u).rgb*.25;
    for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.);c+=texture(from,u+o*t).rgb*.125+texture(from,u+o*t*1.9).rgb*.0625;}
    pixel=vec4(min(c,vec3(24.)),1.);
  }`];
  const bloomUp=[wide,`#version 300 es
  precision highp float;in vec2 at;out vec4 pixel;uniform sampler2D from;uniform float part;
  void main(){
    vec2 u=at*.5+.5,t=1.2/vec2(textureSize(from,0));vec3 c=texture(from,u).rgb*.25;
    for(int i=0;i<4;i++){float s=i%2==0?-1.:1.;vec2 o=i<2?vec2(s,0):vec2(0,s);c+=texture(from,u+o*t).rgb*.125;}
    for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.);c+=texture(from,u+o*t).rgb*.0625;}
    pixel=vec4(c*part,part);
  }`];
  // Light to picture: glare, exposure, a film curve with cool shadows, and a little grain.
  const finish=[wide,`#version 300 es
  precision highp float;in vec2 at;out vec4 pixel;uniform sampler2D from,glare;uniform vec3 develop,shadows;uniform vec2 size;${noiseSource}
  void main(){
    vec2 u=at*.5+.5;vec3 c=mix(texture(from,u).rgb,texture(glare,u).rgb,develop.y);
    c*=develop.x*(1.-.2*pow(length(at*vec2(.62,.6)),3.));
    vec3 x=c*vec3(.97,1.,1.03);
    x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=clamp(x,0.,1.);
    float l=dot(x,vec3(.25,.6,.15));x=mix(vec3(l),x,develop.z);
    x+=shadows*pow(1.-l,4.);
    x=pow(clamp(x,0.,1.),vec3(.4545));
    x+=(hash(u*size+.5)-.5)*.012;
    pixel=vec4(x,1.);
  }`];
  return {noiseSource,skySheet,skyBack,bloomDown,bloomUp,finish};
})();
