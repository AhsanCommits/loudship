# Trade-offs

What was chosen, what it cost, and what gives way first.

## Choices

| Choice | What it gives | What it costs |
| --- | --- | --- |
| The browser calls the AI directly | The key never reaches our server, and there's no AI bill to pay | The key sits in `localStorage`, so a malicious script on the page could read it |
| No database | Nothing to leak, back up or pay for | No history: drafts are gone when you close the page |
| GitHub App instead of an OAuth app | Read-only for real, and people choose the repos | An extra step to include private work |
| Tokens in cookies, no refresh | Simple, and access ends by itself | You reconnect after 8 hours |
| Sign-in written by hand | Small, and easy to follow | We own its safety, so it has the most tests |
| Read GitHub fresh every time | Always up to date | The slowest part of the app |

Longer reasons for some of these are in [`decisions/`](decisions/).

## What breaks first

1. **Loading time.** Each load asks GitHub again. One real account takes about 1.6 seconds, down from 3.4 when the parts loaded one after another.
2. **GitHub's limits.** One load makes up to 20 requests. Someone who refreshes a lot will reach GitHub's hourly limit, and the feed will quietly come back shorter.
3. **AI model names.** They're a fixed list in `src/lib/llm.ts`, so they go out of date.
4. **Sign-in on preview sites.** GitHub always returns people to the main site, so previews can't test it.

More visitors aren't a problem in themselves. The server keeps nothing between requests, so it can run as many copies as it needs.

## What I'd change next

- Say on the page when part of the feed is missing, not only in the log ([#16](https://github.com/AhsanCommits/loudship/issues/16)).
- Add a content security policy, which limits what a malicious script could do with the key.
- Keep recent drafts and edits in the browser, so closing the page doesn't lose them.
