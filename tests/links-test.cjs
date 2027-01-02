'use strict';
// Connection detection on a small fictional shop with two interfaces.
const assert = require('node:assert/strict');
const { sourceFile } = require('../web/project.js');
const { connect, factsOf, apiKey, modelName } = require('../web/links.js');
const { readCompose } = require('../web/services.js');

let targetTests;
const helper = Array.from({ length: 12 }, (_, i) => `export const label${i} = value => String(value) + ' item ${i}';`).join('\n');
const shop = {
  'server/app.js': "const express = require('express');\nconst orders = require('./orders');\nconst app = express();\napp.use('/api/v1/orders', orders);\napp.get('/api/v1/health', (req, res) => res.send('ok'));\n",
  'server/orders.js': "const { Router } = require('express');\nconst { findOrders } = require('./store');\nconst router = Router();\nrouter.get('/', (req, res) => res.json(findOrders()));\nrouter.post('/:id/refund', (req, res) => res.json(findOrders()));\nmodule.exports = router;\n",
  'server/store.js': "const { query } = require('./db/client');\nexports.findOrders = null;\nfunction findOrders() { return query('orders'); }\n",
  'server/db/client.js': "function query(name) { return [name]; }\nmodule.exports = { query };\n",
  'server/ai/chat.py': 'from fastapi import APIRouter\nfrom fastapi.responses import StreamingResponse\nfrom .gateway import ask\n\nrouter = APIRouter(prefix="/api/v1/chat")\n\n\n@router.get(\n    "/stream",\n)\nasync def stream():\n    return StreamingResponse(ask("hello"))\n',
  'server/ai/gateway.py': 'import boto3\nfrom .settings import settings\n\nclient = boto3.client("bedrock-runtime")\n\n\ndef ask(text):\n    return client.converse(modelId=settings.answer_model_id, messages=[text])\n',
  'server/ai/settings.py': 'class Settings:\n    answer_model_id: str = "us.anthropic.claude-opus-5-5"\n    embedding_model_id: str = "amazon.titan-embed-text-v2:0"\n    # or us.anthropic.claude-haiku-4-5-20251001-v1:0\n\n\nPRICES = {"claude-opus-5-5": "claude-opus-4-8"}\nsettings = Settings()\n',
  'server/tests/test_app.js': "const express = require('express');\nexpress().get('/api/v1/fake', () => {});\n",
  'server/report.py': 'from fastapi import FastAPI\napp = FastAPI()\n\n\n@app.get("/api/v1/reports/{id}")\ndef report(id):\n    return id\n',
  'web/index.html': '<div id="root"></div><script type="module" src="/src/main.jsx"></script>',
  'web/src/main.jsx': "import { createRoot } from 'react-dom/client';\nimport { Orders } from './Orders';\nimport { money } from '../../shared/money';\ncreateRoot(document.body).render(<Orders money={money} />);\n",
  'web/src/Orders.jsx': "export function Orders() {\n  fetch('/api/v1/orders');\n  fetch(`/api/v1/orders/${1}/refund`, { method: 'POST' });\n  new EventSource('/api/v1/chat/stream');\n  return <a href=\"/reports\">Reports</a>;\n}\n",
  'web/src/Status.jsx': "export const Status = () => fetch('/api/v1/health');\n",
  'web/src/labels.js': helper,
  'admin/index.html': '<div id="app"></div><script type="module" src="/main.jsx"></script>',
  'admin/main.jsx': "import { createRoot } from 'react-dom/client';\nfetch('/api/v1/orders');\ncreateRoot(document.body).render(<b />);\n",
  'admin/View.jsx': 'export const View = () => <b />;\n',
  'admin/labels.js': helper + '\n',
  'shared/money.js': "export const money = value => '$' + value;\n"
};
const project = (keep = () => true) => Object.fromEntries(Object.entries(shop).filter(([p]) => keep(p)));
module.exports = { project };

