# 博客写作

站内文章使用 Markdown。文件名格式为 `YYYY-MM-DD-slug.md`，例如 `2026-12-12-local-ai.md` 对应 `/blog/local-ai/`。日期用于排序，更改日期不会改变链接。slug 使用小写英文字母、数字和连字符，不能重复。

## 放入一篇文章

1. 先将稿件放进 `content/drafts.local/`。在新环境可以自行创建这个目录，Git 会忽略它。文件第一行使用 `# 标题`，再空一行写正文。用 `##` 标出章节，有两个以上二级标题时自动生成可跳转的目录。
2. 在仓库根目录运行 `npm run dev:local`，从终端给出的本机地址进入 `/blog/`。也可以运行 `npm run test:local` 和 `npm run preview:local` 查看静态预览。预览文件在 `dist-local/`，含本地稿件，请留在本机。
3. 确定公开版本和日期后，把文件**移入** `content/posts/`。运行 `npm test` 检查公开版。正式构建仅收录这个目录的稿件，自动更新首页、博客、文章详情和站点地图。构建命令只写入本地文件。

## 在本地预览中英文稿件

同一篇文章的中文稿放在 `content/drafts.local/`，英文稿放在 `content/drafts.local/en/`。两份稿件使用相同 slug，保持二级标题数量、`jump` 和 `related` 一致。预览配图放在 `content/drafts.local/images/`。用 `cover: /images/blog/文件名.png` 声明，并在正文引用同一路径。预览只读取草稿声明的封面，不会覆盖已公开图片。

Claude Code 缓存费用一文的两个版本都设置 `tool: claude-code-cost`。计算器和文章一起进入预览，普通构建会排除草稿工具。公开这组内容时要一起移动互相链接的三对稿件和六张配图，分别放到 `content/posts/`、`content/posts/en/` 和 `public/images/blog/`。费率、核对日期和示例用量在 `src/data/claudePricing.ts`，可用 `node --test scripts/claude-pricing.test.mjs` 检查。

## 整理公众号和其他平台的旧文

标题上方可选填以下信息。没有原文链接时删掉 `original` 行。没有摘要时，列表会优先使用副标题，再取正文首段。标题、简介和正文均沿用原文语言。

```markdown
---
topic: 随笔
summary: 在列表中显示的一两句摘要。
subtitle: 正文标题下方的副标题。
original: https://mp.weixin.qq.com/s/example
---

# 文章标题

第一段。

## 第一节

正文段落。

## 第二节

正文段落。
```

已公开的图片可放在 `public/images/blog/`，例如 `![图片说明](/images/blog/example.webp)`。公开资源目录会复制到正式构建中，草稿私图不要放在这里。正文支持段落、链接、引用、列表、表格和代码块，原始 HTML 会转成普通文本。

## 在搜索和分享中呈现文章

用一两句话写清这篇文章解决的问题和你亲自观察到的结果。填写在 `summary` 中，博客列表、分享卡片和搜索描述会共用它。搜索引擎也可能自行从正文提取摘要。涉及实测时，在正文写出数据对应的设备、版本、任务和限制，保留可以复查的来源链接。

| 可选字段 | 用法 |
| --- | --- |
| `published` | 确认过的首次发表日期，格式为 `YYYY-MM-DD`。独立原创稿件进入公开目录后默认使用文件名日期。只有转载日期的文章留空，直接省略此行。 |
| `updated` | 正文实质修订的日期，同时用于站点地图。重新构建、调整错别字或搬运旧文时不自动填写。 |
| `jump` | 在博客列表中直接链接到最有用的一节。例如 `section-2` 取第二个 `##` 标题作链接文字。调整章节顺序后要确认它仍指向示例、步骤或清单。不存在的编号会使构建失败。 |
| `cover` 和 `coverAlt` | 代表文章的公开图片路径和文字说明，例如 `/images/blog/example.webp`。正文中也应当能看到对应图像。 |
| `related` | 仅在主题相关时填一个项目标识。可选 `micarun`、`tokenless`、`open3dassets`、`ibench`、`awesome-rsi` 或 `awesome-dlm`。列表和文末链接到该项目。作品页展示最近三篇，学术卡片有多篇时链接到筛选后的文章列表。 |

