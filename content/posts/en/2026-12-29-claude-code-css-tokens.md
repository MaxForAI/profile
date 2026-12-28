---
topic: AI coding
summary: How to reduce Claude Code token usage with a narrower prompt, smaller tool results and a clean session. Four CSS runs show what changed in the requests.
subtitle: I asked for a small visual change. Across the session, Claude Code sent an estimated 1,017,642 tokens. The quickest place to start saving was the output of a single tool.
jump: section-4
related: tokenless
cover: /images/blog/claude-code-tokens-en.png
coverAlt: Estimated request tokens for one CSS task fell from 1,017,642 in the baseline to between 403,995 and 473,354 in three runs with shorter tool results
---

# How to reduce Claude Code token usage on a CSS edit

“Could you make this page feel a little more polished?”

That’s a pretty typical prompt for me. If I knew exactly which selector needed three more pixels of padding, I’d probably have made the change myself.

In one run, that request took an estimated **1,017,642 tokens** just on the way *to* the model. How did a stylesheet get that big?

It didn’t. I was adding up every request in the session.

![Estimated request tokens for the same CSS edit with Tokenless off and on](/images/blog/claude-code-tokens-en.png)

## Why does Claude Code use so many tokens?

I’d [written about tool output for 01Founder](https://www.aitntnews.com/newDetail.html?newId=23629) before building [Tokenless](/en/work/tokenless/). I wanted to pin down one detail. If the computer reads a file once, how many times does the model receive it?

Say Claude reads a stylesheet, edits a card background, moves on to a button and then checks the diff. As long as the original tool result stays in the conversation sent to the model, it can travel with each request. A 10,000-token excerpt included in ten requests contributes 100,000 tokens to the sum.

| Tool output | Full result | With Tokenless |
| --- | --- | --- |
| File | A long stretch of CSS | A short excerpt with more available on demand |
| Diff | The entire patch | A summary and a way to inspect individual lines |
| Log | Repeated output | Key lines with the original saved locally |

## How I counted request tokens across four runs

The fixture was an observatory site with one long `style.css`. The brief was to keep the cyan and orange palette, give the background some depth, improve the cards and buttons, and add hover feedback. Claude Code chose the implementation.

I estimated tokens from the API bodies Claude Code sent. I used the `request` total, which excludes responses. The marker column counts occurrences of `TOKENLESS-READ-PACKET` in those requests.

| Run | Request tokens | Read markers | Reduction |
| --- | ---: | ---: | ---: |
| Off | 1,017,642 | 0 | — |
| On 1 | 403,995 | 10 | 60.3% |
| On 2 | 473,354 | 12 | 53.5% |
| On 3 | 407,603 | 10 | 59.9% |

The second run sent 69,359 more tokens than the first. A loose brief leaves room for different decisions. All three reductions use **one** off run as the baseline. The [raw comparison](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#css-visual-edit-benchmark) also includes totals with responses.

### Does a 60% token reduction mean a 60% smaller bill?

The first run sent 613,647 fewer tokens. Dividing that difference by the baseline of 1,017,642 gives a 60.3% reduction in estimated request volume. If the repeated CSS was already cached, removing it may save only the cost of reading those tokens from the cache. To work out the bill I would also need the model prices and the amount of text generated.

### What happened with 10,001 lines of React?

In a [separate React dashboard edit](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#10k-reacttsx-benchmark), a single off/on pair went from 917,137 to 545,456 request tokens, a drop of 40.5%.

The request count changed too, from 21 to 14. Divide by that count and the average fell from about 43,673 to 38,961 tokens per request, or 10.8%. The totals alone don’t tell me why Claude took seven fewer steps. I can’t attribute the whole reduction to compression.

## How to check the baseline and retrieve an exact line

Start with fresh copies of the same project. Use new sessions with the same Claude Code version, model, provider and prompt. Set `TOKENLESS_MODE=off` for the baseline and `TOKENLESS_MODE=on` for the comparison.

Check the [off-run rules](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#true-on-and-true-off). The request count for each of the read, edit and write markers must be zero. The API-confirmed savings estimate must also be zero. If the baseline contains a read packet, discard the comparison.

In the CSS runs, Claude Code first got a short excerpt. Before using the native editor it made a small read to establish editor state, followed by six to ten focused edits.

To check the original hover rule, I first verify that the most recent record is the stylesheet I want. Then I expand the relevant lines. These commands use the default data directory.

~~~sh
tokenless latest --data-dir ~/.tokenless
tokenless expand latest --lines 120:170 --data-dir ~/.tokenless
~~~

The [measurement commands](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#measurement-source) work on raw request bodies, which can contain code and conversations. Use a disposable example and share aggregate counts only.

## How to use fewer tokens without a plugin

1. **Inspect the session.** Use `/context` to see what fills the current context window. In `/usage`, check the Session section for cumulative usage. The estimate on a subscription plan can differ from what you pay.
2. **Limit the next read.** Start with the selector and surrounding rules. If a test fails, ask for the failing assertion and nearby lines before requesting a full log.
3. **Choose what to keep.** For a long task, use `/compact` with instructions about constraints worth keeping. For a separate problem, save the details you still need and start fresh with `/clear`.

Here is the prompt I would try next time. The four measured runs used the open-ended visual brief above.

~~~prompt
Locate the hover rule for the button inside the card. Read the relevant
selectors and a few surrounding lines first. Follow any variables or
overrides you need. After the change, hover over the button in a browser.
Show me the before and after states and the relevant diff.
If you cannot verify it, tell me exactly where you got stuck.
~~~

See the [Claude Code command reference](https://code.claude.com/docs/en/commands) and [usage and cost guide](https://code.claude.com/docs/en/costs) for the different counters.

I finish with the same check I use when [testing AI-generated code](/en/blog/verify-ai-coding-devin/#section-2). Open both versions and hover over the button. If the hover effect is missing, how much of the saving came from skipping part of the job?
