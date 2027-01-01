'use strict';
// Reads Swift. Files in one module share names without importing them, so a file
// is known by what it declares and what it mentions. Like links.js this reads
// text, never runs it, and leaves a name out when it could mean two things.

// Swift source with comments and string text blanked out, same length and lines.
// Code inside \(…) is kept.
function swiftCode(text){
  const out=[],plain=/[^\/"#()]+/y,quote=/(#*)("""|")/y;let i=0;
  const at=re=>{re.lastIndex=i;return re.exec(text)};
  const blank=to=>{out.push(text.slice(i,to).replace(/[^\n]/g,' '));i=to};
  const string=(hashes,mark)=>{
    const end=mark+hashes,escape='\\'+hashes;
    while(i<text.length){
      if(text.startsWith(end,i))return blank(i+end.length);
      if(mark==='"'&&text[i]==='\n')return;
      if(text.startsWith(escape,i)){const open=text[i+escape.length]==='(';blank(Math.min(text.length,i+escape.length+1));if(open)code(true)}
      else blank(i+1)
    }
  };
  const code=inner=>{
    let depth=0;
    while(i<text.length){
      const run=at(plain);if(run){out.push(run[0]);i+=run[0].length;continue}
      if(text.startsWith('//',i)){const end=text.indexOf('\n',i);blank(end<0?text.length:end);continue}
      if(text.startsWith('/*',i)){
        // Swift comments nest.
        let open=1,to=i+2;
        while(to<text.length&&open){if(text.startsWith('/*',to)){open++;to+=2}else if(text.startsWith('*/',to)){open--;to+=2}else to++}
        blank(to);continue
      }
      const start=at(quote);if(start){blank(i+start[0].length);string(start[1],start[2]);continue}
      const c=text[i];
      if(inner&&c===')'&&!depth)return blank(i+1);
      if(inner)depth+=c==='('?1:c===')'?-1:0;
      out.push(c);i++
    }
  };
  code(false);return out.join('')
}

// Members that Swift and SwiftUI define on many types. A call to one of these
// says nothing about the project's own extension of the same name.
const swiftCommon=new Set(('init self Type shared standard default main current none some zero empty all id body description debugDescription hash hashValue rawValue allCases encode decode '+
  'count first last isEmpty map flatMap compactMap filter reduce forEach sorted sort append insert remove removeAll contains index indices prefix suffix min max sum keys values enumerated joined split reversed dropFirst dropLast '+
  'name title text value data key type url path error message result image icon color font label start end width height size frame padding background foregroundColor foregroundStyle overlay opacity offset position '+
  'onAppear onDisappear onChange onTapGesture onReceive onSubmit task alert sheet popover toolbar navigationTitle navigationDestination searchable environment tag listStyle buttonStyle labelStyle tint clipShape shadow border hidden disabled animation transition scaleEffect rotationEffect gesture focused accessibilityLabel '+
  'largeTitle title2 title3 headline subheadline callout footnote caption caption2 bold italic regular medium semibold light heavy black white red green blue orange yellow pink purple gray brown cyan mint teal indigo clear primary secondary accentColor '+
  'leading trailing top bottom center horizontal vertical automatic plain bordered borderedProminent grouped insetGrouped inline large small rect linear easeIn easeOut easeInOut spring smooth destination '+
  'sink store send receive assign print write read load save update delete add get set run cancel resume').split(' '));

// Declarations and mentions in one file.
//   types, globals  top-level names other files can see
//   members         names added by extensions: [name, extended type, plain]
//   inner           members of the types themselves
//   own             every name this file declares, which hides outside ones
//   defs            each declaration and the names its body mentions
function swiftFacts(text){
  const code=swiftCode(text),modules=new Set(),types=new Set(),globals=new Set(),members=[],inner=new Set(),own=new Set(),extended=new Set(),parts=[];
  for(const m of code.matchAll(/^[ \t]*(?:@\w+(?:\([^)\n]*\))?[ \t]+)*(?:(?:public|package|internal|private|fileprivate)[ \t]+)?import[ \t]+(?:(?:class|struct|enum|protocol|typealias|func|var|let)[ \t]+)?(\w+)/gm))modules.add(m[1]);
  // Generic parameters and associated types belong to this file.
  for(const m of code.matchAll(/\b(?:func\s+[^\s(<]+|(?:class|struct|enum|actor|typealias)\s+\w+|init[?!]?|subscript)\s*<([^>{(]*)/g))for(const part of m[1].split(',')){const name=/^\s*(?:each\s+|let\s+)?(\w+)/.exec(part)?.[1];if(name)own.add(name)}
  for(const m of code.matchAll(/\bassociatedtype\s+(\w+)/g))own.add(m[1]);
  // Parameters, and names bound by patterns and closures.
  for(const m of code.matchAll(/(?<![.\w])(\w+)\s*:(?!:)/g))if(/[a-z_]/.test(m[1][0]))own.add(m[1]);
  for(const m of code.matchAll(/\bin\b/g)){
    const before=code.slice(Math.max(0,m.index-160),m.index).replace(/\s+/g,' '),list=/(?:\bfor (?:await |try )*|[{\]] ?)\(?([\w, ]+)\)? $/.exec(before);
    if(list)for(const name of list[1].split(','))own.add(name.trim())
  }
  for(const m of code.matchAll(/\b(?:let|var) ?\(([^)]*)\)/g))for(const name of m[1].split(','))own.add(name.trim());
  // Walk the braces. A scope is a type, an extension or plain code.
  const stack=[];let next=null,parens=0;
  const hidden=i=>/\b(?:file)?private\b(?!\s*\(set\))[^\n;{}]*$/.test(code.slice(Math.max(0,i-100),i));
  const open=(name,i)=>{const p={name,start:i,end:-1,level:stack.length};parts.push(p);return p};
  const close=i=>{for(let k=parts.length-1;k>=0;k--){const p=parts[k];if(p.end<0&&p.level>=stack.length)p.end=i;if(p.level<stack.length)break}};
  const word=/([{}()])|(?<![.\w`])(?:(class|struct|enum|actor|protocol|typealias)\s+(?!(?:func|var|let|subscript)\b)`?([\p{L}_][\p{L}\p{N}_]*)|(extension)\s+([\w.]+)([^{]*)(?=\{)|(func|var|let|case)\s+`?([\p{L}_][\p{L}\p{N}_]*))/gu;
  for(const m of code.matchAll(word)){
    const i=m.index,top=stack.at(-1);
    if(m[1]){
      if(m[1]==='{'){stack.push(next||{kind:'code'});next=null}
      else if(m[1]==='}'){stack.pop();close(i+1)}
      else parens+=m[1]==='('?1:-1;
      continue
    }
    if(m[2]){
      if(!top||top.kind!=='code')close(i);
      own.add(m[3]);
      if(!top&&!hidden(i))types.add(m[3]);
      if(!top||top.kind!=='code')open(m[3],i);
      if(m[2]!=='typealias')next={kind:'type'};
      continue
    }
    if(m[4]){
      close(i);const base=m[5].split('.').pop();
      extended.add(base);open(base,i);
      // Members that satisfy a protocol are usually called through the protocol.
      next={kind:'extension',base,hidden:hidden(i),plain:!/^\s*:/.test(m[6])};continue
    }
    const name=m[8];
    if(top?.kind==='code'){if(name!=='let'&&name!=='var')own.add(name);continue}
    if(m[7]==='case'){
      const line=code.slice(i+4,code.indexOf('\n',i)<0?code.length:code.indexOf('\n',i)).replace(/\([^)]*\)|=[^,]*/g,'');
      for(const part of line.split(','))if(part.trim()){own.add(part.trim());inner.add(part.trim())}
      continue
    }
    close(i);open(name,i);
    if(!top){own.add(name);if(!hidden(i))globals.add(name)}
    else if(top.kind==='type'){own.add(name);inner.add(name)}
    else if(!top.hidden&&!hidden(i))members.push([name,top.base,top.plain]);
    else own.add(name)
  }
  for(const p of parts)if(p.end<0)p.end=code.length;
  const defs=new Map();
  for(const p of parts){
    const names=defs.get(p.name)||new Set();defs.set(p.name,names);
    for(const t of code.slice(p.start,p.end).matchAll(/(?<![\w.])[\p{L}_][\p{L}\p{N}_]*(?:\.[\p{L}_][\p{L}\p{N}_]*)?/gu))names.add(t[0])
  }
  // Mentions. In A.b, A is looked up as a type and b as a member of it.
  const names=new Set(),calls=new Set(),dotted=new Set(),exact=new Set();
  for(const m of code.matchAll(/(?<![\p{L}\p{N}_])([\p{L}_][\p{L}\p{N}_]*)(?:[?!]?\s*\.(?!\.)\s*`?([\p{L}_][\p{L}\p{N}_]*))?|(?<!\.)\.(?!\.)\s*`?([\p{L}_][\p{L}\p{N}_]*)/gu)){
    const head=m[1],tail=m[2]||m[3],after=m.index+m[0].length,chained=/(?<!\.)\.\s*$/.test(code.slice(Math.max(0,m.index-12),m.index));
    if(head){
      if(chained)dotted.add(head);
      else if(/^_*\p{Lu}/u.test(head))names.add(head);
      else if(tail||!/^\s*:(?!:)/.test(code.slice(after,after+4)))calls.add(head)
    }
    if(tail){
      if(head&&!chained&&modules.has(head)){if(/^_*\p{Lu}/u.test(tail))names.add(tail);else calls.add(tail)}
      else if(head&&!chained&&/^_*\p{Lu}/u.test(head)&&head!=='Self')exact.add(head+'.'+tail);
      else dotted.add(tail)
    }
  }
  for(const name of own){names.delete(name);calls.delete(name)}
  return {code,types,globals,members,inner,own,extended,defs,parts,modules,names,calls,dotted,exact,entry:/@(?:main|UIApplicationMain|NSApplicationMain)\b/.test(code)}
}

// Finds the files that declare the names a Swift file mentions, by name. When
// several declare the same one, the nearest folder wins and a tie is left out.
// `sharing` tells whether two files are in one Xcode target.
function swiftLinks(files,facts,sharing=()=>false){
  const types=new Map(),globals=new Map(),members=new Map(),inner=new Set(),packages=[],moduleOf=new Map();
  const put=(map,key,value)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(value)};
  for(const [path,f] of facts)if(f.swift){
    const manifest=/(?:^|\/)Package\.swift$/.test(path);
    if(manifest){packages.push([path.slice(0,-'Package.swift'.length),files.get(path).text]);continue}
    for(const name of f.swift.types)put(types,name,{path});
    // Top-level names in a script stay in the script.
    if(!/(?:^|\/)main\.swift$/.test(path))for(const name of f.swift.globals)put(globals,name,{path});
    for(const [name,base,plain] of f.swift.members)put(members,name,{path,base,plain});
    for(const name of f.swift.inner)inner.add(name)
  }
  packages.sort((a,b)=>b[0].length-a[0].length);
  // A package target is a module of its own. Other files have no known module.
  for(const [path,f] of facts)if(f.swift){
    const pack=packages.find(([root])=>path.startsWith(root)),name=pack&&/^(?:Sources|Tests)\/([^\/]+)\//.exec(path.slice(pack[0].length))?.[1];
    moduleOf.set(path,name&&pack[1].includes('"'+name+'"')?{id:pack[0]+name,name:name.replace(/\W/g,'_')}:null)
  }
  const shared=(a,b)=>{const x=a.split('/').slice(0,-1),y=b.split('/').slice(0,-1);let i=0;while(i<x.length&&i<y.length&&x[i]===y[i])i++;return i};
  return from=>{
    const f=facts.get(from),out=new Map();
    if(!f.swift||/(?:^|\/)Package\.swift$/.test(from))return out;
    const s=f.swift,mine=new Set(s.members.map(m=>m[0]));
    const pick=list=>{
      const best=new Set();let most=-1;
      for(const {path} of list||[]){
        if(path!==from&&facts.get(path).side&&!f.side)continue;
        const module=moduleOf.get(path),same=module?.id===moduleOf.get(from)?.id;
        if(module&&!same&&!s.modules.has(module.name))continue;
        // A name in the same module hides an imported one.
        const near=shared(path,from)+(module&&same||list.length>1&&sharing(path,from)?1000:0);
        if(near>most){most=near;best.clear();best.add(path)}else if(near===most)best.add(path)
      }
      const [path]=best;return best.size===1&&path!==from?path:null
    };
    const link=(key,list,member)=>{const path=pick(list);if(path)out.set(key,{path,member})};
    for(const name of s.names)link(name,types.get(name),name);
    // Names that the linked types declare can reach this file by inheritance or
    // an extension, so they are not taken for globals.
    const near=new Set();for(const {path} of out.values())for(const name of facts.get(path).swift.inner)near.add(name);
    const family=new Set([...s.extended,...s.types]);
    for(const name of s.calls){
      const added=members.get(name)?.filter(m=>family.has(m.base));
      if(added?.length)link(name,added,name);
      else if(!near.has(name)&&!swiftCommon.has(name))link(name,globals.get(name),name)
    }
    for(const name of s.names)if(!out.has(name))link(name,globals.get(name),name);
    for(const pair of s.exact){const [base,name]=pair.split('.');link(pair,members.get(name)?.filter(m=>m.base===base),name)}
    // The type behind x.name is unknown. An extension of a project type counts
    // only when this file also mentions that type.
    const spoken=new Set([...s.names,...family,...[...s.exact].map(pair=>pair.split('.')[0])]);
    for(const name of s.dotted){
      if(swiftCommon.has(name)||inner.has(name)||mine.has(name))continue;
      const all=(members.get(name)||[]).filter(m=>m.plain),near=all.filter(m=>spoken.has(m.base));
      link('.'+name,near.length?near:all.some(m=>types.has(m.base))?[]:all,name)
    }
    return out
  }
}

// Strings in a list of arguments, joined as a path.
const swiftPath=args=>Array.from(args.matchAll(/(?<![\w:]\s*)"([^"\n]*)"/g),m=>m[1].replace(/^\/|\/$/g,'')).filter(Boolean).map(s=>'/'+s).join('');
// Routes of a Vapor or Hummingbird server.
function swiftRoutes(text,facts,lineAt){
  const {code,modules}=facts.swift;
  if(![...modules].some(m=>/^(?:Vapor|Hummingbird\w*)$/.test(m)))return;
  const routers=new Set(['app','routes','router']),live=m=>code[m.index]===text[m.index]&&/\S/.test(code[m.index]);
  for(const m of code.matchAll(/(\w+)\s*:\s*(?:(?:any|some|inout)\s+)?(?:RoutesBuilder|Application|Router\w*)\b|\b(?:let|var)\s+(\w+)\s*=\s*(?:try\s+|await\s+)*(?:Router|Application)\b/g))routers.add(m[1]||m[2]);
  const args='\\(((?:[^()]|\\([^()]*\\))*)\\)',known=name=>routers.has(name)||facts.prefix.has(name);
  for(const m of text.matchAll(new RegExp('(?:\\b(?:let|var)\\s+(\\w+)\\s*=\\s*)?(?<![.\\w])(\\w+)\\.group(?:ed)?'+args+'(?:\\s*\\{\\s*(\\w+)\\s+in\\b)?','g'))){
    const child=m[1]||m[4];
    if(child&&live(m)&&known(m[2]))facts.prefix.set(child,(facts.prefix.get(m[2])||'')+swiftPath(m[3]))
  }
  for(const m of text.matchAll(/(?<![.\w])(\w+)\.(?:register\(\s*collection:|addRoutes\()\s*(?:\w+\.)?([A-Z]\w*)/g))if(live(m))facts.mounts.push({name:m[2],prefix:facts.prefix.get(m[1])||''});
  const found=[...text.matchAll(new RegExp('(?<![.\\w])(\\w+)\\.(get|post|put|patch|delete|on|webSocket|ws)\\b(?:'+args+')?\\s*(\\{)?','g'))].filter(m=>live(m)&&known(m[1])&&(m[3]!=null||m[4]));
  found.forEach((m,i)=>{
    const list=m[3]||'',verb=m[2]==='on'?/^\s*\.(\w+)/.exec(list)?.[1]:/^w/i.test(m[2])?'ws':m[2];if(!verb)return;
    let handler=/\buse:\s*(?:self\.)?(\w+)/.exec(list)?.[1],body='';
    if(m[4]){
      let to=m.index+m[0].length,depth=1;const from=to;
      while(to<code.length&&depth){if(code[to]==='{')depth++;else if(code[to]==='}')depth--;to++}
      body=code.slice(from,to);handler=' route '+i;
      facts.defs.set(handler,new Set(Array.from(body.matchAll(/(?<![\w.])[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?/g),t=>t[0])))
    }else if(handler){const p=facts.swift.parts.find(p=>p.name===handler);if(p)body=code.slice(p.start,p.end)}
    facts.routes.push({method:verb.toUpperCase(),url:swiftPath(list)||'/',line:lineAt(m.index),handler,router:m[1],stream:verb==='ws'||/\bServerSentEvent|managedAsyncStream|asyncStream:/.test(body)})
  })
}
// API paths an app calls, as whole addresses or as parts added to one.
function swiftCalls(text,facts,lineAt){
  for(const m of text.matchAll(/"((?:https?:\/\/[^\/"\s]+|\\\([^"\n]*?\))?(\/?[\w](?:[^"\s?\\]|\\\([^()"\n]*\))*))/g)){
    const before=text.slice(Math.max(0,m.index-160),m.index);
    if(/\/\/[^\n"]*$/.test(before))continue;
    const part=/\b(?:appendingPathComponent|appending|appendPathComponent|append)\(\s*(?:(?:path|component)s?:\s*)?$|\b(?:path|endpoint|url|route)\w*\s*(?::\s*(?:String\s*=\s*)?|=\s*)$/i.test(before);
    if(!m[2].startsWith('/')&&!(part&&/^[\w\-]+(?:\/|$)/.test(m[2])))continue;
    const call=part||/\b(?:URL|URLRequest|request|get|post|put|patch|delete|fetch|upload|download|webSocketTask|EventSource|AF|session|client|api)\w*\b[^;{}\n]*$/i.test(before)||/\bvar\s+(?:path|endpoint|url)\w*\s*:\s*\w+\s*\{[\s\S]*$/i.test(text.slice(Math.max(0,m.index-900),m.index));
    facts.calls.push({url:'/'+m[2].replace(/^\//,'').replace(/\\\(([^()]*)\)/g,'${$1}'),line:lineAt(m.index),call})
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports={swiftCode,swiftFacts,swiftLinks,swiftRoutes,swiftCalls};
