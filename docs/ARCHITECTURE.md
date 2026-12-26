# Architecture

Loudship is one Next.js app with no database. The browser does most of the work. The server has one job: talk to GitHub and LinkedIn without showing their tokens to the page.

```mermaid
flowchart LR
  subgraph Browser
    Page["Landing page and app"]
    Saved[("Saved settings and AI key")]
  end
  subgraph Server["Loudship server"]
    Auth["Sign-in routes"]
    Feed["Activity route"]
  end
  Page --- Saved
  Page -->|"connect"| Auth
  Page -->|"load my work"| Feed
  Auth --> GitHub["GitHub"]
  Auth --> LinkedIn["LinkedIn"]
  Feed -->|"read only"| GitHub
  Page -->|"chosen work and AI key"| AI["Anthropic or OpenAI"]
```

The arrow to notice is the last one. It goes from the browser straight to the AI provider, so the key never passes through Loudship's server.

## The parts

| Part | Where | What it does |
| --- | --- | --- |
| Landing page | `src/app/page.tsx`, `src/components/landing/` | Explains Loudship, with a working sample |
| App | `src/app/app/page.tsx`, `src/components/` | The feed, the options and the drafts |
| Sign-in | `src/app/api/auth/` | Sends people to GitHub or LinkedIn, and handles their return |
| Feed | `src/app/api/github/activity/`, `src/lib/github.ts` | Turns GitHub replies into one list of work |
| Prompt | `src/lib/prompt.ts`, `src/lib/styles.ts` | Turns one piece of work and the options into instructions |
| AI call | `src/lib/llm.ts` | Calls the provider from the browser and reads the three drafts |
| Outside data | `src/lib/schemas.ts`, `src/lib/saved.ts` | Checks what comes in before anything uses it |
| Logs | `src/lib/log.ts` | One JSON line per event, with nothing private in it |

## What is kept, and where

There are no tables. This is all the data there is:

| Data | Kept in | For how long |
| --- | --- | --- |
| AI key, provider and model | The browser's `localStorage` | Until you clear it |
| Tone, length and other options | The browser's `localStorage` | Until you clear it |
| GitHub token | A cookie page scripts can't read | As long as GitHub allows, 8 hours today |
| GitHub name and photo address | A cookie | Same as the token |
| LinkedIn token and profile | Cookies page scripts can't read | 30 days |
| Your work and the drafts | The open page | Until you close or reload it |

Every piece of work has the same shape, whether it began as a pull request, a release, a project or commits. That shape is `WorkItem` in `src/lib/types.ts`, and it's what lets the feed and the prompt ignore where work came from.

Next: [the main journeys, step by step](FLOWS.md).
