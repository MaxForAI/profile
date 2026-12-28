---
topic: AI coding
summary: How much do Claude Code cache reads and writes cost? I priced 22 Opus 4.7 responses at standard Claude API rates. A total of 1,000,466 tokens came to $1.52. Includes a calculator and the individual usage records.
subtitle: The output from one HTML edit cost almost as much as reading 900,000 tokens from cache.
jump: section-2
related: tokenless
tool: claude-code-cost
cover: /images/blog/claude-code-cache-en.png
coverAlt: At standard rates the 22 Opus 4.7 responses cost an estimated $1.5245. Cache reads made up 90.2% of the tokens and 29.6% of the cost.
---

# A million Claude Code tokens for $1.52? How cache pricing works

I was going through a Claude Code run when response 19 caught my eye.

Claude was writing an `index.html` file. That one response contained 15,570 output tokens. At the standard Opus 4.7 rate, the output alone came to about **$0.39**.

I went back and added up every cache read in the first 22 responses. That was 902,153 tokens, worth **$0.45**.

Writing one page nearly matched the price of reading nine hundred thousand tokens.

[Open the calculator with these numbers](/en/tools/claude-code-cost/)

## Where did the million tokens come from?

On May 19, 2026, I used Claude Code to redesign a CRM dashboard. In the [previous post I counted requests](/en/blog/claude-code-84-requests/). This time I took the responses from the Tokenless `coding` run, kept the ones with Opus 4.7 and a `usage` record, and sorted them by the time each response file was written. I counted each response once.

At response 21, the running total was 925,421 tokens. One more took it to 1,000,466. That’s where I stopped.

That’s **input and output added up across 22 responses**. The same piece of text can show up in that total a dozen times. It tells us little about the size of the context window at any one moment, or what the entire run cost.

[Inspect the 22 usage records](/en/tools/claude-code-cost/#sample) and select row 19 to price the HTML edit on its own.

## What did Claude Code cache reads, writes and output cost?

I used [standard Claude API prices](https://platform.claude.com/docs/en/about-claude/pricing) checked on December 29, 2026. All prices are in US dollars. The provider, discounts and rates on the day of the run may have been different.

| Opus 4.7 | Tokens | Per million | Estimated cost |
| --- | ---: | ---: | ---: |
| Uncached input | 27 | 5 | 0.000135 |
| Cache reads | 902,153 | 0.50 | 0.4510765 |
| 5-minute writes | 73,805 | 6.25 | 0.46128125 |
| 1-hour writes | 0 | 10 | 0 |
| Output | 24,481 | 25 | 0.612025 |
| Total | 1,000,466 | — | 1.52451775 |

Multiply each row’s token count by its price and divide by a million. For the output in response 19, that’s 15,570 × 25 ÷ 1,000,000 = $0.38925. Adding uncached input, reads and writes brings that response to about $0.4467.

![Cache reads made up 90.2% of tokens and 29.6% of the cost. Output accounted for about 2.4% of tokens and 40.1% of the cost.](/images/blog/claude-code-cache-en.png)

If all 975,985 input tokens were billed as uncached input and the output stayed the same, the total would be **$5.49195**, a difference of $3.96743225. That’s a comparison at fixed token counts. I didn’t rerun those 22 requests with caching disabled.

To see how the uncached input count could be as low as 27, look at the first two responses.

## When does a cache write pay for itself?

In the first response, 30,486 tokens went into the five-minute cache. Writing just that block cost $0.19054. Regular input would have cost $0.15243.

The next response reported exactly 30,486 tokens in cache reads. This time they cost $0.01524.

Try **First write** and **Next read** in the calculator. You’ll see $0.1965 and $0.0207. Those slightly higher figures include the rest of the input and output for each response.

On Opus 4.7, a five-minute write pays off with **one subsequent hit** on the same prefix. Per million tokens, $6.25 plus $0.50 beats $10 for two ordinary inputs. A one-hour write takes two subsequent hits to come out ahead. A changed prefix or an expired entry can mean paying for another write. Check the rates again if you switch models.

## How do I estimate the cost of my own Claude Code session?

Run `/usage` in Claude Code and look for Usage by model under Session. Copy one model’s entire line into the [calculator](/en/tools/claude-code-cost/). Counts shown in k or M may be rounded. If the line doesn’t specify write durations, you can see estimates for both five-minute and one-hour writes.

If you have an API response, look for `usage`. I’ve combined the 22 records into one example below, using the same field names so you can paste it into the calculator.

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

It’s easy to count a write twice. The field `cache_creation_input_tokens` already includes both lifetimes. Those two occurrences of 73,805 refer to the same tokens. For uncached input, enter only `input_tokens`. Here that’s 27.

[Try your own usage](/en/tools/claude-code-cost/). Just the counts will do. Leave out API keys and conversations. The math runs in your browser. On Pro or Max, check your account for the remaining allowance. You can’t subtract this dollar estimate from your subscription fee.

Next time I see Claude getting ready to rewrite a long file, I’ll take a closer look. I’m much less worried about those nine hundred thousand tokens it read from cache.

For field definitions, see [Anthropic’s prompt caching guide](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [Claude Code usage](https://code.claude.com/docs/en/costs). If you’re running out of room in the context window, see [when to use /compact and /clear](/en/blog/claude-code-compact-vs-clear/).
