// A tiny deterministic ZIP writer for this project's short ASCII member names.
// Only the explicit public allowlist below enters releases. No directory walking.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {crc32,deflateRawSync} from 'node:zlib';

const repo=fileURLToPath(new URL('..',import.meta.url));
const read=p=>readFileSync(join(repo,p));
const files=['SKILL.md','agents/openai.yaml','references/construction.md','references/viewing.md','references/revision.md'];
function zip(entries){
  const stream=[],central=[];
  let offset=0;
  for(const [name,content] of entries){
    if(!/^[\w./-]+$/.test(name)||name.startsWith('/')||name.includes('..'))throw new Error('Invalid member');
    const data=Buffer.from(content), path=Buffer.from(name), packed=deflateRawSync(data,{level:9});
    const local=Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50,0);
    local.writeUInt16LE(20,4);
    local.writeUInt16LE(8,8);
    local.writeUInt16LE(0x21,12);
    local.writeUInt32LE(crc32(data),14);
    local.writeUInt32LE(packed.length,18);
    local.writeUInt32LE(data.length,22);
    local.writeUInt16LE(path.length,26);
    const member=Buffer.alloc(46);
    member.writeUInt32LE(0x02014b50,0);
    member.writeUInt16LE(20,4);
    local.copy(member,6,4,30);
    member.writeUInt32LE(offset,42);
    stream.push(local,path,packed);central.push(member,path);
    offset+=local.length+path.length+packed.length;
  }
  const directory=Buffer.concat(central),end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0);
  end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);
  end.writeUInt32LE(directory.length,12);
  end.writeUInt32LE(offset,16);
  return Buffer.concat([...stream,directory,end]);
}
export function skillEntries(){
  return files.map(name=>['meshbrief/'+name,read('skills/meshbrief/'+name)]);
}
export const handbook=skillEntries().filter(([file])=>file.endsWith('.md')).map(([path,bytes])=>{
  const body=bytes.toString('utf8').replace(/^---[\s\S]*?\n---\n/,'');
  return '## '+path.split('/').pop()+'\n\n'+body.trim();
}).join('\n\n').replace(/\[([^\]]+)\]\(references\/[^)]+\)/g,'$1');
export const skillZip=()=>zip(skillEntries());
export function studioZip(){
  return zip(['index.html','studio/serve.mjs','studio/client.js','studio/README.md',...files.map(f=>'skills/meshbrief/'+f)]
    .map(path=>['meshbrief-studio/'+path,read(path)]));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const target=process.argv[2];
  if(!target)throw Error('Specify an output directory outside the tracked source.');
  mkdirSync(target,{recursive:true});
  for(const [file,bytes] of [
    ['meshbrief-skill.zip',skillZip()],
    ['MeshBrief-guide.md',Buffer.from(handbook)],
    ['MeshBrief.html',read('index.html')],
    ['meshbrief-studio.zip',studioZip()],
    ['MeshBrief-checklist.html',read('checklist.html')]
  ]){
    writeFileSync(join(target,file),bytes);
    console.log(file,bytes.length);
  }
}
