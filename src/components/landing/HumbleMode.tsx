"use client";

import { useState } from "react";
import s from "./landing.module.css";

/** The app's own humble mode switch, at poster size, on one invented post. */
export function HumbleMode() {
  const [humble, setHumble] = useState(true);

  return (
    <section className={s.humble} data-humble={humble}>
      <div>
        <h2>{humble ? "Humble mode is on" : "Humble mode is off"}</h2>
        <p className={s.humbleNote}>For people who&apos;d rather not brag, and for the days they would.</p>
        <p key={String(humble)} className={s.humblePost} aria-live="polite">
          {humble
            ? "Fixed how search behaves when you go back a page. A small one, and I learned a lot from it."
            : "Going back to your search is instant now. I built that, and I'm proud of it."}
        </p>
      </div>
      <button type="button" role="switch" aria-checked={humble} aria-label="Humble mode" className={s.switch} onClick={() => setHumble(!humble)}>
        <span />
      </button>
    </section>
  );
}
