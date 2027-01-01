'use strict';
// Connection detection on a small fictional shop with two interfaces.
const assert = require('node:assert/strict');
const { sourceFile } = require('./dist/project.js');
const { connect, apiKey, modelName } = require('./dist/links.js');
const { readCompose } = require('./dist/services.js');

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
  assert.equal(links.llm.provider, 'Bedrock');
  assert.deepEqual(links.llm.gateways, ['server/ai/gateway.py']);
  assert.deepEqual(links.llm.callers, ['server/ai/chat.py']);
  const models = Object.fromEntries(links.llm.models.map(m => [m.name, [...m.roles]]));
  assert.deepEqual(models, { 'Claude Opus 5.5': ['answer_model_id'], 'Titan Embed Text v2': ['embedding_model_id'], 'Claude Haiku 4.5': [], 'Claude Opus 4.8': [] });
  assert.deepEqual([...links.llm.models.find(m => m.kind === 'opus' && m.major === 5).callers], ['server/ai/gateway.py']);
  assert.deepEqual([...links.twins.get('web/src/labels.js')].sort(), ['admin/labels.js', 'web/src/labels.js']);
  assert.deepEqual(links.copies, [{ path: 'shared/money.js', app: links.home('web/src/main.jsx') }]);
  assert.equal(apiKey('/api/v2/users/7').key, 'users');
  assert.equal(modelName('global.anthropic.claude-sonnet-4-5-20250929-v1:0').name, 'Claude Sonnet 4.5');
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
  console.log('PASS routes, mounts, callers, depth, streaming, models, reused code and separate interfaces');
}
