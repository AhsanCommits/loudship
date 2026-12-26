/** Invented work and drafts for the landing page. No real project, person or company. */
export const STYLES = ["Plain and direct", "Short and punchy", "Story-led"] as const;

export const SAMPLES = [
  {
    kind: "Merged PR",
    title: "Cache search results between pages",
    repo: "paper-kite",
    when: "2h ago",
    drafts: [
      "Search in paper-kite used to start again every time you went back a page.\n\nNow it keeps your recent results, so going back shows them straight away.\n\nIt was a small change, and it's the one I notice most when I use the app.",
      "Nobody should wait for the same search twice.\n\nSo paper-kite now remembers your results.\n\nGo back. They're still there.\n\nWhat small fix made your app feel faster?",
      "I was testing paper-kite when I caught myself sighing at the back button.\n\nThe results I'd just seen were loading all over again. I had stopped noticing it.\n\nToday I fixed it. Using your own app slowly, like a stranger would, finds things a ticket never will.",
    ],
  },
  {
    kind: "Release",
    title: "paper-kite v1.2.0",
    repo: "paper-kite",
    when: "1d ago",
    drafts: [
      "paper-kite 1.2 is out.\n\nYou can now use the whole app from the keyboard, and it finally has a dark theme.\n\nBoth came from issues people took the time to write up. Thank you.",
      "paper-kite 1.2 is out.\n\nKeyboard for everything.\nDark theme, finally.\n\nBoth were your ideas.\n\nWhat should 1.3 do?",
      "The first issue on paper-kite asked for a dark theme. I said \"soon\".\n\nSoon took a while. Version 1.2 has it, along with full keyboard support.\n\nClosing an old issue is a quiet kind of happy.",
    ],
  },
  {
    kind: "Commits",
    title: "Recent work on tin-lantern",
    repo: "tin-lantern",
    when: "3d ago",
    drafts: [
      "I've been writing tests for tin-lantern this week, before adding anything new.\n\nThe date handling had two bugs I'd never have seen by clicking around.\n\nNext up: the import screen.",
      "No new features this week.\n\nJust tests.\n\nThey found two date bugs I had walked past for months.\n\nBoring weeks count too.",
      "I sat down to build an import screen for tin-lantern. I wrote one test first, to warm up.\n\nIt failed. So did the next one.\n\nThe import screen can wait. The dates are right now.",
    ],
  },
];
