'use strict';
// Titles on the roofs of the biggest buildings. Letters are drawn from a small
// dot font, seven rows of five, one number for each row.
const glyphs=Object.fromEntries('A0E11111F111111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101711110F H1111111F111111 I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11111915131111 O0E11111111110E P1E11111E101010 Q0E11111115120D R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V11111111110A04 W1111111515150A X11110A040A1111 Y1111110A040404 Z1F01020408101F 00E11131519110E 1040C040404040E 20E11010204081F 31F02040201110E 402060A121F0202 51F101E0101110E 60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C -0000001F000000 .00000000000C0C +0004041F040400 #0A0A1F0A1F0A0A _0000000000001F /01010204081010'.split(' ').map(s=>[s[0],s.slice(1).match(/../g).map(h=>parseInt(h,16))]));
const strokes=new Map();
// Cover a letter's dots with as few rectangles as a simple sweep finds.
function strokesOf(ch){
  if(strokes.has(ch))return strokes.get(ch);
  const rows=(glyphs[ch]||[]).map(r=>[4,3,2,1,0].map(b=>r>>b&1)),out=[];
  for(let y=0;y<rows.length;y++)for(let x=0;x<5;x++)if(rows[y][x]===1){
    let w=1,h=1;while(x+w<5&&rows[y][x+w])w++;while(y+h<7&&rows[y+h][x])h++;
    if(w>=h)h=1;else w=1;
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)rows[j][i]=2;
    out.push([x,y,w,h])
  }
  strokes.set(ch,out);return out
}
// A readable name in one to three short lines. Common names, and names that
// several files share, need their folder.
const common=/^(?:index|main|api|app|types?|utils?|helpers?|models?|views?|service|services|config|constants?|common|core|base|client|commands?|schema|store|page|layout|route|routes|mod|lib|init|setup)$/i;
const stemOf=path=>path.split('/').pop().replace(/\.[^.]*$/,'').replace(/^_+|_+$/g,'')||'init';
function titleOf(path,shared=false){
  const parts=path.split('/').slice(0,-1),stem=stemOf(path),words=t=>t.replace(/([a-z\d])([A-Z])/g,'$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean);
  const all=[...((shared||common.test(stem))&&parts.length?words(parts.at(-1)):[]),...words(stem)].map(w=>w.toUpperCase()).filter((w,i,l)=>w!==l[i-1]&&w+'S'!==l[i-1]);
  return signLines(all)
}
function signLines(all){
  const lines=[],widest=Math.max(8,...all.map(w=>w.length));
  for(const w of all)if(lines.length&&(lines.at(-1)+' '+w).length<=widest)lines[lines.length-1]+=' '+w;else lines.push(w);
  return lines.slice(0,3).map(l=>l.slice(0,15))
}
// A few in each borough: the tallest, and those the most depends on.
function giveTitles(lots){
  const names=new Map(),groups=new Map();
  for(const l of lots){
    if(l.stack){if(!l.order)l.title=[l.stack.name.toUpperCase().slice(0,15)];continue}
    if(!l.file||l.copy)continue;const s=stemOf(l.path);names.set(s,(names.get(s)||0)+1)
  }
  for(const l of lots)if(l.file&&l.code&&!l.stack&&!l.file.retired&&l.body>=9){if(!groups.has(l.borough))groups.set(l.borough,[]);groups.get(l.borough).push(l)}
  for(const [b,list] of groups){
    const score=l=>l.body+Math.min(24,(l.weight?.score||0)*.8),most=['tests','docs'].includes(b.role)?1:clamp(Math.round(list.length/8),1,4);
    list.sort((a,b)=>score(b)-score(a)||(a.path<b.path?-1:1));
    // Keep signs apart, so neighbors do not stand in front of each other.
    const got=[];for(const l of list){if(got.length>=most)break;if(got.some(o=>Math.hypot(o.x-l.x,o.z-l.z)<21))continue;got.push(l)}
    for(const l of got){l.title=titleOf(l.path,names.get(stemOf(l.path))>1);if(l.design.top!=='bare'&&!city.crowned){l.design={...l.design,top:'flat',crown:2}}l.height=Math.max(l.body+l.design.crown,l.body+1.6+signSize(l.title,12)*8.6*l.title.length)}
  }
}
const signSize=(lines,w)=>Math.min(.44,w/(Math.max(...lines.map(l=>l.length))*6+1));
// A board on a steel frame at the front edge of the roof.
function roofSign(m,lines){
  const deck=m.deck;if(!deck)return;
  const w=clamp(deck.w*1.35,9,13),s=signSize(lines,w),long=Math.max(...lines.map(l=>l.length))*6*s+s*2.4,tall=lines.length*8.6*s+s*1.4;
  const x=clamp(deck.x,-6+long/2-2.4,6-long/2+2.4),y=deck.y+1.2,z=deck.z+deck.d/2+(city.crowned?.5:-.5),G=city.titles;
  for(const k of [-.38,0,.38]){m.box(x+long*k,deck.y,z-.12,.2,1.3+tall,.2,G.frame);m.beam([x+long*k,deck.y+.2,z-1.9],[x+long*k,y+tall*.7,z-.2],.16,G.frame)}
  m.box(x,y,z,long,tall,.22,G.board);
  m.as(MAT.sign,()=>{for(const k of [0,tall-.12])m.box(x,y+k,z+.03,long+.14,.13,.26,G.trim)});
  m.as(MAT.lamp,()=>lines.forEach((line,i)=>{
    const top=y+tall-s*1.4-i*8.6*s,left=x-(line.length*6-1)*s/2;
    [...line].forEach((ch,k)=>{for(const [a,b,c,d] of strokesOf(ch)){const l=left+(k*6+a)*s,t=top-b*s;m.quad([l,t-d*s,z+.15],[l+c*s,t-d*s,z+.15],[l+c*s,t,z+.15],[l,t,z+.15],G.letters)}})
  }))
}
