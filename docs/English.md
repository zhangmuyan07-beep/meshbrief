[![MeshBrief 2.0 — One object. Two different briefs.](cover.svg)](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en)

# MeshBrief 2.0

**[Get the skill · 8.5 KB](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-skill.zip) · [Compare examples](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=chair) · [Use without installing](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&view=manual) · [中文](../README.md)**

Tell your AI agent what a viewer should notice or be able to do. MeshBrief helps it write a 3D modeling prompt specific to that job.

Imagine an old folding theater seat. A locked side view of its last two rebounds calls for a moving hinge, a stop and a visible gap. A seized seat in a resale viewer needs a locked hinge, corrosion bridging the seam and complete rear hardware. The second brief rotates the entire object about a different axis.

[Read the independent trials in Chinese](Field-test.md). A second test changes a single detail. Does a bright strip on a glazed rim stay put when the light moves? Different answers call for different diagnostic actions.

## Use with Codex

1. Extract [meshbrief-skill.zip](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-skill.zip). Keep the folder named `meshbrief` that directly contains `SKILL.md`, `agents` and `references`.
2. Put it in your skills directory. Default examples are `~/.codex/skills/meshbrief/SKILL.md` on macOS or Linux and `%USERPROFILE%\.codex\skills\meshbrief\SKILL.md` on Windows. If you set `CODEX_HOME`, use its `skills` directory. Preserve local edits before updating.
3. Open a fresh chat. If needed, reopen Codex and check that the folder was not nested twice. Use your agent's documented location for other skill hosts.

```text
$meshbrief I want a single still of a lighthouse after the sea has vanished. How can the ground tell the story without captions? Give me only the modeling prompt.
```

The skill follows your requested output language. Its guidance is primarily in Chinese and works best with an agent that understands both languages. The intended deliverable is a prompt for a modeler or a 3D-capable assistant. Validate the output against the actual files, restrictions and views.

## Pick a workflow

| Entry point | Where the writing happens |
| --- | --- |
| [Skill](../skills/meshbrief/SKILL.md) | Your own agent interprets the context and writes the brief. |
| [No installation](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&view=manual) | Download the [consolidated Markdown](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief-guide.md), attach it to a conversation and send your idea to an assistant that can read it. |
| [Studio](../studio/README.md) | Run the optional [local companion](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/meshbrief-studio.zip) with an existing Chat Completions endpoint. |
| [1.0 offline checklist](https://zhangmuyan07-beep.github.io/meshbrief/checklist.html?lang=en) | Local rules select basic checks without any inference. |

The [hosted page](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en) offers the download, a request copier and illustrative examples. **Copy request** puts `$meshbrief` and your words on the clipboard. Send it to an agent with the skill to get the actual prompt. The [offline page](https://github.com/zhangmuyan07-beep/meshbrief/releases/latest/download/MeshBrief.html) also contains the skill archive.

## How to judge specificity

- Remove the name of the object. Can you still infer its use from the choices of geometry, material transitions and the test that would expose a failure?
- Reverse a single condition. What has to change? Keep the parts of the design that are genuinely invariant.
- Check that the original limits survive. If the user has only a screenshot, distinguish a suspected cause from an observation about the source project.

Try a [lens](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=aperture), [lighthouse](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=beacon) or [village](https://zhangmuyan07-beep.github.io/meshbrief/?lang=en&example=hamlet). The example answers are separate from the skill and are never selected as a response to your request.

## Privacy and development

The public page does not transmit your input. Opening the site or following download links contacts GitHub. Sending a request to your agent or a Studio endpoint is subject to that service's normal privacy terms, quotas and fees.

The installable skill is five text files. It contains no executable script, API key or model weights. Results depend on the model and evidence. Tests check distribution integrity and the local companion's request and failure paths using an in-memory fixture. They do not score creative quality or promise a particular provider works.

Use Node.js 22.15+ from the repository root. No package installation is required.

```sh
node scripts/build.mjs
node --test tests/*.test.mjs
node scripts/build.mjs --check
node scripts/pack.mjs ../meshbrief-release
```

[Report a weak result](https://github.com/zhangmuyan07-beep/meshbrief/issues) with a sanitized request and the missed condition. Keep private assets, file paths and credentials out of reports.
