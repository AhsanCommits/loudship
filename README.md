# Loudship

**Turn your shipped work into LinkedIn posts.**

[![CI](https://github.com/AhsanCommits/loudship/actions/workflows/ci.yml/badge.svg)](https://github.com/AhsanCommits/loudship/actions/workflows/ci.yml)

<p align="center">
  <a href="https://loudship.vercel.app"><img src="loudship.png" alt="Loudship — turn your shipped GitHub work into LinkedIn post drafts" width="900"></a>
</p>

<p align="center"><a href="https://loudship.vercel.app"><b>▶ Live demo — loudship.vercel.app</b></a></p>

Loudship reads what you built on GitHub (merged PRs, releases, new projects, recent commits) and drafts LinkedIn posts in your voice. It's for developers who'd rather ship than self-promote: introverts, non-native English speakers, anyone who knows they should post but freezes on the empty box.

What it does:

- Connect GitHub to pull your real work: merged PRs, releases, projects, and commits.
- Connect LinkedIn (optional) so posts sound more like you. It only reads your profile. Loudship never posts for you.
- Bring your own AI key (Anthropic or OpenAI). The key stays in your browser and goes straight to the provider. Loudship's server never sees it.
- Tune each post: tone, length, three variations per run, plus humble, emoji, and hashtag toggles.
- Pick a creator style to write in the spirit of a well-known LinkedIn voice. This emulates the writing style only. Loudship is not affiliated with or endorsed by any named creator, and the avatars are generated illustrations.

**Free and open source.** Loudship is free to use, with no paid plan, and the code is open for anyone to read and improve. Contributions are welcome (see [Contributing](#contributing)).

## Quick start

```bash
# 1. Install dependencies.
npm install
#    On a drive without symlink support (for example exFAT), use: npm install --no-bin-links

# 2. (optional) Set up the connectors. See "OAuth setup" below.
cp .env.example .env.local   # then fill in the client IDs and secrets

# 3. Run it.
npm run dev
# http://localhost:3000
```

Then open the app, click Settings, pick your AI provider, paste your API key, and connect GitHub.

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

GitHub and LinkedIn access tokens are stored in `httpOnly` cookies on your own machine. The local API routes use them to read your activity. A short-lived `state` cookie guards against CSRF.

There's no database. This is a single-user local app. The auth layer is structured so you could later swap it for Auth.js plus a database to make it multi-user without touching the UI, but that isn't part of this build.

GitHub access is read-only: public work, plus the private repos you pick. A sign-in lasts 8 hours. LinkedIn access is read-only too. Loudship drafts; you copy and post. It never publishes anything for you.

## Scripts

The scripts call the Next.js binary directly instead of relying on `node_modules/.bin`, so they also work on drives without symlink support (for example exFAT):

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on :3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check the types |
| `npm test` | Run the tests |

On such drives, install with `npm install --no-bin-links`.

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, the `@anthropic-ai/sdk` and `openai` SDKs (browser-side), and hand-rolled GitHub and LinkedIn OAuth. The component look follows the shadcn/Tailwind ("21st.dev") style on a dark "beacon" palette.

## Layout

```
src/
  app/
    page.tsx                   the workspace (feed, composer, settings)
    layout.tsx, globals.css    shell and design system
    api/
      connections/             GET current connection status
      github/activity/         GET the normalized "shipped work" feed
      auth/{github,linkedin}/  OAuth start, callback, and disconnect
  components/                  Header, WorkFeed, Generator, DraftCard, and so on
  lib/                         types, store (localStorage), llm, prompt, oauth, github
```

## Roadmap

- [ ] Landing page at `/`, with the app moved to `/app`
- [ ] Short demo clip and screenshots
- [ ] Writing styles described by style rather than by creator name
- [ ] Tests and CI on every pull request
- [ ] Contributor guide, issue templates and "good first issue" issues

## Contributing

Issues and pull requests are welcome. For anything bigger than a small fix, open an issue first so we can agree on the approach. Run `npm run lint`, `npm run typecheck` and `npm test` before you open a pull request.

## License

MIT. See [LICENSE](LICENSE).
