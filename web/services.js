'use strict';
// Outside services a file works with, found from its imports and calls. A word
// in a comment is not enough. One row here adds a service.
//   lib    the library, as imported     opens  code that makes the connection
//   calls  code that uses one           image  a container that provides it
//   swift  the same three for Swift, where `lib` is a module from a package
const services=[
  {key:'database',swift:{lib:/^(?:GRDB|SQLite|SQLiteNIO|FMDB|PostgresNIO|PostgresKit|PostgresClientKit|MySQLNIO|MySQLKit|RealmSwift|Fluent\w*)$/,opens:/\b(?:Database(?:Queue|Pool)|FMDatabase(?:Queue|Pool)?|Connection|PostgresClient|(?:Postgres|MySQL|SQLite)Connection(?:\.(?:connect|open))?|Realm)\s*\(|\.databases\.use\(/,calls:/\.(?:fetchAll|fetchOne|fetchCount|execute\w*|prepare|query|save|insert|update|delete|create|read|write|objects|pluck)\s*\(/},name:'Database',color:0x2f6bff,emblem:'drum',lib:/^(?:sqlalchemy|sqlmodel|psycopg2?|asyncpg|alembic|sqlite3|aiosqlite|pymysql|MySQLdb|peewee|django\.db|pg|postgres|mysql2?|knex|typeorm|sequelize|drizzle-orm|better-sqlite3|@prisma\/client|database\/sql|gorm\.io\/gorm|github\.com\/(?:jackc\/pgx|lib\/pq|jmoiron\/sqlx))(?:$|[./])/,
    opens:/\b(?:create_(?:async_)?engine|(?:psycopg2?|asyncpg|sqlite3|aiosqlite|pymysql)\.(?:connect|create_pool)|new (?:Pool|PrismaClient|Sequelize|DataSource)|mysql\.create(?:Connection|Pool)|sql\.Open|sqlx\.(?:Open|Connect)|pgxpool\.New\w*|gorm\.Open|knex)\s*\(/,
    calls:/\.(?:execute|executemany|scalars?|commit|flush|fetchall|fetchone|add_all|query|raw|(?:Query|QueryRow|Exec)(?:Context)?)\s*\(|\bop\.(?:create|drop|add|alter|execute|bulk)\w*\(/,image:/postgres|pgvector|postgis|timescale|mysql|mariadb/,
    variants:[['PostgreSQL',/psycopg|asyncpg|pgvector|postgres|jackc\/pgx|lib\/pq|from ["']pg["']/i],['MySQL',/pymysql|mysql|mariadb/i],['SQLite',/sqlite|\b(?:GRDB|FMDB)\b/i],['Realm',/\bRealmSwift\b/]]},
  {key:'s3',swift:{lib:/^(?:SotoS3|AWSS3|AWSS3StoragePlugin)$/,opens:/\bS3(?:Client|TransferManager)?\s*\(|\bAWSS3(?:StoragePlugin\s*\(|TransferUtility\b)/},name:'Amazon S3',color:0xe6299b,emblem:'bucket',lib:/^(?:boto3|aioboto3|aiobotocore|minio|aws-sdk|@aws-sdk\/client-s3|github\.com\/aws\/aws-sdk-go.*\/s3)(?:$|[./])/,opens:/\b(?:client|resource|create_client)\(\s*["']s3["']|new (?:AWS\.)?S3(?:Client)?\(|\bMinio\(|s3\.NewFromConfig\(/,config:/\b(?:\w*_)?(?:s3|aws)_\w+/gi,image:/seaweedfs|minio|localstack|ceph/},
  {key:'docker',name:'Docker',color:0x18c7ea,emblem:'crates',lib:/^(?:docker|dockerode|aiodocker)(?:$|[./])/,opens:/\[\s*["']docker["']\s*,|\bdocker\.(?:from_env|DockerClient)\(|new Docker\(|^[ \t]*(?:sudo )?docker(?:-compose)? [a-z]/m,bare:/docker/},
  {key:'litellm',name:'LiteLLM',color:0xb9ee3c,emblem:'gate',lib:/^litellm(?:$|[./])/,opens:/\b(?:litellm\.)?a?(?:completion|embedding|responses|rerank)\s*\(|\blitellm\.\w+/,image:/litellm/},
  {key:'redis',swift:{lib:/^(?:Redis|RediStack|Valkey)$/,opens:/\b(?:RedisConnection\.make|RedisConnectionPool|RedisClient|ValkeyClient)\s*\(|\.redis\.\w+/},name:'Redis',color:0xf0322c,emblem:'cubes',lib:/^(?:redis|ioredis|aioredis|github\.com\/redis\/go-redis)(?:$|[./])/,opens:/\b(?:Redis|StrictRedis|from_url|createClient|redis\.NewClient)\s*\(/,image:/redis|valkey/},
  {key:'mongo',swift:{lib:/^(?:MongoSwift|MongoSwiftSync|MongoKitten|MongoDBVapor|FluentMongoDriver)$/,opens:/\b(?:MongoClient|MongoDatabase\.(?:connect|lazyConnect))\s*\(|\.databases\.use\(/},name:'MongoDB',color:0x35d07f,emblem:'drum',lib:/^(?:pymongo|motor|mongoose|mongodb|mongoengine|go\.mongodb\.org\/mongo-driver)(?:$|[./])/,opens:/\b(?:MongoClient|AsyncIOMotorClient|mongoose\.connect|mongo\.Connect)\s*\(/,image:/mongo/},
  {key:'search',name:'Elasticsearch',color:0xffd400,emblem:'drum',lib:/^(?:elasticsearch|opensearchpy|@elastic\/elasticsearch|@opensearch-project\/opensearch)(?:$|[./])/,opens:/\b(?:Async)?(?:Elasticsearch|OpenSearch)\s*\(|new Client\(/,image:/elasticsearch|opensearch/},
  {key:'queue',swift:{lib:/^(?:Kafka|AMQPClient)$/,opens:/\b(?:Kafka(?:Producer|Consumer)|AMQPConnection\.connect)\s*\(/},name:'Message queue',color:0xff6f91,emblem:'cubes',lib:/^(?:celery|pika|aio_pika|kombu|kafka|aiokafka|confluent_kafka|kafkajs|amqplib|bullmq|github\.com\/segmentio\/kafka-go)(?:$|[./])/,opens:/\b(?:Celery|BlockingConnection|connect_robust|KafkaProducer|KafkaConsumer|AIOKafka\w+|new Kafka|amqp\.connect|new (?:Queue|Worker))\s*\(/,image:/rabbitmq|kafka|redpanda|nats/},
  {key:'sqs',swift:{lib:/^(?:Soto|AWS)S[QN]S$/,opens:/\bS[QN]S(?:Client)?\s*\(/},name:'Amazon SQS and SNS',color:0xff6f91,emblem:'cubes',lib:/^(?:boto3|aioboto3|@aws-sdk\/client-s[qn]s)(?:$|[./])/,opens:/\b(?:client|resource)\(\s*["']s[qn]s["']|new S[QN]SClient\(/,config:/\b(?:\w*_)?(?:sqs|sns)_\w+/gi},
  {key:'dynamo',swift:{lib:/^(?:Soto|AWS)DynamoDB$/,opens:/\bDynamoDB(?:Client)?\s*\(/},name:'Amazon DynamoDB',color:0x35d07f,emblem:'drum',lib:/^(?:boto3|aioboto3|@aws-sdk\/(?:client|lib)-dynamodb)(?:$|[./])/,opens:/\b(?:client|resource)\(\s*["']dynamodb["']|new DynamoDBClient\(/,config:/\b(?:\w*_)?dynamo(?:db)?_\w+/gi},
  // Stores with no library to import. They stand on the island that uses them.
  {key:'browser',name:'Browser storage',color:0x9d7bff,emblem:'cubes',lib:/^(?:idb|idb-keyval|localforage|dexie)$/,opens:/\b(?:localStorage|sessionStorage|indexedDB)\b(?=\s*[.[])|\b(?:openDB|new Dexie|localforage\.\w+)\s*\(/,bare:/Storage|indexedDB/,home:'island',alone:true},
  {key:'disk',name:'Local files',color:0xb87333,emblem:'crates',lib:/^\b$/,opens:/\.write_(?:text|bytes)\s*\(|\bopen\([^()\n]*,\s*(?:mode\s*=\s*)?["'][wax]b?\+?["']|\bfs(?:\.promises|p)?\.(?:writeFile|appendFile|createWriteStream)(?:Sync)?\s*\(|\bshutil\.(?:copy\w*|move)\s*\(|\bos\.(?:replace|WriteFile|Create)\s*\(/,bare:/write|open\(|shutil|os\./,home:'island',alone:true},
  {key:'stripe',swift:{lib:/^Stripe\w*$/,opens:/\b(?:StripeAPI\.\w+|STPAPIClient\b|STPPaymentHandler\b|PaymentSheet\s*\(|StripeClient\s*\()/},name:'Stripe',color:0x8f7bff,emblem:'gate',lib:/^stripe(?:$|[./])/,opens:/\bstripe\.\w+|new Stripe\(/},
  {key:'mail',swift:{lib:/^(?:SwiftSMTP|SendGrid|SendGridKit)$/,opens:/\b(?:SMTP|SendGridClient)\s*\(|\.sendgrid\.\w+/},name:'Email',color:0xf4f6f8,emblem:'cubes',lib:/^(?:smtplib|aiosmtplib|sendgrid|nodemailer|@sendgrid\/mail|resend|net\/smtp)(?:$|[./])/,opens:/\b(?:SMTP(?:_SSL)?|SendGridAPIClient|createTransport|sgMail\.\w+|new Resend|smtp\.SendMail)\s*\(/},
  {key:'slack',swift:{lib:/^SlackKit$/,opens:/\bSlackKit\s*\(/},name:'Slack',color:0xff6f91,emblem:'gate',lib:/^(?:slack_sdk|slack_bolt|@slack\/\w+)(?:$|[./-])/,opens:/\b(?:WebClient|App|new WebClient|new App)\s*\(/},
  // Found in Swift only.
  {key:'firebase',name:'Firebase',color:0xffa000,emblem:'gate',swift:{lib:/^Firebase(?!AI$|VertexAI$)\w*$/,opens:/\b(?:FirebaseApp\.configure|Firestore\.firestore|Auth\.auth|Storage\.storage|Database\.database|Messaging\.messaging|Functions\.functions|RemoteConfig\.remoteConfig)\s*\(|\bAnalytics\.\w+\(/}},
  {key:'supabase',name:'Supabase',color:0x3ecf8e,emblem:'drum',swift:{lib:/^Supabase$/,opens:/\bSupabaseClient\s*\(/}}
];
// Model providers come from providers.js. Each one in use is a service as well.

// Text with comments and docstrings blanked out. Line numbers stay the same.
function codeOnly(path,text){
  const blank=s=>s.replace(/[^\n]/g,' ');
  return /\.(?:py|sh|rb)$/i.test(path)?text.replace(/("""|''')[\s\S]*?\1|(^|\s)#[^\n]*/g,blank):text.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/[^\n]*/g,blank)
}
// What one file shows, given the libraries it imports and its top-level parts.
function serviceFacts(path,text,specs,parts){
  const out=[],shell=/\.sh$/i.test(path);let code;
  const swift=/\.swift$/i.test(path);
  for(const row of services){
    const s=swift?row.swift&&{...row.swift,key:row.key}:row;
    if(!s?.lib)continue;
    if(!specs.some(x=>s.lib.test(x))&&!(s.bare&&(s.key==='docker'&&shell||s.bare.test(text))))continue;
    code??=codeOnly(path,text);
    const line=m=>code.slice(0,m.index).split('\n').length,found=s.opens.exec(code),used=!found&&s.calls?.exec(code);
    if(!found&&!used)continue;
    // The definitions that hold the connection. Importing one of them uses it.
    const all=new RegExp(s.opens.source,s.opens.flags.replace('g','')+'g'),hot=new Set();
    if(found)for(const m of code.matchAll(all))hot.add(parts.findLast(p=>p.start<=m.index&&(m.index<p.end||p.end<0))?.name||'');
    const at=found||used,skip=/^\s*/.exec(at[0])[0].length;
    out.push({key:s.key,open:!!found,line:line({index:at.index+skip}),hot})
  }
  return out
}
// Who works with what, across the project. Tests and samples are left out since
// they often use a stand-in.
function serviceMap(files,facts,targets,llms){
  const found=new Map(),of=new Map(),quiet=p=>/(?:^|\/)(?:tests?|__tests__|specs?|e2e|fixtures?|examples?|docs?|mocks?)\//i.test(p)||/(?:^|\/)(?:test_|conftest)|[._-](?:test|spec|stories|d)\.\w+$/i.test(p)||/Tests(?:\/.*)?\.swift$/.test(p);
  const entry=key=>{if(!found.has(key))found.set(key,{...services.find(s=>s.key===key),opens:new Map(),uses:new Map()});return found.get(key)};
  for(const [path,f] of facts)if(!quiet(path))for(const s of f.services||[]){const e=entry(s.key);if(s.open)e.opens.set(path,s.line);else e.uses.set(path,{line:s.line})}
  for(const e of found.values()){
    if(e.calls||e.alone)continue;
    for(const path of [...e.opens.keys()]){
      const f=facts.get(path),hot=new Set(f.services.find(s=>s.key===e.key).hot),loose=hot.has('');
      for(let grew=true;grew;){grew=false;for(const [name,words] of f.defs)if(!hot.has(name)&&[...hot].some(h=>h&&words.has(h))){hot.add(name);grew=true}}
      for(const [from,names] of targets)if(!quiet(from)&&!e.opens.has(from)&&!e.uses.has(from))for(const [name,to] of names){
        if(to.path!==path)continue;
        const direct=to.member?hot.has(to.member):[...facts.get(from).defs.values()].some(w=>[...hot].some(h=>h&&w.has(name+'.'+h)));
        if(direct||loose&&to.member&&!f.defs.has(to.member)){e.uses.set(from,{via:path});break}
      }
    }
  }
  const base=found.get('database');
  if(base){
    // Name the database by what its own files import most.
    const votes=base.variants.map(([name,test])=>[name,[...base.opens.keys(),...base.uses.keys()].filter(p=>test.test(files.get(p).text)).length]).sort((a,b)=>b[1]-a[1]);
    if(votes[0][1])base.name=votes[0][0]
  }
  // Named settings are the closest thing to a service's configuration in code.
  for(const e of found.values())if(e.config){
    const pattern=e.config,names=new Set();
    // Kept with the file's other facts, since this runs again at every saved change.
    for(const [path,f] of files)if(!quiet(path)&&f.text.length<400000)for(const m of (facts.get(path).named??={})[e.key]??=[...new Set((codeOnly(path,f.text).match(pattern)||[]).map(n=>n.toLowerCase()))])names.add(m);
    e.config=names
  }
  for(const llm of llms){
    const e={key:'llm:'+llm.key,at:llm.key,color:providerOf(llm.key).color,emblem:'crystal',name:llm.provider,opens:new Map(llm.lines),uses:new Map()};
    for(const p of llm.callers)if(!e.opens.has(p))e.uses.set(p,{via:llm.gateways.find(g=>[...targets.get(p).values()].some(t=>t.path===g))});
    found.set(e.key,e)
  }
  const list=[...found.values()].filter(e=>e.opens.size||e.uses.size).sort((a,b)=>b.opens.size+b.uses.size-a.opens.size-a.uses.size||(a.key<b.key?-1:1));
  for(const e of list){
    for(const [p,line] of e.opens){if(!of.has(p))of.set(p,[]);of.get(p).push({service:e,open:true,line})}
    for(const [p,u] of e.uses){if(!of.has(p))of.set(p,[]);of.get(p).push({service:e,open:false,...u})}
  }
  return {list,of}
}

// Compose files say what runs in containers. Only service names, images and the
// number of configuration lines are kept. Settings, passwords and everything
// else in the file are dropped.
const isCompose=n=>/^(?:docker-)?compose(?:[.-][\w.-]+)?\.ya?ml$/i.test(n);
function readCompose(path,text){
  const out=[],shared=new Map();let top='',step=0,now=null,block=null;
  text.split('\n').forEach((raw,i)=>{
    const line=raw.replace(/\s+#.*$|^\s*#.*$/,'');if(!line.trim())return;
    const indent=/^ */.exec(line)[0].length;
    if(!indent){
      top=/^([\w.-]+):/.exec(line)?.[1]||'';now=block=null;
      const name=/&([\w-]+)/.exec(line)?.[1];if(name)shared.set(name,block={size:0,image:''});return
    }
    const image=/^ *image:\s*["']?([\w./:@-]+)/.exec(line)?.[1],into=block||now;
    if(top==='services'){
      step||=indent;
      if(indent===step){const m=/^ *["']?([\w.-]+)["']?:/.exec(line);now=m?{name:m[1],image:'',file:path,line:i+1,size:0,from:[]}:null;if(now)out.push(now);return}
    }
    if(!into)return;
    into.size++;if(image)into.image=image;
    if(now)for(const m of line.matchAll(/(?:^|[\s\[,])\*([\w-]+)/g))now.from.push(m[1])
  });
  // A shared block counts for every service that merges it.
  return out.slice(0,60).map(({from,...s})=>{for(const k of from){const b=shared.get(k);if(b){s.size+=b.size;s.image||=b.image}}s.size=Math.max(1,s.size);return s})
}
if(typeof module!=='undefined'&&module.exports)module.exports={services,serviceFacts,serviceMap,isCompose,readCompose,codeOnly};
