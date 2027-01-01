'use strict';
// How a project reaches the page. A folder on disk, a folder opened in the
// browser and a GitHub repository all send the same two things: a frame, which
// is every file at one moment, and after it changes, which hold only what is
// different. The page cannot tell where they come from.
//
//   frame   {files: [[path, text, coverage]] or a ready Map, title, detail, skipped, compose, manifests, requests, retired}
//           `manifests` are the files that name packages, as [[path, text]]
//   change  the same, where `files` are new or edited and `gone` lists deleted paths
//
// A source has a `kind` and a `name`, and these functions:
//   open(note)   reads the project: {current: frame, history: [frame], limits, film}
//   watch(tell)  calls tell(change), tell({all: frame}) or tell({trouble: text}),
//                and returns a function that stops it
//   order()      when each file first came in: Map of path to a number
if(typeof require!=='undefined')globalThis.sourceFile??=require('./project.js').sourceFile;

const lineHits=file=>file?.cov?[...file.cov]:null;
const packFiles=files=>[...files].map(([path,f])=>[path,f.text,lineHits(f)]);
// What one state of the files has that the one before did not.
function difference(before,after){
  const files=[],gone=[];
  for(const [path,file] of after){
    const was=before.get(path);
    if(was===file||was&&was.text===file.text&&JSON.stringify(lineHits(was))===JSON.stringify(lineHits(file)))continue;
    files.push([path,file.text,lineHits(file)])
  }
  for(const path of before.keys())if(!after.has(path))gone.push(path);
  return {files,gone}
}
// What a project says about itself outside its code: containers and packages.
const setupOf=batch=>JSON.stringify([batch?.compose||[],batch?.manifests||[]]);
// Put a change on top of the files that are already here. A file that stays the
// same stays the same object, so nothing about it is worked out again.
function applyChange(change,before){
  const files=new Map(before),retired=new Set(change.retired||[]);
  for(const path of change.gone||[])files.delete(path);
  for(const [path,text,hits] of change.files||[]){
    const was=files.get(path),file=was&&was.text===text?was:sourceFile(path,text);
    files.set(path,hits||file.cov?{...file,cov:hits?new Map(hits):undefined}:file)
  }
  for(const [path,file] of files)if(retired.has(path)!==!!file.retired)files.set(path,{...file,retired:retired.has(path)});
  return {files,title:change.title,detail:change.detail,link:change.link,skipped:change.skipped||0,requests:change.requests?new Map(change.requests):null,compose:change.compose||[],manifests:change.manifests||[]}
}
// A whole frame keeps what it can of the one before it.
function applyFrame(frame,before=new Map()){
  // A source in the browser has made its files ready already.
  if(frame.files instanceof Map)return {...applyChange({...frame,files:[]},new Map()),files:frame.files};
  const now=new Set(frame.files.map(([path])=>path));
  return applyChange({...frame,gone:[...before.keys()].filter(path=>!now.has(path))},before)
}
if(typeof module!=='undefined')module.exports={packFiles,difference,applyChange,applyFrame};
