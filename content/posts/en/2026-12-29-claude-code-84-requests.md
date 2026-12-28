---
topic: AI coding
summary: Claude Code burning through tokens? I counted 84 requests from a CRM redesign and used /usage and /context to explain what to check before clearing a session.
subtitle: I asked for a dashboard that looked less like a weekend prototype. In one run, Claude Code called the file reader 35 times.
jump: section-2
related: tokenless
cover: /images/blog/claude-code-requests-en.png
coverAlt: The CRM runs made 84 and 51 API requests, averaging an estimated 55,927 and 48,557 tokens per request.
---

# Why does Claude Code use so many tokens? I traced 84 requests

“This page looks like an internal dashboard someone threw together in a hurry.”

That was the opening line of a prompt I used to test Claude Code on a CRM. A little further down I told it, “You decide what needs changing.”

I suspect that last sentence was the expensive one.

I went back through the test directory. The run with [Tokenless](/en/work/tokenless/) switched off had left **84 API request bodies** on disk. What on earth had it been doing?

## What happened in those 84 requests?

Imagine you're the developer who just got my feedback. Which part of the dashboard would you change first?

Hard to say. You'd probably want to look around.

So did Claude. It checked the project structure, opened the entry point and the package manifest, then read `App.tsx` and the stylesheet. Next came the header, sidebar, metrics, filters, sales pipeline, customer table and activity feed. It even opened the customer data and the number formatting helper.

I counted the tool calls in the Opus responses I still had.

| Next action | Calls |
| --- | ---: |
| Read a file | 35 |
| Run a shell command | 26 |
| Write a file | 9 |
| Edit part of a file | 7 |
| Ask a question or stop a task | 1 each |

That's 79 calls. Think about what happens on just one of them. The model asks for the customer table. Claude Code reads the file locally, then sends the result back to the model. Now the model wants the filters. Several requests can go by before I've typed another word.

Here's how the counts fit together. I have 82 Opus requests and two Haiku requests. Of the 81 Opus responses I could recover, 79 asked for a tool and two ended a turn. Both Haiku responses were present. One Opus response is missing, so I can't say that all 84 requests completed.

## How to check Claude Code token usage before you clear a session

If I think a task is burning through my allowance, I resist the urge to type `/clear`. There are two readings I want to take first.

**Run `/usage` to see what has accumulated.** In Session, look at regular input, output, cache reads and writes for each model. On a subscription, check the plan usage bars separately. The estimated dollar amount doesn't tell you how much of your plan you have left.

**Run `/context` to see what's in the window right now.** Already crowded at startup? Check project instructions and tools. A big jump after a test run? Look at the log it just returned. Try `/context all` to expand the breakdown.

Then give it one small job with a clear finish line. Here's a diagnostic prompt I'd use on that same CRM.

~~~prompt
Check only the “High risk” filter in the customer table.
Find the file that defines it, then check if selecting it misses any high-risk accounts.
Don't edit the code yet. If a test fails, show only the first relevant error and its line number.
~~~

Take both readings again. If session usage jumped while the window barely grew, I'd count round trips next. If a single error log filled the window, I'd [deal with the context first](/en/blog/claude-code-compact-vs-clear/).

That prompt is for troubleshooting. The original 84-request run had much less direction.

## A 47.3% drop in total volume. What changed per request?

I ran the same project with the `coding` profile in Tokenless. Here's what the two traces look like side by side.

![The count fell from 84 to 51 requests. Average size fell from 55,927 to 48,557 estimated tokens. Totals were 4,697,867 and 2,476,391.](/images/blog/claude-code-requests-en.png)

I used the [Tokenless measurement method](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#measurement-source). Divide the string length of each request body by four, round up, then add the results. I got 4,697,867 with Tokenless off and 2,476,391 with the coding profile, a drop of 47.3%. This rough estimate includes formatting and tool definitions. Counts reported by the API can differ.

Now divide each total by its request count.

- 4,697,867 ÷ 84 ≈ 55,927
- 2,476,391 ÷ 51 ≈ 48,557

**The average request was only 13.2% smaller. The second run also made 33 fewer requests.** You can't add the percentages. Multiply the average size by the number of requests to get the total.

I also found a gap in my records. The [benchmark write-up](https://github.com/MaxForAI/Tokenless/blob/main/docs/benchmarking.md#5-turn-crm-vibe-coding-benchmark) describes five prompts. I could find the opening request and a later one about spotting expansion opportunities in both traces. I couldn't find the other three prompts. The totals describe the files I have. They can't establish that both runs completed the same five turns or isolate the effect of compression.

## What I'd put in the prompt next time

I'd still say the dashboard looks thrown together. If I knew exactly which line of CSS to fix, I'd probably just fix it.

I'd add one thing. **When a salesperson opens this page, they should see which three customers to call first today, and why.**

Now I can see why Claude would open the customer table and the sorting logic. And if it spends the first ten minutes rewriting the sidebar, I know when to interrupt.

To see what those requests might cost, I took [22 responses with cache details](/en/blog/claude-code-cache-cost/) from the same experiment. They add up to almost exactly a million tokens. You can check the numbers in the [cost calculator](/en/tools/claude-code-cost/).

The available readouts depend on your version. See the [Claude Code command reference](https://code.claude.com/docs/en/commands) and [usage guide](https://code.claude.com/docs/en/costs).