if (require.main === module) {
  const files = new Map(Object.entries(shop).map(([p, t]) => [p, sourceFile(p, t)]));
  const links = connect(files);
  const api = name => links.apis.find(a => a.key === name);
  const calls = a => [...a.callers.keys()].sort();
  assert.deepEqual(links.apps.map(a => a.name).sort(), ['admin', 'web']);
  assert.deepEqual(links.apis.map(a => a.key).sort(), ['chat', 'health', 'orders', 'reports']);
  assert.deepEqual(api('orders').endpoints.map(e => e.method + ' ' + e.url), ['GET /api/v1/orders', 'POST /api/v1/orders/:id/refund']);
  assert.deepEqual(links.apis.map(a => a.key + ':' + a.kind).sort(), ['chat:stream', 'health:read', 'orders:write', 'reports:read']);
  assert.deepEqual(calls(api('orders')), ['admin/main.jsx', 'web/src/Orders.jsx']);
  assert.deepEqual(calls(api('chat')), ['web/src/Orders.jsx']);
  assert.deepEqual(calls(api('reports')), [], 'a page link is not an API call');
  assert.equal(api('orders').depth, 2);
  assert.equal(api('health').depth, 0);
  assert(api('chat').llm && !api('orders').llm);
  assert.equal(links.llms[0].provider, 'Bedrock');
  assert.deepEqual(links.llms[0].gateways, ['server/ai/gateway.py']);
  assert.deepEqual(links.llms[0].callers, ['server/ai/chat.py']);
  const models = Object.fromEntries(links.llms[0].models.map(m => [m.name, [...m.roles]]));
  assert.deepEqual(models, { 'Claude Opus 5.5': ['answer_model_id'], 'Titan Embed Text v2': ['embedding_model_id'], 'Claude Haiku 4.5': [], 'Claude Opus 4.8': [] });
  assert.deepEqual([...links.llms[0].models.find(m => m.kind === 'opus' && m.major === 5).callers], ['server/ai/gateway.py']);
  assert.deepEqual([...links.twins.get('web/src/labels.js')].sort(), ['admin/labels.js', 'web/src/labels.js']);
  assert.deepEqual(links.copies, [{ path: 'shared/money.js', app: links.home('web/src/main.jsx') }]);
  assert.equal(apiKey('/api/v2/users/7').key, 'users');
  assert.equal(modelName('global.anthropic.claude-sonnet-4-5-20250929-v1:0').name, 'Claude Sonnet 4.5');
  // Model providers: each way to call one, and mentions that are not calls.
  const reaches = files => {
    const found = connect(new Map(Object.entries(files).map(([p, t]) => [p, sourceFile(p, t)])));
    return { found, by: Object.fromEntries(found.llms.map(l => [l.key, l])), keys: found.llms.map(l => l.key).sort().join() };
  };
  const ways = {
    'openai python': ['openai', 'a/llm.py', 'from openai import OpenAI\n\nclient = OpenAI()\n\ndef ask(text):\n    return client.responses.create(model="gpt-5.6", input=text)\n', 'GPT-5.6'],
    'openai module': ['openai', 'a/llm.py', 'import openai\n\ndef ask(text):\n    return openai.chat.completions.create(model="o4-mini", messages=[text])\n', 'o4 Mini'],
    'openai node': ['openai', 'a/llm.js', "import OpenAI from 'openai';\nconst client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });\nexport const ask = text => client.responses.create({ model: 'gpt-5.6-mini', input: text });\n", 'GPT-5.6 Mini'],
    'openai by address': ['openai', 'a/llm.py', 'import requests\n\ndef ask(text):\n    return requests.post("https://api.openai.com/v1/responses", json={"model": "gpt-4o"})\n', 'GPT-4o'],
    'openai on azure': ['openai', 'a/llm.py', 'from openai import AzureOpenAI\n\nclient = AzureOpenAI(azure_endpoint="https://shop.openai.azure.com")\n'],
    'openai go': ['openai', 'a/llm.go', 'package llm\n\nimport (\n\t"context"\n\t"github.com/openai/openai-go/v3"\n)\n\nfunc Ask() { client := openai.NewClient(); _ = client }\n'],
    'openai shell': ['openai', 'a/ask.sh', '#!/bin/sh\ncurl "https://api.openai.com/v1/models" -H "Authorization: Bearer $KEY"\n'],
    'xai library': ['xai', 'a/llm.py', 'from xai_sdk import Client\n\nclient = Client()\nchat = client.chat.create(model="grok-4.7")\n', 'Grok 4.7'],
    'xai through openai': ['xai', 'a/llm.py', 'import os\nfrom openai import OpenAI\n\nclient = OpenAI(\n    api_key=os.environ["XAI_API_KEY"],\n    base_url="https://api.x.ai/v1",\n)\n\ndef ask(text):\n    return client.chat.completions.create(model="grok-4.7", messages=[text])\n', 'Grok 4.7'],
    'xai through openai in node': ['xai', 'a/llm.ts', "import OpenAI from 'openai';\nconst options = { apiKey: key, baseURL: 'https://api.x.ai/v1' };\nexport const client = new OpenAI(options);\n"],
    'xai in the ai sdk': ['xai', 'a/llm.ts', "import { generateText } from 'ai';\nimport { xai } from '@ai-sdk/xai';\nexport const ask = prompt => generateText({ model: xai('grok-4.7'), prompt });\n"],
    'anthropic python': ['anthropic', 'a/llm.py', 'import anthropic\n\nclient = anthropic.Anthropic()\n\ndef ask(text):\n    return client.messages.create(model="claude-opus-5-6", messages=[text])\n', 'Claude Opus 5.6'],
    'anthropic node': ['anthropic', 'a/llm.js', "const Anthropic = require('@anthropic-ai/sdk');\nconst client = new Anthropic();\n"],
    'anthropic by address': ['anthropic', 'a/llm.js', "export const ask = body => fetch('https://api.anthropic.com/v1/messages', { method: 'POST', body });\n"],
    'claude on bedrock': ['bedrock', 'a/llm.py', 'from anthropic import AnthropicBedrock\n\nclient = AnthropicBedrock()\nanswer_model = "us.anthropic.claude-opus-5-5"\n', 'Claude Opus 5.5'],
    'another server': ['other', 'a/llm.py', 'from openai import OpenAI\n\nclient = OpenAI(base_url="http://localhost:8000/v1")\n'],
    'litellm prefix': ['xai', 'a/llm.py', 'import litellm\n\ndef ask(text):\n    return litellm.completion(model="xai/grok-4.7", messages=[text])\n', 'Grok 4.7'],
  };
  for (const [name, [key, path, text, model]] of Object.entries(ways)) {
    const got = reaches({ [path]: text, 'a/other.py': 'x = 1\n' });
    assert.equal(got.keys, key, name);
    assert.deepEqual(got.by[key].gateways, [path], name);
    assert(got.by[key].lines.get(path) > 0, name);
    if (model) assert.deepEqual(got.by[key].models.map(m => m.name), [model], name);
    assert(got.found.services.list.some(s => s.at === key && s.name === got.by[key].provider), name);
  }
  // An address kept in settings, and a request made somewhere else.
  const settings = 'class Settings:\n    xai_base_url: str = "https://api.x.ai/v1"\n\n\nsettings = Settings()\n';
  assert.equal(reaches({ 'a/settings.py': settings, 'a/llm.py': 'from openai import OpenAI\nfrom .settings import settings\n\nclient = OpenAI(base_url=settings.xai_base_url)\n' }).keys, 'xai');
  const asked = reaches({ 'a/settings.py': settings, 'a/llm.py': 'import httpx\nfrom .settings import settings\n\ndef ask(text):\n    return httpx.post(settings.xai_base_url + "/responses", json=text)\n' });
  assert.equal(asked.keys, 'xai');
  assert.deepEqual(asked.by.xai.gateways, ['a/llm.py']);
  // Several at once, each with its own files and models.
  const many = reaches({
    'a/one.py': ways['openai python'][2], 'a/two.py': ways['xai through openai'][2], 'a/three.py': ways['anthropic python'][2], 'a/four.py': shop['server/ai/gateway.py'], 'a/settings.py': shop['server/ai/settings.py'],
    'a/use.py': 'from .one import ask\nfrom .three import ask as other\n\ndef go():\n    return ask(other("a"))\n'
  });
  assert.equal(many.keys, 'anthropic,bedrock,openai,xai');
  assert.deepEqual(Object.values(many.by).map(l => l.gateways.join()).sort(), ['a/four.py', 'a/one.py', 'a/three.py', 'a/two.py']);
  assert.deepEqual(['openai', 'anthropic', 'xai'].map(k => many.by[k].callers.join()), ['a/use.py', 'a/use.py', '']);
  assert.deepEqual(['openai', 'xai', 'anthropic'].map(k => many.by[k].models.filter(m => m.roles.has('model')).map(m => m.name).join()), ['GPT-5.6', 'Grok 4.7', 'Claude Opus 5.6']);
  assert.deepEqual(many.by.bedrock.models.filter(m => m.roles.size).map(m => m.name).sort(), ['Claude Opus 5.5', 'Titan Embed Text v2']);
  // Mentions, comments, tests, types, prices and unused addresses are not calls.
  for (const [name, files] of Object.entries({
    comment: { 'a/x.py': '# from openai import OpenAI\n"""client = OpenAI() at https://api.openai.com/v1"""\nx = 1\n', 'a/y.js': "// import OpenAI from 'openai'\n// fetch('https://api.x.ai/v1')\nexport const y = 1;\n" },
    test: { 'tests/test_llm.py': ways['openai python'][2], 'a/x.py': 'x = 1\n' },
    types: { 'a/x.py': 'from openai import RateLimitError\n\ndef late(e):\n    return isinstance(e, RateLimitError)\n', 'a/y.ts': "import type OpenAI from 'openai';\nexport type Message = OpenAI.Chat.ChatCompletionMessage;\n" },
    prices: { 'a/prices.py': 'PRICES = {"gpt-5.6": 1, "grok-4.7": 2, "claude-opus-5-6": 3}\n' },
    address: { 'a/settings.py': settings, 'a/web.js': "app.use(helmet({ connectSrc: ['https://api.openai.com'] }));\n" }
  })) assert.equal(reaches(files).keys, '', name);
  assert.deepEqual(reaches({ 'a/prices.py': 'PRICES = {"gpt-5.6": 1, "grok-4.7": 2}\n' }).found.near.loose.get('xai').map(m => m.name), ['Grok 4.7']);
  // A way to a provider that a setting turns on is noted, and not counted.
  const maybe = reaches({ 'a/llm.py': 'from litellm import completion\n\ndef ask(name, direct):\n    model = f"anthropic/{name}" if direct else f"bedrock/{name}"\n    return completion(model=model)\n\nURL = "https://bedrock-runtime.us-east-1.amazonaws.com"\n', 'a/use.py': 'from .llm import ask\n\nask("a", False)\n' });
  assert.equal(maybe.keys, 'bedrock');
  assert.deepEqual(maybe.found.near.could.get('anthropic'), [{ path: 'a/llm.py', line: 4 }]);
  console.log('PASS model providers: libraries, addresses, several at once, and mentions that are not calls');
  // Services come from imports and calls. Comments, docstrings and tests do not count.
  const app = {
    'app/db.py': 'import psycopg\nfrom sqlalchemy import create_engine\n\nengine = create_engine("postgresql://")\n',
    'app/orders.py': 'from sqlalchemy import select\n\ndef all(session):\n    return session.execute(select(1))\n',
    'app/types.py': 'from sqlalchemy import Integer\n\nid = Integer\n',
    'app/files.py': 'import boto3\nfrom .settings import s3_bucket_name\n\ndef client():\n    return boto3.client("s3")\n\ndef put(name):\n    client().put_object(Bucket=s3_bucket_name)\n\ndef clean(name):\n    return name.strip()\n',
    'app/upload.py': 'from app.files import put\n\ndef go():\n    put("a")\n',
    'app/names.py': 'from app.files import clean\n\ndef go():\n    clean("a")\n',
    'app/settings.py': 's3_bucket_name = "a"\naws_region_name = "b"\n',
    'app/notes.py': 'import boto3\n"""Unlike boto3.client("s3") this does nothing."""\n# boto3.client("s3")\nx = 1\n',
    'app/ship.py': 'import subprocess\n\ndef run():\n    subprocess.run(["docker", "ps"])\n',
    'tests/test_files.py': 'import boto3\nboto3.client("s3")\n',
    'web/pay.ts': "import Stripe from 'stripe';\nexport const pay = new Stripe('k');\n"
  };
  const seen = connect(new Map(Object.entries(app).map(([p, t]) => [p, sourceFile(p, t)]))).services;
  const row = key => { const s = seen.list.find(s => s.key === key); return [s.name, [...s.opens.keys()], [...s.uses.keys()]]; };
  assert.deepEqual(row('database'), ['PostgreSQL', ['app/db.py'], ['app/orders.py']]);
  assert.deepEqual(row('s3'), ['Amazon S3', ['app/files.py'], ['app/upload.py']]);
  assert.deepEqual(row('docker'), ['Docker', ['app/ship.py'], []]);
  assert.deepEqual(row('stripe'), ['Stripe', ['web/pay.ts'], []]);
  assert.equal(seen.list.length, 4);
  assert.deepEqual([...seen.list.find(s => s.key === 's3').config].sort(), ['aws_region_name', 's3_bucket_name']);
  assert.equal(seen.of.get('app/files.py')[0].line, 5);
  // Bedrock and Amazon S3 are separate, even though both use boto3.
  assert.deepEqual(links.services.list.map(s => s.name).filter(n => /Bedrock|S3/.test(n)), ['Bedrock']);
  // Only names, images and sizes leave a compose file.
  const compose = readCompose('compose.yaml', 'x-app: &app\n  image: shop:1\n  restart: always\nservices:\n  db:\n    image: postgres:16 # data\n    environment:\n      POSTGRES_PASSWORD: hunter2\n  api:\n    <<: *app\n    command: serve\n  # off:\nvolumes:\n  data:\n');
  assert.deepEqual(compose, [
    { name: 'db', image: 'postgres:16', file: 'compose.yaml', line: 5, size: 3 },
    { name: 'api', image: 'shop:1', file: 'compose.yaml', line: 9, size: 4 }
  ]);
  assert(!JSON.stringify(compose).includes('hunter2'));
  console.log('PASS services: imports, calls, users, settings and compose files');
  {
  // Swift files are linked by the types they declare and mention.
    const swift = app => {
      const { uses } = connect(new Map(Object.entries(app).map(([p, t]) => [p, sourceFile(p, t)])));
      return Object.fromEntries([...uses].map(([p, to]) => [p, [...to].sort()]).filter(([, to]) => to.length));
    };
    const phone = {
      'App/ShopApp.swift': 'import SwiftUI\n@main\nstruct ShopApp: App {\n  var body: some Scene { WindowGroup { CartView() } }\n}\n',
      'App/CartView.swift': 'struct CartView: View {\n  @State private var store = CartStore.shared\n  enum Mode { case open }\n  var mode: Mode\n  let title = "Badge \\(Price(1).text) Ghost"\n}\n',
      'App/CartStore.swift': '/* Badge /* nested */ Price */\nfinal class CartStore {\n  static let shared = CartStore()\n  class func make() {}\n  struct Line {}\n}\nprivate struct Hidden {}\n',
      'App/Price.swift': 'public struct Price { let text = #"raw " Badge \\(Ghost)"# }\n',
      'App/Badge.swift': 'struct Badge<Ghost> { let g: Ghost; let h: Other.Price }\n',
      'App/Ghost.swift': 'protocol Ghost {}\n// CartStore\n',
      'App/Mode.swift': 'enum Mode {}\n',
      'App/Loose.swift': 'let a: Hidden, b: Line, c: Mock\n',
      'App/CartStore+Sum.swift': 'extension CartStore { func sum() -> Price { Price() } }\n',
      'ShopTests/CartTests.swift': 'struct Mock {}\nlet s = CartStore()\n'
    };
    assert.deepEqual(swift(phone), {
      'App/ShopApp.swift': ['App/CartView.swift'],
      'App/CartView.swift': ['App/CartStore.swift', 'App/Price.swift'],
      'App/CartStore+Sum.swift': ['App/CartStore.swift', 'App/Price.swift'],
      'ShopTests/CartTests.swift': ['App/CartStore.swift']
    });
    assert(factsOf('App/ShopApp.swift', sourceFile('App/ShopApp.swift', phone['App/ShopApp.swift'])).entry, '@main is a way in');
    assert(factsOf('ShopTests/CartTests.swift', sourceFile('', '')).side && !factsOf('App/Price.swift', sourceFile('', '')).side);
    // Package targets need an import, and a name with two equal owners is left out.
    assert.deepEqual(swift({
      'Package.swift': 'let package = Package(name: "Kit", targets: [.target(name: "Core"), .target(name: "UI"), .target(name: "Net")])\n',
      'Sources/Core/User.swift': 'public struct User {}\n',
      'Sources/Net/User.swift': 'struct User {}\n',
      'Sources/Net/Api.swift': 'import Core\nlet u: User\nlet v: Core.User\n',
      'Sources/UI/Row.swift': 'import Core\nlet u: User\n',
      'Sources/UI/Blind.swift': 'let u: User\n'
    }), { 'Sources/Net/Api.swift': ['Sources/Net/User.swift'], 'Sources/UI/Row.swift': ['Sources/Core/User.swift'] });
    assert.deepEqual(swift({ 'a/X.swift': 'struct X {}', 'b/X.swift': 'struct X {}', 'c/Y.swift': 'let x: X', 'a/Z.swift': 'let x: X' }), { 'a/Z.swift': ['a/X.swift'] });
    console.log('PASS Swift: types, packages, tests, comments and strings');
    // Members added by extensions, and names at the top level of a file.
    assert.deepEqual(swift({
      'Package.swift': 'let log = 1\n',
      'App/Styles.swift': 'struct Capsule: ButtonStyle {}\nextension ButtonStyle where Self == Capsule { static var capsule: Capsule { Capsule() } }\n',
      'App/View+Card.swift': 'extension View {\n  func card() -> some View { let inset = 4; return padding(inset) }\n  func padding() {}\n  private func secret() {}\n}\nfileprivate extension View { func quiet() {} }\n',
      'App/Table.swift': 'extension Table: Source { func rows() {} }\n',
      'App/Order.swift': 'struct Order { var total = 0; func ship() {} }\n',
      'App/Order+Sum.swift': 'extension Order {\n  static let preview = Order()\n  var taxed: Int { total }\n  func ship() {}\n}\n',
      'App/Item+Preview.swift': 'extension Item { static let preview = 1 }\n',
      'App/Order+Mail.swift': 'extension Order { func mail() { print(taxed) } }\n',
      'App/log.swift': 'func log(_ s: String) {}\nlet apiRoot = "x"\nprivate func hush() {}\nfunc total() {}\n',
      'App/A.swift': 'let a: S = .capsule\n',
      'App/B.swift': 'let c = d\n  .card().padding()\n',
      'App/C.swift': 'let e = f.rows(); let g = h.secret(); let i = j.quiet(); let k = l.ship(); let m = n.inset\n',
      'App/D.swift': 'let o = Order.preview\n',
      'App/E.swift': 'let p = q.preview\n',
      'App/F.swift': 'func r() { log("apiRoot") ; hush() }\n',
      'App/G.swift': 'func s(log: Int) { use(log) ; t(apiRoot: 1) }\n',
      'App/H.swift': 'struct U { let v = w(apiRoot) }\n',
      'App/I.swift': 'let x = y.log\n'
    }), {
      'App/Order+Sum.swift': ['App/Order.swift'], 'App/Order+Mail.swift': ['App/Order+Sum.swift', 'App/Order.swift'],
      'App/A.swift': ['App/Styles.swift'], 'App/B.swift': ['App/View+Card.swift'],
      'App/D.swift': ['App/Order+Sum.swift', 'App/Order.swift'], 'App/F.swift': ['App/log.swift'], 'App/H.swift': ['App/log.swift']
    });
    // Long comments and strings must not slow the reader down.
    const began = Date.now();
    factsOf('Big.swift', sourceFile('Big.swift', 'let a = [' + '"x", '.repeat(40000) + ']\n/*' + ' - '.repeat(60000) + '*/\nlet b = """\n' + 'word, '.repeat(40000) + '\n"""\n'));
    assert(Date.now() - began < 3000, 'large Swift file took ' + (Date.now() - began) + ' ms');
    console.log('PASS Swift: extensions and global names');
    const read = app => connect(new Map(Object.entries(app).map(([p, t]) => [p, sourceFile(p, t)])));
    // Packages show services and models, with or without a server.
    const phoneApp = read({
      'App/Main.swift': 'import SwiftUI\nimport FirebaseCore\n@main\nstruct Main: App { init() { FirebaseApp.configure() } }\n',
      'App/Files.swift': 'import AWSS3\n\n/* two\nlines */\nfinal class Files {\n  func make() async throws { client = try S3Client(region: "us-east-1") }\n}\n',
      'App/Upload.swift': 'struct Upload { let files = Files() }\n',
      'App/Db.swift': 'import GRDB\nlet db = try DatabaseQueue(path: "a")\n',
      'App/Rows.swift': 'import GRDB\nfunc rows() { try db.read { try Row.fetchAll($0) } }\n',
      'App/Quiet.swift': 'import StripeCore\n// STPAPIClient\n',
      'App/Plain.swift': 'let s = S3Client()\n',
      'App/Ask.swift': 'import SwiftAnthropic\nstruct Asker {\n  let answerModel = "claude-opus-5-5"\n}\n',
      'App/Web.swift': '// https://api.openai.com/v1\n',
      'App/Chat.swift': 'import SwiftUI\nstruct Chat { let asker = Asker() }\n'
    });
    const found = Object.fromEntries(phoneApp.services.list.map(s => [s.name, [[...s.opens.keys()], [...s.uses.keys()]]]));
    assert.deepEqual(found, {
      SQLite: [['App/Db.swift'], ['App/Rows.swift']], 'Amazon S3': [['App/Files.swift'], ['App/Upload.swift']],
      Anthropic: [['App/Ask.swift'], ['App/Chat.swift']], Firebase: [['App/Main.swift'], []]
    });
    assert.equal(phoneApp.services.of.get('App/Files.swift')[0].line, 6);
    assert.deepEqual(phoneApp.llms[0].models.map(m => [m.name, [...m.roles]]), [['Claude Opus 5.5', ['answerModel']]]);
    // A Vapor server, and an app that calls it.
    const both = read({
      'server/Package.swift': 'let package = Package(name: "Api", targets: [.executableTarget(name: "App")])\n',
      'server/Sources/App/routes.swift': 'import Vapor\nfunc routes(_ app: Application) throws {\n  app.get { req in "ok" }\n  app.get("api", "v1", "health") { req in Health.check() }\n  // app.get("api", "v1", "ghost") { req in 1 }\n  let api = app.grouped("api", "v1")\n  try api.register(collection: OrderController())\n  api.webSocket("live") { req, ws in }\n  req.client.get("https://x.com/api/v1/none")\n}\n',
      'server/Sources/App/OrderController.swift': 'import Vapor\nstruct OrderController: RouteCollection {\n  let store: OrderStore\n  func boot(routes: RoutesBuilder) throws {\n    let orders = routes.grouped("orders")\n    orders.get(use: index)\n    orders.group(":id") { order in\n      order.delete(use: self.remove)\n    }\n  }\n  func index(req: Request) async throws -> [Int] { try await store.list() }\n  func remove(req: Request) async throws -> Int { 1 }\n}\n',
      'server/Sources/App/OrderStore.swift': 'struct OrderStore { func list() -> [Int] { [] } }\n',
      'server/Sources/App/Health.swift': 'enum Health { static func check() -> String { "ok" } }\n',
      'ios/App.swift': 'import SwiftUI\n@main\nstruct Shop: App { let api = Api() }\n',
      'ios/Api.swift': 'import Foundation\nstruct Api {\n  let a = URL(string: "https://shop.example/api/v1/orders")!\n  func one(id: Int) { request("\\(base)/api/v1/orders/\\(id)") }\n  let h = base.appendingPathComponent("api/v1/health")\n  // "/api/v1/live"\n}\n'
    });
    const route = name => both.apis.find(a => a.key === name);
    assert.deepEqual(both.apps.map(a => a.name), ['ios']);
    assert.deepEqual(both.apis.map(a => a.key).sort(), ['health', 'live', 'orders', 'root']);
    assert.deepEqual(route('orders').endpoints.map(e => e.method + ' ' + e.url), ['GET /api/v1/orders', 'DELETE /api/v1/orders/:id']);
    assert.deepEqual([route('orders').depth, route('health').depth, route('live').kind], [1, 1, 'stream']);
    assert.deepEqual([...route('orders').callers], [['ios/Api.swift', [3, 4]]]);
    assert.deepEqual([[...route('health').callers.keys()], [...route('live').callers.keys()]], [['ios/Api.swift'], []]);
    const bird = read({ 'Sources/main.swift': 'import Hummingbird\nlet router = Router()\nrouter.get("/todos/:id") { _, _ in 1 }\n' });
    assert.deepEqual(bird.apis.map(a => a.key), ['todos']);
    // Every way to a model provider, and mentions that are not calls.
    for (const [key, text] of [
      ['openai', 'import OpenAI\nlet ai = OpenAI(apiToken: key)\n'],
      ['google', 'import GoogleGenerativeAI\nlet ai = GenerativeModel(name: "gemini-3-pro", apiKey: key)\n'],
      ['google', 'import FirebaseAI\nlet ai = FirebaseAI.firebaseAI()\n'],
      ['bedrock', 'import AWSBedrockRuntime\nlet ai = try BedrockRuntimeClient(region: "us-east-1")\n'],
      ['ollama', 'import OllamaKit\nlet ai = OllamaKit()\n'],
      ['anthropic', 'import Foundation\nfunc ask() async throws { _ = try await URLSession.shared.data(for: URLRequest(url: URL(string: "https://api.anthropic.com/v1/messages")!)) }\n'],
      ['other', 'import OpenAI\nlet ai = OpenAI(baseURL: "http://localhost:8000/v1")\n'],
      ['', 'let docs = "https://api.openai.com/v1"\n// import OpenAI\n']
    ]) assert.equal(read({ 'App/Ask.swift': text }).llms.map(l => l.key).join(), key, text);
    // The verb of a call decides which endpoint it uses, and names said often tie two files.
    const sent = read({
      'server/routes.swift': 'import Vapor\nfunc routes(_ app: Application) {\n  app.get("api", "orders", ":id") { req in 1 }\n  app.post("api", "orders", ":id") { req in 1 }\n}\n',
      'ios/App.swift': 'import SwiftUI\n@main\nstruct Shop: App { let a = Api(); let b = Api() }\n',
      'ios/Api.swift': 'import Foundation\nstruct Api {\n  func save(id: Int) {\n    var request = URLRequest(url: URL(string: "https://shop.example/api/orders/\\(id)")!)\n    request.httpMethod = "POST"\n  }\n}\n'
    });
    assert.deepEqual(sent.apis[0].endpoints.map(e => [e.method, e.uses]), [['GET', 0], ['POST', 1]]);
    assert.deepEqual(sent.talk, [{ a: 'ios/Api.swift', b: 'ios/App.swift', n: 2, both: false }]);
    assert(!read({ 'AppTests/Db.swift': 'import GRDB\nlet db = try DatabaseQueue()\n' }).services.list.length, 'tests use stand-ins');
    console.log('PASS Swift: package services, models, server routes and callers');
  }
  // Targets of an Xcode project, in both of its formats, part the code into islands.
  {
    const { xcodeTargets } = require('../web/xcode.js'), { readBatch } = require('../web/project.js');
    const object = (id, isa, rest) => `\t\t${id} /* ${isa} */ = {isa = ${isa}; ${rest}};\n`;
    const pbx = objects => `// !$*UTF8*$!\n{\n\tarchiveVersion = 1;\n\tobjects = {\n${objects.join('')}\t};\n\trootObject = P /* Project */;\n}\n`;
    const target = (id, name, kind, phases, folders = '') => object(id, 'PBXNativeTarget', `buildPhases = (${phases}); fileSystemSynchronizedGroups = (${folders}); name = ${name}; productType = "com.apple.product-type.${kind}"; `);
    const classic = pbx([
      object('P', 'PBXProject', 'mainGroup = G; projectDirPath = ""; targets = (T2, T1, T3, );'),
      object('G', 'PBXGroup', 'children = (GA, GW, F4, F5, ); sourceTree = "<group>";'),
      object('GA', 'PBXGroup', 'children = (F1, F2, ); path = Shop; sourceTree = "<group>";'),
      object('GW', 'PBXGroup', 'children = (F3, ); path = "Shop Widget"; sourceTree = "<group>";'),
      object('F1', 'PBXFileReference', 'path = ShopApp.swift; sourceTree = "<group>";'), object('F2', 'PBXFileReference', 'path = Item.swift; sourceTree = "<group>";'),
      object('F3', 'PBXFileReference', 'path = "Wid\\"get.swift"; sourceTree = "<group>";'), object('F4', 'PBXFileReference', 'path = Tests/ShopTests.swift; sourceTree = SOURCE_ROOT;'),
      object('F5', 'PBXFileReference', 'path = ../../Out.swift; sourceTree = "<group>";'),
      ...[1, 2, 3, 4, 5].map(n => object('B' + n, 'PBXBuildFile', `fileRef = F${n};`)),
      object('S1', 'PBXSourcesBuildPhase', 'files = (B1, B2, B5, );'), object('S2', 'PBXSourcesBuildPhase', 'files = (B3, B2, );'), object('S3', 'PBXSourcesBuildPhase', 'files = (B4, );'),
      target('T1', 'Shop', 'application', 'S1, '), target('T2', '"Shop Widget"', 'app-extension', 'S2, '), target('T3', 'ShopTests', 'bundle.unit-test', 'S3, ')
    ]);
    assert.deepEqual(xcodeTargets('ios/Shop.xcodeproj/project.pbxproj', classic).map(t => [t.name, t.kind, t.files]), [
      ['Shop Widget', 'app-extension', ['ios/Shop Widget/Wid"get.swift', 'ios/Shop/Item.swift']],
      ['Shop', 'application', ['ios/Shop/ShopApp.swift', 'ios/Shop/Item.swift']], ['ShopTests', 'bundle.unit-test', ['ios/Tests/ShopTests.swift']]]);
    const folders = pbx([
      object('P', 'PBXProject', 'mainGroup = G; projectDirPath = ""; targets = (T1, T2, );'),
      object('G', 'PBXGroup', 'children = (GA, GK, ); sourceTree = "<group>";'),
      object('GA', 'PBXFileSystemSynchronizedRootGroup', 'exceptions = (E1, E2, ); path = App; sourceTree = "<group>";'),
      object('GK', 'PBXFileSystemSynchronizedRootGroup', 'path = Kit; sourceTree = "<group>";'),
      object('E1', 'PBXFileSystemSynchronizedBuildFileExceptionSet', 'membershipExceptions = (Info.plist, Old/Gone.swift, ); target = T1;'),
      object('E2', 'PBXFileSystemSynchronizedBuildFileExceptionSet', 'membershipExceptions = (Shared.swift, ); target = T2;'),
      target('T1', 'App', 'application', '', 'GA, '), target('T2', 'Kit', 'framework', '', 'GK, ')
    ]);
    const readAll = async app => {
      const batch = await readBatch(Object.entries(app).map(([path, text]) => ({ path, get: async () => ({ size: text.length, lastModified: 1, text: async () => text }) })));
      return { ...batch, links: connect(batch.files, undefined, batch.manifests) };
    };
    for (const bad of ['', '{', '{objects = {}; rootObject = P;}', 'x'.repeat(50), classic.slice(0, 900)]) assert.deepEqual(xcodeTargets('a.xcodeproj/project.pbxproj', bad), []);
    targetTests = async () => {
      const app = {
        'App.xcodeproj/project.pbxproj': folders, 'App/Main.swift': 'import SwiftUI\n@main\nstruct Main: App { let b = Badge(); let s = Shared() }\n', 'App/Shared.swift': 'struct Shared {}\n',
        'App/Old/Gone.swift': 'struct Gone {}\n', 'Kit/Badge.swift': 'public struct Badge {}\n', 'Kit/Row.swift': 'let s = Shared()\n', 'Loose.swift': 'let a = 1\n'
      };
      const one = await readAll(app), at = p => one.links.home(p);
      assert(!one.files.has('App.xcodeproj/project.pbxproj') && !one.manifests[0][1].includes('PBX'), 'the project file stays behind');
      // A framework stays with the app.
      assert.equal(one.links.main, 'App'); assert.deepEqual(one.links.apps, []); assert.deepEqual(one.links.copies, []);
      assert.deepEqual(['App/Main.swift', 'App/Old/Gone.swift', 'Loose.swift', 'Kit/Badge.swift'].map(at), [-1, -1, -1, -1]);
      // So does it beside a server elsewhere, where the app is an island and keeps its bridge.
      const server = { 'App/Api.swift': 'let u = URL(string: "https://x.example/api/v1/orders")!\n', 'server/app.js': "const app = require('express')();\napp.get('/api/v1/orders', (q, r) => r.json([]));\n" };
      const two = await readAll({ ...app, ...server });
      assert.deepEqual(two.links.apps.map(a => a.name), ['App']); assert.deepEqual([...two.links.apis[0].callers.keys()], ['App/Api.swift']);
      assert.deepEqual(['server/app.js', 'App/Main.swift', 'Kit/Badge.swift'].map(two.links.home), [-1, 0, 0]);
      // Same names in two targets: each keeps to its own. Tests stay with the app.
      const old = await readAll({ 'ios/Shop.xcodeproj/project.pbxproj': classic, 'ios/Shop/ShopApp.swift': 'struct ShopApp { let i = Item() }\n', 'ios/Shop/Item.swift': 'struct Item {}\n', 'ios/Shop Widget/Wid"get.swift': 'let i = Item()\n', 'ios/Tests/ShopTests.swift': 'let i = Item()\n' });
      assert.deepEqual(old.links.apps.map(a => a.name), ['Shop Widget']); assert.equal(old.links.home('ios/Tests/ShopTests.swift'), -1); assert(old.links.copies.some(c => c.path === 'ios/Shop/Item.swift' && c.app === 0));
      // Only app clips and widgets part, and a widget is known by its name or its code.
      const kinds = { App: 'application', Clip: 'application.on-demand-install-capable', Stats: 'app-extension', Share: 'app-extension', Watch: 'application.watchapp2', Unit: 'bundle.unit-test', Screens: 'bundle.ui-testing' };
      const islands = (names, more = {}) => {
        const texts = { ...Object.fromEntries(names.map(n => [n + '/' + n + '.swift', n === 'Stats' ? 'import WidgetKit\nstruct Board: Widget { }\n' : 'import WidgetKit\n// struct Old: Widget {}\nstruct ' + n + 'Main {}\n'])), ...more };
        const list = names.map(n => ({ name: n, kind: kinds[n], files: n === 'Unit' ? ['Stats/Stats.swift'] : [], folders: [[n, []]] }));
        const links = connect(new Map(Object.entries(texts).map(([p, x]) => [p, sourceFile(p, x)])), undefined, [['App.xcodeproj/project.pbxproj', JSON.stringify(list)]]);
        return [links, names.map(n => n + ':' + (links.apps[links.home(n + '/' + n + '.swift')]?.name || 'main')).join(' ')];
      };
      assert.equal(islands(Object.keys(kinds))[1], 'App:main Clip:Clip Stats:Stats Share:main Watch:main Unit:main Screens:main');
      assert.equal(islands(Object.keys(kinds), server)[1], 'App:App Clip:Clip Stats:Stats Share:App Watch:App Unit:App Screens:App');
      assert.equal(islands(['Stats'])[1], 'Stats:main');
      // Without Swift files a target is no island.
      assert.deepEqual((await readAll({ 'App.xcodeproj/project.pbxproj': folders, 'App/main.m': 'int main() {}\n', 'Kit/a.m': 'int a;\n' })).links.apps, []);
      console.log('PASS Xcode: targets in both formats, shared files, and islands');
    };
  }
  // What each call is like decides what drives over its bridge.
  {
    const files = new Map(Object.entries({
      'server/api.py': [
        'from fastapi import APIRouter, UploadFile', 'from server.ai import ask', 'router = APIRouter(prefix="/api/v1/docs")',
        '@router.get("")', 'def every(limit: int = Query(100, le=5000)):', '    return rows(limit)',
        '@router.get("/{doc_id}")', 'def one(doc_id):', '    return row(doc_id)',
        '@router.post("")', 'def add(file: UploadFile):', '    return ask(file)',
        '@router.post("/question")', 'def question(text: str):', '    return ask(text)',
        '@router.patch("/{doc_id}")', 'def change(doc_id):', '    return save(doc_id)',
        '@router.get("/{doc_id}/file")', 'def file_of(doc_id):', '    return FileResponse(path(doc_id))',
        '@router.get("/live")', 'def live():', '    return StreamingResponse(news(), media_type="text/event-stream")', ''].join('\n'),
      'server/ai.py': 'import anthropic\nclient = anthropic.Anthropic()\nchat_model_id = "claude-opus-5-6"\ndef ask(text):\n    return client.messages.create(model=chat_model_id, messages=[text])\n',
      'web/src/main.tsx': 'import { createRoot } from "react-dom/client";\ncreateRoot(document.body);\n',
      'web/src/page.tsx': 'import React from "react";\nconst one = id => get(`/api/v1/docs/${id}`);\nconst watch = () => useQuery({ queryFn: () => get("/api/v1/docs/live"), refetchInterval: 1000 });\nconst save = id => fetch(`/api/v1/docs/${id}`, { method: "PATCH" });\n'
    }).map(([path, text]) => [path, { text }]));
    const api = connect(files).apis.find(a => a.key === 'docs'), of = (method, end) => api.endpoints.find(e => e.method === method && e.url.endsWith(end));
    assert.deepEqual([['GET', 'docs'], ['GET', '{doc_id}'], ['POST', 'docs'], ['POST', 'question'], ['PATCH', '{doc_id}'], ['GET', 'file'], ['GET', 'live']].map(([m, e]) => of(m, e).load),
      ['truck', 'car', 'trailer', 'bus', 'van', 'truck', 'train']);
    assert.match(of('POST', 'docs').why, /takes a file, and waits for a model/);
    assert(of('GET', '{doc_id}').uses === 1 && of('PATCH', '{doc_id}').uses === 1 && of('GET', 'file').uses === 0);
    assert(of('GET', 'live').uses === 3 && api.load.train > api.load.car, 'a call on a timer counts more');
    console.log('PASS call size, speed and live updates decide the traffic');
  }
  // What a file is built from.
  {
    const { constructFacts } = require('../web/constructs.js');
    const many = (text, n = 6) => Array.from({ length: n }, (_, i) => text.replaceAll('#', i)).join('\n');
    const made = (path, text) => constructFacts(path, text), main = (path, text) => made(path, text).main;
    const py = {
      threads: 'def run#(job):\n    worker = threading.Thread(target=job)\n    with threading.Lock():\n        worker.start()',
      objects: 'class Part#:\n    def __init__(self):\n        self.size = 1\n    def grow(self):\n        self.size += 1',
      models: 'class Row#(BaseModel):\n    name: str\n    size: int = Field(default=1)',
      queries: 'def read#(session):\n    return session.execute("SELECT a FROM b WHERE c = 1").fetchall()',
      database: 'def upgrade#():\n    op.create_table("a")\n    op.add_column("a", "b")',
      cache: '@lru_cache\ndef price#(key):\n    return cache.get(key)',
      tree: 'def walk#(graph, node):\n    edge = (node, graph)\n    return bfs(edge)',
      map: 'def index#():\n    seen = defaultdict(set)\n    return dict(seen.items())',
      list: 'def drain#(queue):\n    waiting = deque()\n    waiting.append(queue.pop())\n    return sorted(waiting)',
      functional: 'def step#(rows):\n    clean = [r.strip() for r in rows if r]\n    return functools.reduce(lambda a, b: a + b, clean)'
    };
    for (const [key, text] of Object.entries(py)) assert.equal(main('a.py', many(text)), key);
    assert.equal(main('a.py', many('def add#(a):\n    b = a + 1\n    return b')), 'plain');
    assert.equal(main('a.tsx', many('export const Card# = () => {\n  const [on, setOn] = useState(false);\n  return <div className="a"><Title onClick={() => setOn(!on)} /></div>;\n};')), 'screens');
    assert.equal(main('a.go', many('func run#() {\n\tvar wg sync.WaitGroup\n\tgo work(&wg)\n\twg.Wait()\n}')), 'threads');
    assert.equal(main('a.sql', many('CREATE TABLE a# (id int);')), 'database');
    // A chat thread is not parallel work, and a comment is not code.
    assert(!/threads/.test(JSON.stringify(made('chat.ts', many('export function openThread#(thread) {\n  return thread.messages.length;\n}')))));
    assert.equal(main('a.py', many('@@ a lru_cache and a cache\ndef add#(a):\n    b = a + 1\n    return b').replaceAll('@@', '#')), 'plain');
    // Less of something is a part, with the line of its first sign.
    const mixed = made('a.py', many(py.objects, 12) + '\n' + many(py.cache, 2));
    assert.equal(mixed.main, 'objects'); assert(mixed.parts.includes('cache') && mixed.units === 12);
    assert.equal(mixed.found.find(f => f[0] === 'cache')[1], 61);
    const pattern = text => made('a.py', text).pattern.map(p => p[0]);
    assert.deepEqual(pattern('class Store:\n    _instance = None'), ['singleton']);
    assert.deepEqual(pattern('class QueryBuilder:\n    pass'), ['builder']);
    assert.deepEqual(pattern('class OrderRepository:\n    pass'), ['repository']);
    assert.deepEqual(pattern('def rows():\n    yield 1'), ['iterator']);
    assert.deepEqual(pattern('total = 1'), []);
    // What a file is for. Tests always show as tests, and the others when nothing else stands out.
    const quiet = 'total = 1\n'.repeat(30);
    for (const p of ['tests/a.py', 'src/test_a.py', 'web/cart.test.ts', 'server/a_test.go', 'src/CartTests.swift', 'links-test.cjs']) { assert.equal(main(p, quiet), 'tests', p); assert.equal(main(p, many(py.objects, 12)), 'tests', p); }
    assert(made('tests/a.py', many(py.objects, 12)).parts.includes('objects'));
    for (const p of ['src/latest.py', 'src/contest.js', 'src/testimony.ts', 'src/inspect.py']) assert.equal(main(p, quiet), 'plain', p);
    for (const [p, text, kind] of [['src/routes/cart.ts', quiet, 'routes'], ['a.js', "app.get('/cart', show)\n", 'routes'], ['a.py', "@router.post('/cart')\n", 'routes'], ['scripts/seed.py', quiet, 'commands'], ['run.sh', quiet, 'commands'], ['a.py', 'import argparse\n', 'commands'], ['vite.config.ts', quiet, 'setup'], ['src/settings.py', quiet, 'setup']]) assert.equal(main(p, text), kind, p);
    assert.equal(main('src/routes/cart.py', many(py.objects, 12)), 'objects');
    // Files that use each other, counted without the import itself.
    const files = new Map(Object.entries({ 'a/one.py': 'from .two import help\n\nhelp()\nhelp()\n# help\n', 'a/two.py': 'def help():\n    return 1\n', 'a/three.py': 'from .two import help\n' }).map(([p, t]) => [p, sourceFile(p, t)]));
    assert.deepEqual(connect(files).talk, [{ a: 'a/one.py', b: 'a/two.py', n: 2, both: false }]);
    console.log('PASS constructs: what code is built from, parts, patterns and files that use each other');
  }
  // Outside libraries: what manifests list, and what files import.
  {
    const { manifestFacts, librariesOf } = require('../web/library.js');
    const read = (path, text) => manifestFacts(path, text).map(d => d.name + (d.version ? ' ' + d.version : '') + (d.dev ? ' dev' : ''));
    assert.deepEqual(read('package.json', '{"dependencies":{"react":"^19.1.0","@shop/ui":"workspace:*"},"devDependencies":{"vite":"~7.0.1"}}'), ['react 19.1.0', 'vite 7.0.1 dev']);
    assert.deepEqual(read('pyproject.toml', '[project]\nname = "shop"\nrequires-python = ">=3.12"\ndependencies = [\n  "fastapi>=0.115",  # web\n  "psycopg[binary]>=3.2",\n]\n[project.optional-dependencies]\ndev = ["pytest>=8"]\n[tool.ruff]\nselect = ["E"]\n'), ['fastapi 0.115', 'psycopg 3.2', 'pytest 8 dev']);
    assert.deepEqual(read('pyproject.toml', '[tool.poetry.dependencies]\npython = "^3.12"\nhttpx = "^0.28"\n[tool.poetry.group.dev.dependencies]\nmypy = {version = "^1.1"}\n'), ['httpx 0.28', 'mypy 1.1 dev']);
    assert.deepEqual(read('requirements.txt', '# web\nDjango==5.1\n-r base.txt\ncelery[redis]>=5\n'), ['Django 5.1', 'celery 5']);
    assert.deepEqual(read('go.mod', 'module shop.dev/app\n\nrequire (\n\tgithub.com/go-chi/chi/v5 v5.1.0\n\tgolang.org/x/sys v0.2.0 // indirect\n)\n'), ['github.com/go-chi/chi/v5 5.1.0']);
    assert.deepEqual(read('Cargo.toml', '[package]\nname = "shop"\n[dependencies]\nserde = { version = "1.0", features = ["derive"] }\nown = { path = "../own" }\n[dev-dependencies]\ninsta = "1.4"\n'), ['serde 1.0', 'insta 1.4 dev']);
    assert.deepEqual(read('Gemfile', "gem 'rails', '~> 8.0'\ngroup :test do\n  gem 'rspec'\nend\n"), ['rails 8.0', 'rspec dev']);
    assert.deepEqual(read('pom.xml', '<dependency><groupId>org.slf4j</groupId><artifactId>slf4j-api</artifactId><version>2.0</version></dependency>'), ['org.slf4j:slf4j-api 2.0']);
    assert.deepEqual(read('build.gradle', 'dependencies {\n  implementation "com.google.guava:guava:33.0"\n  testImplementation("junit:junit:4.13")\n}'), ['com.google.guava:guava 33.0', 'junit:junit 4.13 dev']);
    assert.deepEqual(read('a.csproj', '<PackageReference Include="Serilog" Version="4.0" />'), ['Serilog 4.0']);
    // Broken or hostile text gives nothing, and no name carries markup.
    assert.deepEqual(read('package.json', '{"dependencies":'), []);
    assert.deepEqual(read('package.json', '{"dependencies":{"<img src=x onerror=alert(1)>":"1"}}'), []);
    const files = new Map(Object.entries({
      'web/src/app.tsx': 'import React from "react";\nimport { Card } from "@shop/ui";\nimport fs from "node:fs";\nimport { x } from "./own";\nimport y from "@/lib/y";\n// import z from "left-pad";\nimport bad from "<b>";\n',
      'web/src/page.tsx': 'import {\n  useState\n} from "react";\nconst d3 = await import("d3-force/src/index.js");\n',
      'api/main.py': 'import json, yaml\nfrom fastapi import FastAPI\nfrom api.store import rows\nfrom PIL import Image\nfrom google.cloud import storage\n',
      'api/store.py': 'import os\nfrom fastapi import Depends\n',
      'cmd/main.go': 'import (\n\t"fmt"\n\t"github.com/go-chi/chi/v5/middleware"\n\t"shop.dev/app/own"\n)\n',
      'core/src/lib.rs': 'use std::io;\nuse serde_json::Value;\nuse crate::own;\n'
    }).map(([p, t]) => [p, sourceFile(p, t)]));
    const shelf = librariesOf(files, [['web/package.json', '{"dependencies":{"react":"19.1.0","zod":"4"}}'], ['go.mod', 'module shop.dev/app\nrequire github.com/go-chi/chi/v5 v5.1.0\n'], ['Cargo.toml', '[dependencies]\nserde-json = "1"\n']]);
    assert.deepEqual(shelf.list.map(b => b.name + ' ' + b.users.length).sort(), ['@shop/ui 1', 'd3-force 1', 'fastapi 2', 'github.com/go-chi/chi/v5 1', 'google-cloud-storage 1', 'pillow 1', 'pyyaml 1', 'react 2', 'serde-json 1']);
    assert.equal(shelf.idle, 1, 'zod is listed and never imported');
    const react = shelf.list.find(b => b.name === 'react'); assert.equal(react.version, '19.1.0'); assert.deepEqual(react.users, [['web/src/app.tsx', 1], ['web/src/page.tsx', 1]]);
    assert.equal(shelf.list.find(b => b.name === 'pillow').users[0][1], 4);
    assert.deepEqual(librariesOf(new Map([['a.py', sourceFile('a.py', 'import os\n')]]), [['requirements.txt', 'django\n']]).list, []);
    console.log('PASS library: manifests, imports, versions, and only what is used');
  }
  console.log('PASS routes, mounts, callers, depth, streaming, models, reused code and separate interfaces');
}
targetTests?.().catch(error => { console.error(error); process.exitCode = 1; });
