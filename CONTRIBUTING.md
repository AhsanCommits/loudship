# Contributing to Loudship

Thanks for helping. Small fixes are as welcome as big ones, and first-time contributors are too.

## Run it on your computer

You need Node.js 24 and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The landing page and most of the app work with no setup. Two things need a little more:

- **A feed to work with:** copy `.env.example` to `.env.local` and set `SAMPLE_DATA=1` to get invented work. Your real work needs a GitHub App, and the [README](README.md#oauth-setup) has the steps.
- **Drafts** need your own Anthropic or OpenAI key, added in the app's Settings. It stays in your browser.

Never commit `.env.local` or a key. If one slips out, revoke it first and tidy up after.

## Propose a change

1. **Small fix?** Open a pull request.
2. **Anything bigger?** Open an issue first, so we agree on the approach before you spend an evening on it.
3. Work on a branch in your fork, and keep each pull request to one thing.
4. Run the same checks that run on GitHub:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
5. In the pull request, say what changed and why. Add a screenshot if it changes how something looks.

New to the project? Look for the [good first issue](https://github.com/AhsanCommits/loudship/labels/good%20first%20issue) label.

## Code style

- TypeScript, with no `any`. ESLint covers most of the rest.
- Use what's already there before adding a dependency.
- Logic with branches gets a small test. Tests sit beside the code as `name.test.ts`.
- Colours come from the tokens in `src/app/globals.css`. Flat fills and square corners, no gradients or shadows.
- Write interface text in plain words, in sentence case.
- Comments explain why, not what.

A choice that someone may question later gets a short note in `docs/decisions/`.

## Promises to keep

Loudship makes a few promises to the people who use it. A change that breaks one won't be merged:

- The AI key never reaches Loudship's server.
- GitHub access stays read-only.
- Nothing is ever posted for the user.
- Demo and test data is invented: no real people, companies or repos.
