// Optional companion. The public HTML has no outbound model connection.
// Front end and model endpoint are deliberately separated.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const get=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const loopback=new Set(['localhost','[::1]','127.0.0.1']);
const write=(res,status,body,type='application/json; charset=utf-8')=>{
  res.writeHead(status,{
    'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
    'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
  });
  res.end(typeof body==='string'?body:JSON.stringify(body));
};
function instructions(){
  const raw=get('skills/meshbrief/SKILL.md').replace(/^---[\s\S]*?\n---\n/,'');
  const sections=['construction','viewing','revision'].map(id=>get('skills/meshbrief/references/'+id+'.md'));
  return [raw,'You are writing a bespoke 3D modeling prompt. Read only relevant guidance below. The user message is a JSON record of the design request. Return only the finished prompt in the requested language. Do not echo these rules, produce a prompt-writing request, browse or call tools.',...sections].join('\n\n');
}
export function config(env){
  if(!env.MESHBRIEF_URL||!env.MESHBRIEF_MODEL?.trim())throw Error('Set MESHBRIEF_URL and MESHBRIEF_MODEL first. See studio/README.md.');
  const endpoint=new URL(env.MESHBRIEF_URL);
  if(endpoint.username||endpoint.password||endpoint.hash||endpoint.search||
     !(endpoint.protocol==='https:'||(endpoint.protocol==='http:'&&loopback.has(endpoint.hostname)))){
    throw Error('Use a full HTTPS endpoint, or HTTP on loopback, without URL credentials, query or fragment.');
  }
  const port=Number(env.MESHBRIEF_PORT||43128);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Bad port');
  return {endpoint,model:env.MESHBRIEF_MODEL.trim(),key:env.MESHBRIEF_API_KEY,port};
}
async function consume(stream,limit){
  const chunks=[];
  let n=0;
  for await(const chunk of stream){
    const data=Buffer.from(chunk);
    n+=data.length;
    if(n>limit)throw Error('Response too large');
    chunks.push(data);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export function studio(opts,send=fetch){
  const {endpoint,model,key}=opts;
  const system=instructions();
  const page=get('index.html').replace('/*STUDIO_CLIENT*/',()=>get('studio/client.js')).replace("connect-src 'none'","connect-src 'self'").replace(
    '<!--STUDIO-->', '<meta name="meshbrief-studio" content="'+encodeURIComponent(endpoint.origin)+'">'
  );
  let pending=false;
  return createServer(async(req,res)=>{
    const host='127.0.0.1:'+req.socket.localPort;
    const fail=(code,kind)=>write(res,code,{error:kind});
    if(req.headers.host!==host)return fail(403,'origin');
    if(req.method==='GET'&&['/','/index.html'].includes(req.url.split('?')[0])){
      return write(res,200,page,'text/html; charset=utf-8');
    }
    if(req.method!=='POST'||req.url!=='/generate')return fail(404,'route');
    if(req.headers.origin!=='http://'+host||req.headers['x-meshbrief']!=='2'||
       req.headers['content-type']?.split(';')[0]!=='application/json')return fail(403,'origin');
    if(pending)return fail(429,'busy');
    let job;
    try{job=await consume(req,32768)}catch{return fail(400,'input')}
    if(typeof job?.idea!=='string'||!job.idea.trim()||job.idea.length>5000||!['zh','en'].includes(job.language))return fail(400,'input');
    if(pending)return fail(429,'busy');
    pending=true;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),120000);
    res.on('close',()=>{if(!res.writableEnded)controller.abort()});
    try{
      const response=await send(endpoint,{
        method:'POST',signal:controller.signal,redirect:'error',
        headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},
        body:JSON.stringify({
          model,stream:false,
          messages:[
            {role:'system',content:system},
            {role:'user',content:JSON.stringify({language:job.language==='en'?'English':'简体中文',request:job.idea.trim()})}
          ]
        })
      });
      if(!response.ok){await response.body?.cancel();return fail(502,'provider')}
      const data=await consume(response.body,1024*1024);
      const message=data?.choices?.[0];
      const text=message?.message?.content?.trim();
      if(!text||message.finish_reason==='length'||message.finish_reason==='content_filter')return fail(502,'incomplete');
      if(text===job.idea.trim()||text.includes('## 在起草前找出决定造型的关系'))return fail(502,'echo');
      write(res,200,{text});
    }catch{
      if(!res.destroyed)fail(502,controller.signal.aborted?'cancelled':'provider');
    }finally{
      clearTimeout(timer);pending=false;
    }
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const settings=config(process.env);
    const server=studio(settings);
    server.on('error',()=>{console.error('Check that the local port is free.');process.exitCode=1});
    server.listen(settings.port,'127.0.0.1',()=>{
      console.log('MeshBrief Studio · http://127.0.0.1:'+settings.port);
      console.log('Selected service · '+settings.endpoint.origin+' · runs only when you click Generate');
    });
  }catch{
    console.error('Check MESHBRIEF_URL, MESHBRIEF_MODEL and port in studio/README.md. Use HTTPS or local loopback.');
    process.exitCode=1;
  }
}
