import {pick, labels, stages, subjects, outputs} from './library.mjs';
import {specializations, additions} from './details.mjs';
import {intents, probes} from './rules.mjs';

const excluded = /(?:不要|(?<!特|分|个|区|告|识|判|辨|性|类|离|级)别(?!墅)|不用|无需|不能|不准|先不|不(?:希望|想|要|需要|做|加|用)|去掉|禁止|取消|不做|没有|不加|不使用|\bno(?:t)?\s+|without\s+|avoid\s+|don't\s+|do not\s+)(?:(?![，。！？、；,.!?;\n]|只要|改成|但|而是|只想|想要|只做|只看|再做|先做|instead|but).){0,30}/gi;
const stageOnly = /(?:不要|不许|别|不用|先不|暂不|不需要)(?:改动|动|改|修改|创建|生成|打开|新建)(?:原|已有|这个|我的|任何)?(?:工程|模型|源文件|文件)|先(?:分析|只看|评估).{0,12}(?:别做|不做)|(?:只|仅)(?:想|需要|希望)?(?:要|做|写|输出|帮我|先|给我|出|要你写)?(?:一[个份条版套])?(?:分析|反推|提示词|建议|方案)|(?:先|暂时)?(?:别|不要|不许|不用|不需|不)(?:动手|动|直接)?(?:做|改|建模|操作)(?:模型|工程|文件|了|[，。,.\s]|$)|\b(?:analysis only|plan only|prompt only|only (?:a |the )?prompt|only (?:write|analy[sz]e)|do not (?:edit|build|modify))\b/i;
const noRender = /(?:不要|先不|别|不准|不许|禁止|不|暂缓|取消|无需|免|不用|不需要)[^，。！？,.!?\n]{0,7}(?:渲|出图|跑图)|\b(?:no|without|skip|never|don't|do not|avoid)\b.{0,18}(?:render|stills?)|暂不出片/i;
const justOne = /(?:最多|仅|就|只|至多|上限|限).{0,9}(?:一|1)(?:张|帧)|(?:one|1) (?:test )?(?:still|render|frame)\b/i;
const ownOnly = /(?:不|禁止|别|无需).{0,7}(?:联网|下载|外部素材|外部资产|外部资源)|仅用自有|只用我|离线制作|no (?:external|download)|only my assets|offline only/i;
const customOnly = /(?:全|自己|全部)自建|(?:不要|禁止|不用|别用).{0,5}(?:现成|外部|网上的|第三方)模型|from scratch|no stock models/i;
const noMotion = /(?:不要|别|不做|不用|无需|不需要|不加|禁止).{0,4}(?:动画|运镜|短片|运动)|只要静态|静态模型|\b(?:no animation|still only|static (?:model|only))\b/i;

function matchRequest(key, text, fallback) {
  return intents[key].find(([,re])=>re.test(text))?.[0] ?? fallback;
}
function selectOpt(opts, key, fallback) {
  const v=opts[key];
  return v && v!=='auto' && Object.hasOwn(labels[key],v) ? v : fallback;
}
export function readIntent(input, opts={}) {
  const text=String(input??'').normalize('NFKC').trim().replace(/[’]/g,"'");
  const positive=text.replace(excluded, ' ');
  const inferred=matchRequest('stage',positive,'create');
  const intentionallyPlayful=/(?:想|可以|要|故意|希望|做成|就|就像).{0,6}像玩具|像玩具一样|玩具般|toy[- ]like (?:style|aesthetic)|want .{0,25}look like a toy/i.test(positive);
  const stage=selectOpt(opts,'stage',intentionallyPlayful?matchRequest('stage',positive.replace(/像玩具|looks? like a toy/gi,''),'create'):inferred);
  const subject=selectOpt(opts,'subject',matchRequest('subject',positive,'general'));
  let output=selectOpt(opts,'output',matchRequest('output',stage==='reverse'?positive.replace(/拆解(?:视频|运镜|镜头|短片)/g,'') : positive,'model'));
  if (noMotion.test(text)&&output==='film') output='model';
  const analysis=stage==='reverse'||stageOnly.test(text);
  let render=selectOpt(opts,'render','none');
  if (analysis||noRender.test(text)||output==='print') render='none';
  if (render==='two'&&justOne.test(text)) render='one';
  let source=selectOpt(opts,'source','rights');
  if(ownOnly.test(text))source='own';
  if(customOnly.test(text)&&source!=='own')source='original';
  return {stage,subject,output,source,render,analysis,positive,intentionallyPlayful};
}

function timing(text, en) {
  const s=text.match(/(\d+(?:\.\d+)?)\s*(?:秒|s(?:ec(?:ond)?s?)?\b)/i);
  const rate=text.match(/(\d+(?:\.\d+)?)\s*(?:fps\b|帧每秒|帧\/秒|帧率)/i) || text.match(/(?:帧率|fps)\s*(?:为|是|=|:)?\s*(\d+(?:\.\d+)?)/i);
  if(!s||!rate||!(+s[1]>0&&+rate[1]>0&&+s[1]<1e6&&+rate[1]<1000))return '';
  const n=Math.round(+s[1]*+rate[1]);
  if(!n)return '';
  return en?'For the '+s[1]+' s segment at '+rate[1]+' fps, plan '+n+' frames ('+(n/rate[1]).toFixed(3)+' s).':
    '按 '+s[1]+' 秒、'+rate[1]+' fps 核算该段共 '+n+' 帧，取整后时长 '+(n/rate[1]).toFixed(3)+' 秒。';
}
export function compose(input, opts={}) {
  const brief=String(input??'').trim();
  if (!brief) throw new Error('EMPTY_INPUT');
  if(brief.length>5000)throw new Error('INPUT_TOO_LONG');
  const meta=readIntent(brief,opts);
  const {positive,stage,subject,output,render,source,analysis}=meta;
  const en=opts.lang==='en', lang=en?'en':'zh', compact=opts.length==='short';
  const tr=(zh,eng)=>en?eng:zh;
  const t=pair=>pick(pair,lang);
  const detailText=meta.intentionallyPlayful?positive.replace(/像玩具|looks? like a toy/gi,''):positive;
  const rules=[...probes,...additions].filter(([re])=>re.test(detailText));
  const specialty=specializations.find(([kind,re])=>kind===subject&&re.test(positive));
  const lines=[];
  const add=(title,...parts)=>{
    const body=parts.filter(Boolean).join('\n');
    if (body) lines.push(title+'\n'+body);
  };
  add(tr('我的需求','Request'),brief);
  const areas=specialty?specialty[en?3:2]:t(subjects[subject]);
  const scene=['world','arch'].includes(subject);
  const form=output==='walk' && !scene && !/漫游|走进|步行|第一人称|walkthrough/i.test(positive)
    ? tr('交付可操作的模型查看器。以主体为旋转中心，检查缩放上下限、近裁面、拖动或触控、部件选中和复位。核对透明排序、轮廓跳变及目标设备的帧时。','Deliver a working viewer. Orbit the subject and check zoom limits, near clipping, drag or touch, part selection and reset. Check transparency, silhouette popping and frame times on the target device.')
    : t(outputs[output]);
  const lead=s=>s.match(/^[\s\S]*?(?:。|\.(?= |$))/)?.[0]||s;
  const suggestions=rules.slice(0,compact?3:8).map(p=>'• '+(compact?lead(p[en?2:1]):p[en?2:1]));
  const alsoMotion=output!=='film'&&output!=='print'&&!noMotion.test(brief)&&/动画|短片|运镜|摄影机运动|animate|animation|film\b/i.test(positive);
  const extraMotion=alsoMotion ? tr('另保留可编辑动作轨道。核对起幅、接触、行程极值与落幅。','Include editable tracks. Check opening, contact, travel limits and ending poses.'):'';
  const framePlan=output!=='print'?timing(positive,en):'';
  const limit=render==='none'
    ? tr('本轮不出渲染帧。用已有图片、几何数据和允许的视口检查，未验证的最终画质单独标注。','Do not render new frames. Use existing images, geometry and permitted viewport checks. Mark unverified final appearance.')
    : tr('同一项目累计最多试渲'+(render==='one'?'一张':'两张')+'静帧，须已获授权。扣除已有试帧和返修帧，余量不明则不渲染。','Allow at most '+(render==='one'?'one test still':'two test stills')+' over the entire project if authorized. Count prior attempts and revisions. If the remaining allowance is unknown, skip rendering.');
  const material={
    rights:tr('仅使用有权使用的素材，记录外部资产来源、许可和修改。','Use authorized assets and document their sources, terms and changes.'),
    original:tr('主体与配景网格全部自建，仅用有权使用的纹理。','Build all meshes from scratch. Use authorized textures only.'),
    own:tr('只用自行建模、程序材质和我有权提供的素材，不联网取材。','Use only original geometry, procedural materials and authorized inputs I provide. No external downloads.')
  }[source];
  const policy=tr('服从原要求中更严格的限制。未经明确授权，不上传工程、不批量渲染或导出视频、不租机、不付费。','Respect stricter project limits. No uploads, batch rendering, video exports, rentals or spending without explicit permission.');
  if(stage==='reverse'){
    add(tr('研究边界','Scope'),t(stages.reverse));
    if(compact){
      add(tr('交付文字','Text only'),
        tr('按时间段列出可见事实、可能的运镜、转场依据和不确定处。根据新题材改写一条镜头提示词和一条建模提示词。不要创建工程、渲染或上传文件。','List visible facts, possible camera moves, transitions and uncertainty by time range. Write original camera and modeling prompts for the new subject. Do not build, render or upload files.'),
        lead(areas),...suggestions,material);
      return {text:lines.join('\n\n'),meta};
    }
    add(tr('逐段观察','Evidence by shot'),
      tr('先确认能实际打开的片段、时长、画幅、帧率和声音。按起幅、关键变化、落幅取样，跨切点核对相邻帧。仅有截图时标出未知区间。','Verify accessible clips, duration, aspect, frame rate and sound. Sample openings, key changes and endings. Check both sides of cuts. Mark gaps when given screenshots.'),
      tr('每段写出时间段、能看见的事实、可能的镜头动机、可移植的制作方法和复查办法。用近远景的相对位移区别相机移动与变焦，不能确定就保留多种解释。','For each segment give time range, observations, likely motivation, transferable technique and a verification step. Use parallax to distinguish camera travel from zoom. Preserve uncertainty.'));
    add(tr('转译为新题材','Translation to a new subject'),
      tr('提炼观察顺序和节奏，让新题材自身的因果关系触发每次转场。另定主体、造型、情节与构图。以下要点只用于撰写后续指令。','Extract the rhythm and viewing order. Give each transition a cause in the new subject. Devise an original design, narrative and composition. Apply the following only to the proposed brief.'),
      areas,...suggestions, output==='model'?'':form,material);
    add(tr('只交付文字','Text deliverables only'),tr('交付观察表和两段可直接复制的提示词。第一段写视觉与镜头，第二段写建模、空间、装配与验收。说明还缺什么证据。本轮不要搭建工程、渲染或调用外部服务。','Deliver an evidence table and two copy-ready prompts. Cover art direction and camera in one, geometry, space, assembly and checks in the other. List missing evidence. Do not build, render or call an external service.'));
    return {text:lines.join('\n\n'),meta};
  }
  if(analysis){
    add(tr('只交付文字','Text only'),tr(
      '只写一份可直接交给建模人员的制作方案。本轮不创建或修改文件，不建模、不渲染、不上传，也不调用外部服务。以下要求用于写方案，请始终使用将来时。',
      'Deliver a written production plan for a modeler. Do not create or edit files, model, render, upload or use external services. Present the requirements below as proposed future work.'));
    add(tr('方案重点','Plan focus'),...suggestions,
      tr('结合实际可用的参考，列出已知条件和需要推定的尺寸。写清几何构造、材质与光源、最近观察位置和可复查的验收标准。','List available evidence and assumptions about size. Specify geometry, materials, light sources, closest view and measurable checks.'),
      stage==='repair'&&tr('先列需要保护的部分、疑似原因和每个问题的同机位对照办法。','Identify what must stay unchanged, likely causes and a matched-view comparison for each issue.'),
      stage==='look'&&tr('说明如何用同一条高光分别验证表面法线、粗糙度与透射。','Describe how the same highlight could test normals, roughness and transmission.'),
      compact?lead(areas):areas);
    add(tr('后续制作规格','For future production'),compact?lead(form):form,framePlan,extraMotion,material,
      tr('列出待确认条件和可能失败的检查项，不得声称已经完成制作。','List open questions and possible failure cases. Make no claim that production has begun.'));
    return {text:lines.join('\n\n'),meta};
  }
  if (compact) {
    add(t(labels.stage[stage])+' · '+t(labels.output[output]),lead(t(stages[stage])),
      specialty?areas:lead(areas),...suggestions,
      tr('用真实几何保证轮廓、遮挡和视差，检查相接处的厚度、间隙与法线，侧光下复核材质差异。','Model silhouette, occlusion and parallax in real geometry. Inspect thickness, clearance and normals at joins and compare materials under side light.'),
      output==='model'?'':form,framePlan,extraMotion);
    add(tr('验收和限制','Checks and limits'),
      tr('保留原件，用主视、最近和背面三处复查，区分实测与未验证项。保留可编辑工程与依赖说明。','Preserve originals. Check main, close and rear views. Label unverified claims. Keep editable files and dependency notes.'),
      material,limit,policy);
    return {text:lines.join('\n\n'),meta};
  }
  add(tr('针对这次需求','Specific checks'),...suggestions);
  add(t(labels.stage[stage]),t(stages[stage]));
  add(tr('造型与结构','Shape and construction'),areas,
    tr('统一单位，列一项尺寸依据和两组可交叉核对的比例。先做全局白模，再选最难的连接做样件。检查负空间、厚度、支承、倒角、穿插、重面和法线，再扩展到完整范围。','Set units, one reference dimension and two proportional checks. Block out the full scene, prototype the hardest connection, then inspect negative space, thickness, support, bevels, intersections, duplicate faces and normals. Propagate the result across the requested scope.'),
    tr('凡影响轮廓、视差、投影或关键反射的结构，用真实空间几何表现。禁止用整景图片、平面推拉或生成视频代替主体。','Use spatial geometry where silhouette, parallax, shadows or key reflections depend on it. Do not substitute scene images, flat image moves or generated video for the subject.'));
  if (output==='print'){
    add(tr('几何与工艺','Geometry and process'),tr(
      '按制造尺寸检查真实壁厚、盲孔、孤立壳体和相邻零件的干涉。仅有纹理或法线表现的细节不会出现在实体上。分别保留展示网格与制造网格，标记所有修改过的配合面。',
      'Inspect physical wall thickness, blind holes, isolated shells and part interference at fabrication scale. Texture and normal detail will not transfer to a print. Separate display and fabrication meshes. Mark modified mating faces.'));
  } else add(tr('材质与照明','Materials and lighting'),
    tr('沿用指定风格。先用中性侧光检查两种相邻表面，再换目标光。分开控制本色、粗糙度、法线和必要的透射。纹理沿制造或生长方向排列，记录每次重复的实际宽度。磨损必须能追溯到接触、日晒或水迹，保留完好区。','Preserve the intended style. Compare two adjacent materials under neutral raking light and the target light. Separate base color, roughness, normals and any transmission. Align texture with manufacture or growth, record physical repeat width, and limit wear to actual contact or exposure.'),
    tr('交代主光、暗部回光和反射来源，前中后景保留可读的尺度参照。保持核心细节清晰，不借强景深、过曝、浓雾或过度降噪掩盖瑕疵。','Motivate the key, bounce and reflections. Keep readable scale cues across depth. Preserve focus on the critical detail. Avoid hiding errors with blur, clipping, fog or denoising.'));
  add(t(labels.output[output]),form,framePlan,extraMotion);
  add(tr('验收与交付','Verification and delivery'),
    output==='print'?tr('保留原件。交付带单位说明和尺寸校验的可编辑源模型、分件文件、装配方向与未试打项。复查切片中的薄壁与底层。','Preserve originals. Supply editable models, part files, units, dimensions, assembly directions and untested items. Recheck thin walls and first layers in the slicer.'):tr('保留原件。设主视、最近和侧后三个检查位。关闭材质检查接合与着地，再在目标画幅检查一处材料交界。选同一对顶点记录实际间距和不同机位上的像素跨度。投影数据不能代替原图检查。','Preserve originals. Check the main, closest and reverse angles. Inspect joins and grounding in clay, then a material boundary at target size. Record one vertex pair’s spatial separation and pixel span across views. Validate the actual image independently.'),
    tr('主动找出最易穿帮的一处。记录对象、机位、问题、修复动作和同条件复查结果。区分实测、估算与未验证。交付可编辑源文件、依赖清单和复现步骤，独立重开检查。工具受限时写明实际做到哪一步，不能把方案说成成品。','Find the weakest spot and record object, view, problem, fix and a matched recheck. Separate measured, estimated and unverified results. Deliver editable files, dependencies and reproduction steps. Reopen independently. Report limits and actual progress honestly.'));
  add(tr('工作限制','Boundaries'),material,limit,policy);
  return {text:lines.join('\n\n'),meta};
}
