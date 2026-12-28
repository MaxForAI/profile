---
topic: AI coding
summary: Test AI-generated code with a four-step acceptance checklist, an isolated Playwright browser context and a prompt that asks the agent to show its evidence.
subtitle: The API responded and Devin had opened a pull request. I still couldn’t get to the admin page. Here’s the check I would ask for today.
jump: section-3
related: ibench
cover: /images/blog/devin-checks-en.png
coverAlt: In the 2024 Devin test the admin page failed to open, leaving sign-in, saving and the visitor view unverified
---

# How to test AI-generated code with a four-step checklist

The first time I asked Devin for a username and password, I was excited.

It was December 2024. I’d handed it a frontend-only GitHub project and asked for a backend that could store data, serve it through an API and let me change it in a simple admin panel.

An hour or so later I came back to a pull request. Devin said the work was done. It had even added a few extras. The interface looked convincing.

I went to sign in. Where were the credentials?

I asked again. Five minutes later they arrived. Then I tried the URL.

**I couldn’t even open the admin page.**

## Why check the page when the API already responds?

The API was responding. We suspected a routing problem, but [my original 01Founder account of the test](https://www.aitntnews.com/newDetail.html?newId=9576) only establishes that the page failed to open. It doesn’t identify the faulty line.

The reprint is dated December 13, 2024. I have no verified version number for that run. It tells me very little about the current version of Devin.

![The admin page failed at step one. The remaining checks were never reached.](/images/blog/devin-checks-en.png)

I spent a lot of that review talking about planning, computer use and code quality. Today I can barely remember the code. I remember those five minutes. I’d gone from watching an AI write software to trying to use the result.

## An acceptance checklist for AI-generated code

Suppose I want to change a public site name from “Project Home” to “Test Home” through the admin panel. Those two words give me something concrete to look for at each step.

| Action | Pass condition | If it fails, record |
| --- | --- | --- |
| Open the supplied admin URL | A sign-in page appears | Starting URL, final URL and error |
| Sign in with a test account | Settings show the old name | Failed step, message and request status |
| Rename, save and refresh | Settings still show “Test Home” | Save response and value after refresh |
| Open the public site in a clean session | A visitor sees “Test Home” | Visible name and result of the read request |

The last step is the one I wish I’d asked for.

A frontend can update a label as soon as I hit Save. It can keep that value in local storage and survive ten refreshes. A visitor may still see “Project Home”.

For a setting that is meant to be public, I want to see it from both sides. I also want the old name restored after the test.

### How do I check the visitor view with Playwright?

Another ordinary tab may read the same local storage. For a manual test, close any existing private windows, open a fresh private window and enter the public URL directly. An admin preview link may carry access you didn’t mean to test.

In [Playwright Test](https://playwright.dev/docs/browser-contexts), create a separate context with no saved sign-in state. This read-only check covers the fourth row. Save the snippet as `visitor.spec.ts` and set `PUBLIC_PAGE_URL` to the full URL of your test page. Replace the example test ID with the locator for the public site name.

~~~ts
import { test, expect } from '@playwright/test'

test('a visitor can see the saved site name', async ({ browser }) => {
  const url = process.env.PUBLIC_PAGE_URL
  if (!url) throw new Error('Set PUBLIC_PAGE_URL')
  const visitor = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  try {
    const page = await visitor.newPage()
    await page.goto(url)
    await expect(page.getByTestId('site-name')).toHaveText('Test Home')
  } finally {
    await visitor.close()
  }
})
~~~

If the old value appears, record what you saw. Then check the write request, the read endpoint and any caches. A stale heading alone won’t tell you which layer failed.

## A prompt for testing a coding agent’s work

Replace the site name and expected result with the behavior you want to check.

~~~prompt
Use an authorized test environment. Record the original site name.

1. Open the supplied admin URL and sign in with a test account.
2. Change the site name to “Test Home”, save, refresh and read it back.
3. Open the public page directly in a fresh signed-out browser session.
   Report the name a visitor actually sees.
4. If you changed the name, restore it and verify the public view again.

For each step give the expected result, actual result and evidence.
Omit passwords and credentials. If a step fails, say where you stopped
and mark checks you could not run as unverified. Attempt restoration
even after a failure and report whether it worked.
~~~

The same idea applies to frontend work. When I [asked Claude Code to edit CSS](/en/blog/claude-code-css-tokens/#section-4), a good-looking button still needed a working hover state. In [a Three.js animation](/en/blog/codex-animated-glb/#section-4), a fish moving across the screen and its tail moving are separate checks.

Applied to my original test, the report fits in a line.

**The API responded. The admin page failed to open. Sign-in, saving and the visitor view remain unverified.**

Later I contributed to [Interaction Bench](/en/#ibench), which tests whether coding agents can find and fix interaction problems from a user’s perspective. You can browse the [public tasks](https://ibench.ai/tasks). My 2024 experience was a separate product test.

If I could go back, there’s one thing I would ask before requesting the password.

Could you open the URL you just gave me?
