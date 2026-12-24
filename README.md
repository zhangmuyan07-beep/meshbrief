[![MeshBrief — 3D modeling prompts in plain language](docs/cover.svg)](https://zhangmuyan07-beep.github.io/meshbrief/)

# MeshBrief · 把一句话变成 3D 建模提示词

**[打开中文版](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh)　·　[Try in English](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en)　·　[下载离线单文件](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief.html)　·　[English guide](docs/English.md)**

“房子和树长得都一样，整个山村看着像玩具。” 说到这里就够了。

MeshBrief 把你的原话和针对模型的检查步骤整理成一段可复制的提示词。你可以交给能操作 Blender、Three.js 等工具的 AI 助手，也可以把它当成自己建模时的检查清单。

在浏览器里打开即用，免登录，无需 API 密钥。中文和英文都能输入。每次生成只在本机运行。

## 先试一个你在意的细节

点击左栏直接打开一份生成好的提示词。改几个字，再点「生成提示词」就能用在自己的项目里。

| 说出想法 | 工具会补充哪些要求 |
| --- | --- |
| [这个山村像玩具，我想走到任何一户的背面](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=hamlet) | 沿坡路走到院坝和门槛，检查两侧柱脚、挡墙、排水和重复房型。回头看背墙，再测试穿墙与复位。 |
| [做一座暴雨里的海上灯塔](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=beacon) | 顺着礁石、砌体和悬廊核对支承。把透镜分成中心镜、环棱与压圈，区分迎雨面和檐下干区。 |
| [我想看清相机镜头里的光圈怎么动](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=aperture) | 检查叶片枢轴、拨环槽和不同开度的搭接。记录装配状态，拆开后再对照原轴线回装。 |
| [玻璃杯里的茶汤看起来像塑料](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=glass) | 查看杯壁厚度、边唇、弯月面与重面，再比较同一条高光在相邻表面的变化。 |
| [一滴雨从蕨叶滑落，做成 12 秒动画](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=drop) | 在输入指定的 24 fps 下核算 288 帧，检查接触、承重、回弹和阴影同步。 |
| [做一只可分件打印的镂空灯罩](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=print) | 检查灯座接口、最薄处、分件定位、网格封闭和切片。没有实测的配合与耐热性保留为待验证项。 |

## 怎么用

1. **写一句话。** 比如“我想做一把能转动的黄铜磨豆机，近看要看清木柄转轴。先别渲染。”
2. **看一眼判断。** 页面会列出工作阶段、建模对象和交付形式。点这一行或「调整要求」即可改选，还能限制素材范围和试渲张数。
3. **复制或下载 TXT。** 简洁版适合快速试想法，完整版会加入尺度依据、实体构造、材质照明、检查机位和交付要求。使用 ⌘ / Ctrl + Enter 也能生成。
4. **带去实际工程。** 把提示词和有权使用的工程副本或参考资料一起交给建模助手。最值得复查的往往是近景、接缝和背面。

### 什么时候用哪一种

- **新建作品**　从意图、尺度和连接方式起步，适合模型、可漫游场景、拆解、营造过程、短片和打印。
- **工程返修**　描述现有问题，锁定已确认的机位和设计，按同条件对照修复。
- **材质精修**　检查物理厚度、法线、粗糙度、纹理比例与光源。
- **视频反推**　给能读取参考片的助手生成分析指令，分开可见事实与推测。[试用参考片换题](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=reference)

## 隐私与能力边界

这是一个本地规则驱动的写作工具。它保留原话，匹配双语关键词，再组合与题材相关的制作要求。多主体、少见题材和复杂否定可能误判，复制前请核对。界面切换会更换模板语言，保留你输入的原文。

页面不调用语言模型、不读取视频或工程、不直接生成 3D 模型。镜头拆合是内置矢量示意。成品质量取决于工程、参考、执行工具和验收。默认提示词不安排试渲，实际操作权限由你使用的建模工具控制。

页面本身不上传输入，不使用统计脚本或第三方字体。打开在线版会访问 GitHub Pages，点击仓库或下载会访问 GitHub。若需要全程离线，保存 [MeshBrief.html](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief.html) 后直接用浏览器打开。刷新前请复制或下载结果。

## 开发与验证

直接打开仓库根目录的 [index.html](index.html) 即可使用。开发时只需 Node.js 20 或更新版本，无需安装依赖。

```sh
node scripts/build.mjs
node --test tests/engine.test.mjs
node scripts/build.mjs --check
```

| 文件 | 内容 |
| --- | --- |
| [src/library.mjs](src/library.mjs) | 双语名称、示例和制作要求 |
| [src/rules.mjs](src/rules.mjs) · [src/details.mjs](src/details.mjs) | 关键词匹配、不同对象的具体检查 |
| [src/engine.mjs](src/engine.mjs) | 识别、约束、选择和组合提示词 |
| [src/ui.mjs](src/ui.mjs) · [src/page.html](src/page.html) · [src/style.css](src/style.css) | 交互、语种切换和响应式界面 |
| [scripts/lens.mjs](scripts/lens.mjs) · [scripts/build.mjs](scripts/build.mjs) | 生成镜头示意、仓库封面和独立网页 |

遇到识别不准，欢迎在 [Issues](https://github.com/zhangmuyan07-beep/meshbrief/issues) 留下一句脱敏的输入、当前判断和你期待的结果。请勿上传私人模型、路径或密钥。
