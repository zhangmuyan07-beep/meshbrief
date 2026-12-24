[![MeshBrief — 3D modeling prompts in plain language](cover.svg)](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en)

# MeshBrief

**[Open in English](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en) · [Download the offline HTML](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief.html) · [中文说明](../README.md)**

Describe a model in ordinary words. MeshBrief turns that request into a practical brief for a 3D-capable assistant or a checklist for your own modeling session.

> My web village looks like a toy. Every tree and house feels identical. I want to walk from a tea field into town and around the back of any house.

[Open the village brief](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=hamlet) to see what this adds. Check uphill and downhill footings, vary the age of roofs, follow a path from the village edge to a doorstep, then look for clipping and repeated silhouettes in the running site.

## Try a different brief

| Start with | Look for |
| --- | --- |
| [Storm lighthouse](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=beacon) | Gallery supports, stepped optics, retaining clips and rain shelter |
| [Lens assembly](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=aperture) | Iris pins, blade overlap, extraction order and exact reassembly |
| [Tea in glass](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=glass) | Lip thickness, meniscus and interacting highlights |
| [Fern in rain](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=drop) | A frame count from the requested duration and rate, contact and recoil |
| [Printed shade](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=print) | Minimum walls, registration, fit assumptions and slicer checks |
| [Video study](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=reference) | A text-only assignment for an assistant with access to your reference |

## Use it in a project

1. Write one sentence in English or Chinese. Include what has to hold up at the closest view. Press **Create prompt** or ⌘ / Ctrl + Enter.
2. Review the task, subject and output at the top of your prompt. Click the labels to change them. Settings also cover asset sources and a test-render limit.
3. Choose **Short** for a quick pass or **Full** for construction, materials, camera positions and verification. Copy or save as TXT.
4. Give the prompt and any authorized references to a modeling assistant or use the checks yourself. When refining an existing project, start with a copy and compare the same views.

## What happens on your device

Bilingual keyword rules select and combine modeling instructions locally. Your original wording stays intact when you switch languages. Ambiguous requests, unusual subjects and complex negations can be misread. Check the result before using it.

No account, API key, telemetry or remote inference. The app does not upload input or read project files and footage. It produces text. The lens is an interactive vector diagram. Prompt limits are instructions for the recipient and cannot control another tool. No quality or print-fit guarantee is implied.

Opening the hosted version contacts GitHub Pages. For offline use, download the single HTML file, then open it in a browser. Save your output before refreshing.

## Development

Open `index.html` directly. Rebuilding needs Node.js 20+ and no packages. Run these commands from the repository root.

```sh
node scripts/build.mjs
node --test tests/engine.test.mjs
node scripts/build.mjs --check
```

Bilingual text lives in [library.mjs](../src/library.mjs). Intent detection and construction checks are in [rules.mjs](../src/rules.mjs) and [details.mjs](../src/details.mjs). The [engine](../src/engine.mjs) accepts plain text and options independently of the browser interface.

```js
import { compose } from './src/engine.mjs';

const { text, meta } = compose('An old watch I can take apart in an exploded view.', {
  lang: 'en',
  length: 'short',
  render: 'none'
});
console.log(meta.stage, meta.subject, meta.output);
console.log(text);
```

Found a bad match? [Share a sanitized example](https://github.com/zhangmuyan07-beep/meshbrief/issues) with the expected and actual result. Keep private assets, file paths and credentials out of public reports.
