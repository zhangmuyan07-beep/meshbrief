# MeshBrief Studio 2.0

只想在 Codex 或其他 Agent 里用？下载 [Skill](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-skill.zip) 即可。Studio 适合想在网页内直接生成、已经有可用模型接口的用户。

## 在自己的电脑上使用

解压后进入含有 `index.html` 的目录。需要 Node.js 22.15+，无需 npm 安装。你需要自己提供一个兼容 Chat Completions 请求和非流式响应的完整地址及模型名。示例地址只用于说明本地服务的格式，安装包不带模型，也不会下载安装模型。

macOS / Linux

```sh
export MESHBRIEF_URL='http://127.0.0.1:8000/v1/chat/completions'
export MESHBRIEF_MODEL='your-model'
node studio/serve.mjs
```

Windows PowerShell

```powershell
$env:MESHBRIEF_URL = 'http://127.0.0.1:8000/v1/chat/completions'
$env:MESHBRIEF_MODEL = 'your-model'
node studio/serve.mjs
```

1. 先把示例值换成你自己的服务地址与模型名。远程服务需使用 HTTPS。鉴权时由你自己的密钥管理方式在启动前向进程提供环境变量 `MESHBRIEF_API_KEY`。不支持 URL 中的密钥、查询参数、重定向和自定义鉴权头。
2. 在本机浏览器打开终端显示的 `http://127.0.0.1:43128`。端口被占用时可设置 `MESHBRIEF_PORT`。直接双击 HTML 会进入普通 Skill 网页。
3. 确认页面列出的服务地址。点一次生成只发起一次请求。提交内容包括用户描述、目标语言和 Skill 指令与参考方法。等待上限 120 秒。远程模型可能计费。取消不能保证服务方停止计算或计费。
4. 结果只显示为纯文本。复制保存后可用 Ctrl + C 关闭服务。服务不存对话，不提供匿名公网访问，请勿把本地端口映射到外网。

遇到错误先核对模型名、API 地址和配额。它需要能读取 `system`、`user` 消息，并返回 `choices[0].message.content` 文本。不会自动重试、切换模型或以旧清单代替结果。

## English

Start in the unzipped directory containing `index.html` with Node.js 22.15+ and an existing Chat Completions endpoint. Replace both example values above. Your service must support system messages and a non-streaming text response. Supply an optional bearer token via the process environment variable `MESHBRIEF_API_KEY`. Remote services require HTTPS. No packages, bundled model or auto-downloads.

Run `node studio/serve.mjs` and open the printed loopback address. Check the target origin before clicking Generate. Each generation sends the brief, selected language and skill guidance to that endpoint once. Provider fees and privacy terms may apply. Cancellation cannot guarantee billing stops. No model fallback, automatic retries, prompt history or public hosting. Copy the result before closing. Press Ctrl + C to stop.
