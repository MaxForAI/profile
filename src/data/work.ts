import type { LocalizedText } from './projectContent';
import { projects } from './profile';

export interface WorkDetail {
  pageTitle: LocalizedText;
  category: LocalizedText;
  purpose: LocalizedText;
  result: { label: LocalizedText; value: string }[];
  sections: { id: string; title: LocalizedText; text: LocalizedText }[];
  evidence: { href: string; label: LocalizedText }[];
}

// Keep the measurement, conditions and source together. The home links live in profile.ts.
const details: Record<(typeof projects)[number]['slug'], WorkDetail> = {
  micarun: {
    pageTitle: { zh: 'MicaRun 让多个 Mac 应用共用一个本地模型', en: 'MicaRun · Share one local AI model across Mac apps' },
    category: { zh: 'Mac 本地推理', en: 'On-device AI on Mac' },
    purpose: {
      zh: 'MicaRun 是在 Apple 芯片 Mac 上运行文本、语音和视频模型的开源工具。多个应用可以连接同一个本地服务，共用已经载入的模型。',
      en: 'MicaRun is an open-source runtime for text, speech and video models on Apple silicon Macs. Multiple apps can use one loaded model through a shared local host.',
    },
    result: [
      { label: { zh: '两个独立服务', en: 'Two independent hosts' }, value: '1,296.4 MiB' },
      { label: { zh: '共享同一服务', en: 'One shared host' }, value: '649.9 MiB' },
      { label: { zh: '推理进程内存降幅', en: 'Worker memory saved' }, value: '49.9%' },
    ],
    sections: [
      { id: 'sharing', title: { zh: '两个应用怎样共用一个模型？', en: 'How do two apps share a model?' },
        text: {
          zh: '假设写作应用正在后台起草一篇长文，这时另一个应用要回答一个短问题。两者连接同一服务后，MicaRun 可以暂时停下草稿，让短问题先得到回答，再接着生成长文。第二个应用无需再加载一份相同的模型。',
          en: 'A writing app is generating a long draft when another app asks a short question. MicaRun can pause the draft, answer the question and resume the draft. The second app can reuse the first app’s inference worker.',
        } },
      { id: 'measurement', title: { zh: '49.9% 是怎么测出来的？', en: 'What does 49.9% measure?' },
        text: {
          zh: '在一台 36 GiB 的 M3 Pro Mac 上，两个应用共享 MicaRun 服务后，推理进程合计占用从 1,296.4 MiB 降到 649.9 MiB，降幅为 49.9%。测试使用 v0.19.0 Text 开发包和 MLX 4 位的 Gemma 3 270M IT。两个客户端预热后轮流发出相同请求，结果取三次观测的中位数。整机内存还受文件缓存、共享页和 GPU 分配影响。',
          en: 'On a 36 GiB M3 Pro Mac, sharing one MicaRun host between two apps reduced combined inference-worker memory from 1,296.4 to 649.9 MiB (49.9%). The v0.19.0 Text kit ran 4-bit MLX Gemma 3 270M IT. Clients alternated identical requests after warm-up. Figures are medians of three observations. File caches, shared pages and GPU allocations also affect system memory.',
        } },
      { id: 'start', title: { zh: '在自己的 Mac 上怎么试？', en: 'Where should I start on my Mac?' },
        text: {
          zh: '在运行 macOS 14 或更新版本的 Apple 芯片 Mac 上，可以用桌面应用先试一个模型。要把推理接入自己的应用，可以选 Swift、本地 API 或命令行。开发包里的 micactl plan chat 能在载入模型前检查内存预算。',
          en: 'On an Apple silicon Mac running macOS 14 or later, try a model in the desktop app first. Developers can use Swift, the local API or the CLI. Run micactl plan chat in the kit to check the memory budget before loading weights.',
        } },
    ],
    evidence: [
      { href: 'docs/benchmarks.md#sharing-one-copy', label: { zh: '共享模型实测', en: 'Sharing benchmark' } },
      { href: 'docs/measurements/kit-1907.json', label: { zh: '原始数据', en: 'Raw measurements' } },
      { href: 'docs/integration.md', label: { zh: '集成说明', en: 'Integration guide' } },
    ],
  },
  tokenless: {
    pageTitle: { zh: 'Tokenless 如何减少 Claude Code 重复发送的 Token', en: 'Tokenless for Claude Code · Reduce repeated context' },
    category: { zh: 'Claude Code 上下文管理', en: 'Context management for Claude Code' },
    purpose: {
      zh: 'Tokenless 帮 Claude Code 减少反复发送的日志、代码差异和文件内容。完整输出保存在本机，模型先读精简版，需要核对细节时可以按行号或关键词展开。',
      en: 'Tokenless reduces repeated logs, diffs and file contents in Claude Code requests. It stores the original output locally so you can retrieve a passage by line number or keyword.',
    },
    result: [
      { label: { zh: '关闭时的请求 Token', en: 'Request tokens, off' }, value: '1,017,642' },
      { label: { zh: '开启后的三次结果', en: 'Range across three runs' }, value: '403,995–473,354' },
      { label: { zh: '估算降幅', en: 'Estimated reduction' }, value: '53.5–60.3%' },
    ],
    sections: [
      { id: 'context', title: { zh: '改一次样式，为什么会用掉这么多 Token？', en: 'Why can one style change consume so many tokens?' },
        text: {
          zh: '一次页面调整可能需要先读很长的 CSS，再反复编辑、核对结果。后续请求会带上先前读过的内容。Tokenless 让模型先看到和操作有关的片段，把大段原文保留在本地，减少同一份内容在多轮请求中的重复。',
          en: 'A visual change can involve reading a large stylesheet, making several edits and checking each result. Earlier tool output can travel with each new request. Tokenless keeps the full file locally and passes along smaller excerpts.',
        } },
      { id: 'measurement', title: { zh: '这次少发了多少 Token？', en: 'How much did the CSS test save?' },
        text: {
          zh: '同一项大型 CSS 视觉修改任务，关闭 Tokenless 的一次测量为 1,017,642 个请求 Token，开启后的三次分别为 403,995、473,354 和 407,603。按 Claude Code 发出的 API 请求体估算，降幅约为 53.5% 至 60.3%。这个范围只描述这次测试，费用还取决于模型定价、缓存和回复长度。',
          en: 'One run with Tokenless off used an estimated 1,017,642 request tokens. Three runs with it on used 403,995, 473,354 and 407,603. That is a 53.5% to 60.3% reduction for this specific CSS task, estimated from Claude Code API request bodies. Pricing, caching and output length also affect the bill.',
        } },
      { id: 'review', title: { zh: '怎么查回被省略的内容？', en: 'How do I inspect omitted details?' },
        text: {
          zh: '先用 tokenless latest 确认要查看的记录，再用 tokenless expand latest --lines 120:170 查看对应行。排查报错时，也可以用 --around 加关键词，连同附近几行一起读。',
          en: 'Use tokenless latest to identify the record, then tokenless expand latest --lines 120:170 to inspect a specific range. For an error message, use --around with a keyword to include the surrounding lines.',
        } },
    ],
    evidence: [
      { href: 'docs/benchmarking.md#css-visual-edit-benchmark', label: { zh: 'CSS 实测记录', en: 'CSS benchmark' } },
      { href: 'docs/benchmarking.md#true-on-and-true-off', label: { zh: '对照组怎么设', en: 'Baseline protocol' } },
      { href: 'README.zh-CN.md#如何展开原始证据', label: { zh: '查看原文', en: 'Inspect original output' } },
    ],
  },
  open3dassets: {
    pageTitle: { zh: 'Open3DAssets 用 Codex 下载带动画和许可记录的 GLB 模型', en: 'Open3DAssets · Find animated GLB models with Codex' },
    category: { zh: 'Codex 的 3D 模型工具', en: '3D assets for Codex' },
    purpose: {
      zh: 'Open3DAssets 让 Codex 从本地目录检索 3D 模型，选中后只下载一个 GLB。随模型保存的记录列出来源、作者、许可和文件中的动画。',
      en: 'Open3DAssets lets Codex search a local 3D catalog, fetch one GLB and keep a record of its source, creator, license and animation clips.',
    },
    result: [
      { label: { zh: '小丑鱼示例', en: 'Clownfish example' }, value: 'Quaternius' },
      { label: { zh: '单个 GLB 大小', en: 'Single GLB size' }, value: '151,488 B' },
      { label: { zh: '游泳动作名称', en: 'Swim clip' }, value: 'Swimming_Normal' },
    ],
    sections: [
      { id: 'search', title: { zh: '只想要一条会游泳的鱼，怎么找？', en: 'How do I find one fish that can swim?' },
        text: {
          zh: '在 Codex 中描述想要的物体和动作。以小丑鱼为例，可以先离线筛选有具名动画的鱼，再检查 quaternius/cutefish-clownfish 的动作列表。选定 ID 后，工具才会去取对应的模型文件。',
          en: 'Describe the object and motion in Codex. For a clownfish, filter the local catalog to fish with named clips and inspect quaternius/cutefish-clownfish. The model file is fetched only after you choose an ID.',
        } },
      { id: 'animation', title: { zh: '同一个模型怎么做成鱼群？', en: 'How can one model become a school of fish?' },
        text: {
          zh: '在 Three.js 场景里，先用一个实例检查 Swimming_Normal 是否能播放，再复用已加载的模型。带骨骼的鱼可以用 SkeletonUtils.clone 分别复制，给每条鱼独立的动画控制器和起始时间，避免整群动作完全同步。',
          en: 'Test Swimming_Normal on one instance in Three.js. For a rigged fish, clone the loaded model using SkeletonUtils.clone. A separate animation mixer and start time for each fish keep the school from moving in lockstep.',
        } },
      { id: 'records', title: { zh: '交付时应该保留哪些文件？', en: 'Which files should travel with the model?' },
        text: {
          zh: '把 GLB 和同名的 .asset.json 一起放进项目，保留随附的许可文本。记录里可以查到上游地址、作者、许可和实际动作名。交付前还要在目标引擎里检查材质和动画播放效果。',
          en: 'Keep the GLB with its .asset.json record and any accompanying license text. The record identifies the upstream link, creator, license and actual clip names. Check materials and playback in the target engine before shipping.',
        } },
    ],
    evidence: [
      { href: 'README.md#按描述找一件物体', label: { zh: '检索示例', en: 'Search examples' } },
      { href: 'README.md#单件交付能确认什么', label: { zh: '文件与动作校验', en: 'File and clip checks' } },
      { href: 'README.md#目录与许可', label: { zh: '来源与许可', en: 'Sources and licenses' } },
    ],
  },
};

export const featuredWork = projects.map(project => ({
  ...project,
  path: '/work/' + project.slug + '/',
  detail: details[project.slug],
}));

export type FeaturedWork = (typeof featuredWork)[number];
