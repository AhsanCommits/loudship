# 4. The app moves to /app

26 Dec 2026. Accepted.

**Decision.** `/` is the landing page and the app is at `/app`. The sign-in callbacks stay at `/api/auth/<provider>/callback`, so nothing changes in GitHub or LinkedIn. Only the redirect after sign-in changes, from `/` to `/app`.

**Why it is safe.** Settings and AI keys are saved per site address, not per page, so nobody loses them.

**What we gave up.** Anyone who bookmarked `/` for the app now needs one more click.
