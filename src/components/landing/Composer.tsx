"use client";

import { useState } from "react";
import { SAMPLES, STYLES } from "./samples";
import s from "./landing.module.css";

/** A small working copy of the app, on invented work with drafts written in advance. */
export function Composer() {
  const [work, setWork] = useState(0);
  const [style, setStyle] = useState(1);
  const [copied, setCopied] = useState(false);
  const draft = SAMPLES[work].drafts[style];

  const pick = (set: (n: number) => void, n: number) => {
    set(n);
    setCopied(false);
  };

  return (
    <div className={s.composer} data-ui>
      <fieldset className={s.work}>
        <legend>What you shipped</legend>
        {SAMPLES.map((item, i) => (
          <label key={item.title}>
            <input type="radio" name="work" checked={work === i} onChange={() => pick(setWork, i)} />
            <span>{item.title}</span>
            <small>{item.kind} in {item.repo}, {item.when}</small>
          </label>
        ))}
      </fieldset>
      <div className={s.result}>
        <fieldset className={s.styles}>
          <legend>How it should sound</legend>
          {STYLES.map((name, i) => (
            <label key={name}>
              <input type="radio" name="style" checked={style === i} onChange={() => pick(setStyle, i)} />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <p key={draft} className={s.draft} aria-live="polite">{draft}</p>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(draft).then(() => setCopied(true), () => setCopied(false))}
        >
          {copied ? "Copied" : "Copy draft"}
        </button>
      </div>
    </div>
  );
}
