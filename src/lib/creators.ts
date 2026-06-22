/**
 * Creator-style presets.
 *
 * These emulate the *writing style* of well-known LinkedIn creators. Loudship is
 * not affiliated with, endorsed by, or representing any of these people — the
 * names are used only as recognizable shorthand for a style, and avatars are
 * generated illustrations, not their likeness. See AFFILIATION_NOTE.
 */
export interface CreatorStyle {
  id: string;
  name: string;
  /** One-line description shown in the picker. */
  blurb: string;
  /** Seed used to generate a deterministic illustrated avatar. */
  seed: string;
  /** Detailed style instruction injected into the system prompt. */
  style: string;
}

export const AFFILIATION_NOTE =
  "Style emulations only. Loudship is not affiliated with or endorsed by these creators; avatars are generated illustrations.";

export const CREATOR_STYLES: CreatorStyle[] = [
  {
    id: "default",
    name: "Your voice",
    blurb: "Clear and direct. No gimmicks, just the work explained well.",
    seed: "loudship-you",
    style:
      "Write in a clear, honest, first-person voice. No gimmicks or growth-hacky tricks. Be specific and grounded, and let the engineering work speak. Natural spoken English that a thoughtful developer would actually post.",
  },
  {
    id: "lara-acosta",
    name: "Lara Acosta",
    blurb: "Hook-first personal branding. Punchy lines, big white space.",
    seed: "lara-acosta",
    style:
      "Style: hook-driven personal branding. Open with one bold, curiosity-or-contrarian one-liner that stops the scroll. Very short lines, generous white space between them, one idea per line. Conversational and confident. End with a crisp takeaway and a soft, human call-to-engage (a question or invitation).",
  },
  {
    id: "justin-welsh",
    name: "Justin Welsh",
    blurb: "Solopreneur frameworks. Calm, structured, practical.",
    seed: "justin-welsh",
    style:
      "Style: calm, authoritative operator. Frame the work as a repeatable framework or system. Use a short numbered or stepped structure. Practical, no hype, every line earns its place. Close with a distilled principle the reader can apply.",
  },
  {
    id: "sahil-bloom",
    name: "Sahil Bloom",
    blurb: "Story-led. Opens on a moment, lands a broader lesson.",
    seed: "sahil-bloom",
    style:
      "Style: reflective storytelling. Open with a small, vivid, concrete moment from the work. Build to a broader lesson about craft, growth, or perseverance. Warm and thoughtful. The technical detail is the vehicle for a human insight.",
  },
  {
    id: "matt-gray",
    name: "Matt Gray",
    blurb: "Listicles with real takeaways. Scannable and punchy.",
    seed: "matt-gray",
    style:
      "Style: dense and scannable. Lead with the outcome, then give a tight 'here's exactly how' list of concrete steps or lessons. Every bullet is actionable. Confident but not boastful.",
  },
  {
    id: "jay-alic",
    name: 'Jasmin "Jay" Alić',
    blurb: "Copywriting craft. Playful rhythm, makes dry topics fun.",
    seed: "jay-alic",
    style:
      "Style: playful copywriting craft. Strong rhythm and deliberate line breaks. Make a technical, mundane topic genuinely fun and readable. Witty but substantive. The cleverness serves the point, it never replaces it.",
  },
];

export function getCreatorStyle(id: string): CreatorStyle {
  return CREATOR_STYLES.find((c) => c.id === id) ?? CREATOR_STYLES[0];
}
