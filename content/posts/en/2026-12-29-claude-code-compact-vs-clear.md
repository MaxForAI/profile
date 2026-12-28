---
topic: AI coding
summary: When the Claude Code context window fills up, check /context first. Use /compact to keep working, /clear to switch tasks and /resume to reopen an older session. Includes a handoff prompt for a fresh chat.
subtitle: I gave a CRM feature a catchy name. If that’s all Claude remembers after compaction, we’ve lost the whole point of the conversation.
jump: section-2
related: tokenless
cover: /images/blog/claude-code-context-en.png
coverAlt: Check /context first. Keep working with /compact, switch tasks with /clear or reopen a saved session with /resume.
---

# Claude Code context window full? When to use /compact and /clear

“I’d like to add a section, something like an expansion radar. It should tell sales or customer success who to look at next, why, and what’s holding things up. Call it whatever you like.”

That’s a translation of a request I actually gave Claude Code [while working on a CRM dashboard](/en/blog/claude-code-84-requests/).

Suppose we’re up against the context limit and you can keep just ten words. Which ten?

I’d go with “Who to call next, why, and what’s holding things up.”

“Expansion radar” sounds like something you could put on a product roadmap. It’s the one detail I’d happily lose.

## Use /context to see what filled the window

I run `/context` once when I open a project and again after a round of tests. A window that starts half full calls for a very different fix from one that fills up two hours into debugging.

**It’s crowded before I’ve typed anything.** I look at project instructions and tool definitions first. In the CRM project, the command for running tests earns its place in `CLAUDE.md`. Last week’s stack trace from the customer table can live in a file until somebody needs it again.

**It filled up while I was working.** I look at what happened just before the jump. If a test failed, I ask for the failing assertion, a few lines around it and a file location. Anything Claude can read from disk again rarely needs a spot in the summary. Versions that support `/context all` can show a more detailed breakdown.

If the warning mentions a plan limit, check `/usage`. Clearing a conversation won’t give back the allowance you’ve already used.

![After checking /context, use /compact for the same task, /clear for a new one or /resume to go back to a saved conversation.](/images/blog/claude-code-context-en.png)

## How I’d use /compact to keep working on the CRM

Claude Code can compact the conversation automatically as it approaches the limit. The advantage of doing it myself is that I get to point out the decisions that matter while I still remember them.

Here’s what I’d type for the dashboard.

~~~prompt
/compact Keep the three things sales needs to see (who to contact next, why, and what’s blocking them). Keep the existing architecture and add no dependencies. List files changed, tests actually run and anything still unverified. Keep only the failure reason and location from logs. The feature name can change.
~~~

Then I’d ask one more question.

~~~prompt
Hold off on editing. Account A renews tomorrow and the contract is stuck in legal. Account B viewed the quote three times and nobody followed up. Write the two rows a sales rep would see. Mark missing facts as unknown.
~~~

I made up those two accounts as a quick acceptance test. If the answer is a beautiful table giving A a score of 93 and B an 86, I still have to work out who to call.

What I’m looking for is something like “Start with A. Renewal is tomorrow, legal still has the contract, so check with the contract owner today.” If Claude can give me that, I’m happy to let it get back to the code.

## Use /clear to switch tasks and /resume to go back

The dashboard is done. Now I want to fix the English navigation on my blog. There’s little value in carrying a discussion about renewals, quotes and legal reviews into every step of that job.

I use `/clear` to start a fresh conversation. In current versions, `/clear crm-radar` also gives the old conversation a name I’ll recognize later. If I’m switching projects too, I open a session in the blog directory.

**Clearing a conversation doesn’t roll back file edits.** In the same working directory, unfinished changes will still be there. I check `git diff` and `git status` before touching anything.

An hour later I remember an edge case in the sales workflow. Back in the original project, I run `/resume` and look for `crm-radar`. That brings back the discussion. If the files have changed since then, I ask Claude to check them again.

## What if the window is too full to compact?

I write a short handoff myself and paste it into a fresh session along with the location of the last error. Someone who’s never met me should be able to pick up the next step.

~~~prompt
Goal: A rep can see who to contact next, why and what’s in the way.
Constraints: Keep the architecture, use existing customer data and add no dependencies.
State: Read git status and git diff. Tell me what’s on disk and what you can’t verify.
Next: Check the case where renewal is tomorrow and legal still has the contract. Report what’s missing before editing.
~~~

There’s a side benefit to doing this by hand. Half the time I get to “Next” and realize I haven’t decided what I want either.

If you’re handing off every few minutes, check [how much code is going into the window](/en/blog/claude-code-css-tokens/#section-4). If the window looks fine but usage keeps climbing, try [counting the requests](/en/blog/claude-code-84-requests/#section-2) and [pricing the cache reads and writes](/en/blog/claude-code-cache-cost/).

Commands and automatic compaction vary by version. See the [Claude Code command reference](https://code.claude.com/docs/en/commands), [how sessions and context work](https://code.claude.com/docs/en/how-claude-code-works) and [the usage guide](https://code.claude.com/docs/en/costs).
