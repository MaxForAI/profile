# MaxForAI 2.0

## 1. 首页

首页用[日食与山脊](public/images/noir/event-horizon.webp)作背景，保留 Max Liu 的两行介绍、社交账号和「查看作品」入口。往下直接接 MicaRun、Tokenless 和 Open3DAssets。每个项目占一幅横向画面，左侧放名称、用途和两个入口。作品末尾的「更多作品」默认收起四个旧案例。下方依次是学术、博客、关于我和联系方式。

[芯片](public/images/frames/micarun.webp)、[玻璃叠层](public/images/frames/tokenless.webp)和[雕塑网格](public/images/frames/open3dassets.webp)沿用了早期电影版的三幅 ImageGen 概念图。它们分别表现本地计算、上下文压缩和三维资产。三幅图共约 215 KiB。标题和链接使用网页文字，图片只承担视觉表达。

「更多作品」中的 AdventureX 沿用活动合照。[AI 教育](public/images/archive/education.webp)、[美美测](public/images/archive/beautytest.webp)和[放心吃吧](public/images/archive/safeeat.webp)使用内置 ImageGen 生成的横向概念封面。可通过对应条目的 `archiveCover` 指定文件，未指定时使用项目原图。详情页和分享图保留实际活动照片与产品截图。

## 2. 排版与颜色

[样式表](src/index.css) 统一管理字号、间距和颜色。拉丁字母标题使用本地 Space Grotesk 500，站点名使用 700，中文优先使用苹方和微软雅黑。字体许可见 [OFL](public/fonts/OFL-Space-Grotesk.txt)。

| 用途 | 设置 |
| --- | --- |
| 背景和浮层 | `--canvas #080a0d`、`--surface #10141a` |
| 标题、正文、辅助信息 | `--fg #f5f5f5`、`--body #c1c6ce`、`--dim #a2a9b3` |
| 分隔线 | `--rule #272b31`，1 px |
| 阅读宽度 | 首页最大 1200 px，案例最大 940 px，博客列表最大 1050 px，正文最大 736 px |
| 标题字号 | 作品名 27–76 px，学术项目 19–25 px |
| 导航 | 宽屏高 80 px，中屏高 74 px，800 px 及以下高 66 px，使用折叠菜单 |
| 动效 | 鼠标移入时镜头放大 3.5%，过渡 900 ms。箭头过渡 180 ms |

## 3. 内容维护

- [profile.ts](src/data/profile.ts) 集中保存项目、学术、X 原文、联系方式和导航标签。中文用途说明中的 `\n` 标注折行位置，宽度超过 1080 px 且空间足够时两段排在同一行。
- [Projects](src/components/Projects.tsx) 中的项目名称链接到站内详情。画面和操作链接通往下载或用法页，GitHub 按钮单独打开源码。新增项目时，在 `public/images/frames/` 放入对应的 `slug.webp`，在样式表指定取景位置，并同步更新静态页面测试。
- [作品详情](src/data/work.ts) 维护中英文用途、测量结果、限制和资料来源。实测结论要能追溯到测量环境、版本、指标与原始记录。改动数据时同步检查两种语言的数字和上下文。
- [projectContent.ts](src/data/projectContent.ts) 管理四个旧项目的中英文内容、原图说明、可定位的章节和延伸阅读。`updated` 只在内容有实质修订时更新，`caption` 是[更多作品](src/components/Archive.tsx)封面下的一行简介。[pageMetadata.ts](src/data/pageMetadata.ts) 管理地址、标题和分享信息。首页[分享图](public/images/work-index.png)为 1200 × 630 的静态 PNG，使用相同的字体和三个项目图形。
- [学术](src/components/Research.tsx)包含 iBench 评测项目和 Awesome RSI、Awesome DLM 两个论文资料库。每张卡片通往对应主页，底部各有两个独立入口。
- [博客](src/pages/Blog.tsx)按来源筛选站内文章和 X 原文。首页优先列出对应语言最近四篇站内文章，没有站内正文时展示四条 X 原文。文章使用 Markdown，规则见[写作说明](content/README.md)。[阅读样式](src/blog.css)单独维护。
- [About](src/components/About.tsx) 以从奥克兰大学退学去做 AI 的决定开篇。引言使用 20–26 px 的亮色文字，正文用第一人称讲述第一次把期末考试题交给 ChatGPT 的经历。作品、GitHub 和公众号链接放在自述下方，职业经历和增长数据默认收起。桌面保留右侧方形演讲照，手机先读文字。[Contact](src/components/Contact.tsx) 提供邮件、个人微信和社交账号。博客和首页的公众号入口可复制 01Founder。

## 4. 浏览路径

1. 作品页使用 `/work/micarun/`、`/work/tokenless/` 和 `/work/open3dassets/`，段落标题可直接链接到具体问题。`/#research` 定位到学术区，`/blog/` 提供站内阅读和外部原文链接。
2. `/#archive` 自动展开并定位到更多作品。四篇案例各有独立地址，可刷新、查看原图、前往下一篇或返回项目列表。
3. `/#about` 定位到简介，`/#contact` 定位到联系方式。关闭微信弹窗后焦点回到打开按钮。
4. 本地预览在仓库目录执行 `npm ci` 和 `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`。使用 Node.js 24。仅修改代码时无需重复安装依赖。

## 5. 适配与验证

- 首屏在 680 px 及以下采用上图下文的构图，保留日食和山脊上的人物。「查看作品」将首幅作品对齐到导航下沿。三幅作品按可用视口高度均分。矮屏下保留最小阅读高度，允许滚动。700 px 及以下独立调整三个素材的取景。更多作品从四列切换到两列的断点为 800 px，学术卡片在 900 px 及以下改为单列。
- 键盘可以跳到正文。交互控件提供可见焦点与双语名称。图形不重复朗读。系统要求减少动态效果时停用过渡和图形变换。
- 首页、三项主推作品、四篇案例和博客目录各有中英文静态 HTML。默认路径为中文，英文路径以 `/en/` 开头。语言切换使用可直接访问的链接，页面头部提供双向 `hreflang`。有英文正文的文章使用对应的 `/en/blog/<slug>/`，两种语言各自保留首发日期，切换时保留章节锚点。仅有中文正文的稿件保留单一地址。
- [静态生成脚本](scripts/prerender.mjs) 和浏览器路由共用[页面头部信息](src/data/headTags.ts)。[索引脚本](scripts/discovery.mjs) 只从公开内容生成 `sitemap.xml` 和 `llms.txt`。按文章语言自动生成 `feed.xml` 和 `en/feed.xml`。站点地图不要手动放进 `public/`。错误页标记为不收录。
- `npm run test:local` 在 `dist-local/` 构建含本地稿件的检查版，所有页面标记为不收录。只在本机预览，发布目标始终是 `dist/`。
- 运行 `npm run lint`、`npm run typecheck`、`npm test` 和 `git diff --check`。测试重新构建站点，检查正文、默认折叠状态、项目入口、静态资源、站内链接、分享标签和站点地图。可用 `npm run preview -- --host 127.0.0.1 --port 4187 --strictPort` 检查构建结果。
