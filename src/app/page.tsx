import Image from "next/image";
import Link from "next/link";
import { Composer } from "@/components/landing/Composer";
import { HumbleMode } from "@/components/landing/HumbleMode";
import s from "@/components/landing/landing.module.css";

const REPO = "https://github.com/AhsanCommits/loudship";

const FAQ = [
  { q: "What does it cost?", a: "Loudship is free. You bring your own AI key, so the only cost is what Anthropic or OpenAI charges you for the drafts." },
  { q: "Where does my AI key go?", a: "It's saved in this browser and sent straight to the AI provider you pick. It never reaches Loudship's server, and you can clear it in Settings." },
  { q: "What passes through Loudship's server?", a: "Your GitHub activity, on its way to your browser. There's no database, so it isn't kept. The piece of work you pick then goes to your AI provider to write the drafts." },
  { q: "Can it see my private work?", a: "Only in the repos you choose on GitHub. It reads titles, descriptions, release notes and commit messages, not your files." },
  { q: "Why does GitHub say \"Act on your behalf\"?", a: "GitHub shows that line for every app that signs you in this way. Loudship only has read permission, so it can't change your repos or post anything as you." },
  { q: "Will it post to LinkedIn for me?", a: "No. You copy a draft, change what you like, and post it yourself." },
  { q: "Can I run it myself?", a: "Yes. It's MIT licensed, and the README takes you from clone to running app." },
];

/** Shown from 10 stars up; refreshed hourly. The page works without it. */
async function getStars(): Promise<number | null> {
  try {
    const res = await fetch("https://api.github.com/repos/AhsanCommits/loudship", {
      headers: { "User-Agent": "loudship" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const { stargazers_count: stars } = (await res.json()) as { stargazers_count?: number };
    return stars && stars >= 10 ? stars : null;
  } catch {
    return null;
  }
}

export default async function LandingPage() {
  const stars = await getStars();

  return (
    <div className={s.page}>
      <header className={s.nav}>
        <Link href="/" className={s.wordmark}>Loudship</Link>
        <nav aria-label="Main">
          <a href="#how" className={s.wide}>How it works</a>
          <a href="#privacy" className={s.wide}>Privacy</a>
          <a href="#questions" className={s.wide}>Questions</a>
          <a href={REPO}>GitHub{stars !== null && ` (${stars.toLocaleString("en")} stars)`}</a>
        </nav>
        <Link href="/app" className={s.button}>Try it free</Link>
      </header>

      <main>
        <section className={s.hero}>
          <h1>You merged it. Here&apos;s the post.</h1>
          <div className={s.lead}>
            <p>Loudship reads your work on GitHub and drafts the LinkedIn post. Free and open source. Try it on this sample work.</p>
            <Link href="/app" className={s.button}>Use my own work</Link>
          </div>
          <div className={s.stage}><Composer /></div>
        </section>

        <section id="how" className={s.how}>
          <h2>From merged to posted</h2>
          <ol>
            <li>
              <div>
                <h3>Connect GitHub</h3>
                <p>Loudship reads your merged pull requests, releases, projects and commits. Public work needs one click. For private work, you choose the repos.</p>
              </div>
              <ul className={s.repos} data-ui aria-label="Example: repos you chose">
                <li data-on>paper-kite<span>Can read</span></li>
                <li data-on>tin-lantern<span>Can read</span></li>
                <li>secret-soup<span>No access</span></li>
              </ul>
            </li>
            <li>
              <div>
                <h3>Pick a tone and length</h3>
                <p>Choose a writing style too, or keep your own voice. Each run gives you three drafts to compare.</p>
              </div>
              <dl className={s.settings} data-ui aria-label="Example: post settings">
                <div><dt>Tone</dt><dd><span>Professional</span><span data-on>Casual</span><span>Story</span></dd></div>
                <div><dt>Length</dt><dd><span data-on>Short</span><span>Medium</span><span>Long</span></dd></div>
              </dl>
            </li>
            <li>
              <div>
                <h3>Copy the one you like</h3>
                <p>Change a word or all of them, then post it yourself. Loudship never posts anything for you.</p>
              </div>
              <div className={s.copied} data-ui>
                <p>Never wait for the same search twice. paper&#8209;kite now remembers your results.</p>
                <span>Copied</span>
              </div>
            </li>
          </ol>
        </section>

        <section id="demo" className={s.demo}>
          <h2>See the real app</h2>
          <video
            controls
            muted
            playsInline
            preload="none"
            poster="/demo/poster.jpg"
            width={1920}
            height={1080}
            aria-label="Silent 23-second demo. Pick a merged pull request, choose a tone and a writing style, get three drafts, and copy one."
          >
            <source src="/demo/loudship.mp4" type="video/mp4" />
          </video>
          <div>
            <figure>
              <Image src="/demo/drafts.png" alt="The app with a merged pull request selected and the drafts written for it." width={2560} height={1600} sizes="(max-width: 900px) 100vw, 58vw" />
              <figcaption>Your shipped work on the left, drafts on the right.</figcaption>
            </figure>
            <figure>
              <Image src="/demo/settings.png" alt="The settings dialog, with the AI key hidden and a note that it stays in the browser." width={2560} height={1600} sizes="(max-width: 900px) 100vw, 42vw" />
              <figcaption>Your AI key is saved in your browser only.</figcaption>
            </figure>
          </div>
          <p>The work and drafts shown here are invented.</p>
        </section>

        <HumbleMode />

        <section id="privacy" className={s.privacy}>
          <h2>It can&apos;t do much, on purpose</h2>
          <dl>
            <div><dt>Your AI key</dt><dd>Stays in your browser. It goes straight to Anthropic or OpenAI, never to us.</dd></div>
            <div><dt>Your GitHub</dt><dd>Read-only. You choose which private repos it can see, if any.</dd></div>
            <div><dt>Your LinkedIn</dt><dd>Nothing is ever posted. You copy a draft and post it yourself.</dd></div>
          </dl>
        </section>

        <section className={s.open}>
          <h2>Free forever, and open source</h2>
          <div>
            <p>There is no paid plan and there won&apos;t be one. The code is MIT licensed, so you can read it, run it yourself, or make it better.</p>
            <a href={REPO} className={s.button}>Contribute on GitHub</a>
          </div>
        </section>

        <section id="questions" className={s.faq}>
          <h2>Fair questions</h2>
          <div>
            {FAQ.map(({ q, a }, i) => (
              <details key={q} name="faq" open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <Link href="/app" className={s.close}>
          <span>What did you ship this week?</span>
          <strong>Write the post</strong>
        </Link>
        <div>
          <p>Loudship writes the drafts. You decide what gets posted.</p>
          <nav aria-label="Footer">
            <a href={REPO}>Source code</a>
            <a href={`${REPO}/issues`}>Report a problem</a>
            <a href={`${REPO}/blob/main/LICENSE`}>MIT license</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
