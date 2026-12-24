import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {examples, labels} from '../src/library.mjs';
import {compose, readIntent} from '../src/engine.mjs';

const expected={
  aperture:'create object explode',hamlet:'repair world walk',beacon:'create arch model',
  glass:'look glass model',wood:'create arch model',grain:'create object model',
  drop:'create nature film',bridge:'create arch build',book:'create human model',
  reference:'reverse world model',car:'create vehicle model',print:'create object print'
};
const intent=meta=>[meta.stage,meta.subject,meta.output].join(' ');
for(const [slug,,words] of examples){
  for(const [i,lang] of ['zh','en'].entries()){
    test(`${slug} · ${lang}`,()=>{
      const options={lang};
      const full=compose(words[i],options);
      const short=compose(words[i],{...options,length:'short'});
      assert.equal(intent(full.meta),expected[slug]);
      assert.ok(full.text.includes(words[i]));
      assert.ok(short.text.length<full.text.length);
      assert.doesNotMatch(full.text,/\b(undefined|null|NaN|false)\b/);
      assert.equal(full.meta.render,'none');
      assert.equal(full.meta.analysis,slug==='reference');
      assert.deepEqual(full,compose(words[i],options));
    });
  }
}
test('an unseen conversational repair request reaches street-specific checks',()=>{
  const {meta,text}=compose('把这条街整体修一下，招牌不自然，拉近都糊了。想自己进去逛。');
  assert.equal(intent(meta),'repair world walk');
  for(const term of ['焦平面','字形','转角','穿墙'])assert.ok(text.includes(term),term);
});
test('style intent differs from a complaint',()=>{
  const play=compose('想做一辆火车，像玩具一样可爱');
  assert.equal(play.meta.stage,'create');
  assert.doesNotMatch(play.text,/过粗的柱件/);
  assert.equal(readIntent('我这个山村看着像玩具').stage,'repair');
});
test('negations do not swallow positive requirements or ordinary words',()=>{
  assert.equal(intent(readIntent('不要一座城市，只做一个窗户')),'create arch model');
  assert.equal(intent(readIntent('做一栋特别漂亮的海边别墅，别做动画')),'create arch model');
  assert.equal(readIntent('先别做动画，想要可以自由探索的三维地图').output,'walk');
  assert.equal(readIntent('A glass bowl, no animation, just an orbit viewer.').output,'walk');
  assert.equal(readIntent('我不想做茶壶，改成一辆自行车').subject,'vehicle');
});
test('local overrides cannot lift a stricter render or source limit',()=>{
  const two={render:'two',source:'rights'};
  for(const q of ['先别渲染，做灯塔','不用出图','不要渲染','No new renders','do not render','I want an STL']){
    assert.equal(readIntent(q,two).render,'none',q);
  }
  assert.equal(readIntent('最多试渲一张',two).render,'one');
  assert.equal(readIntent('no stock models, one test still',two).render,'one');
  assert.equal(readIntent('别用现成模型',two).source,'original');
  assert.equal(readIntent('别联网，只用我给你的素材',two).source,'own');
  assert.equal(readIntent('做一个灯塔',{render:'one'}).render,'one');
  assert.equal(readIntent('一个项目',{subject:'__proto__',stage:'bad',output:'then'}).subject,'general');
});
test('analysis only stays text only in both prompt lengths',()=>{
  for(const length of ['short','full']){
    for(const q of ['只写方案，不要动手','只需要一段建议，别动原工程','不要修改模型','only a prompt','analysis only']){
      const {meta,text}=compose(q,{render:'two',length});
      assert.ok(meta.analysis,q);
      assert.equal(meta.render,'none');
      assert.match(text,/只交付文字/);
      assert.doesNotMatch(text,/再开始搭建|制作可编辑的三维作品/);
    }
    const r=compose('拆解运镜，分析这段视频，用在飞船上',{length});
    assert.equal(r.meta.output,'model');
    assert.match(r.text,/不编造镜头/);
  }
});
test('frame plans require explicit duration and rate',()=>{
  assert.match(compose('做一段 12 秒、24 fps 的微距动画').text,/288 帧/);
  assert.match(compose('12 seconds at 24 FPS',{lang:'en'}).text,/288 frames/);
  assert.doesNotMatch(compose('给我 24 秒动画').text,/核算该段/);
  assert.doesNotMatch(compose('不要 12 秒、24 fps 的动画，只做一个门').text,/288 帧/);
});
test('a web product gets orbit controls, a railway gets rail-specific geometry',()=>{
  const pot=compose('做一个 Three.js 里的紫砂茶壶模型，可以点开壶盖');
  assert.match(pot.text,/气孔/);
  assert.match(pot.text,/旋转中心/);
  assert.doesNotMatch(pot.text,/窄道/);
  assert.match(compose('做个火车').text,/转向架/);
  assert.doesNotMatch(compose('做个火车').text,/轮胎/);
  assert.match(compose('复原明代北京城，能自由探索').text,/城垣/);
  assert.match(compose('做个怀表，拆给我看看').text,/表冠轴/);
});
test('the two example languages are distinct and original words stay intact',()=>{
  assert.equal(new Set(examples.map(e=>e[0])).size,examples.length);
  const literal='<img onerror=alert(1)>\n\n只要看细节 & 纹理';
  const result=compose(literal,{lang:'en'});
  assert.ok(result.text.startsWith('Request\n'+literal+'\n\n'));
  assert.throws(()=>compose('　 '),/EMPTY_INPUT/);
  assert.throws(()=>compose('我'.repeat(5001)),/INPUT_TOO_LONG/);
});
test('all selectable profiles produce well formed text',()=>{
  for(const stage of Object.keys(labels.stage)){
    for(const subject of Object.keys(labels.subject)){
      for(const output of Object.keys(labels.output)){
        for(const lang of ['zh','en']){
          const result=compose('3D',{stage,subject,output,lang});
          assert.doesNotMatch(result.text,/\b(undefined|null|NaN|false)\b/);
          assert.equal(typeof result.text,'string');
        }
      }
    }
  }
});
test('the page is self-contained, does not inject input as HTML or transmit it',()=>{
  const html=readFileSync(new URL('../checklist.html',import.meta.url),'utf8');
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/<script\s+src=|<link\b[^>]*rel="stylesheet"|<img\b|\bfetch\(|\bXMLHttpRequest\b|\.innerHTML\s*=|\blocalStorage\b|%%\w+%%/);
  const ids=[...html.matchAll(/ id="([\w-]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
  for(const [,name] of js.matchAll(/\$\('([\w-]+)'\)/g))assert.ok(ids.includes(name),'Missing #'+name);
});
