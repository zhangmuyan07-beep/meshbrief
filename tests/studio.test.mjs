import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {Readable} from 'node:stream';
import {config,studio} from '../studio/serve.mjs';

const key='fixture-key-for-tests-only';
const opts=config({MESHBRIEF_URL:'http://127.0.0.1:8080/v1/chat/completions',MESHBRIEF_MODEL:'local-test',MESHBRIEF_API_KEY:key});
const input={idea:'一只杯子，只有碗口高光异常。保留泥色。',language:'zh'};
const good=text=>Response.json({choices:[{message:{content:text},finish_reason:'stop'}]});

// Exercise the real HTTP handler with memory streams. No ports, keys or external services are used.
function invoke(server,options={}){
  return new Promise((resolve,reject)=>{
    const req=Readable.from([Buffer.from(options.raw??JSON.stringify(options.body??input))]);
    req.url=options.url??'/generate';req.method=options.method??'POST';
    const host='127.0.0.1:43128';
    req.socket={localPort:43128};
    req.headers={host,origin:'http://'+host,'x-meshbrief':'2','content-type':'application/json',...options.headers};
    const res=new EventEmitter();
    res.writeHead=(status,headers)=>{res.status=status;res.headers=headers};
    res.end=text=>{res.writableEnded=true;resolve({status:res.status,headers:res.headers,text});res.emit('close')};
    server.listeners('request')[0](req,res).catch(reject);
  });
}
test('the Studio page never includes API keys and never contacts a provider on load',async()=>{
  let calls=0;
  const server=studio(opts,()=>calls++);
  const r=await invoke(server,{url:'/?lang=zh',method:'GET'});
  assert.equal(r.status,200);
  assert.ok(r.text.includes('name="meshbrief-studio"'));
  assert.ok(!r.text.includes(key));
  assert.ok(r.text.includes('async function requestStudio('));
  assert.equal(calls,0);
  assert.equal(r.headers['Cache-Control'],'no-store');
  assert.equal((await invoke(server,{url:'/private',method:'GET'})).status,404);
});
test('each request sends a domain brief with unchanged user terms and returns only the provider result',async()=>{
  const records=[];
  const server=studio(opts,async(url,request)=>{
    assert.equal(url.href,opts.endpoint.href);
    assert.equal(request.headers.Authorization,'Bearer '+key);
    assert.equal(request.redirect,'error');
    const record=JSON.parse(request.body);
    records.push(record);
    return good(records.length===1?'A <em>literal text</em>':'A separate answer');
  });
  const first=await invoke(server);
  const second=await invoke(server,{body:{language:'en',idea:'Keep the same rim. Change only the base.'}});
  assert.deepEqual(JSON.parse(first.text),{text:'A <em>literal text</em>'});
  assert.deepEqual(JSON.parse(second.text),{text:'A separate answer'});
  assert.equal(records.length,2);
  assert.deepEqual(records[0].messages.map(m=>m.role),['system','user']);
  assert.equal(records[0].messages[0].content,records[1].messages[0].content);
  assert.equal(JSON.parse(records[0].messages[1].content).request,input.idea);
  assert.equal(JSON.parse(records[1].messages[1].content).language,'English');
  assert.ok(!JSON.stringify(records[1]).includes(input.idea));
  assert.ok(!JSON.stringify(records).includes(key));
  assert.ok(!JSON.stringify(records).includes('建一把老戏院折叠椅'));
  assert.equal(records[0].stream,false);
});
test('unapproved origins, oversized input and invalid jobs do not reach the model',async()=>{
  let calls=0;
  const server=studio(opts,()=>calls++);
  for(const headers of [{origin:'https://test.invalid'},{host:'other:43128'},{'x-meshbrief':''},{'content-type':'text/plain'}]){
    assert.equal((await invoke(server,{headers})).status,403);
  }
  for(const body of [{},null,{idea:' ',language:'zh'},{...input,idea:'a'.repeat(5001)},{...input,language:'?'},42]){
    if(body!==null)assert.equal((await invoke(server,{body})).status,400);
  }
  for(const raw of ['null','{',' '.repeat(32769)])assert.equal((await invoke(server,{raw})).status,400);
  assert.equal(calls,0);
});
test('provider error, truncation or verbatim echo never produces a generic fallback or retries',async()=>{
  for(const fixture of [
    ()=>new Response(key,{status:401}),()=>new Response('not JSON'),
    ()=>Response.json({choices:[{finish_reason:'length',message:{content:'partial'}}]}),
    ()=>Response.json({choices:[]}),()=>good(input.idea),()=>good('  '),()=>{throw Error(key)}
  ]){
    let calls=0;
    const server=studio(opts,()=>{calls++;return fixture()});
    const r=await invoke(server);
    assert.equal(r.status,502);
    assert.equal(calls,1);
    assert.deepEqual(Object.keys(JSON.parse(r.text)),['error']);
    assert.ok(!r.text.includes(key));
  }
});
test('two overlapping clicks cannot dispatch concurrent billed requests',async()=>{
  let release,started;
  const alive=new Promise(done=>{started=done});
  const waiting=new Promise(done=>{release=done});
  let calls=0;
  const server=studio(opts,async()=>{calls++;started();await waiting;return good('Finished')});
  const first=invoke(server);
  await alive;
  assert.equal((await invoke(server)).status,429);
  release();
  assert.equal((await first).status,200);
  assert.equal(calls,1);
});
test('provider setup requires a model and a full HTTPS or loopback endpoint',()=>{
  for(const value of ['http://example.invalid','file:///tmp','https://u:p@example.invalid','https://example.invalid/?key=private']){
    assert.throws(()=>config({MESHBRIEF_MODEL:'model',MESHBRIEF_URL:value}));
  }
  assert.throws(()=>config({}));
  assert.equal(config({MESHBRIEF_MODEL:'model',MESHBRIEF_URL:'https://example.invalid/chat'}).endpoint.host,'example.invalid');
});
