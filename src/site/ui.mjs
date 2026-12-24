// The hosted page downloads or invokes a skill. It never simulates inference.
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const studio=document.querySelector('meta[name="meshbrief-studio"]');
const originName=studio?decodeURIComponent(studio.content):'';
const base='https://github.com/zhangmuyan07-beep/meshbrief';
const releases=base+'/releases/latest/download/';
const skillFile='meshbrief-skill.zip';
let lang=['zh','en'].includes(params.get('lang'))?params.get('lang'):(/^zh/i.test(navigator.language)?'zh':'en');
let side=0, running=null, cached='', lastIdea='', lastLanguage='';
const t=pair=>pair[lang==='en'?1:0];
const pick=(zh,en)=>t([zh,en]);
const copybook={
  title:['MeshBrief 2.0 · 3D 建模提示词 Skill','MeshBrief 2.0 · 3D modeling prompt skill'],
  language:['EN','中文'],examples:['案例对照','Examples'],
  h1:['把想法变成','Your idea, in a'],h2:['专属建模提示词','3D modeling prompt'],
  intro:['给 Codex 和 AI 助手的 3D 建模技能。描述你想做什么，让它按用途推导结构、材质和验证方法。','A skill for Codex and AI agents. Describe your idea and let your agent work out the geometry, materials and checks it calls for.'],
  get:['下载 Skill','Get the skill'],how:['安装指南','Install guide'],
  label:['你的建模想法','Your modeling idea'],
  placeholder:['比如，我想做一座海水退去后的灯塔。没有字幕，也能看出这里曾是海底。','A lighthouse in a dry seabed. Show the old waterline without a caption.'],
  go:['复制调用语句','Copy request'],info:['粘贴到已安装 Skill 的 Codex，让它写出提示词。','Paste into Codex with the skill installed.'],
  manual:['免安装用法','Use without installing'],
  compare:['镜头拆解对照','One lens, two briefs'],detail:['对比完整指令','Compare full prompts'],
  privacy:['此页不上传输入，推理由你的助手完成','This page keeps your text local. Your agent writes the brief.'],
  legacy:['1.0 离线清单','1.0 offline checklist'],studio:['接入自己的模型','Use your own model'],
  close:['关闭','Close'],output:['专属建模提示词','Your modeling prompt'],
  copy:['复制提示词','Copy prompt'],done:['已复制','Copied'],empty:['先写一句你想做什么。','Enter an idea first.'],
  install:['下载与安装','Download and install'],catalog:['同一件作品，换一个条件','Same object, different intent'],
  fallback:['请选择并复制下方文字','Select and copy the text'],
  model:['MeshBrief Studio','MeshBrief Studio'],direct:['生成提示词','Generate prompt'],stop:['取消请求','Cancel request']
};
const msg=key=>t(copybook[key]);
function node(tag,text){
  const part=document.createElement(tag);
  if(text!==undefined)part.textContent=text;
  return part;
}
function button(title,fn,style='link'){
  const control=node('button',title);
  control.className=style;
  control.onclick=fn;
  return control;
}
function download(bytes,mime,name){
  const url=URL.createObjectURL(new Blob([bytes],{type:mime}));
  const link=node('a');
  link.download=name;link.href=url;document.body.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function saveSkill(){
  download(Uint8Array.from(atob(archive),c=>c.charCodeAt(0)),'application/zip',skillFile);
}
function tell(text,error=false){
  $('feedback').hidden=!text;
  $('feedback').className=error?'bad':'';
  $('feedback').textContent=text;
}
function dialog(section,title){
  $('heading').textContent=msg(title);
  for(const id of ['guide','catalog','fallback'])$(id).hidden=id!==section;
  $('dialog').className=section==='catalog'?'wide':'';
  if(!$('dialog').open)$('dialog').showModal();
  $('dialog').scrollTop=0;
}
async function copy(text,ok){
  try{await navigator.clipboard.writeText(text);ok();return}catch{}
  const box=node('textarea');
  box.value=text;box.className='sr';
  ($('dialog').open?$('dialog'):document.body).append(box);
  box.select();
  let success=false;
  try{success=document.execCommand('copy')}catch{}
  box.remove();
  if(success)ok();
  else{
    dialog('fallback','fallback');
    $('fallback').value=text;
    $('fallback').focus();
    $('fallback').select();
  }
}
function lenses(){
  const choice=cases[0].views[side];
  $('toggle').replaceChildren(...cases[0].views.map((v,i)=>{
    const control=button(t(v.label),()=>{side=i;lenses();$('toggle').children[i].focus({preventScroll:true})},'');
    control.setAttribute('aria-pressed',String(side===i));
    return control;
  }));
  document.querySelectorAll('#art [data-pos]').forEach(part=>{
    const x=part.dataset.pos.split(',')[side];
    part.style.transform='translateX('+x+'px)';
  });
  document.querySelector('#art .leaders').style.opacity=String(1-side);
  $('quote').textContent=t(choice.request);
  $('specific').textContent=side?
    pick('对焦环凸棱磨亮，槽底保留消光漆。转动整支镜头，看磨痕是否跟着窄反光显现。','Polish the focus ring ridges but preserve paint in the grooves. Rotate the lens to reveal wear in a moving reflection.'):
    pick('移开前镜组，转动拨环。光圈半开时，斜看叶片是否依然搭接。','Remove the front group and turn the actuator. At half aperture, inspect the blade overlap from a shallow angle.');
}
function catalog(id){
  const current=cases.find(c=>c.id===id)||cases[0];
  $('tabs').replaceChildren(...cases.map(c=>{
    const tab=button(t(c.label),()=>{catalog(c.id);$('tabs').children[cases.indexOf(c)].focus({preventScroll:true})},'');
    tab.setAttribute('aria-pressed',String(c===current));
    return tab;
  }));
  $('pair').replaceChildren(...current.views.map((item,i)=>{
    const article=node('article');
    const b=button(pick('复制示例提示词','Copy example'),()=>copy(t(item.body),()=>{b.textContent=msg('done')}));
    article.append(node('small',(i?'B　':'A　')+t(item.label)),node('h3',t(item.request)),node('p',t(item.body)),b);
    return article;
  }));
  dialog('catalog','catalog');
}
function guide(which){
  const section=$('guide');
  section.replaceChildren();
  const add=(title,desc)=>section.append(node('h3',title),node('p',desc));
  if(which==='install'){
    add(pick('1　解压 Skill','1　Unzip the skill'),
      pick('解压后找到直接包含 SKILL.md 的 meshbrief 文件夹。保留里面的 agents 和 references 目录。','Find the meshbrief folder that directly contains SKILL.md. Keep the agents and references directories inside it.'));
    add(pick('2　放到 Codex 的技能目录','2　Put it in your Codex skills directory'),
      pick('把整个 meshbrief 文件夹放进你的技能目录。默认路径如下，若自定义了 CODEX_HOME 就使用其下的 skills 文件夹。','Copy the entire meshbrief folder into your skills directory. Use the paths below or the skills folder under your custom CODEX_HOME.'));
    section.append(node('code','macOS / Linux    ~/.codex/skills/meshbrief/\nWindows          %USERPROFILE%\\.codex\\skills\\meshbrief\\'));
    add(pick('3　新建会话并发送一句话','3　Start a new chat'),
      pick('如果列表里还没有这个技能，重新打开 Codex 并确认没有多套一层同名目录。其他 Agent 请按其技能目录规范安装。','If the skill is missing, reopen Codex and check for an extra nested folder. For other agents, follow their skill folder convention.'));
    section.append(node('code','$meshbrief '+($('idea').value.trim()||t(cases[1].views[0].request))));
    section.append(button(msg('get'),saveSkill,'primary'));
  }else if(which==='manual'){
    add(pick('临时交给你的 AI 助手','Use it for one conversation'),
      pick('下载下方的文字说明，作为参考文件附到你信任的助手里，再把需求发给它。这份文件含技能的写作方法，不含你的输入。','Attach the following guide as a reference file in your preferred assistant. Then send your idea. The guide contains the skill instructions without your input.'));
    section.append(button(pick('下载说明文件 .md','Download guide .md'),()=>download(handbook,'text/markdown;charset=utf-8','MeshBrief-guide.md'),'primary'));
    const request=pick('请用附件 MeshBrief-guide.md 的方法，直接给出这件作品的专属建模指令。','Use the attached MeshBrief-guide.md to write the final, project-specific modeling prompt.')+'\n'+($('idea').value.trim()||t(cases[1].views[0].request));
    section.append(node('code',request));
    const b=button(msg('go'),()=>copy(request,()=>b.textContent=msg('done')));section.append(b);
    section.append(node('p',pick('只向你认可的服务提交资料。生成可能占用该助手的额度。','Use a trusted service. Its normal usage limits and charges may apply.')));
  }else{
    add(pick('网页里直接生成','Generate inside your own browser'),
      pick('Studio 是可选的本机网页。它需要 Node.js 22.15 或更新版本，以及你已有的模型接口。它不会下载模型。','Studio is an optional web app you run on your computer. Bring Node.js 22.15+ and a Chat Completions endpoint. No models are downloaded.'));
    add(pick('由你选择服务','Choose your service'),
      pick('解压后按 studio/README.md 配置。密钥只交给你启动的本地进程。点击生成时，需求与技能说明会发给指定服务，可能计费。','Follow studio/README.md. Keep any key in the local server environment. Generating sends your input and skill guidance to the selected service and may incur charges.'));
    const a=node('a',pick('下载 Studio .zip','Get Studio .zip'));
    a.className='primary';a.href=releases+'meshbrief-studio.zip';section.append(a);
    const b=node('a',pick('查看配置说明 ↗','Read setup instructions ↗'));b.href=base+'/blob/main/studio/README.md';b.target='_blank';b.rel='noopener noreferrer';b.className='link';section.append(b);
  }
  dialog('guide',which);
}
function refresh(){
  document.title=msg('title');
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.querySelectorAll('[data-k]').forEach(el=>el.textContent=msg(el.dataset.k));
  $('idea').placeholder=msg('placeholder');
  for(const id of ['close','return'])$(id).setAttribute('aria-label',msg('close'));
  $('legacy').href=location.protocol==='file:'?releases+'MeshBrief-checklist.html':studio?base+'/releases/download/v2.0.0/MeshBrief-checklist.html':'./checklist.html?lang='+lang;
  if(studio){
    $('edition').textContent='Studio';
    $('download').hidden=true;
    $('manual').hidden=true;
    $('go').textContent=running?msg('stop'):msg('direct');
    $('chip').textContent='Studio';
    $('submit').querySelector('use').setAttribute('href','#arrow');
    $('intro').textContent=pick('写下模型的用途、场景或遇到的问题。由你配置的模型读取建模 Skill，直接生成这次的制作指令。','Describe the project or problem. Your configured model uses the skill to write this specific brief.');
    $('info').textContent=pick('点击生成会将描述和技能说明发送至 ','Generating sends your idea and the skill to ')+originName+pick('，可能产生费用。',' and may incur fees.');
    $('privacy').textContent=pick('本机页面 · 只向指定模型提交请求','Local interface · Uses your chosen endpoint');
    $('studio').textContent=msg('install');
  }
  lenses();
}
function reset(){
  cached='';lastIdea='';lastLanguage='';
  $('result').hidden=true;
  $('featured').hidden=false;
  $('preview').textContent='';
  $('copy').querySelector('span').textContent=msg('copy');
  tell('');
}
async function submit(){
  if(running){running.abort();return}
  const idea=$('idea').value.trim();
  if(!idea){
    tell(msg('empty'),true);
    $('idea').focus();
    return;
  }
  if(!studio){
    return copy('$meshbrief '+idea,()=>tell(pick('已复制。请粘贴到已安装该技能的 Codex 会话，发送后由 Agent 生成。','Copied. Send this in a Codex chat with the skill installed. Your agent will write the prompt.')));
  }
  if(cached&&lastIdea===idea&&lastLanguage===lang){$('result').scrollIntoView({block:'nearest'});return}
  reset();
  const token=new AbortController();
  running=token;
  $('idea').readOnly=true;
  $('language').disabled=true;
  $('go').textContent=msg('stop');
  tell(pick('正在等待指定模型返回，取消不一定会停止计费。','Waiting for your model. Cancellation may not stop billing.'));
  try{
    const data=await requestStudio(idea,lang,token.signal);
    if(typeof data.text!=='string'||!data.text.trim()||token.signal.aborted)throw Error();
    cached=data.text;lastIdea=idea;lastLanguage=lang;
    $('preview').textContent=cached;
    $('featured').hidden=true;
    $('result').hidden=false;
    $('preview').scrollTop=0;
    if(matchMedia('(max-width:840px)').matches)$('result').scrollIntoView({block:'start'});
    tell(pick('已收到模型回复。请核对关键要求。','Prompt received. Review the important constraints.'));
  }catch{
    tell(token.signal.aborted?pick('已取消等待。','Stopped waiting.'):pick('没有收到完整指令。请检查模型名称、地址、额度和输出限制。没有自动重试。','No complete prompt. Check the endpoint, model name, quota and output limit. No retry was made.'),true);
  }finally{
    running=null;$('idea').readOnly=false;$('language').disabled=false;$('go').textContent=msg('direct');
  }
}
$('get').onclick=()=>{saveSkill();guide('install')};
$('manual').onclick=()=>guide('manual');
$('how').onclick=()=>guide('install');
$('studio').onclick=()=>guide(studio?'install':'model');
$('examples').onclick=()=>catalog('chair');
$('detail').onclick=()=>catalog('aperture');
$('close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{
  if(e.target!==$('dialog'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
};
$('language').onclick=()=>{
  lang=lang==='en'?'zh':'en';
  if(!cached)tell('');
  else tell(lang!==lastLanguage?pick('已切换语言。点击生成将发起新请求。','Language changed. Generate again to send a new request.'):pick('已保留原回复。','Original reply preserved.'));
  refresh();
};
$('idea').addEventListener('input',reset);
$('submit').onclick=submit;
$('idea').onkeydown=e=>{
  if(!studio&&!e.isComposing&&(e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();submit()}
};
$('return').onclick=()=>{reset();$('idea').focus()};
$('copy').onclick=()=>{if(cached)copy(cached,()=>$('copy').querySelector('span').textContent=msg('done'))};
$('save').onclick=()=>{if(cached)download(cached+'\n','text/plain;charset=utf-8','MeshBrief.txt')};
refresh();
if(cases.some(item=>item.id===params.get('example')))catalog(params.get('example'));
else if(!studio && location.protocol!=='file:' && ['glass','wood','grain','drop','bridge','book','reference','car','print'].includes(params.get('example')))location.replace('./checklist.html?lang='+lang+'&example='+params.get('example'));
else if(params.get('view')==='install')guide('install');
else if(params.get('view')==='manual')guide('manual');
