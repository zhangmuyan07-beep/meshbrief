[![MeshBrief 2.0 — One object. Two different briefs.](docs/cover.svg)](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh)

# MeshBrief 2.0 · 把想法变成专属 3D 建模提示词

**[下载 Skill · 约 8.5 KB](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-skill.zip)　·　[看案例对照](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=chair)　·　[免安装用法](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&view=manual)　·　[English](docs/English.md)**

你说“我想做一把老戏院折叠椅”。接下来一句话，决定什么值得建、哪里需要精修，以及最后怎么检查。

| 同一把椅子 | 生成的指令会发生什么变化 |
| --- | --- |
| “坐垫刚翻起来，还会晃两下。侧面锁机位，全片无人。” | 把坐垫和底板绕横轴做成独立部件。让扶手外露出的磨白前缘成为参照，能从过道看到缝隙开合两次。 |
| “它已经锈死了，但旧物网站上要能转到背面看。” | 固定坐垫与椅架的相对位置。用锈壳跨过轴套缝，补齐背面压条与座底托架。让整把椅子绕竖轴转。 |

以上是独立 Agent 试用结果的摘要。[读两条完整回答和青釉碗的单条件测试](docs/Field-test.md)。

## 在 Codex 里用

1. 下载 [meshbrief-skill.zip](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-skill.zip) 并解压。只取直接包含 `SKILL.md` 的 `meshbrief` 文件夹，保留里面的 `agents` 和 `references`。
2. 把这个文件夹放进自己的技能目录。macOS / Linux 默认示例为 `~/.codex/skills/meshbrief/SKILL.md`，Windows 为 `%USERPROFILE%\.codex\skills\meshbrief\SKILL.md`。自定义 `CODEX_HOME` 时使用其下的 `skills` 目录。已存在同名技能时先保留自己的改动。
3. 新建会话，输入 `$meshbrief` 加一句需求。若暂未显示，重新打开 Codex，检查是否多套了一层文件夹。

```text
$meshbrief 我想做一座海水已经退去的灯塔。只有一张静帧，不用字幕，怎么让人相信这里曾经是海底？只给建模提示词。
```

也可以把一个现有问题说清楚。

```text
$meshbrief 整个山村像一盘积木。网页里可以从茶坡走到每一户的背面。保留现有路网、入口和相机操作，先别渲染。
```

拿到文字后，把它交给能操作三维软件的助手或建模人员。也可以直接按里面的检查动作复核自己的作品。若要返修，补充哪个位置仍不对、什么不能改。涉及参考图或视频时，请在使用的助手里提供可用素材。

## 适合哪种用法

| 入口 | 如何使用 | 由谁生成 |
| --- | --- | --- |
| [Skill](skills/meshbrief/SKILL.md) | 装一次，以后直接说想法 | 你自己的 Codex 或兼容技能目录的 Agent |
| [免安装](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&view=manual) | 下载[合并的 Markdown 说明](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief-guide.md)，随需求附到对话里 | 能读附件的 AI 助手 |
| [Studio](studio/README.md) | [下载本机网页](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-studio.zip)，选择已有模型接口 | 你配置的服务 |
| [1.0 离线清单](https://zhangmuyan07-beep.github.io/meshbrief/checklist.html?lang=zh) | 输入关键词，立即整理基础检查项 | 浏览器本地规则，无模型调用 |

[公开网页](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh) 提供安装、调用语句和示例。点“复制调用语句”只会复制 `$meshbrief` 与你的描述。发送到助手之后，它才会为你写成品提示词。还可以[下载整个入口网页](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief.html)，离线浏览对照案例并取出 Skill。

## 针对性从哪里来

Skill 要求模型先找出作品最有辨识度的关系，例如受力、遮挡、观看路线、磨损来源或某个动作的先后。它会把这些条件转成需要建的部件、可省的细节以及能暴露问题的观察方法。起草后再检查换掉主体或反转一个条件，原来的方案是否还说得通。

- [相机镜头](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=aperture)　拆开解释光圈，或不拆机只展示握持痕迹。
- [海上灯塔](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=beacon)　暴雨中仍在值守，或海水退去后仅留旧水位证据。
- [山村沙盘](https://zhangmuyan07-beep.github.io/meshbrief/?lang=zh&example=hamlet)　从山顶看屋群节奏，或绕到任意院落的背后。

示例用于说明判断方法。Skill 发布包只有五个文本文件，没有示例答案库、脚本、模型权重或外部服务配置。输出随模型能力、上下文和可用证据变化。它只编写制作指令，不能代替工程检查、实际建模和渲染。

## 隐私、额度与验证

公开网页不上传输入、不读取本地工程，也没有密钥输入框。访问 GitHub 或下载会使用网络。你在助手里发送内容，或让 Studio 调用你配置的模型时，适用相应服务的数据处理方式、额度和费用。

- [核心决策规则](skills/meshbrief/SKILL.md) · [结构与材质](skills/meshbrief/references/construction.md) · [空间与观察](skills/meshbrief/references/viewing.md) · [返修](skills/meshbrief/references/revision.md)
- [独立试写记录和复验方法](docs/Field-test.md) 用来判断内容是否真正有差异。
- 程序测试检查发布包、网页边界、Studio 请求与错误处理和旧清单。Studio 的自动化测试使用内存模拟服务，无需密钥。它们不能评价所有模型的创作质量。

开发者使用 Node.js 22.15 或更高版本，不需要安装依赖。在仓库根目录运行以下命令。

```sh
node scripts/build.mjs
node --test tests/*.test.mjs
node scripts/build.mjs --check
node scripts/pack.mjs ../meshbrief-release
```

[反馈一个不够具体的例子](https://github.com/zhangmuyan07-beep/meshbrief/issues)。请附上脱敏的需求、助手忽略了什么，以及你希望发生变化的地方。请勿提交私人工程或密钥。
