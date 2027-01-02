const fs=require('fs'),assert=require('node:assert/strict');
const files=['city','services','xcode','project','app'].map(n=>fs.readFileSync(__dirname+'/../web/'+n+'.js','utf8'));
const run=require('./test-project.cjs')+`
(async()=>{
 const sample=testProject();const path='payments/checkout.js';
 assert.deepEqual(sample.frames.map((f,i)=>statusAt(sample.frames,i,path)),['same','changed','retired','deleted','rebuilt']);
 assert.equal(changesAt(sample.frames,4).length,3);
 const inputs=(name,text,ts=0)=>({path:name,get:async()=>({size:text.length,lastModified:ts,text:async()=>text})});
 const a=await readBatch([inputs('src/main.js','const a=1;'),inputs('lcov.info','SF:/project/src/main.js\\nDA:1,1\\nend_of_record')]);
 assert.equal(coverageOf(a.files.get('src/main.js')),100);
 const b=await readBatch([inputs('src/main.js','const a=2;',10),inputs('orders.py','def start(): pass')],a);
 assert.equal(changesAt([a,b],1).length,2);
 assert.equal(statusAt([a,b],1,'src/main.js'),'changed');
 assert.equal(statusAt([a,b],1,'orders.py'),'added');
 const c=await readBatch([inputs('src/main.js','const a=2;',10)],b);
 assert.equal(statusAt([a,b,c],2,'orders.py'),'deleted');
 assert.equal(statusAt([a,b,c,b],3,'orders.py'),'rebuilt');
 assert.equal(coverageOf(c.files.get('src/main.js')),null);
 const d=await readBatch([inputs('src/main.js','x'),inputs('compose.yaml','services:\\n  db:\\n    image: postgres:16\\n    environment:\\n      PASSWORD: secret')]);
 assert.deepEqual([...d.files.keys()],['src/main.js']);assert.deepEqual(d.compose.map(c=>[c.name,c.image,c.size]),[['db','postgres:16',3]]);assert(!JSON.stringify(d.compose).includes('secret'));
 // Files that name packages are read, but get no building. Passwords stay behind.
 const e=await readBatch([inputs('web/package.json','{"dependencies":{"vue":"3"}}'),inputs('src/main.js','x'),inputs('requirements-dev.txt','-i https://me:secret@host/simple'),inputs('build.gradle.kts','plugins {}'),inputs('big/go.mod','x'.repeat(200001))]);
 assert.deepEqual([...e.files.keys()],['build.gradle.kts','src/main.js']);assert.equal(e.skipped,0);
 assert.deepEqual(e.manifests,[['build.gradle.kts','plugins {}'],['requirements-dev.txt','-i https://host/simple'],['web/package.json','{"dependencies":{"vue":"3"}}']]);
 assert(['package.json','a/pyproject.toml','Shop.Api.csproj','go.mod'].every(wanted));assert(!['package-lock.json','tsconfig.json','node_modules/vue/package.json','notes.txt'].some(wanted));
 const many=await readBatch(Array.from({length:260},(_,i)=>inputs((i<250?'deep/er/p':'p')+i+'/package.json','{}')));
 assert.equal(many.manifests.length,200);assert(many.manifests.some(([p])=>p==='p259/package.json'));
 const get=d=>({name:'x',kind:'directory',values:async function*(){for(let x of d)yield x}});
 const sel=await collect(get([{name:'foo.py',kind:'file'},{name:'.env',kind:'file'},{...get([{name:'skip.js',kind:'file'}]),name:'node_modules'},{...get([{name:'store.ts',kind:'file'}]),name:'src'}]));
 assert.deepEqual(sel.map(e=>e.path),['foo.py','src/store.ts']);
 for(let [x,y] of [['1\\n2\\n3','1\\na\\n2\\n3'],[undefined,'new'],['deleted',undefined],['x','y'],['a\\n\\nb','a\\n\\nc\\nb']]){
   const r=diffLines(x,y);
   assert.deepEqual(r.filter(a=>a[0]!=='added').map(a=>a[2]),x?.split('\\n')||[]);
   assert.deepEqual(r.filter(a=>a[0]!=='removed').map(a=>a[2]),y?.split('\\n')||[])
 }
 console.log('PASS sample history, folder filtering, saved changes, additions, deletion, rebuild, LCOV and line comparisons');
})()
`;
eval(files.slice(0,4).join("")+run)
