'use strict';
// What the buildings of a realistic city are made of. Each skin draws its own
// numbers, so two brick walls differ in color, bay, floor, window and wear. All
// return a look: the wall, its trim and roof, and the recipe of its windows.
const {skins,roofscape,belt,fitted}=(()=>{
  const near=(r,a,b)=>a+(b-a)*r(),step=(v,k)=>Math.round(v/k)*k,pick=(r,list)=>list[Math.floor(r()*list.length)];
  const shift=(c,r,k=.12)=>{const v=r()-.5;return blend(c,v<0?0x15171b:0xfbf3e4,Math.abs(v)*k*2)};
  // Few distinct values keep the table small. Color, size and wear make up the rest.
  const look=(r,mat,wall,trim,roof,bay,floor,recipe)=>({mat:MAT[mat],wall:shift(wall,r),trim,roof,bay:step(bay,.02),floor:step(floor,.02),recipe});
  const clear=[0x1a242c,0x20282c,0x18222b,0x232a2a],roofs=[0x8f8d88,0xa9a6a0,0x6e6d6b,0xbab8b2,0x55565a,0x7c766d,0xc9c8c4];
  const raw={
    limestone:(r,q={})=>look(r,'punched',pick(r,[0xb0a48e,0xa39580,0xb7ae9c,0x978a75,0xa89a86,0x9c958a,0x8d8172]),0xb8ae9c,pick(r,roofs),near(r,.62,.86),near(r,.72,.9),{w:step(near(r,.42,.58),.04),h:step(near(r,.54,.66),.04),sill:.2,deep:.14,across:pick(r,[1,2]),up:2,glass:pick(r,clear),mirror:.09,skin:'stone',rough:.82,wear:.5,lit:.07,frame:0x54524c,group:pick(r,[0,3,4,5]),pier:.14,bar:.06,...q}),
    piers:(r,q={})=>look(r,'piers',pick(r,[0xb1a590,0xa6957c,0x9c866c,0xb6ad9e,0x8f755d,0xa39079]),0xb9af9d,pick(r,roofs),near(r,.52,.74),near(r,.68,.84),{open:'strip',w:step(near(r,.46,.6),.04),h:step(near(r,.54,.64),.04),sill:.24,deep:.18,across:1,up:2,glass:pick(r,clear),mirror:.09,span:pick(r,[0x6f6558,0x8a7c68,0x4e4a46,0x9b8f7d]),spanned:1,skin:'stone',wear:.45,lit:.07,frame:0x4a4844,bar:.06,group:pick(r,[0,0,4,5]),pier:.2,...q}),
    brick:(r,q={})=>look(r,'punched',pick(r,[0x75463a,0x7f5142,0x663d34,0x875a47,0x5a3c35,0x916a54,0x7a5347,0x6c463f,0x8a6a58]),pick(r,[0xbfb39c,0xa8997f,0xcfc4ae]),pick(r,roofs),near(r,.72,1),near(r,.74,.92),{w:step(near(r,.36,.52),.04),h:step(near(r,.52,.62),.04),sill:.2,deep:.12,across:pick(r,[1,2]),up:2,glass:pick(r,clear),mirror:.08,skin:'brick',wear:.5,lit:.1,frame:pick(r,[0xa9a59b,0x35383a,0x6f6b64]),bar:.05,...q}),
    buff:(r,q={})=>raw.brick(r,{...q,wall:0})&&look(r,'punched',pick(r,[0xa08a6e,0xa9957b,0x937a60,0xb0a088,0x9c8c77,0x957d65]),0xb3a892,pick(r,roofs),near(r,.72,.98),near(r,.74,.9),{w:step(near(r,.4,.54),.04),h:.56,sill:.2,deep:.12,across:2,up:2,glass:pick(r,clear),mirror:.08,skin:'brick',wear:.45,lit:.1,frame:0x5a5852,bar:.05,...q}),
    white:(r,q={})=>look(r,'punched',pick(r,[0xb5b3ad,0xbdbab4,0xa9a8a3,0xa5a097]),0xbfbdb7,pick(r,roofs),near(r,.95,1.3),near(r,.74,.84),{w:step(near(r,.58,.74),.04),h:.58,sill:.2,deep:.08,across:3,up:1,glass:pick(r,clear),mirror:.12,skin:'brick',wear:.35,lit:.1,frame:0x8b8d8d,bar:.05,...q}),
    grid:(r,q={})=>look(r,'punched',pick(r,[0xb9b2a5,0xc6bfb2,0xa9a298,0xc0b29c,0x9f9a92]),0xcac4b8,pick(r,roofs),near(r,.5,.7),near(r,.68,.8),{w:step(near(r,.6,.72),.04),h:step(near(r,.58,.7),.04),sill:.16,deep:.24,across:1,up:1,glass:pick(r,[0x1b2024,0x22282c,0x2a2520]),mirror:.16,skin:'panel',wear:.3,lit:.07,bar:.03,frame:0x303234,...q}),
    ribbed:(r,q={})=>look(r,'piers',pick(r,[0xb9b8b5,0xadaba6,0xbcb9b1,0x9fa0a1]),0xbfbebb,pick(r,roofs),near(r,.42,.56),near(r,.7,.8),{open:'strip',w:step(near(r,.46,.58),.04),h:.6,sill:.2,deep:.2,across:1,up:1,glass:0x16191d,mirror:.16,span:pick(r,[0x26282b,0x1b1d20,0x4b4d50]),spanned:1,skin:'metal',rough:.55,wear:.12,lit:.05,bar:.03,...q}),
    gilded:(r,q={})=>look(r,'bronze',pick(r,[0xae9a7a,0xb5a587,0xa08a69]),0xab9b7e,pick(r,roofs),near(r,.5,.62),near(r,.7,.8),{open:'strip',w:.56,h:.6,sill:.2,deep:.22,across:1,up:1,glass:0x2c2012,mirror:.42,span:pick(r,[0x4a3317,0x5b4222,0x3a2a18]),spanned:1,skin:'panel',wear:.15,lit:.05,bar:.03,tilt:.02,...q}),
    black:(r,q={})=>look(r,'bronze',pick(r,[0x1b1b1e,0x232326,0x2b2522,0x1c2022]),0x2d2d30,pick(r,roofs),near(r,.44,.6),near(r,.7,.82),{open:'strip',w:.78,h:.66,sill:.18,deep:.08,across:1,up:1,glass:pick(r,[0x15181b,0x1d1a16,0x141a1e]),mirror:step(near(r,.16,.3),.04),span:pick(r,[0x17181a,0x201c1a]),spanned:1,skin:'metal',rough:.38,metal:.5,wear:.08,lit:.06,bar:.04,tilt:.016,...q}),
    bronze:(r,q={})=>raw.black(r,{glass:0x2c2117,span:0x38291c,mirror:.26,rough:.42,...q}),
    glass:(r,q={})=>look(r,'curtain',pick(r,[0x8ea5b2,0x7f97a5,0x9bb0b8,0x6f8896]),0x9ba4a8,pick(r,roofs),near(r,.44,.62),near(r,.72,.84),{open:'curtain',w:.95,h:step(near(r,.7,.86),.04),sill:.1,deep:.02,across:1,up:1,glass:pick(r,[0x3f5d6e,0x2f4c5c,0x4b6a76,0x35505a,0x47606f]),mirror:step(near(r,.3,.48),.04),span:pick(r,[0x35505e,0x445b66,0x2b3e48]),spanned:1,skin:'metal',rough:.35,metal:.4,wear:.05,lit:.05,frame:pick(r,[0x8a9398,0x3c464c,0xb4babc]),bar:.03,tilt:.018,...q}),
    pale:(r,q={})=>raw.glass(r,{glass:0x6f8f9c,span:0x9fb0b6,mirror:.4,frame:0xc4cbcd,...q}),
    teal:(r,q={})=>raw.glass(r,{glass:0x2c5650,span:0x35574f,mirror:.34,...q}),
    bands:(r,q={})=>look(r,'ribbon',pick(r,[0xb7b2a8,0xa9a39a,0xc4beb2,0xa68c74,0x8f8a84,0xbba58d]),0xc6c0b4,pick(r,roofs),near(r,.6,.9),near(r,.74,.86),{open:'band',w:1,h:step(near(r,.44,.58),.04),sill:.26,deep:.1,across:2,up:1,glass:pick(r,[0x1d282e,0x20262a,0x2a2a28]),mirror:.18,skin:'panel',wear:.3,lit:.08,frame:0x4d5154,bar:.04,...q}),
    granite:(r,q={})=>look(r,'punched',pick(r,[0xa88d7c,0xb29a88,0x9a8478,0xb4a79a]),0xb9a99b,pick(r,roofs),near(r,.6,.72),near(r,.74,.82),{w:step(near(r,.5,.66),.04),h:step(near(r,.54,.66),.04),sill:.18,deep:.06,across:1,up:1,glass:0x2c3b45,mirror:.28,skin:'panel',rough:.6,wear:.18,lit:.06,bar:.03,...q}),
    iron:(r,q={})=>look(r,'loft',pick(r,[0xcfc8b8,0xb9b6ab,0xd8d2c4,0x8c9a94,0xa59a86,0x6f7f86]),0xd9d3c5,pick(r,roofs),near(r,1,1.25),near(r,1.1,1.3),{w:.7,h:.74,sill:.12,deep:.24,across:2,up:2,glass:pick(r,clear),mirror:.09,skin:'smooth',rough:.6,wear:.4,lit:.12,frame:pick(r,[0x3c4244,0x6d6f6c]),bar:.05,arch:r()<.4?1:0,...q}),
    loft:(r,q={})=>raw.brick(r,{w:.7,h:.68,sill:.14,across:4,up:3,deep:.16,bar:.035,frame:0x3b4040,...q}),
    brownstone:(r,q={})=>look(r,'punched',pick(r,[0x6d4838,0x7a5342,0x5d3f34,0x86604c,0x8f4f3b,0x774a3b]),0x8a6752,pick(r,roofs),near(r,.95,1.1),near(r,1.08,1.25),{w:.42,h:.64,sill:.16,deep:.13,across:1,up:2,glass:pick(r,clear),mirror:.08,skin:'stone',wear:.55,lit:.16,frame:0x3a2c24,bar:.06,shop:0,...q}),
    siding:(r,q={})=>look(r,'punched',pick(r,[0xd9d6cc,0xb7c0c0,0xc9bb9f,0x8fa0a3,0xa9b39f,0xd4c9ae,0x9a5b4c,0xe0dccf]),0xe9e6dd,pick(r,[0x55504c,0x6a5a50,0x4b4f54,0x7a5548]),near(r,1,1.3),near(r,1.05,1.2),{w:.4,h:.56,sill:.24,deep:.05,across:1,up:2,glass:pick(r,clear),mirror:.08,skin:'siding',wear:.3,lit:.18,frame:0xe7e5de,bar:.08,shop:0,...q}),
    works:(r,q={})=>raw.brick(r,{w:.76,h:.6,sill:.24,across:5,up:4,deep:.1,bar:.035,wear:.8,...q})
  };
  // Sixty kinds of window for each skin keep the table on the card small, however many
  // projects are opened. Colors, bays and floors stay each building's own.
  const skins=Object.fromEntries(Object.entries(raw).map(([name,make],k)=>[name,(r,q={})=>{
    const own=make(r,q),kind=make(randomStream(7919*(k+1)+104729*Math.floor(r()*60)),q);return {...own,recipe:recipeOf(kind.recipe)}
  }]));
  // A look with whole floors and bays for a wall of this size.
  const fitted=(l,w,h)=>({...l,bay:w/Math.max(1,Math.round(w/l.bay)),floor:h/Math.max(1,Math.round(h/l.floor))});
  // A band of stone that stands out from the wall.
  function belt(m,x,y,z,w,d,c,h=.14,out=.1){m.box(x,y-h,z,w+out*2,h,d+out*2,c)}
  const duct=(m,x,y,z,l,along)=>m.box(x,y+.12,z,along?l:.22,.2,along?.22:l,0xb4b7b8);
  const fan=(m,x,y,z,k)=>{m.box(x,y,z,k,k*.62,k,0xa3a7a7,0x8b8f90);m.drum(x,y+k*.62,z,k*.38,k*.12,0x4a4d50,k*.38,8)};
  // What stands on a flat roof: a low wall, lift and stair houses, fans, ducts,
  // water tanks, skylights and hatches. The sky sees more of a city's roofs than of its walls.
  function roofscape(m,x,y,z,w,d,l,r,rich,{wall=.34,tank=.3,garden=0,screen=0}={}){
    if(w<1.1||d<1.1)return;
    for(const s of [-1,1]){m.box(x+s*(w/2-.07),y,z,.14,wall,d,l.trim);m.box(x,y,z+s*(d/2-.07),w-.28,wall,.14,l.trim)}
    const a=r()<.5?-1:1,b=r()<.5?-1:1,hw=Math.min(w*.42,near(r,1.3,3.4)),hd=Math.min(d*.4,near(r,1.2,2.9)),hh=near(r,.7,1.5),grey=pick(r,[0x8b8a87,0xa3a09a,l.wall,0x77787a,0x9a8f7d,0x6c7780,0xb5b0a4,0x7d6a5c]);
    if(screen&&w>3){
      // Machines behind a screen, as on office towers.
      const sw=w*.66,sd=d*.62,h=near(r,1,1.7);m.box(x,y,z,sw,h,sd,pick(r,[0x5c5f62,0x77797a,l.wall]),0x3f4143);
      const n=Math.max(2,Math.floor(sw/1.1)),k=Math.min(.8,sd*.3);for(let i=0;i<n;i++)for(const s of [-1,1])if(rich||i%2)fan(m,x-sw/2+(i+.5)*sw/n,y+h-.1,z+s*sd*.22,k);
      m.box(x+a*w*.4,y,z+b*d*.38,.8,.7,.7,grey);return
    }
    m.as(MAT.roof,()=>{m.box(x+a*w*.17,y,z+b*d*.15,hw,hh,hd,grey,0x6b6c6c);if(w>4)m.box(x-a*w*.24,y,z+b*d*.3,near(r,.8,1.4),near(r,.6,.9),near(r,.8,1.2),grey,0x6b6c6c)});
    if(!rich&&w<5)return;
    const n=Math.min(7,Math.floor(w*d/11));for(let i=0;i<n;i++){const u=x+(r()-.5)*w*.74,v=z-b*d*(.06+.32*r());fan(m,u,y,v,near(r,.34,.62))}
    if(w>4){duct(m,x,y,z-b*d*.1,w*near(r,.3,.55),true);if(r()<.5)duct(m,x-a*w*.1,y,z-b*d*.2,d*.3,false)}
    if(r()<tank)waterTank(m,x-a*w*.27,y+(r()<.4?0:.5),z-b*d*.26,near(r,.5,.68),w);
    if(rich){for(let i=0;i<4;i++)m.drum(x+(r()-.5)*w*.8,y,z+(r()-.5)*d*.8,.05,near(r,.3,.6),0x6c6f70,.05,5);
      if(r()<.35&&w>3)m.box(x+a*w*.1,y,z-b*d*.34,1.5,.16,.8,0x98a9b0,0xa9bcc4)}
    if(garden&&w>3){m.as(MAT.paving,()=>m.box(x-a*w*.2,y,z,w*.36,.1,d*.66,0x6a5d4c,0x5c7040));for(let i=0;i<4;i++)tree(m,x-a*w*.2+(r()-.5)*w*.28,z+(r()-.5)*d*.5,.3+r()*.2,true,y+.06)}
  }
  function waterTank(m,x,y,z,k,w=0){
    for(const a of [-1,1])for(const b of [-1,1])m.beam([x+a*.52*k,y-.5,z+b*.52*k],[x+a*.44*k,y+1*k,z+b*.44*k],.07,0x3a3734);
    // Cedar of every age, and now and then steel or paint.
    const [body,roof]=pickOf([[0x6f4f3a,0x5c4a3e],[0x6f4f3a,0x4a4643],[0x8a6a4c,0x6b5643],[0x5a4637,0x3f3a37],[0x8d8578,0x6a655d],[0xa3a8a8,0x7f8585],[0x6d3a2e,0x54504c],[0x5b6c62,0x45524b],[0x7e8c98,0x5c6670]],(k*9973+w*131)%1);
    m.drum(x,y+1*k,z,.82*k,1.5*k,body,.78*k,10);m.drum(x,y+2.5*k,z,.9*k,.62*k,roof,.04,10);for(const h of [1.3,1.8,2.2])m.drum(x,y+h*k,z,.84*k,.05*k,0x2e2b29,.84*k,10)
  }
  return {skins,roofscape,belt,fitted}
})();
