import type { LocalizedText } from './projectContent';
import { projects } from './profile';

export interface WorkDetail {
  pageTitle: LocalizedText;
  updated: string;
  guideSection: string;
  guidePath?: string;
  setup: { href: LocalizedText; label: LocalizedText };
  category: LocalizedText;
  purpose: LocalizedText;
  result: { label: LocalizedText; value: string }[];
  sections: { id: string; title: LocalizedText; text: LocalizedText; command?: string }[];
  evidence: { href: string; label: LocalizedText }[];
}

// Keep the measurement, conditions and source together. The home links live in profile.ts.
const details: Record<(typeof projects)[number]['slug'], WorkDetail> = {
  micarun: {
    guideSection: 'sharing',
    updated: '2026-12-29',
    setup: { href: { zh: '#quickstart', en: '#quickstart' }, label: { zh: '下载并校验 Text 开发包', en: 'Download and verify the Text kit' } },
    pageTitle: { zh: 'MicaRun · 在 Mac 上用 MLX 运行和共享本地模型', en: 'MicaRun · Run and share local MLX models on Mac' },
    category: { zh: 'Mac 本地 AI 推理工具', en: 'Local AI inference on Apple silicon' },
    purpose: {
      zh: '在 Apple 芯片 Mac 上本地运行文本、语音和视频模型。用 MicaRun 的命令行或 Swift 接入同一个推理服务，多个应用就能复用已加载的 MLX 模型。',
      en: 'Run AI models locally on Apple silicon. Connect Mac apps to one MicaRun host with Swift or the CLI to share a loaded MLX model and avoid duplicate workers.',
    },
    result: [
      { label: { zh: '两个独立服务', en: 'Two independent hosts' }, value: '1,296.4 MiB' },
      { label: { zh: '共享同一服务', en: 'One shared host' }, value: '649.9 MiB' },
      { label: { zh: '推理进程内存降幅', en: 'Worker memory saved' }, value: '49.9%' },
    ],
    sections: [
      { id: 'start', title: { zh: '怎么在 Mac 上运行第一个 MLX 模型？', en: 'How do I run an MLX model on my Mac?' },
        text: {
          zh: '在运行 macOS 14 或更新版本的 Apple 芯片 Mac 上，校验并解压 Text 开发包，进入 MicaRunKit-Text 目录。先检查内存预算，再用随包提供的 4 位 Gemma 3 270M IT 试一次离线回答。第二条命令会为这次回答启动独立服务。',
          en: 'On an Apple silicon Mac with macOS 14 or later, verify and unpack the Text kit. In the MicaRunKit-Text directory, check the memory budget, then try the bundled 4-bit Gemma 3 270M IT offline. The second command starts a private host for one reply.',
        },
        command: './micactl plan chat\n./micactl ask "Name a planet."',
      },
      { id: 'sharing', title: { zh: '多个 Mac 应用怎么连接同一个推理服务？', en: 'How can two Mac apps share a local model?' },
        text: {
          zh: '用 micactl serve 保持服务运行，两个命令行客户端都用 --connect 指向同一份私有连接文件。Swift 应用也能通过限时邀请接入。用 status 查看当前模型和推理进程数。内存紧张或空闲超时后，服务可能卸载模型。此时会看到 0 workers，下次请求需要重新加载。',
          en: 'Start one host with micactl serve. Point both CLI clients at its private connection file with --connect, or invite a Swift client with a short-lived grant. Check status for the loaded model and worker count. After an idle timeout or under memory pressure, the host can unload the model. A count of zero means the next request must reload it.',
        } },
      { id: 'measurement', title: { zh: '共享模型后，推理进程少用多少内存？', en: 'How much memory does sharing an MLX model save?' },
        text: {
          zh: '在一台 36 GiB 的 M3 Pro Mac 上，两个应用共享 MicaRun 服务后，推理进程合计占用从 1,296.4 MiB 降到 649.9 MiB，降幅为 49.9%。测试使用 v0.19.0 Text 开发包和 MLX 4 位的 Gemma 3 270M IT。两个客户端预热后轮流发出相同请求，结果取三次观测的中位数。整机内存还受文件缓存、共享页和 GPU 分配影响。',
          en: 'On a 36 GiB M3 Pro Mac, sharing one MicaRun host between two apps reduced combined inference-worker memory from 1,296.4 to 649.9 MiB (49.9%). The v0.19.0 Text kit ran 4-bit MLX Gemma 3 270M IT. Clients alternated identical requests after warm-up. Figures are medians of three observations. File caches, shared pages and GPU allocations also affect system memory.',
        } },
    ],
    evidence: [
      { href: 'docs/benchmarks.md#sharing-one-copy', label: { zh: '共享模型实测', en: 'Sharing benchmark' } },
      { href: 'docs/measurements/kit-1907.json', label: { zh: '原始数据', en: 'Raw measurements' } },
      { href: 'docs/integration.md#share-one-model', label: { zh: 'Swift 与命令行接入', en: 'Swift and CLI setup' } },
    ],
  },
  tokenless: {
    guideSection: 'context',
    guidePath: '/blog/claude-code-css-tokens/',
    updated: '2026-12-29',
    setup: { href: { zh: '/blob/main/README.zh-CN.md#快速开始', en: '#quick-start' }, label: { zh: '安装并运行 Tokenless', en: 'Install and run Tokenless' } },
    pageTitle: { zh: 'Tokenless · Claude Code 上下文压缩工具，精简日志和 diff', en: 'Tokenless · Compress Claude Code logs and diffs' },
    category: { zh: 'Claude Code 上下文压缩工具', en: 'Context compression for Claude Code' },
    purpose: {
      zh: '精简 Claude Code 反复发送的日志、代码差异和大文件片段，减少多轮请求的 Token 消耗。Tokenless 把完整输出保存在本机，按行号或关键词就能查回原文。',
      en: 'Reduce Claude Code token usage by sending shorter logs, diffs and file excerpts. Tokenless keeps the full output locally for lookup by line or keyword.',
    },
    result: [
      { label: { zh: '关闭时的请求 Token', en: 'Request tokens, off' }, value: '1,017,642' },
      { label: { zh: '开启后的三次结果', en: 'Range across three runs' }, value: '403,995–473,354' },
      { label: { zh: '估算降幅', en: 'Estimated reduction' }, value: '53.5–60.3%' },
    ],
    sections: [
      { id: 'context', title: { zh: '怎么减少 Claude Code 重复发送的文件内容？', en: 'How do I keep large files out of repeated Claude Code requests?' },
        text: {
          zh: '一次页面调整可能需要先读很长的 CSS，再反复编辑、核对结果。后续请求会带上先前读过的内容。Tokenless 让模型先看到和操作有关的片段，把大段原文保留在本地，减少同一份内容在多轮请求中的重复。',
          en: 'A visual change can involve reading a large stylesheet, making several edits and checking each result. Earlier tool output can travel with each new request. Tokenless keeps the full file locally and passes along smaller excerpts.',
        } },
      { id: 'measurement', title: { zh: '压缩上下文能减少多少请求 Token？', en: 'How many request tokens did the CSS test save?' },
        text: {
          zh: '同一项大型 CSS 视觉修改任务，关闭 Tokenless 的一次测量为 1,017,642 个请求 Token，开启后的三次分别为 403,995、473,354 和 407,603。按 Claude Code 发出的 API 请求体估算，降幅约为 53.5% 至 60.3%。这个范围只描述这次测试，费用还取决于模型定价、缓存和回复长度。',
          en: 'One run with Tokenless off used an estimated 1,017,642 request tokens. Three runs with it on used 403,995, 473,354 and 407,603. That is a 53.5% to 60.3% reduction for this specific CSS task, estimated from Claude Code API request bodies. Pricing, caching and output length also affect the bill.',
        } },
      { id: 'review', title: { zh: '日志压缩后，怎么查看完整报错？', en: 'How do I recover an error from a compressed log?' },
        text: {
          zh: '使用默认数据目录时，先确认最新记录对应那次报错。把第二条命令里的 Cannot find module 换成你看到的关键词，展开它附近的原始日志。知道行号时，也可以把 --around 和关键词换成 --lines 120:170。',
          en: 'With the default data directory, first check that the latest record is the one you need. Replace Cannot find module with your error to see the surrounding lines. For a known line range, replace --around and its argument with --lines 120:170.',
        },
        command: 'tokenless latest --data-dir ~/.tokenless\ntokenless expand latest --around "Cannot find module" --data-dir ~/.tokenless',
      },
    ],
    evidence: [
      { href: 'docs/benchmarking.md#css-visual-edit-benchmark', label: { zh: 'CSS 实测记录', en: 'CSS benchmark' } },
      { href: 'docs/benchmarking.md#true-on-and-true-off', label: { zh: '对照组怎么设', en: 'Baseline protocol' } },
      { href: 'README.zh-CN.md#如何展开原始证据', label: { zh: '查看原文', en: 'Inspect original output' } },
    ],
  },
  open3dassets: {
    guideSection: 'animation',
    updated: '2026-12-29',
    setup: { href: { zh: '#在-codex-中使用', en: '#在-codex-中使用' }, label: { zh: '在 Codex 中安装技能', en: 'Install the Codex skill' } },
    pageTitle: { zh: 'Open3DAssets · 用 Codex 搜索和下载带动画的 GLB 模型', en: 'Open3DAssets · Find animated GLB models with Codex' },
    category: { zh: 'Codex 的 3D 模型检索工具', en: '3D model search for Codex' },
    purpose: {
      zh: '用 Codex 按物体、动画和许可筛选 3D 模型。Open3DAssets 支持离线检索，选中后只下载一个 GLB 文件，同时保存作者、来源、许可和动作名。',
      en: 'Find animated 3D models by object, animation and license in Codex. Search offline, download one GLB and keep its source, creator and clip names.',
    },
    result: [
      { label: { zh: '小丑鱼示例', en: 'Clownfish example' }, value: 'Quaternius' },
      { label: { zh: '单个 GLB 大小', en: 'Single GLB size' }, value: '151,488 B' },
      { label: { zh: '游泳动作名称', en: 'Swim clip' }, value: 'Swimming_Normal' },
    ],
    sections: [
      { id: 'search', title: { zh: '怎么找带动画的 CC0 模型？', en: 'How do I find animated CC0 models?' },
        text: {
          zh: '可以告诉 Codex，要一条有普通游泳动作的小丑鱼，主许可选 CC0。也可以用 Node.js 20.11 或更新版本，在仓库根目录执行下面的命令。先查有具名动画的鱼，再检查小丑鱼的动作列表。两步都能离线完成。',
          en: 'Ask Codex for a CC0 clownfish with a swimming clip. Or run these commands from the repository root with Node.js 20.11 or later. Search for fish with named animations, then inspect the clownfish clip list. Both steps work offline.',
        },
        command: 'cli=skills/open3dassets/scripts/cli.mjs\nnode "$cli" search fish --animated --license cc0 --limit 3 --json\nnode "$cli" inspect quaternius/cutefish-clownfish --json',
      },
      { id: 'animation', title: { zh: '怎么在 Three.js 里复用同一个 GLB？', en: 'How can I reuse one animated GLB in Three.js?' },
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
