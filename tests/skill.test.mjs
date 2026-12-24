import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateRawSync,crc32} from 'node:zlib';
import {skillEntries,skillZip,studioZip} from '../scripts/pack.mjs';
import {cases} from '../src/site/cases.mjs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const page=read('index.html');
const skill=read('skills/meshbrief/SKILL.md');
function unpack(bytes){
  let pos=0;
  const files=new Map();
  while(bytes.readUInt32LE(pos)===0x04034b50){
    const fn=bytes.readUInt16LE(pos+26);
    const name=bytes.subarray(pos+30,pos+30+fn).toString();
    const begin=pos+30+fn+bytes.readUInt16LE(pos+28);
    const end=begin+bytes.readUInt32LE(pos+18);
    const data=inflateRawSync(bytes.subarray(begin,end));
    assert.equal(crc32(data),bytes.readUInt32LE(pos+14));
    assert.equal(data.length,bytes.readUInt32LE(pos+22));
    assert.ok(!files.has(name));
    files.set(name,data);
    pos=end;
  }
  assert.equal(bytes.readUInt32LE(pos),0x02014b50);
  assert.equal(bytes.readUInt16LE(bytes.length-12),files.size);
  return files;
}
test('published skill only contains the five reviewable text resources',()=>{
  const files=unpack(skillZip());
  assert.deepEqual([...files.keys()].sort(),[
    'meshbrief/SKILL.md','meshbrief/agents/openai.yaml','meshbrief/references/construction.md',
    'meshbrief/references/revision.md','meshbrief/references/viewing.md'
  ]);
  for(const [name,data] of files)assert.equal(data.toString(),read('skills/'+name));
  assert.deepEqual([...skill.matchAll(/\]\((references\/[^)]*)\)/g)].map(m=>m[1]).sort(),
    [...files.keys()].filter(name=>name.includes('/references/')).map(name=>name.slice(10)).sort());
});
test('public download, site download and local server package share one skill',()=>{
  const payload=page.match(/const archive='([a-zA-Z0-9+/=]+)'/)[1];
  assert.deepEqual(Buffer.from(payload,'base64'),skillZip());
  const studio=unpack(studioZip());
  for(const [name,data] of skillEntries())assert.deepEqual(studio.get('meshbrief-studio/skills/'+name),data);
  for(const p of ['index.html','studio/serve.mjs','studio/client.js','studio/README.md']){
    assert.equal(studio.get('meshbrief-studio/'+p).toString(),read(p));
  }
  assert.equal(studio.size,9);
});
test('static Skill page has no API access, key form or legacy rule engine',()=>{
  assert.ok(page.includes("connect-src 'none'"));
  assert.doesNotMatch(page,/<script\s+src=|\bfetch\(|\bXMLHttpRequest\b|\.innerHTML\s*=|localStorage|sessionStorage|function readIntent|function compose|MESHBRIEF_API_KEY|%%\w+%%/);
  const ids=[...page.matchAll(/ id="([\w-]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  const js=page.match(/<script>([\s\S]*)<\/script>/)[1];
  for(const [,id] of js.matchAll(/\$\('([\w-]+)'\)/g))assert.ok(ids.includes(id),'Missing #'+id);
  const guide=JSON.parse(js.match(/^const handbook=(.+);$/m)[1]);
  for(const [name,data] of skillEntries().slice(2))assert.ok(guide.includes(data.toString().trim()),name);
});
test('demo answers and legacy source files cannot select or complete skill outputs',()=>{
  const source=skillEntries().map(([,data])=>data.toString()).join('\n');
  for(const pair of cases){
    assert.equal(pair.views.length,2);
    for(const view of pair.views)for(const body of view.body)assert.ok(!source.includes(body));
  }
  assert.doesNotMatch(read('studio/serve.mjs'),/cases\.mjs|rules\.mjs|engine\.mjs|library\.mjs/);
  assert.doesNotMatch(source,/examples\.map|readIntent\(|compose\(|\/Users\/|\.\/src\/|wxid_/);
});
