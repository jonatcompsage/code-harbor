'use strict';
// The harbor of a realistic city. Waves of several sizes run slowly with the wind, and
// each one bends the mirror image of the skyline, the bridges and the boats, which
// is drawn apart from below the water line. The water is calm and its mirror image
// faint and soft, so that it never draws the eye away from the city.
const waterSource=`
  uniform vec3 wind;uniform vec2 pane;
  // The slope of the water: long swell, wind waves and ripples that fade with distance.
  vec2 slopeAt(vec2 p,float t,float px){
    vec2 w=wind.xy,v=vec2(-w.y,w.x),q=vec2(dot(p,w),dot(p,v)),s=vec2(0.);float amp=1.;
    vec2 warp=vec2(noise(q*.06+t*.02),noise(q*.06+40.))*5.;
    for(int i=0;i<5;i++){
      float k=.34*pow(2.05,float(i)),keep=1.-smoothstep(.05,.28,px*k);if(keep<=0.)break;
      vec2 a=(q+warp*(1.-float(i)*.15))*vec2(k,k*.42)+vec2(-t*(.42+.13*float(i)),float(i)*13.1),e=vec2(.11,0.);
      float h=noise(a),hx=noise(a+e.xy),hy=noise(a+e.yx);s+=vec2(hx-h,(hy-h)*.55)/.11*amp*keep*.062;amp*=.84;
    }
    return (s.x*w+s.y*v)*wind.z;
  }
  vec3 waterOf(int m,vec3 to){
    vec2 p=world.xz;float px=max(length(dFdx(p)),length(dFdy(p))),t=clock;
    // Gusts ruffle some places and leave others smooth.
    float gust=.45+.9*smoothstep(.3,.7,fbm(p*.006+vec2(t*.003,0.)));
    vec2 s=slopeAt(p,t,px)*gust;float lost=smoothstep(.15,1.6,px);
    vec3 n=normalize(vec3(-s.x,1.,-s.y)),flat_=vec3(0.,1.,0.);
    float see=max(dot(n,to),.02),f=.02+.98*pow(1.-see,5.);f=mix(f,.02+.98*pow(1.-max(to.y,.02),5.)*.72,lost*.8);
    vec3 r=reflect(-to,n);r.y=abs(r.y)+.02+lost*.1;r=normalize(r);
    vec3 up=skyIn(r,2.5+lost*2.);
    // The mirror image is drawn from the same place on the screen, and the slope moves it.
    vec2 uv=gl_FragCoord.xy/pane+vec2(s.x*frame.x+s.y*frame.y,-length(s)*.55-abs(s.y)*.2)*min(1.,14./max(dist,6.))*vec2(.2,.8);
    vec4 image=vec4(0.);float tall=(.005+.02*min(length(s),1.))*min(1.,40./max(dist,20.)+.25);for(int i=0;i<6;i++)image+=textureLod(mirrored,clamp(uv+vec2(0.,(float(i)-2.5+fract(turn_*.191)-.5)*tall),.002,.998),1.6+lost)/6.;up=mix(up,image.rgb/max(image.a,.001),.5*image.a*smoothstep(1.,.9,abs(uv.x-.5)*2.));
    float lit=sunlit(world,flat_);
    vec3 body=deep*(.75+.5*fbm(p*.012+3.))*(.5+.5*lit)*(1.+.8*lamps*0.);
    // Light through the thin crest of a wave.
    body+=deep*vec3(.6,1.5,1.3)*clamp(s.x*sun.x+s.y*sun.z,0.,1.)*lit;
    // A dull mirror, also from low down.
    f*=.8/(1.+f*1.1);vec3 c=mix(body,up,f);
    vec3 h=normalize(sun+to);float a=mix(.012,.035,lost)+.004*gust,d=max(dot(n,h),0.);c+=sunTone*min(exp((d*d-1.)/(a*d*d+1e-4))/(a*9.),5.)*f*lit*.35;
    if(m==12){
      // Foam breaks into threads as it gets older. Across the wake the water slopes.
      float age=clamp(grid.x,0.,1.),side=abs(grid.y-.5)*2.,cells=fbm(p*vec2(1.7,1.9)+t*vec2(.2,-.13)),fine=noise(p*6.5-t*.3),thread=abs(noise(p*1.1+cells*2.)-.5)*2.;
      // White water behind the screws, and the two arms of the bow wave on either side.
      float core=smoothstep(.4+age*.4,.84+age*.3,cells*.72+fine*.28+(1.-age)*.24)*smoothstep(.62,.18,side+(cells-.5)*.5),web=smoothstep(.3,.02,thread)*(1.-age)*.5*smoothstep(.85,.3,side);
      float arm=smoothstep(.15,0.,abs(side-.76+(cells-.5)*.3))*pow(1.-age,1.6)*(.25+.9*cells)*(.55+.6*fine),foam=clamp(max(max(core,web),arm)*pow(1.-age,.9)*1.2,0.,1.)*smoothstep(1.,.8,side)*wash;
      c=mix(c,vec3(.82,.86,.88)*(sunTone*.24*lit*max(sun.y,.2)*2.+ambient(flat_,1.)),foam*.92);
    }
    if(m==15)c+=tint*lamps*.35*pow(clamp(1.-grid.x,0.,1.),2.)*(.45+.9*smoothstep(.25,.8,fbm(p*.6+3.)));
    return c;
  }`;
