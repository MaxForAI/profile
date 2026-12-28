---
topic: AI 编程
summary: Claude Code 的缓存读取和写入怎么算钱？我把 22 条 Opus 4.7 响应按 Claude API 标准价复算。1,000,466 个 Token 约 1.52 美元，其中 90.2% 是缓存读取。附费用计算器和逐条用量。
subtitle: 一次写 HTML 的输出，差点就赶上了 90 万个缓存读取 Token 的价钱。
jump: section-2
related: tokenless
tool: claude-code-cost
cover: /images/blog/claude-code-cache.png
coverAlt: 22 条 Opus 4.7 响应按标准价合计 1.5245 美元。缓存读取占 Token 数的 90.2%，占预估费用的 29.6%。
---

# Claude Code 缓存怎么算钱？这 100 万个 Token 只要 1.52 美元？

我翻 Claude Code 的记录，看到第 19 条时停了一下。

那次它要写一个 `index.html`。光这一条响应就有 15,570 个输出 Token，按 Opus 4.7 的标准价算，差不多 **0.39 美元**。

我又回去把前 22 条响应里所有的缓存读取加起来。902,153 个 Token，**0.45 美元**。

一个是写了一次页面，一个是读了九十多万个 Token。价钱快一样了。

[打开费用计算器，直接看这组数](/tools/claude-code-cost/)

## 这一百万个 Token 从哪里来？

2026 年 5 月 19 日，我用 Claude Code 改过一次客户管理后台。前一篇[数了这个实验留下的请求](/blog/claude-code-84-requests/)。这回我只取 Tokenless `coding` 组里，模型标记为 Opus 4.7、能找到 `usage` 的响应。按本地响应文件的写入时间排序，重复的只数一次。

数到第 21 条，累计 925,421 个 Token。再算上一条，1,000,466。好，就到这儿。

这个数是 **22 次的输入和输出累加**。同一段内容有可能被反复读了十几次。它既不能说明当时窗口里塞了一百万个 Token，也代表不了整个实验花了多少钱。

[查看这 22 条用量](/tools/claude-code-cost/#sample)，点第 19 行的序号就能单独复算那次 HTML 改动。

## 普通输入、缓存读写、输出，各花了多少钱？

下面按 2026 年 12 月 29 日核对的 [Claude API 标准价格](https://platform.claude.com/docs/en/about-claude/pricing)复算，单价和金额都是美元。实际使用的渠道、折扣和当时的价格可能有差异。

| Opus 4.7 | Token 数 | 每百万单价 | 预估费用 |
| --- | ---: | ---: | ---: |
| 普通输入 | 27 | 5 | 0.000135 |
| 缓存读取 | 902,153 | 0.50 | 0.4510765 |
| 写入 5 分钟缓存 | 73,805 | 6.25 | 0.46128125 |
| 写入 1 小时缓存 | 0 | 10 | 0 |
| 输出 | 24,481 | 25 | 0.612025 |
| 合计 | 1,000,466 | — | 1.52451775 |

每一行用 Token 数乘以这一行的单价，再除以一百万。比如第 19 条的输出，15,570 × 25 ÷ 1,000,000 = 0.38925 美元。加上这次的普通输入和缓存读写，整条是 0.4467 美元左右。

![缓存读取占 Token 数的 90.2%，只占预估费用的 29.6%。输出占 Token 数的 2.4% 左右，花掉了 40.1% 的钱。](/images/blog/claude-code-cache.png)

如果这 975,985 个输入 Token 全部按普通输入算，输出保持不变，合计是 **5.49195 美元**，比现在多 3.96743225 美元。这个差额是拿同一组数换个算法得到的。我没有关掉缓存把这 22 次重跑一遍。

至于为什么普通输入才 27 个，看看第一次和第二次就明白了。

## 第一次写缓存反而贵，读几次能回本？

第一条里，有 30,486 个 Token 写进了 5 分钟缓存。只算这一段，写入要 0.19054 美元，普通输入只要 0.15243 美元。

第二条里，缓存读取那一栏刚好是 30,486。这次只花了 0.01524 美元。

我把这两条分别放在计算器的“首次写入”和“再次读取”里。点开会看到 0.1965 和 0.0207 美元，多出来的几厘钱，是每条响应里其他输入和输出的费用。

拿 Opus 4.7 来说，同一段前缀，**5 分钟缓存写一次再命中一次**，每百万算下来是 6.25 + 0.50，比两次普通输入的 10 美元便宜。1 小时缓存写入贵一些，要再命中两次才划算。前提是能命中，前缀改了、缓存过期了，都可能需要重新写。换个模型也得重新看单价。

## 怎么算自己这次 Claude Code 花了多少钱？

在 Claude Code 里输入 `/usage`，找到 Session 下的 Usage by model。把某个模型那一整行复制到[计算器](/tools/claude-code-cost/)，就能估个大概。带 k 或 M 的数字通常取了整。写入没分时长的话，可以先看全按 5 分钟和全按 1 小时算分别是多少钱。

如果你手里有 API 响应，就找里面的 `usage`。下面是我把那 22 条合计后，按同样字段整理的一份例子。可以复制到计算器里试试。

~~~json
{
  "model": "claude-opus-4-7",
  "usage": {
    "input_tokens": 27,
    "cache_read_input_tokens": 902153,
    "cache_creation_input_tokens": 73805,
    "cache_creation": {
      "ephemeral_5m_input_tokens": 73805,
      "ephemeral_1h_input_tokens": 0
    },
    "output_tokens": 24481
  }
}
~~~

最容易多算的是写入。`cache_creation_input_tokens` 已经是两个时长的总和了。上面两个 73,805 指的是同一笔。普通输入那一栏也只填 `input_tokens`，这里就是 27。

[用自己的用量算一遍](/tools/claude-code-cost/)。只贴用量就够了，别贴密钥和聊天内容。计算在浏览器里完成。如果你用的是 Pro 或 Max，套餐还剩多少要看账户里的额度，别拿这个美元数去扣月费。

我自己看完这笔账，下次会先看它准备重写多长的文件。至于从缓存里读出来的那九十多万个 Token，我反而没那么紧张了。

字段含义可以查 [Anthropic 的缓存说明](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)和 [Claude Code 用量说明](https://code.claude.com/docs/zh-CN/costs)。如果你遇到的是窗口塞满了，另有一篇写[什么时候用 /compact 和 /clear](/blog/claude-code-compact-vs-clear/)。