给教程起标题时，写出读者要做的事。工具页讲安装和用法，文章里放复现步骤、数据和限制。提示词用 `~~~prompt` 起始、`~~~` 结束的代码块，阅读页会提供「复制提示词」。修订旧文保留原有的链接和首发日期。中英文作品页的正文一起更新后，在 `src/data/work.ts` 里填写对应项目的 `updated`，两个网址共用这个修订日期。

站内页面会自动输出作者、原文、转载来源、面包屑和分享信息。公开目录里有文章时，`/feed.xml` 提供中文 RSS 摘要订阅，`/en/feed.xml` 单独提供英文订阅。转载日期不填入 RSS 的首发日期。公开内容和本地内容使用相同的文章路径，禁止为同一个链接保留两份活动稿。

只有外链的 X 原文在 [profile.ts](../src/data/profile.ts) 的 `articles` 中维护。公众号名称和个人微信分别配置在 `publication` 和 `wechat`。

## 发布英文版

在 `content/posts/en/` 下新建与中文原文相同 slug 的 Markdown。文件名日期填写英文版实际首发日期。例如 `2026-12-29-claude-code-css-tokens.md` 对应 `/en/blog/claude-code-css-tokens/`。英文版有自己的标题、摘要、正文、配图说明和发布日期。不要把中文首发日期、后续修订时间直接复制过来。

- 保持 `related`、`jump` 和二级标题数量一致，确认两种语言的相同章节编号对应同一内容。英文正文里的站内链接使用 `/en/` 前缀，图片仍然从 `/images/` 读取。
- 目录、全文检索、首页和作品页按阅读语言显示一个版本。只有中文的文章仍可阅读，系统不会生成空的英文网址。
- 构建会生成自指规范链接、双向语言链接和翻译关系，两个语言的 RSS 互相独立。新稿的正文、测试数据和示例都需要逐项核对。
- 运行 `npm test` 和 `npm run test:local`。检查四篇实践文章的图表、可复制代码和手机布局。两种语言均可通过页首链接直达正文中最有用的步骤。

## 在本机核对 01Founder 归档

本地预览的公众号入口是 `/blog/?source=01Founder`。归档位于 Git 忽略的 `content/01founder.local/`，普通构建不读取这个目录。尚未核对的稿件可留在 `content/drafts.local/unverified/`，预览只读取稿件目录第一层的 Markdown。

* `posts/` 中每篇文章保留署名来源。用 `channel` 标明公众号，`sourceName` 和 `syndication` 分别填写转载平台和 HTTPS 转载网址。`original` 只填写已有的微信原文链接。
* 文件名默认使用转载页日期。来源中明确标注了原文日期时，可以使用这个日期并加上 `dateLabel: original`。只有标题和来源的文章保存在 `links.json`，日期只确定到年份时可填四位年份。
* `links.json` 中有可核对内容的外链可以补上 `summary` 和可选的 `related`。已有 X 外链的本地导读放在 `x-notes.json` 中，以完整 X 链接为键，值包含 `summary` 和可选的 `related`。二者都只显示在预览中，不会生成站内正文。
* 在「全部主题」中可以按作品和研究筛选。用 `/blog/?source=01Founder&project=all` 检查已关联的公众号文章，也可以把 `all` 换成具体的项目标识。
* `coverage` 可以是 `complete`、`partial` 或 `text`，分别表示按转载页收录、部分配图和文字版。私有图片留在 `images/`，文件名使用内容的 SHA-256 前 20 位和原始格式后缀。在 `images.json` 中以文件名为键，记录以像素计的 `[宽度, 高度]`，在正文用 `![](/images/01founder/文件名)` 引用。
* 全文检索使用当前构建生成的 `blog/search.json`，浏览器首次输入时按需读取。归档更新后重新运行 `npm run test:local`，刷新静态预览。正式构建的检查命令是 `npm test`。
* 选定要公开的旧文后，先在活动目录外保留备份。核对署名、配图和首发日期，只把选中的稿件移到 `content/posts/`，为可公开的图片更新路径。不要把整个归档目录复制到 `public/`。执行两种构建并分别核对搜索、站点地图、RSS 和文章详情。
