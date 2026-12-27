---
topic: AI 编程
summary: 同一份 CSS，关闭 Tokenless 时 Claude Code 累计发送约 102 万个请求 Token，开启后三轮约 40 万到 47 万。我把四次记录放在一起，看看重复的内容发生在哪一步。
related: tokenless
cover: /images/blog/claude-code-tokens.jpg
coverAlt: 同一次 CSS 任务，关闭 Tokenless 时累计约 102 万个请求 Token，开启后三轮约 40 万到 47 万
---

# Claude Code 改一次 CSS，怎么就用了 100 万个 Token？

“这个页面能不能再有质感一点？”

我自己用 AI 写前端的时候，经常就这么说。你让我具体讲哪个按钮该往左挪几个像素，我也说不清楚。真知道改哪几行，我自己都快改完了。

拿这种需求测 Claude Code，有一次，光是发出去的请求，加起来就有 **1,017,642 个 Token**。看到这个数字，最容易产生的误会是，我给它塞了一份一百万 Token 的 CSS。

其实这里有个很容易忽略的词。**加起来。**

![同一份 CSS 的四次测试，Tokenless 关闭时约 102 万，开启后三次约 40 万、47 万和 41 万个请求 Token](/images/blog/claude-code-tokens.jpg)

## 同一段 CSS，到底发了几遍？

我之前在 01Founder [拆过 Claude Code 处理工具输出的方式](https://www.aitntnews.com/newDetail.html?newId=23629)。后来自己做 [Tokenless](/work/tokenless/)，我想把这个问题算清楚。文件在电脑上只读了一次，里面的内容，模型收了几次？

假设我让它改卡片。它读完样式表，改了背景，接下来要改按钮，再看一眼改动。只要那份工具返回的内容还在后续请求的上下文里，它就会跟着再发出去。假设有一万 Token 的原文，连续出现在十次请求里，按请求体累加，光这部分就有十万了。

把路径、代码和日志内容都拿掉，可以把两种处理方式简化成下面这样。这里展示的是信息怎么传，具体数字看后面的测试记录。

| 内容 | 直接发送 | 用 Tokenless |
| --- | --- | --- |
| 文件 | 读到的大段 CSS | 先给片段，需要时补读 |
| 差异 | 整段 diff | 看改动摘要，再查具体行 |
| 日志 | 重复出现的输出 | 先看关键行，完整记录留在本机 |

## 这次用了多少，怎么数的？

测试页是一个天文台主题的网页，有一份很长的 `style.css`。要求大意是保留青色和橙色，把背景做出层次，调整卡片和按钮，鼠标移上去得有反馈。具体怎么做，交给 Claude Code。

我拿它实际发出的 API 请求体来估算。每轮只看 `request` 这一列，把模型回给我的内容排除在外。表里的读取标记，数的是 `TOKENLESS-READ-PACKET` 在请求里出现了几次。

| 测试 | 请求 Token | 读取标记 | 降幅 |
| --- | ---: | ---: | ---: |
| 关闭 | 1,017,642 | 0 | — |
| 开启 1 | 403,995 | 10 | 60.3% |
| 开启 2 | 473,354 | 12 | 53.5% |
| 开启 3 | 407,603 | 10 | 59.9% |

第二轮比第一轮多发了 69,359 个 Token。同一句“有质感一点”，模型每次改的步骤都可能不一样。所以我会把三次读数都摆出来。这里只有一次关闭记录，三轮都跟它比。[完整记录里还有包含回复的总量](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#css-visual-edit-benchmark)。

这组数字能回答这一个页面少发了多少内容。要知道账单省了多少钱，还得看缓存命中、模型定价和生成的回复。

## 要复测，先确认真的关掉了

我会把同一个原始页面复制两份，用相同的模型、Claude Code 版本和提示词，分别开一个新会话。关闭的那组设 `TOKENLESS_MODE=off`，再看请求体统计。里面的 `TOKENLESS-READ-PACKET` 得是 **0 次**。只要还能找到这个标记，这组对照我就不用。

这组测试里，开启工具以后，Claude Code 会先拿到一小段 CSS。要用原生编辑工具时，还会做一次很短的读取，让编辑器知道它读过这份文件。接下来是 6 到 10 次局部修改。

如果我想确认某个按钮的悬停样式有没有漏掉，可以先找最新一条记录。确认是那份样式表，再展开对应行。这里用的是默认数据目录。

~~~sh
tokenless latest --data-dir ~/.tokenless
tokenless expand latest --lines 120:170 --data-dir ~/.tokenless
~~~

[复测步骤和统计命令](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#measurement-source)都放在仓库里。原始请求里可能有代码和对话，复测用单独的示例项目，分享统计结果就够了。

最后，把两个页面打开，鼠标往按钮上一放。要是原来想改的悬停效果压根没做，少发的几十万 Token 里，到底有多少是靠少干活省下来的？
