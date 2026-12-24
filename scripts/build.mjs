// Run with Node 22.15+ from any directory. Output is deterministic and self-contained.
import {readFileSync, writeFileSync} from 'node:fs';
import {skillZip,handbook} from './pack.mjs';
import {artwork} from './lens.mjs';
const file=name=>new URL('../'+name,import.meta.url);
const read=name=>readFileSync(file(name),'utf8').trim();
function save(name,content){
  if(process.argv.includes('--check')){
    if(readFileSync(file(name),'utf8')!==content)throw Error(name+' is stale. Run node scripts/build.mjs');
  }else writeFileSync(file(name),content);
}
const logo=`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true"><path d="M2 11 20 1l18 10-18 10z" fill="#244fe9"/><path d="M2 16l18 10 18-10v6L20 32 2 22z" fill="#244fe9"/><path d="M2 26l18 10 18-10v4L20 40 2 30z" fill="#244fe9"/><path d="m2 16 18 10v6L2 22zm0 10 18 10v4L2 30z" fill="#1232a4"/></svg>`;
const bundle=['library','rules','details','engine','ui'].map(name=>read('src/'+name+'.mjs')
  .replace(/^import .+;$/gm,'').replace(/^export /gm,'')).join('\n\n');
const code="(()=>{\n'use strict';\n"+bundle+"\n})();";
new Function(code); // Validate the flattened module scope before release.
const art=artwork();
const slots={ICON:encodeURIComponent(logo),MARK:logo,CSS:read('src/style.css'),ART:art,JS:code.replace(/<\/script/gi,'<\\/script')};
const page=read('src/page.html').replace(/%%(\w+)%%/g,(_,key)=>{
  if(!(key in slots))throw Error('Unknown slot '+key);
  return slots[key];
});
save('checklist.html',page+'\n');
const archive=skillZip();
const appCode=[
  "(()=>{\n'use strict';",
  "const archive='"+archive.toString('base64')+"';",
  'const handbook='+JSON.stringify(handbook)+';',
  read('src/site/cases.mjs').replace(/^export /gm,''),
  '/*STUDIO_CLIENT*/',
  read('src/site/ui.mjs'),
  '})();'
].join('\n');
new Function(appCode);
const updated={...slots,CSS:read('src/site/site.css'),JS:appCode.replace(/<\/script/gi,'<\\/script'),SIZE:(archive.length/1000).toFixed(1)};
const site=read('src/site/index.html').replace(/%%(\w+)%%/g,(_,key)=>{
  if(!(key in updated))throw Error('Unknown slot '+key);
  return updated[key];
});
save('index.html',site+'\n');
const cover=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 504" width="1280" height="504">
<title>MeshBrief · 3D modeling prompts in plain language</title>
<defs>
<linearGradient id="wash"><stop stop-color="#f5f8fc"/><stop offset="1" stop-color="#dce9fc"/></linearGradient>
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#8ba8cf" opacity=".34"/></pattern>
</defs>
<rect width="1280" height="504" fill="url(#wash)"/><rect x="600" width="680" height="504" fill="url(#grid)"/>
${logo.replace('<svg ','<svg x="69" y="70" width="51" height="51" ')}
<g fill="#14243a" font-family="Inter,Arial,Helvetica,sans-serif">
<text x="136" y="113" font-size="47" font-weight="bold" letter-spacing="-2">MeshBrief</text>
<g font-size="56" letter-spacing="-2.2" font-weight="bold"><text x="68" y="225">One object.</text><text x="68" y="290" fill="#254ee7">Two different briefs.</text></g>
<g font-family="monospace" font-size="19" fill="#475d7c" letter-spacing="1.1"><text x="70" y="411">SKILL 2.0   ·   CODEX   ·   ZH / EN</text></g>
</g>
${art.replace('<svg ','<svg x="610" y="10" width="660" height="484" ')}
</svg>`;
save('docs/cover.svg',cover+'\n');
console.log('MeshBrief · '+Buffer.byteLength(site+'\n')+' bytes · '+(process.argv.includes('--check')?'verified':'built'));
