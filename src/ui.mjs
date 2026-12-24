import {labels, pick, examples} from './library.mjs';
import {compose} from './engine.mjs';

const $ = id=>document.getElementById(id);
const makeNode = (tag, value)=>{
  const node = document.createElement(tag);
  if(value != null) node.textContent = value;
  return node;
};
const copybook = {
  title:['MeshBrief · 把一句话变成 3D 建模提示词','MeshBrief · 3D modeling prompts in plain language'],
  lang:['EN','中文'], help:['使用说明','How to use'],
  h1:['把想法变成','Your idea, in a'],
  h2:['3D 建模提示词','3D modeling prompt'],
  subtitle:['用自己的话说说想做什么。自动补全结构、材质、镜头和验收要求，复制后就能交给建模助手。','Describe what you want to make. Get a copy-ready brief with geometry, materials, camera angles and practical checks.'],
  question:['描述你的建模需求','Describe your model or project'],
  placeholder:['比如，我想做一座暴雨里的海上灯塔，拉近能看清透镜边缘和玻璃上的水痕……','Try a lighthouse in a storm. Up close, I want to see the edge of the lens and water streaks on the glass…'],
  options:['调整要求','Settings'],generate:['生成提示词','Create prompt'],
  try:['试一试','Try one'],all:['全部示例','All examples'],
  lens:['镜头拆解示意','Lens assembly'],use:['试用示例','Try example'],
  open:['拆开','Explode'],closed:['合拢','Assemble'],range:['调整镜头零件间距','Lens part spacing'],
  result:['建模提示词','Your prompt'],back:['关闭提示词','Close prompt'],
  short:['简洁','Short'],full:['完整','Full'],
  txt:['下载 TXT','Save TXT'],copy:['复制提示词','Copy prompt'],copied:['已复制','Copied'],
  manual:['已选中提示词，请按 ⌘/Ctrl + C 或长按复制。','Text selected. Press ⌘/Ctrl + C or touch and hold to copy.'],
  privacy:['本地生成，输入不上传','Private, runs locally'],offline:['下载离线版','Download offline'],
  local:['离线版 · v1.0','Offline · v1.0'],
  close:['关闭','Close'],clear:['清空输入','Clear text'],restore:['撤销替换','Restore my text'],
  settings:['调整生成要求','Prompt settings'],reset:['恢复默认','Use defaults'],apply:['应用设置','Apply settings'],
  stage:['工作阶段','Task'],subject:['建模对象','Subject'],output:['交付形式','Output'],source:['素材范围','Assets'],render:['试渲上限','Test renders'],
  tip:['留在「自动识别」即可按原话判断。设置只改变提示词，原话里更严格的限制会保留。','Leave fields on Automatic to follow your words. These settings only change the text. Stricter limits in your description take priority.'],
  cards:['选择一个示例','Pick an example'],
  error:['先写一句你想做的模型，或直接选一个示例。','Describe what you want to model, or choose an example.'],
  tooLong:['请将描述缩短至 5000 字符以内。','Shorten the description to 5,000 characters.'],
  hotkey:['按 ⌘ 或 Ctrl + 回车生成','Press ⌘ or Ctrl + Enter to generate'],
  ready:['提示词已生成','Prompt ready']
};
const guide=[
  [['01　说出你在意的细节','01　Name one detail you care about'],
   ['可以从一句话开始。例如「整座山村看起来像玩具，想从茶园走到任何一户门前」。也可以补上软件、用途、最近观看距离和限制。按 ⌘ / Ctrl + 回车即可生成。','Start with “My village looks like a toy. Let me walk from the tea field to any doorstep.” Add your tools, intended use, closest view or limits. Press ⌘ / Ctrl + Enter.']],
  [['02　看看它理解了什么','02　Review the interpretation'],
   ['提示词上方列出任务、对象和交付形式。点这行字即可纠正判断。默认不安排试渲。涉及分析视频或只写方案时，提示词会保留文字交付的边界。','Check the task, subject and output above the prompt. Click that line to make corrections. Test renders default to zero. Video studies and planning-only requests stay text-only.']],
  [['03　带着提示词去建模','03　Take it to your modeling tool'],
   ['复制后，连同有权使用的参考资料或工程副本交给能操作三维软件的助手，也可以照着清单自己做。返修时再描述具体破绽，比较同角度的变化。','Use the prompt with a 3D-capable assistant and authorized references or a project copy. You can also work through it yourself. For revisions, describe a visible problem and compare matched viewpoints.']],
  [['关于本地生成','Local generation'],
   ['MeshBrief 在浏览器中用中英文关键词和规则拼合制作要求。它不读取视频、不生成模型、不上传输入，也不需要 API 密钥。切换语言只改变界面和模板，保留你的原话。刷新前请复制或下载结果。','MeshBrief uses local Chinese and English rules to assemble instructions. It does not inspect video, build models or upload input. No API key is required. Language changes affect templates and labels, preserving your wording. Save before refreshing.']]
];
const params = new URLSearchParams(location.search);
let lang = ['zh','en'].includes(params.get('lang')) ? params.get('lang') :
  (/^zh/i.test(navigator.language)?'zh':'en');
