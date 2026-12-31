# Loudship

**Turn your shipped work into LinkedIn posts.**

[![CI](https://github.com/AhsanCommits/loudship/actions/workflows/ci.yml/badge.svg)](https://github.com/AhsanCommits/loudship/actions/workflows/ci.yml)

<p align="center">
  <a href="https://loudship.vercel.app"><img src="docs/images/demo.gif" alt="Loudship demo: pick a merged pull request, choose a writing style, get three drafts, copy one" width="900"></a>
</p>

<p align="center"><a href="https://loudship.vercel.app"><b>Try it at loudship.vercel.app</b></a>. The work and drafts in the demo are invented.</p>

Loudship reads what you built on GitHub (merged PRs, releases, new projects, recent commits) and drafts LinkedIn posts about it. It's for developers who'd rather ship than self-promote: introverts, non-native English speakers, anyone who knows they should post but freezes on the empty box.

What it does:

- Connect GitHub to pull your real work: merged PRs, releases, projects, and commits.
- Connect LinkedIn (optional) so drafts can use your name. It only reads your profile. Loudship never posts for you.
- Bring your own AI key (Anthropic or OpenAI). The key stays in your browser and goes straight to the provider. Loudship's server never sees it.
- Tune each post: tone, length, three variations per run, plus humble, emoji, and hashtag toggles. Then edit any draft before you copy it.
- Pick a writing style: plain and direct, short and punchy, systems and frameworks, story-led, a practical list, or playful.

**Free and open source.** Loudship is free to use, with no paid plan, and the code is open for anyone to read and improve. Contributions are welcome (see [Contributing](#contributing)).

## Start here

New to the code? Read these in order. It takes about ten minutes.

1. [Architecture](docs/ARCHITECTURE.md): the parts, what talks to what, and what is kept where.
2. [Flows](docs/FLOWS.md): signing in, loading work and writing drafts, step by step.
3. [Trade-offs](docs/TRADE-OFFS.md): what was chosen, what it cost, and what breaks first.
4. [Decisions](docs/decisions/): short notes on single choices.

## Quick start

```bash
# 1. Install dependencies.
npm install

# 2. (optional) Set up the connectors. See "OAuth setup" below.
cp .env.example .env.local   # then fill in the client IDs and secrets

# 3. Run it.
npm run dev
# http://localhost:3000
```

Then open the app at `/app`, click Settings, pick your AI provider, paste your API key, and connect GitHub.

**Just looking around?** Set `SAMPLE_DATA=1` in `.env.local` and the feed fills with invented work, no GitHub App needed. `npm run seed` makes a fresh set.

**With Docker**, one command builds and starts it with sample data on <http://localhost:3000>:

```bash
docker compose up --build
```

The app boots fine without any `.env.local`. The connector buttons stay disabled and the UI says they aren't configured, which is handy if you just want to look around. You still need your own AI key (in Settings) to generate posts.

## OAuth setup

Both connectors are optional. Set up whichever you want. The callback URLs below assume `http://localhost:3000`.

### GitHub

Loudship uses a GitHub App, not an OAuth app, because only a GitHub App can be limited to reading.

1. Open <https://github.com/settings/apps/new>.
2. Set:
   - Homepage URL: `http://localhost:3000`
   - Callback URL: `http://localhost:3000/api/auth/github/callback`
   - Expire user authorization tokens: on
   - Webhook, Active: off
   - Repository permissions: Contents, Pull requests and Metadata, all **Read-only**
   - Where can this GitHub App be installed: Any account
3. Copy the Client ID, generate a Client secret, and take the slug from the app's public page (`github.com/apps/<slug>`). Put them in `.env.local`:
   ```
   GITHUB_APP_SLUG=...
   GITHUB_CLIENT_ID=...
   GITHUB_CLIENT_SECRET=...
   ```

Signing in is enough for public work. For private work, each person installs the app and picks the repos it may read.

### LinkedIn

1. Open LinkedIn Developers and create an app (<https://www.linkedin.com/developers/apps>).
2. Add the "Sign In with LinkedIn using OpenID Connect" product.
3. Under Auth, add the redirect URL: `http://localhost:3000/api/auth/linkedin/callback`.
4. Copy the Client ID and Primary Client Secret into `.env.local`:
   ```
   LINKEDIN_CLIENT_ID=...
   LINKEDIN_CLIENT_SECRET=...
   ```
   Requested scopes: `openid profile email`. This is read-only. There's no posting permission.

After editing `.env.local`, restart `npm run dev`.

## Deploying (Vercel)

You register the OAuth apps once; your users just click Connect. To deploy:

1. Push the repo and import it on Vercel.
2. Set the OAuth env vars in the Vercel project (Settings, then Environment Variables): `GITHUB_APP_SLUG`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`. The AI key is not set here; each user enters their own in the app.
3. Add the production callback URLs to the GitHub and LinkedIn apps:
   - `https://<your-domain>/api/auth/github/callback`
   - `https://<your-domain>/api/auth/linkedin/callback`

The public origin is resolved automatically: on Vercel it uses the production domain, so OAuth works on `your-app.vercel.app` with no extra config. Set `APP_URL=https://<your-domain>` if you use a custom domain, or `GITHUB_REDIRECT_URI` / `LINKEDIN_REDIRECT_URI` to pin a provider's callback exactly.

## How your data is handled

Your AI API key is entered in Settings, kept in `localStorage`, and sent straight from your browser to Anthropic or OpenAI (`dangerouslyAllowBrowser`). It's never transmitted to or logged by the Loudship server.

GitHub and LinkedIn access tokens are stored in `httpOnly` cookies in your browser. The API routes use them to read your activity. A short-lived `state` cookie guards against CSRF.

There's no database, so nothing you load or write is kept on the server.

GitHub access is read-only: public work, plus the private repos you pick. A sign-in lasts 8 hours. LinkedIn access is read-only too. Loudship drafts; you copy and post. It never publishes anything for you.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on :3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check the types |
| `npm test` | Run the tests |
| `npm run seed` | Make a fresh set of sample work |

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, the `@anthropic-ai/sdk` and `openai` SDKs (browser-side), and hand-rolled GitHub and LinkedIn OAuth. The landing page and the app share one look: Schibsted Grotesk, cobalt and lime on pale grey, with flat fills and square corners. The tokens are in `src/app/globals.css`.

## Layout

```
src/
  app/
    page.tsx                   the landing page
    app/page.tsx               the workspace (feed, composer, settings)
    layout.tsx, globals.css    shell and design system
    api/
      connections/             GET current connection status
      github/activity/         GET the normalized "shipped work" feed
      auth/{github,linkedin}/  OAuth start, callback, and disconnect
  components/landing/          the landing page's interactive parts and sample work
  components/                  Header, WorkFeed, Generator, DraftCard, and so on
  lib/                         types, store (localStorage), llm, prompt, oauth, github
```

## What I learned

- **"Read-only" is only true if the permission says so.** The first version only read from GitHub, but its sign-in asked for write access to people's repos, because that kind of sign-in has no read-only option for private ones. Moving to a GitHub App took more setup, and now the promise is enforced by GitHub instead of by me.
- **Test the way people really use it.** Pasting an AI key worked. Typing one lost focus after every letter. Pasting is what you do when you're testing your own app, so the bug stayed hidden until a review that typed.
- **Measure before you optimise.** The feed felt a little slow. One log line with a time in it showed why it mattered: the parts were loading one after another. Loading them together cut it from 3.4 seconds to 1.6.
- **Next time, I'd settle permissions and add tests first.** Changing how people sign in after launch means asking everyone to connect again.

The part I'm proudest of is what Loudship doesn't do. It never sees your AI key, can't change your repos, and never posts for you.

## Contributing

Issues and pull requests are welcome, and so are first-time contributors. [CONTRIBUTING.md](CONTRIBUTING.md) covers running it, proposing a change and the code style.

## License

MIT. See [LICENSE](LICENSE).
