export const profile = {
  email: 'liudeze1999@gmail.com',
  wechat: 'Max_Deze',
  publication: '01Founder',
  github: 'https://github.com/MaxForAI',
  x: 'https://x.com/MaxForAI',
  rednote: 'https://www.xiaohongshu.com/user/profile/64867045000000001c029874',
  linkedin: 'https://www.linkedin.com/in/max-liu-645814138/',
};

export const sections = [
  { id: 'home', zh: '首页', en: 'Home' },
  { id: 'projects', zh: '作品', en: 'Work' },
  { id: 'research', zh: '学术', en: 'Research' },
  { id: 'writing', zh: '博客', en: 'Blog' },
  { id: 'about', zh: '关于我', en: 'About' },
] as const;

const micaRun = 'https://github.com/MicaHub/MicaRun';
const tokenless = profile.github + '/Tokenless';
const assets = profile.github + '/Open3DAssets';

export const projects = [
  {
    slug: 'micarun', title: 'MicaRun', repo: micaRun,
    description: {
      zh: '在搭载 Apple 芯片的 Mac 上，\n本地运行文本、语音和视频模型。',
      en: 'Run text, speech and video models locally on Apple silicon.',
    },
    action: { zh: '下载 Mac 版', en: 'Download for Mac' },
    href: { zh: micaRun + '/releases/latest', en: micaRun + '/releases/latest' },
  },
  {
    slug: 'tokenless', title: 'Tokenless', repo: tokenless,
    description: {
      zh: '帮 Claude Code 节省 Token。\n压缩日志和代码差异，随时展开原文。',
      en: 'Save Claude Code tokens with shorter logs and diffs. Recover the full text on demand.',
    },
    action: { zh: '用法与测试', en: 'Usage & tests' },
    href: { zh: tokenless + '/blob/main/README.zh-CN.md', en: tokenless + '#readme' },
  },
  {
    slug: 'open3dassets', title: 'Open3DAssets', repo: assets,
    description: {
      zh: '用 Codex 找带动画的 GLB 模型，\n下载时保留来源和许可。',
      en: 'Find animated GLB models in Codex and keep the source and license with each download.',
    },
    action: { zh: '使用示例', en: 'See an example' },
    href: { zh: assets + '#在-codex-中使用', en: assets + '#readme' },
  },
] as const;

export const research = [
  {
    slug: 'ibench', title: 'iBench',
    href: 'https://ibench.ai/',
    diagram: 'interaction',
    reading: [
      { zh: '评测任务', en: 'Tasks', href: 'https://ibench.ai/tasks' },
      { zh: '贡献者', en: 'Contributors', href: 'https://ibench.ai/contributors' },
    ],
    description: {
      zh: '我参与的 Interaction Bench 评测编程智能体能否从用户视角发现并修复软件中的交互问题。',
      en: 'I contribute to Interaction Bench, which tests whether coding agents can find and fix usability problems in real apps.',
    },
  },
  {
    slug: 'awesome-rsi', title: 'Awesome RSI',
    diagram: 'loop',
    href: 'https://github.com/lobehub/awesome-rsi',
    reading: [
      { zh: '模型自训练', en: 'Self-training', section: { zh: 'self-training--self-reward', en: 'self-training--self-reward' } },
      { zh: '评测基准', en: 'Benchmarks', section: { zh: 'benchmarks--evaluations', en: 'benchmarks--evaluations' } },
    ],
    description: {
      zh: '我和 LobeHub 团队整理了 AI 递归自我改进的论文、实验和评测，关注模型如何从自身反馈中学习。',
      en: 'Papers, experiments and evaluations on recursive self-improvement, curated with the LobeHub team.',
    },
  },
  {
    slug: 'awesome-dlm', title: 'Awesome DLM',
    diagram: 'diffusion',
    href: profile.github + '/Awesome-DLM',
    reading: [
      { zh: '学习路径', en: 'Learning path', section: { zh: '学习路径指南', en: '-learning-path' } },
      { zh: '代码实现', en: 'Code', section: { zh: '代码实现链接', en: '-code-implementations' } },
    ],
    description: {
      zh: '扩散语言模型如何并行生成和修改文本？这里收录了相关论文、开源实现与实验对比。',
      en: 'A guide to how diffusion language models generate and revise text in parallel, with papers, code and experiments.',
    },
  },
] as const;

export const articles = [
  {
    date: '2026-12-23',
    topic: { zh: '模型行为', en: 'Model behavior' },
    zh: 'Claude 为什么会「假装听话」？',
    en: 'Why would Claude learn to pretend to comply?',
    href: profile.x + '/status/2135500474489139290',
  },
  {
    date: '2026-11-30',
    topic: { zh: '开源项目', en: 'Open source' },
    zh: '离开 LobeHub 前，开源 Awesome RSI',
    en: 'Open-sourcing Awesome RSI, my last project at LobeHub',
    href: profile.x + '/status/2127409700421746802',
  },
  {
    date: '2026-05-25',
    topic: { zh: '开源社区', en: 'Open source' },
    zh: '中国天才们正在排队「崩开源」',
    en: 'Why China’s top AI talent is going open source',
    href: profile.x + '/status/2058910873947910558',
  },
  {
    date: '2026-04-30',
    topic: { zh: '模型观察', en: 'AI models' },
    zh: 'DeepSeek-V4 对普通人来说到底意味着什么？',
    en: 'What does DeepSeek-V4 actually mean for everyday users?',
    href: profile.x + '/status/2049720767794037244',
  },
];