const tr = p=>pick(p,lang), msg = k=>tr(copybook[k]);
const initial = ()=>({stage:'auto',subject:'auto',output:'auto',render:'none',source:'rights'});
let options = initial(), variant='full', active=null, previous=null, current='', feedback=0;
const samples = new Map(examples.map(ex=>[ex[0],ex]));
const editor=$('request'),result=$('result'),preview=$('preview');
function label(id, key){
  $(id).setAttribute('aria-label',msg(key));
  $(id).title=msg(key);
}
function localize(){
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.title=msg('title');
  document.querySelectorAll('[data-k]').forEach(el=>el.textContent=msg(el.dataset.k));
  document.querySelectorAll('#quick [data-sample]').forEach(el=>el.textContent=tr(samples.get(el.dataset.sample)[1]));
  for(const key of ['clear','close','back']) label(key,key);
  label('spread','range');
  $('make').title=msg('hotkey');
  $('detected').title=msg('options');
  editor.placeholder=msg('placeholder');
  if(location.protocol==='file:'){
    $('offline').removeAttribute('href');
    $('offline').querySelector('svg').style.display='none';
    $('offline').querySelector('span').textContent=msg('local');
  }
  $('warning').hidden=true;
}
function setCount(){
  const n=Object.keys(options).filter(k=>options[k]!==initial()[k]).length;
  $('count').hidden=!n;
  $('count').textContent=n;
}
function clearFeedback(){
  clearTimeout(feedback);
  $('copy-note').hidden=true;
  $('copy').querySelector('span').textContent=msg('copy');
  $('copy').querySelector('use').setAttribute('href','#duplicate');
}
function hide(){
  current='';
  clearFeedback();
  result.hidden=true;
  $('diagram').hidden=false;
  $('status').textContent='';
  preview.replaceChildren();
  $('tags').textContent='';
}
function refresh(){
  $('warning').hidden=true;
  $('clear').hidden=!editor.value;
  $('restore').hidden=!previous;
  setCount();
}
function show(move=false){
  const brief=editor.value.trim();
  refresh();
  if(!brief||brief.length>5000){
    hide();
    $('warning').textContent=msg(brief?'tooLong':'error');
    $('warning').hidden=false;
    editor.focus();
    return;
  }
  const {text,meta}=compose(brief,{...options,lang,length:variant});
  current=text;
  clearFeedback();
  $('tags').textContent=['stage','subject','output'].map(k=>tr(labels[k][meta[k]])).join('  ·  ');
  for(const v of ['full','short']) $(v).setAttribute('aria-pressed',String(v===variant));
  // Render the original request as one text node, even if it contains headings or HTML.
  preview.replaceChildren();
  const appendSection=(title,body)=>{
    preview.append(makeNode('strong',title),makeNode('p',body));
  };
  const first=text.indexOf('\n');
  appendSection(text.slice(0,first),brief);
  for(const section of text.slice(first+1+brief.length).trimStart().split('\n\n')){
    const e=section.indexOf('\n');
    if(e>0)appendSection(section.slice(0,e),section.slice(e+1));
  }
  $('diagram').hidden=true;
  result.hidden=false;
  preview.scrollTop=0;
  $('status').textContent=msg('ready')+' · '+$('tags').textContent;
  if(move){
    $('rt').focus({preventScroll:true});
    if(matchMedia('(max-width:830px)').matches)$('viewer').scrollIntoView({block:'start'});
    else if(result.getBoundingClientRect().bottom>innerHeight)result.scrollIntoView({block:'nearest'});
  }
}
function remember(){
  if(editor.value.trim() && !active)previous={text:editor.value,options:{...options},shown:!result.hidden};
}
function useSample(id, move=true){
  if(!samples.has(id))return;
  remember();
  active=id;
  editor.value=tr(samples.get(id)[2]);
  editor.scrollTop=0;
  options=initial();
  show(move);
}
function fillSettings(values){
  $('fields').replaceChildren();
  for (const key of Object.keys(values)){
    const row=makeNode('label',msg(key)),select=makeNode('select');
    select.name=key;
    for(const [value, pair] of Object.entries(labels[key]))select.add(new Option(tr(pair),value));
    select.value=values[key];
    row.append(select);
    $('fields').append(row);
  }
}
function modal(id){
  $('dialog-title').textContent=msg(id);
  for(const panel of ['help','cards','settings'])$(panel).hidden=id!==panel;
  if(id==='cards'){
    $('cards').replaceChildren();
    examples.forEach(([key,title,desc],i)=>{
      const card=makeNode('button');
      card.append(makeNode('b',String(i+1).padStart(2,'0')),tr(title),makeNode('p',tr(desc)));
      card.addEventListener('click',()=>{$('dialog').close();useSample(key)});
      $('cards').append(card);
    });
  }
  if(id==='settings')fillSettings(options);
  if(id==='help'){
    $('help').replaceChildren();
    for(const [title,body] of guide)$('help').append(makeNode('h3',tr(title)),makeNode('p',tr(body)));
  }
  $('dialog').showModal();
  $('dialog').scrollTop=0;
}
$('close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{
  if(e.target!==$('dialog'))return;
  const rect=e.target.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)e.target.close();
};
$('how').onclick=()=>modal('help');
$('library').onclick=()=>modal('cards');
$('tune').onclick=$('detected').onclick=()=>modal('settings');
$('reset').onclick=()=>fillSettings(initial());
$('apply').onclick=()=>{
  $('fields').querySelectorAll('select').forEach(s=>options[s.name]=s.value);
  $('dialog').close();
  refresh();
  if(editor.value.trim())show(true);
};
$('make').onclick=()=>show(true);
document.querySelectorAll('[data-sample]').forEach(button=>button.onclick=()=>useSample(button.dataset.sample));
editor.oninput=()=>{
  active=null;
  hide();
  refresh();
};
editor.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key==='Enter'&&!event.isComposing){
    event.preventDefault();
    show(true);
  }
});
$('language').onclick=()=>{
  lang=lang==='en'?'zh':'en';
  if(active)editor.value=tr(samples.get(active)[2]);
  localize();
  if(!result.hidden)show();
};
$('clear').onclick=()=>{
  remember();
  active=null;
  editor.value='';
  hide();refresh();
  editor.focus();
};
$('restore').onclick=()=>{
  if(!previous)return;
  const restore=previous;
  previous=active?null:{text:editor.value,options:{...options},shown:!result.hidden};
  if(!previous?.text)previous=null;
  active=null;
  editor.value=restore.text;
  options=restore.options;
  refresh();
  if(restore.shown)show(true);
  else {hide();editor.focus()}
};
$('back').onclick=()=>{
  hide();editor.focus();
};
for(const v of ['full','short'])$(v).onclick=()=>{variant=v;show()};
$('save').onclick=()=>{
  if(!current)return;
  const url=URL.createObjectURL(new Blob([current+'\n'],{type:'text/plain;charset=utf-8'}));
  const a=makeNode('a');
  a.href=url;a.download='MeshBrief-'+lang+'.txt';
  document.body.append(a);
  a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2500);
};
$('copy').onclick=async()=>{
  if(!current)return;
  const text=current;
  let success=false;
  try{await navigator.clipboard.writeText(text);success=true}catch{}
  if(text!==current)return;
  if(!success){
    const area=makeNode('textarea');
    area.value=text;
    area.readOnly=true;
    area.className='sr';
    document.body.append(area);
    area.select();
    try{success=document.execCommand('copy')}catch{}
    area.remove();
  }
  if(success){
    $('copy').querySelector('use').setAttribute('href','#check');
    $('copy').querySelector('span').textContent=msg('copied');
    $('status').textContent=msg('copied');
    clearTimeout(feedback);
    feedback=setTimeout(clearFeedback,2100);
  } else{
    const range=document.createRange();
    range.selectNodeContents(preview);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('copy-note').textContent=msg('manual');
    $('copy-note').hidden=false;
  }
};
function spreadLens(value){
  const ratio=Number(value)/100;
  $('spread').value=value;
  $('spread').style.setProperty('--v',value+'%');
  document.querySelectorAll('#art [data-pos]').forEach(part=>{
    const [outer,inner]=part.dataset.pos.split(',').map(Number);
    part.setAttribute('transform','translate('+(inner+(outer-inner)*ratio)+' 0)');
  });
  document.querySelector('#art .leaders').style.opacity=String(Math.max(0,(ratio-.85)/.15));
}
$('spread').oninput=e=>spreadLens(e.target.value);
$('gather').onclick=()=>spreadLens(0);
$('separate').onclick=()=>spreadLens(100);
localize();
refresh();
const preset=params.get('example');
if(samples.has(preset)) useSample(preset,false);
