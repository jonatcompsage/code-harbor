'use strict';
// The sample sources are displayed as text. Imported projects are never executed.
function storefront() {
  const snippets={
    'catalog/slug.js':function slug(title) { return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'); },
    'catalog/product.js':function product(id, price, name) {
      if (!id || !name) throw Error("Missing product");
      return { id, price, name, active: true };
    },
    'orders/summary.js':function summary(lines) {
      const units = lines.reduce((sum, line) => sum + line.quantity, 0);
      const total = lines.reduce((sum, item) =>
        sum + item.quantity * item.price, 0);
      return { units, total };
    },
    'orders/shipping.js':function shipping(weight, express) {
      if (weight <= 0) return 0;
      if (express) return 1800;
      return weight > 10 ? 1250 : 500;
    },
    'payments/currency.js':function currency(amount, unit) {
      const format = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: unit
      });
      return format.format(amount / 100);
    },
    'identity/signIn.js':async function signIn(client, form) {
      const account = await client.open(form);
      return { name: account.name, id: account.id };
    },
    'api/client.js':function client(transport) {
      return {
        products: () => transport.get('/products'),
        orders: () => transport.get('/orders')
      };
    },
    'catalog/stock.js':function reserve(available, count) {
      if (count > available) throw Error("Sold out");
      if (count < 1) throw Error("Invalid quantity");
      return available - count;
    },
    'catalog/search.js':function search(products, query, options = {}) {
      const { category, maxPrice, limit = 25 } = options;
      const terms = query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      const matches = [];
      for (const item of products) {
        if (!item.active) continue;
        if (category && item.category !== category) continue;
        if (maxPrice != null && item.price > maxPrice) continue;
        const name = item.name.toLowerCase();
        const found = terms.every(term => name.includes(term));
        if (!found) continue;
        matches.push(item);
      }
      matches.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      return matches.slice(0, limit);
    },
    'events/observer.js':class Observer {
      constructor() {
        this.listeners = new Set();
      }

      subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
      }

      publish(event) {
        for (const listener of this.listeners) {
          listener(event);
        }
      }
    },
    'orders/cart.js':class Cart {
      constructor() {
        this.items = new Map();
      }
      add(id, quantity = 1) {
        const count = this.items.get(id) || 0;
        this.items.set(id, count + quantity);
      }
      remove(id) {
        this.items.delete(id);
      }
    },
    'payments/gateway.js':class PaymentGateway {
      constructor(provider, events) {
        this.provider = provider;
        this.events = events;
      }

      async charge(order) {
        const request = {
          orderId: order.id,
          currency: order.currency,
          amount: order.total
        };
        const result = await this.provider.pay(request);
        const status = this.statusOf(result);
        this.events.publish({ orderId: order.id, status });
        return status;
      }

      statusOf(result) {
        if (result.expired) return 'timeout';
        if (result.approved) return 'approved';
        return 'declined';
      }
    },
    'identity/profile.js':function profile(account) {
      const { id, name, avatar } = account;
      return { id, name, avatar };
    },
    'api/routes.js':function routes(app, services) {
      app.get('/products', services.list);
      app.get('/orders', services.orders);
      app.post('/checkout', services.checkout);
    },
    'catalog/categories.js':function categories(items) {
      return uniq(items.map(product => product.category)).sort();
    },
    'catalog/filters.js':function withinRange(items, min, max) {
      return items.filter(p => p.price >= min && p.price <= max);
    },
    'orders/price.js':function price(order) {
      const subtotal = order.items.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0
      );
      const tax = Math.round(subtotal * order.taxRate);
      return subtotal + tax + order.shipping;
    },
    'payments/checkout.js':async function checkout(order, api) {
      if (!order.id) throw Error("Missing ID");
      if (!order.total) return 'free';
      if (order.total < 0) throw Error("Negative total");
      if (order.method === 'card') return api.card(order);
      if (order.method === 'bank') return api.bank(order);
      if (order.method === 'wallet') return api.wallet(order);
      throw Error("Unsupported method");
    },
    'payments/ledger.js':class Ledger {
      constructor() { this.records = []; }
      record(entry) {
        this.records.push({ ...entry });
      }
      entriesFor(id) {
        return this.records.filter(r => r.account === id);
      }
    },
    'identity/access.js':function verify(request, session) {
      const user = jwt.verify(session.token, session.key);
      if (!user.id) throw Error("Sign in");
      return { ...request, userId: user.id };
    },
    'api/bridge.js':function bridge(request, handlers) {
      const handler = handlers[request.route];
      if (!handler) throw Error("Route missing");
      return handler(request);
    },
    'store/isOpen.js':function isOpen(hour) { return hour >= 9 && hour < 18; },
    'store/address.js':function address(store) {
      return [store.street, store.city, store.state].join(', ');
    },
    'orders/receiptFactory.js':function receiptFactory(order, timestamp) {
      return {
        id: order.id,
        issued: dayjs(timestamp).toISOString(),
        amount: order.total,
        currency: order.currency
      };
    },
    'orders/notify.js':async function notify(sender, account, receipt) {
      const message = {
        to: account.email,
        subject: "Your receipt",
        content: receipt
      };
      return sender.send(message);
    },
    'shipping/labels.js':function label(address) {
      return [address.name, address.street, address.zip].join(' · ');
    },
    'shipping/dispatch.js':function dispatch(queue, order) {
      queue.push({ id: order.id, state: 'ready' });
    },
    'shipping/estimate.js':function estimate(days) { return days > 1 ? days + " days" : "Tomorrow"; },
    'store/logo.js':function logo(name) { return name.slice(0, 2).toUpperCase(); },
    'store/hours.js':function hours(open, close) { return { open: dayjs(open), close: dayjs(close) }; },
    'tests/price.test.js':function check(price) {
      const total = price({ items: [], taxRate: 0, shipping: 0 });
      if (total !== 0) throw Error("Empty cart");
    },
    'tests/gateway.test.js':function checkStatus(gateway) {
      const paid = gateway.statusOf({ approved: true });
      const rejected = gateway.statusOf({ approved: false });
      console.assert(paid === 'approved');
      console.assert(rejected === 'declined');
    },
    'events/metrics.js':function metrics(events) {
      const counts = new Map();
      let approved = 0;
      for (const event of events) {
        const key = event.status;
        counts.set(key, (counts.get(key) || 0) + 1);
        if (key === 'approved') approved++;
      }
      return {
        counts,
        approved,
        total: events.length,
        rate: events.length ? approved / events.length : 0
      };
    },
    'events/log.js':function log(sink, message) { sink.write(message); },
    'events/clock.js':function clock() { return dayjs().valueOf(); },
    'catalog/priceCache.js':function priceCache(load, ttl = 60000) {
      const cache = new Map();
      return async id => {
        const cached = cache.get(id);
        if (cached && cached.expires > Date.now()) return cached.price;
        const price = await load(id);
        cache.set(id, { price, expires: Date.now() + ttl });
        return price;
      };
    },
    'catalog/categoryTree.js':function categoryTree(rows) {
      const nodes = new Map(rows.map(row => [row.id, { ...row, leaves: [] }]));
      const root = { name: 'All', leaves: [] };
      for (const node of nodes.values()) {
        const parent = nodes.get(node.parentId) || root;
        parent.leaves.push(node);
      }
      const depth = node =>
        1 + Math.max(0, ...node.leaves.map(leaf => depth(leaf)));
      return { root, depth: depth(root) };
    },
    'orders/queries.js':function queries(db) {
      return {
        open: account => db.query(
          'SELECT id, total FROM orders WHERE account = $1 ORDER BY placed', [account]),
        late: days => db.query(
          'SELECT id, account FROM orders WHERE sent IS NULL AND age > $1', [days]),
        cancel: id => db.query(
          'UPDATE orders SET state = $2 WHERE id = $1', [id, 'cancelled'])
      };
    },
    'orders/schema.js':function schema(db) {
      return db.begin(run => {
        run('CREATE TABLE orders (id text, account text, total integer)');
        run('CREATE TABLE lines (order_id text, product text, quantity integer)');
        run('CREATE INDEX orders_account ON orders (account)');
        run('CREATE INDEX lines_order ON lines (order_id)');
      });
    },
    'shipping/workers.js':function printAll(labels, size = 4) {
      const workers = Array.from({ length: size }, () => new Worker('print.js'));
      const jobs = labels.map((label, i) => new Promise(done => {
        const worker = workers[i % size];
        worker.addEventListener('message', done, { once: true });
        worker.postMessage(label);
      }));
      return Promise.all(jobs).finally(() => workers.forEach(w => w.terminate()));
    }
  };
  // The outside libraries some of them use.
  const day="import dayjs from 'dayjs';\n\n",brings={'catalog/categories.js':"import { uniq } from 'lodash';\n\n",'identity/access.js':"import jwt from 'jsonwebtoken';\n\n",'orders/receiptFactory.js':day,'store/hours.js':day,'events/clock.js':day};
  const paths=Object.keys(snippets),src=fn=>'export '+fn.toString().replace(/^    /gm,'');
  let files=new Map(paths.map(p=>[p,sourceFile(p,(brings[p]||'')+src(snippets[p]))]));
  const checkout=paths[17],gateway=paths[11],gate=files.get(gateway);
  files.delete(gateway);
  const frames=[];
  const manifests=[['package.json',JSON.stringify({name:'storefront',dependencies:{dayjs:'^1.11.13',jsonwebtoken:'^9.0.2',lodash:'^4.17.21'}},null,2)]];
  function save(title,detail){frames.push({title,detail,files:new Map(files),manifests})}
  save('Launch','One checkout handles every payment.');
  files.set(gateway,gate);
  files.set(checkout,sourceFile(checkout,src(snippets[checkout]).replace('  if (!order.id)',"  if (order.gateway) return api.charge(order);\n  if (!order.id)")));
  save('Migration','New orders start using the payment gateway.');
  files.set(checkout,{...files.get(checkout),retired:true});
  save('Retired','The old checkout is out of service but still in the project.');
  files.delete(checkout);
  save('Cleared','The original checkout was deleted.');
  files.set(checkout,sourceFile(checkout,src(function checkout(order, methods) {
      // Select a payment strategy at runtime.
      const strategy = methods[order.method];
      if (!strategy) throw Error("Unknown payment method");
      return strategy.charge(order);
    })));
  files.set(paths[24],sourceFile(paths[24],src(snippets[paths[24]]).replace('Your receipt','Order confirmation')));
  files.set(paths[27],sourceFile(paths[27],src(function estimate(days) {
      if (days <= 0) return 'Today';
      return days > 1 ? days + ' days' : 'Tomorrow';
    })));
  save('Rebuilt','Three payment strategies share one entrance.');
  for(const f of frames){
    for(const [path,file] of f.files){
      if(file.cov)continue;
      file.cov=new Map();
      file.text.split('\n').forEach((line,i)=>{
        if(line.trim()&&line.trim()!=='}')file.cov.set(i+1, !line.includes('expired') && (i+paths.indexOf(path))%9!==7);
      });
    }
  }
  return {frames,paths};
}
function sourceFile(path,text,meta=''){
  const lines=text.split('\n');
  const count=lines.reduce((n,l)=>n+Number(!!l.trim()),0);
  const branches=(text.replace(/\/\/.*|^\s*#.*$/gm,'').match(/\b(?:if|case|for|while|catch|elif|except)\b|&&|\|\||\?(?![.?])/g)||[]).length;
  const style=/\bstrategy\b/i.test(text)?'Strategy':/observer|\.subscribe\(|\bsubscribe\s*\(/i.test(text)?'Observer':/factory/i.test(path.split('/').pop())?'Factory':'';
  return {path,text,count,branches,style,meta};
}
function statusAt(frames,i,path){
  const now=frames[i].files.get(path),prev=frames[i-1]?.files.get(path);
  if(!now)return prev?'deleted':'absent';
  if(!i)return 'same';
  if(!prev)return frames.slice(0,i-1).some(f=>f.files.has(path))?'rebuilt':'added';
  if(now.retired&&!prev.retired)return 'retired';
  if(prev.retired&&!now.retired)return 'changed';
  return now.text!==prev.text?'changed':'same';
}
function changesAt(frames,i){
  if(!i)return [];
  const keys=new Set([...frames[i].files.keys(),...frames[i-1].files.keys()]);
  return [...keys].map(path=>({path,status:statusAt(frames,i,path)})).filter(r=>r.status!=='same');
}
function coverageOf(f){
  if(!f?.cov?.size)return null;
  return Math.round(100*[...f.cov.values()].filter(Boolean).length/f.cov.size);
}
const skipFolder=n=>n.startsWith('.')||/^(node_modules|dist|vendor|build|target|out|venv|__pycache__|bower_components|Pods|bin|obj|cache|generated|third_party)$/i.test(n);
const allowedSource=n=>!n.startsWith('.')&&!/\.min\./i.test(n)&&/\.(?:[cm]?[jt]sx?|py|rs|go|java|c|cc|cpp|cs|h|hpp|rb|php|kt|kts|swift|scala|lua|exs?|dart|html?|s?css|vue|svelte|sql|sh|r|pl|gd|m|mm|clj|fs|zig|astro)$/i.test(n);
// Files that name the packages a project uses. Lock files are left out: they
// repeat these names with thousands of others behind them.
const isManifest=n=>/^(?:package\.json|pyproject\.toml|requirements(?:[-_.][\w.-]+)?\.txt|setup\.cfg|Pipfile|go\.mod|Cargo\.toml|Gemfile|composer\.json|pom\.xml|build\.gradle(?:\.kts)?|[\w.-]+\.csproj)$/.test(n);
const mostManifests=200;
// Whether a path, as Git writes it, belongs on the map or says something about it.
function wanted(name){
  const parts=name.split('/'),base=parts.pop();
  return !!name&&!name.includes('\\')&&!/^([a-z]:)?\//i.test(name)&&!parts.some(part=>!part||skipFolder(part))&&(base==='lcov.info'||isCompose(base)||isManifest(base)||allowedSource(base))
}
async function collect(handle){
  const result=[];
  async function visit(dir,prefix){
    for await(const entry of dir.values()){
      if(entry.kind==='directory'){
        if(!skipFolder(entry.name))await visit(entry,prefix+entry.name+'/');
      }else if(wanted(prefix+entry.name))result.push({path:prefix+entry.name,get:()=>entry.getFile()});
    }
  }
  await visit(handle,'');
  return result;
}
function parseCoverage(text,files){
  let current=null;
  const map=new Map();
  for(const line of text.split(/\r?\n/)){
    if(line.startsWith('SF:')){
      let path=line.slice(3).replace(/\\/g,'/').replace(/^\.\//,'');
      while(!files.has(path)&&path.includes('/'))path=path.slice(path.indexOf('/')+1);
      current=files.has(path)?path:null;
      if(current&&!map.has(current))map.set(current,new Map());
    }else if(current&&line.startsWith('DA:')){
      let [num,hits]=line.slice(3).split(',').map(Number);
      if(num>0)map.get(current).set(num,hits>0);
    }
  }
  return map;
}
// Defaults for one snapshot. Every other budget grows in step with the files.
const snapshotLimits={files:480,bytes:18e6},mostFiles=3000,largestFile=650000;
function limitsFor(files){
  const scale=Math.max(1,files/snapshotLimits.files);
  return {files,bytes:Math.round(snapshotLimits.bytes*scale),historyBytes:Math.round(Math.min(40e6*scale,150e6)),historyPaths:Math.round(720*scale)}
}
// When not everything fits, code comes before tests, and tests before pages and
// examples. Only the path counts, so the choice stays the same as files change.
function byWorth(a,b){
  const rank=p=>/(^|\/)(docs?|examples?|samples?|fixtures?|benchmarks?|demos?)\//i.test(p)||/\.(html?|s?css)$/i.test(p)?2:/(^|\/)(tests?|__tests__|specs?|e2e)\/|[._-](test|spec)\.|(^|\/)test_/i.test(p)?1:0;
  return rank(a.path)-rank(b.path)||byPath(a,b)
}
const byPath=(a,b)=>a.path.localeCompare(b.path);
// Opens each entry, and up to `width` of the ones after it at the same time.
function readAhead(entries,width,fresh){
  const jobs=[];
  const open=async({path,get})=>{
    const f=await get();if(!f)return null;
    let text=null;const read=()=>text??=Promise.resolve(f.text());
    if(width>1&&fresh(path,f))read().catch(()=>{});
    return {size:f.size,lastModified:f.lastModified,text:read}
  };
  return i=>{
    for(let n=i;n<Math.min(entries.length,i+width);n++)if(!jobs[n]){jobs[n]=open(entries[n]);jobs[n].catch(()=>{})}
    const job=jobs[i];jobs[i]=true;return job
  }
}
async function readBatch(entries,previous,limits=snapshotLimits,{width=1,note}={}){
  const files=new Map(),metaOf=f=>f.lastModified+'-'+f.size,nameOf=p=>p.split('/').pop(),plain=p=>allowedSource(nameOf(p));
  // The manifests closest to the top say the most about a project.
  const depth=p=>p.split('/').length,lists=new Set(entries.map(e=>e.path).filter(p=>isManifest(nameOf(p))).sort((a,b)=>depth(a)-depth(b)||(a<b?-1:1)).slice(0,mostManifests));
  // `over` counts only the files left out by the file limit.
  let reports=[],compose=[],manifests=[],used=0,skipped=0,over=0;
  const count=entries.filter(e=>plain(e.path)).length,tight=count>limits.files;
  entries.sort(tight?byWorth:byPath);
  const next=readAhead(entries,width,(path,f)=>f.size<=largestFile&&previous?.files.get(path)?.meta!==metaOf(f));
  for(const [i,{path}] of entries.entries()){
    const source=plain(path),full=source&&files.size>=limits.files;
    if(full){skipped++;over++}
    if(full&&!lists.has(path))continue;
    const f=await next(i);
    if(!f)continue;
    if(isCompose(nameOf(path))){if(f.size<=200000)compose.push(...readCompose(path,await f.text()||''));continue}
    // A package address can hold a password. It stays behind.
    if(lists.has(path)&&f.size<=200000){const text=await f.text();if(text)manifests.push([path,text.replace(/:\/\/[^\s/@"']+@/g,'://')])}
    if(full)continue;
    if(path.endsWith('lcov.info')){
      if(f.size<=4e6)reports.push(await f.text()||'');
      continue;
    }
    if(!source)continue;
    if(f.size>largestFile||f.size+used>limits.bytes){skipped++;continue}
    const key=metaOf(f),prev=previous?.files.get(path);
    const text=prev&&prev.meta===key?prev.text:await f.text();
    if(text==null)continue;
    const item=prev&&prev.meta===key?prev:sourceFile(path,text,key);
    if(item.text.includes('\0')){skipped++;continue}
    files.set(path,item);used+=f.size;
    if(files.size%8===0)note?.(files.size,Math.min(count,limits.files))
  }
  if(tight){const sorted=[...files].sort(([a],[b])=>a.localeCompare(b));files.clear();for(const [path,file] of sorted)files.set(path,file)}
  const coverage=parseCoverage(reports.join('\n'),files);
  for(const [path,file] of files)if(coverage.has(path)||file.cov)files.set(path,{...file,cov:coverage.get(path)});
  manifests.sort(([a],[b])=>a<b?-1:1);
  return {files,skipped,over,compose,manifests};
}
function diffLines(before,after){
  let a=before===undefined?[]:before.split('\n'),b=after===undefined?[]:after.split('\n'),out=[];
  let x=0,y=0;
  while(x<a.length||y<b.length){
    if(x<a.length&&y<b.length&&a[x]===b[y]){x++;out.push(['',y+1,b[y++]]);continue}
    let plus=0,minus=0,score=Infinity;
    if(x<a.length&&y<b.length){
      const match=new Map();
      for(let j=y;j<Math.min(b.length,y+48);j++)if(!match.has(b[j]))match.set(b[j],j);
      for(let i=x;i<Math.min(a.length,x+48);i++){
        const j=match.get(a[i]);
        if(j!=null&&i-x+j-y<score){plus=j-y;minus=i-x;score=plus+minus}
      }
    }
    if(!isFinite(score)){plus=+(y<b.length);minus=+(x<a.length)}
    while(minus--)out.push(['removed',x+1,a[x++]]);
    while(plus--)out.push(['added',y+1,b[y++]]);
  }
  return out;
}

// The command-line reader shares the browser's filters and limits.
if (typeof module !== 'undefined' && module.exports) {
  if (typeof isCompose === 'undefined') Object.assign(globalThis, require('./services.js'));
  module.exports = { skipFolder, allowedSource, isManifest, wanted, mostFiles, largestFile, limitsFor, snapshotLimits, readBatch, sourceFile, coverageOf, changesAt, statusAt };
}
