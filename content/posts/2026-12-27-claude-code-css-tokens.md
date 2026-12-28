---
topic: AI 编程
summary: Claude Code 反复发送日志、文件和 diff，会累积多少 Token？我用同一份 CSS 跑了四轮，精简工具输出后，请求量估算降了 53.5% 到 60.3%。文末附排查命令和提示词。
subtitle: 光改一个页面，累计发出去 100 多万个 Token。我现在会先用 /context 看什么占得多，再让它只读要改的选择器和附近几行。
updated: 2026-12-29
jump: section-4
related: tokenless
cover: /images/blog/claude-code-tokens.jpg
coverAlt: 同一次 CSS 任务，关闭 Tokenless 时累计约 102 万个请求 Token，开启后三轮约 40 万到 47 万
---

# Claude Code 怎么省 Token？改一次 CSS，我测了 4 遍

“这个页面能不能再有质感一点？”

我自己用 AI 写前端的时候，经常就这么说。你让我具体讲哪个按钮该往左挪几个像素，我也说不清楚。真知道改哪几行，我自己都快改完了。

拿这种需求测 Claude Code，有一次，光是发出去的请求，加起来就有 **1,017,642 个 Token**。看到这个数字，最容易产生的误会是，我给它塞了一份一百万 Token 的 CSS。

其实这里有个很容易忽略的词。**加起来。**

![同一份 CSS 的四次测试，Tokenless 关闭时约 102 万，开启后三次约 40 万、47 万和 41 万个请求 Token](/images/blog/claude-code-tokens.jpg)

## Claude Code 为什么这么费 Token？

我之前在 01Founder [拆过 Claude Code 处理工具输出的方式](https://www.aitntnews.com/newDetail.html?newId=23629)。后来自己做 [Claude Code 上下文压缩工具 Tokenless](/work/tokenless/)，我想把这个问题算清楚。文件在电脑上只读了一次，里面的内容，模型收了几次？

假设我让它改卡片。它读完样式表，改了背景，接下来要改按钮，再看一眼改动。只要那份工具返回的内容还在后续请求的上下文里，它就会跟着再发出去。假设有一万 Token 的原文，连续出现在十次请求里，按请求体累加，光这部分就有十万了。

把路径、代码和日志内容都拿掉，可以把两种处理方式简化成下面这样。这里展示的是信息怎么传，具体数字看后面的测试记录。

| 内容 | 直接发送 | 用 Tokenless |
| --- | --- | --- |
| 文件 | 读到的大段 CSS | 先给片段，需要时补读 |
| 差异 | 整段 diff | 看改动摘要，再查具体行 |
| 日志 | 重复出现的输出 | 先看关键行，完整记录留在本机 |

## 改一次 CSS，怎么统计多轮请求的 Token 用量？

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

### 换成一万行 React 代码，还能省这么多吗？

[另一次改 React 控制台的记录](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#10k-reacttsx-benchmark)里，文件有 10,001 行。关掉 Tokenless 跑一次，累计请求量估算为 917,137 个 Token，开启后跑一次是 545,456 个，少了 **40.5%**。

这次有个细节。两边的请求次数也变了，从 21 次变成了 14 次。如果把总量除以次数，平均每次从约 4.37 万降到 3.90 万，只少了约 10.8%。为什么会少发 7 次请求，光看这张表还推不出来。所以我不会把 40.5% 全算在压缩上。

## 怎么复测 Tokenless 的开关效果？

我会把同一个原始页面复制两份，用相同的模型、Claude Code 版本和提示词，分别开一个新会话。关闭的那组设 `TOKENLESS_MODE=off`，再看请求体统计。里面的 `TOKENLESS-READ-PACKET` 得是 **0 次**。只要还能找到这个标记，这组对照我就不用。按照[完整的关闭检查](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#true-on-and-true-off)，编辑、写入两种标记和 API 节省量估计也都应为零。

这组测试里，开启工具以后，Claude Code 会先拿到一小段 CSS。要用原生编辑工具时，还会做一次很短的读取，让编辑器知道它读过这份文件。接下来是 6 到 10 次局部修改。

如果我想确认某个按钮的悬停样式有没有漏掉，可以先找最新一条记录。确认是那份样式表，再展开对应行。这里用的是默认数据目录。

~~~sh
tokenless latest --data-dir ~/.tokenless
tokenless expand latest --lines 120:170 --data-dir ~/.tokenless
~~~

[复测步骤和统计命令](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#measurement-source)都放在仓库里。原始请求里可能有代码和对话，复测用单独的示例项目，分享统计结果就够了。

## 不装插件，怎么减少 Token 消耗？

如果你也碰到改一个小地方就烧掉一大截额度的情况，下一次我建议先做三件事。

1. **先看上下文里装了什么。** 在 Claude Code 里输入 `/context`，看看哪些工具、说明文件和对话占了空间。再用 `/usage` 看这次会话的用量。前者看当前窗口，后者看累计用量，和上面逐份请求体的估算口径也不同。
2. **把下一次读取的范围说清楚。** 假设刚改坏的是卡片里的按钮，我会让它先找选择器，读到不够再往外找。测试失败时，让它先回传报错位置和附近几行。
3. **换任务时再决定保留什么。** 同一件事还要继续做，可以用 `/compact` 并说明要保留的约束。已经从调样式换到查登录问题，先记下必要的线索，再用 `/clear` 开新会话。

下面这句话可以直接改。它是我给下一次排查写的提示词，前面四轮实测用的还是开头那种模糊需求。

~~~prompt
先定位卡片里按钮的 hover 样式，只读相关选择器和周围几行。
如果涉及全局变量或其他覆盖规则，顺着引用补读。
改完在浏览器里实际悬停一次，给我看前后变化和相关 diff。
如果无法验证，告诉我卡在哪一步。
~~~

命令的说明见 [Claude Code 命令列表](https://code.claude.com/docs/zh-CN/commands)和[用量与成本说明](https://code.claude.com/docs/zh-CN/costs)。

最后，还有一步和[验收 AI 写的后台](/blog/verify-ai-coding-devin/#section-2)一样。把两个页面打开，鼠标往按钮上一放。要是原来想改的悬停效果压根没做，少发的几十万 Token 里，到底有多少是靠少干活省下来的？
