# Flows

Three journeys cover almost everything Loudship does.

## 1. Connecting GitHub

```mermaid
sequenceDiagram
  actor You
  participant L as Loudship server
  participant G as GitHub
  You->>L: Click Connect GitHub
  L->>You: Save a random state in a cookie
  L->>G: Send you to GitHub with that state
  You->>G: Approve
  G->>L: Send you back with a code and the state
  L->>L: Does the state match the cookie?
  L->>G: Swap the code for a token
  G->>L: Token
  L->>You: Save the token in a cookie and open the app
```

- **The state** stops someone else's sign-in from being slipped into your browser. If it doesn't match, Loudship stops before it contacts GitHub.
- **The swap** happens on the server, because it needs the client secret.
- **Private repos** are a separate choice. You install the GitHub App and pick them, and GitHub enforces it.

Code: `src/app/api/auth/github/route.ts`, then `callback/route.ts` beside it. LinkedIn works the same way.

## 2. Loading your work

```mermaid
sequenceDiagram
  participant P as App page
  participant L as Loudship server
  participant G as GitHub
  P->>L: Load my work
  L->>G: Who is this?
  L->>G: Merged pull requests
  L->>G: Projects
  L->>G: Releases and commits, for the 8 latest repos
  G->>L: Replies
  L->>L: Check, merge, sort, keep 40
  L->>P: One list of work
```

The parts load at the same time, and each can fail alone. If GitHub refuses the releases, you still get everything else, and the log says which part was skipped and why. If the very first question fails, the page asks you to reconnect.

Code: `getActivity` in `src/lib/github.ts`.

## 3. Writing the drafts

```mermaid
sequenceDiagram
  actor You
  participant P as App page
  participant A as Anthropic or OpenAI
  You->>P: Pick work, tone, length and style
  P->>P: Build the instructions
  P->>A: Instructions, with your key
  A->>P: Reply
  P->>P: Read three drafts from the reply
  P->>You: Show the drafts
  You->>You: Copy one and post it yourself
```

- **Loudship's server isn't in this picture.** That's the point of the design.
- **The instructions** tell the AI not to invent facts or numbers. That lowers the risk but can't remove it, so read a draft before you post it.
- **The reply** should be a list of three drafts, but AI replies vary. `parsePosts` handles the common variations and shows an error rather than raw code.

Code: `src/lib/prompt.ts`, then `src/lib/llm.ts`.

Next: [what was chosen, and what it cost](TRADE-OFFS.md).
