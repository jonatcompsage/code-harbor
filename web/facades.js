'use strict';
// How the walls of a realistic city look. A recipe is one row of a small table on
// the graphics card: the size of a bay and a floor, the window in it, how deep it
// sits, its bars, and the stone, brick or metal around it. A wall holds the number
// of its recipe and of its building, and the card works out the rest for each pixel.
// Without that drawing path, `mat` picks one of the six plain window patterns.
const {recipes,recipeOf,facadeSource}=(()=>{
  const texels=8,rows=4096,wide=texels*4;
  const recipes={texels,rows,data:new Float32Array(rows*wide),count:1,fresh:true,known:new Map()};
  const light=c=>[c>>16,c>>8&255,c&255].map(v=>Math.pow(v/255,2.2)),round=v=>Math.round(v*1000)/1000;
  const openings={hole:0,strip:1,band:2,curtain:3},skins={smooth:0,brick:1,stone:2,panel:3,metal:4,siding:5,tile:6};
  const plain={open:'hole',w:.5,h:.56,sill:.24,deep:.16,across:1,up:2,glass:0x1c2833,mirror:.06,tilt:.012,span:0x777777,spanned:0,frame:0x3a3d40,bar:.05,skin:'smooth',rough:.85,metal:0,wear:.4,lit:.1,blinds:.35,group:0,pier:.2,band:0,bandTint:0xbbb4a4,arch:0,shop:1};
  function write(at,o){
    const q={...plain,...o};
    recipes.data.set([q.w,q.h,q.sill,q.deep, openings[q.open],q.across,q.up,q.bar, ...light(q.glass),q.mirror, ...light(q.span),q.spanned, ...light(q.frame),q.tilt,
      skins[q.skin],q.rough,q.metal,q.wear, q.lit,q.blinds,q.group,q.pier, ...light(q.bandTint),q.band+(q.arch?100:0)+(q.shop?0:200)].map(round),at*wide);recipes.fresh=true
  }
  // The number of a recipe. The same choices share one.
  function recipeOf(o){
    const key=JSON.stringify(Object.entries(o).sort((a,b)=>a[0]<b[0]?-1:1).map(([k,v])=>[k,typeof v==='number'&&v<100?round(v):v]));
    let at=recipes.known.get(key);
    if(!at){
      // With no room left, a wall gets the plain windows of its kind.
      if(recipes.count>=rows)return 0;
      at=recipes.count++;write(at,o);recipes.known.set(key,at)
    }
    return at
  }
  // Rows 1 to 6 stand for the plain patterns, for parts that have no recipe.
  for(const o of [{w:.5,h:.56,sill:.24,skin:'brick'},{open:'strip',w:.56,h:.62,sill:.3,span:0x6b6a66,spanned:1,skin:'stone'},{open:'curtain',w:.94,h:.8,sill:.1,deep:.03,glass:0x35505f,mirror:.3,bar:.035,up:1,span:0x3c5564},
    {open:'strip',w:.66,h:.72,sill:.2,glass:0x2a2a2c,mirror:.2,across:1,up:1,span:0x332a22,spanned:1,skin:'metal',rough:.45,metal:.6},{open:'band',w:1,h:.5,sill:.32,across:2,up:1,glass:0x23323c,mirror:.14},{w:.74,h:.7,sill:.14,across:3,up:3,deep:.2,skin:'brick'}])recipeOf(o);
  const facadeSource=`
  uniform sampler2D recipes;
  vec4 row(int k){return texelFetch(recipes,ivec2(k,recipe),0);}
  float slot(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)-smoothstep(b-e,b+e,x);}
  struct Wall{vec3 tint,pane,frame;float glass,sunny,hollow,rough,metal,mirror,tilt,shop;vec2 id,in_;vec3 along,up;float far;};
  // Courses of brick or stone, panel joints, streaks under ledges and uneven age.
  vec3 skinOf(vec3 c,int skin,vec2 p,float wear,float px){
    float grown=noise(p*.35+float(building%97)),fine=noise(p*3.1);
    c*=1.+wear*(.34*(grown-.5)+.16*(fine-.5));
    c*=1.-wear*.26*smoothstep(.5,.95,noise(vec2(p.x*4.3,p.y*.16+float(building%31))));
    float close=1.-smoothstep(.02,.07,px);
    if(skin==1&&close>0.){vec2 b=p*vec2(5.2,15.);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float h=hash(floor(b)+float(building%53));
      c*=mix(1.,(.8+.42*h)*(1.-.35*max(smoothstep(.1,.02,f.y),smoothstep(.06,.01,f.x))),close);}
    else if(skin==2){vec2 b=p*vec2(.9,1.8);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float near=1.-smoothstep(.06,.25,px);
      c*=mix(1.,(.92+.16*hash(floor(b)+float(building%53)))*(1.-.2*max(smoothstep(.465,.49,f.x),smoothstep(.45,.49,f.y))),near);}
    else if(skin==3){vec2 f=abs(fract(p*vec2(.5,.5))-.5);c*=1.-.22*(1.-smoothstep(.06,.3,px))*max(smoothstep(.485,.495,f.x),smoothstep(.485,.495,f.y));}
    else if(skin==5){float f=fract(p.y*5.5);c*=1.-.3*(1.-smoothstep(.03,.12,px))*smoothstep(.2,.0,f);}
    else if(skin==6&&close>0.){vec2 f=abs(fract(p*6.)-.5);c*=1.-.25*close*max(smoothstep(.42,.48,f.x),smoothstep(.42,.48,f.y));}
    return c;
  }
  Wall wallOf(vec3 n,vec3 to){
    vec4 a=row(0),b=row(1),g=row(2),s=row(3),fr=row(4),sk=row(5),mo=row(6),ba=row(7);
    vec3 dx=dFdx(world),dy=dFdy(world);vec2 ux=dFdx(grid),uy=dFdy(grid);float det=ux.x*uy.y-uy.x*ux.y;
    vec3 T=(dx*uy.y-dy*ux.y)/det,B=(-dx*uy.x+dy*ux.x)/det;
    if(abs(det)<1e-9){T=vec3(1,0,0);B=vec3(0,1,0);}
    float W=clamp(length(T),.1,9.),H=clamp(length(B),.1,9.);vec3 t=normalize(T),u=normalize(B);
    Wall o;o.along=t;o.up=u;o.rough=sk.y;o.metal=sk.z;o.mirror=g.a;o.tilt=fr.a;o.pane=g.rgb;o.frame=fr.rgb;o.sunny=1.;o.hollow=1.;o.shop=0.;
    vec2 w=max(abs(ux)+abs(uy),vec2(.0015)),e=w*.6;float px=max(length(dx),length(dy));
    o.far=smoothstep(.3,.85,max(w.x,w.y));
    vec2 p=vec2(grid.x*W,grid.y*H);int kind=int(b.x+.5);bool arched=mod(ba.a,200.)>=100.,shops=ba.a<200.,street=grid.y<1.&&shops;
    float w0=a.x,h0=a.y,sill=a.z,deep=a.w,bands=mod(ba.a,100.);
    vec3 c=skinOf(tint,int(sk.x+.5),p,sk.w,px);
    if(bands>0.){float k=mod(floor(grid.y),bands);if(grid.y>1.&&k<1.)c=mix(c,ba.rgb,slot(fract(grid.y),-.1,.16,e.y));}
    float pier=0.;
    if(mo.z>0.){float q=abs(fract(grid.x/mo.z+.5)-.5)*mo.z;pier=1.-smoothstep(mo.w-e.x,mo.w+e.x,q);}
    if(street){kind=0;w0=.86;h0=.72;sill=.04;deep=.12;pier=0.;o.shop=1.;arched=false;o.mirror=.06;o.pane=vec3(.012,.014,.016);}
    vec4 R=vec4(.5-w0*.5,sill,.5+w0*.5,sill+h0);
    float facing=max(dot(to,n),.07),sunward=dot(sun,n);
    vec2 slide=clamp(-vec2(dot(to,t)/W,dot(to,u)/H)*deep/facing,-1.2,1.2),beam=vec2(dot(sun,t)/W,dot(sun,u)/H)*deep/max(sunward,.1);
    bool tall=kind==1||kind==3,long_=kind==2||kind==3;
    vec2 f=fract(grid),q=grid+slide;
    float in0x=long_?1.:slot(f.x,R.x,R.z,e.x),in0y=tall?1.:slot(f.y,R.y,R.w,e.y);
    vec2 r=f+slide;// The same opening, seen at the depth of the glass.
    float in1x=long_?1.:slot(r.x,R.x,R.z,e.x),in1y=tall?1.:slot(r.y,R.y,R.w,e.y);
    if(arched){float v=abs(f.x-.5)/(w0*.5),top=R.w-w0*W/H*.5*(1.-sqrt(max(0.,1.-v*v)));in0y*=1.-smoothstep(top-e.y,top+e.y,f.y);}
    o.id=long_?floor(q):vec2(floor(grid.x),tall?floor(q.y):floor(grid.y));
    vec2 z=vec2(long_?fract(q.x):r.x,tall?fract(q.y):r.y);
    float open=in0x*in0y*(1.-pier),seen=in1x*in1y,pane=slot(z.y,sill,sill+h0,e.y)*(long_?slot(z.x,.5-w0*.5,.5+w0*.5,e.x):1.);
    o.in_=(z-R.xy)/max(R.zw-R.xy,vec2(.01));
    // Bars, and the panel between two floors.
    vec2 bars=vec2(b.y,b.z),m=abs(fract(o.in_*bars+.5)-.5)/bars*vec2(w0*W,h0*H);if(street)m.y=9.;
    float thin=b.w*.5,line=1.-smoothstep(thin,thin+px*.9,min(m.x,m.y));
    line=mix(line,min(1.,b.w*(bars.x/(w0*W)+bars.y/(h0*H))*.9),smoothstep(.25,1.2,px/max(b.w,.02)*.25));
    vec2 lit=z+beam;float shade=1.;
    if(!long_)shade*=slot(r.x+beam.x,R.x,R.z,.03+e.x);if(!tall)shade*=slot(r.y+beam.y,R.y,R.w,.03+e.y);
    float glass=open*seen*pane,reveal=open*(1.-seen),panel=open*seen*(1.-pane);
    vec3 spandrel=mix(tint,s.rgb,s.a);
    vec3 col=mix(c,c*.72,reveal);col=mix(col,spandrel,panel);col=mix(col,fr.rgb,glass*line);glass*=1.-line;
    o.sunny=mix(1.,shade,open);o.hollow=mix(1.,.62,open);
    // Ledges: the sill catches light, and the wall under it is a little darker.
    if(!tall&&kind!=3){float under=slot(f.y,sill-.1,sill-.015,e.y)*slot(f.x,R.x-.06,R.z+.06,e.x);col=mix(col,c*1.16,under*(1.-o.far)*step(deep,.5)*step(.08,deep));}
    // From far away all of it runs together.
    float area=(long_?w0:w0)*(h0)*(1.-(mo.z>0.?min(1.,2.*mo.w/mo.z):0.)),spanArea=tall?w0*(1.-h0):0.;
    vec2 cut=clamp(1.-abs(beam)/vec2(long_?9.:w0,tall?9.:h0),0.,1.);
    vec3 mean=mix(c,spandrel,spanArea/max(1.-area,.05));
    o.glass=mix(glass,area*.93,o.far);o.tint=mix(col,mean,o.far);o.sunny=mix(o.sunny,mix(1.,cut.x*cut.y,area+spanArea),o.far);o.hollow=mix(o.hollow,mix(1.,.72,area+spanArea),o.far);
    if(street)o.far=max(o.far,.0);
    return o;
  }
  // A room behind the glass: floor, ceiling, side and back walls.
  vec3 roomOf(Wall o,vec3 to,vec3 n,float h){
    vec3 d=vec3(-dot(to,o.along),-dot(to,o.up),max(dot(to,n),.05)/2.6),p=vec3(clamp(o.in_,0.,1.),0.);
    vec3 k=(step(0.,d)-p)/(d+1e-5*sign(d+1e-9));k.z=(1.)/d.z;float t=min(k.x,min(k.y,k.z));vec3 q=p+d*t;
    vec3 wall=mix(vec3(.5,.44,.36),vec3(.38,.42,.46),fract(h*7.7)),c=wall*.8;
    if(t==k.z)c=wall*(.6+.4*step(.4,fract(q.x*2.+h*3.)));else if(t==k.y)c=d.y>0.?vec3(.62):vec3(.2,.15,.11);
    return c*(1.-.6*clamp(q.z,0.,1.));
  }`;
  return {recipes,recipeOf,facadeSource};
})();
