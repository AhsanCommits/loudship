# 1. A read-only GitHub App instead of an OAuth app

26 Dec 2026. Accepted.

**Problem.** Loudship only reads from GitHub, but it asked for the OAuth scope `repo`, which also allows writing to every public and private repo. GitHub has no OAuth scope for reading private code without write access. A leaked token could have changed someone's code, and we could not honestly say "read-only".

**Decision.** Sign in through a GitHub App with three read-only permissions: contents, pull requests and metadata. Public work needs only a sign-in. For private work, people install the app and pick the repos.

**What we gave up**
- One extra step for private work.
- Sign-ins last 8 hours, then it takes a click to reconnect. We don't store GitHub's 6-month refresh token, so there is less to leak.

**Also considered**
- Asking only for `read:user`: simpler, but private work would disappear.
- Keeping `repo` and explaining it: no work, but it asks people to trust us with write access we don't need.
