/** Writing-style presets, named after how they read. */
export interface WritingStyle {
  id: string;
  name: string;
  /** One-line description shown in the picker. */
  blurb: string;
  /** Detailed style instruction injected into the system prompt. */
  style: string;
}

export const WRITING_STYLES: WritingStyle[] = [
  {
    id: "your-voice",
    name: "Your voice",
    blurb: "Clear and direct. No gimmicks, just the work explained well.",
    style:
      "Write in a clear, honest, first-person voice. No gimmicks or growth-hacky tricks. Be specific and grounded, and let the engineering work speak. Natural spoken English that a thoughtful developer would actually post.",
  },
  {
    id: "short-and-punchy",
    name: "Short and punchy",
    blurb: "A bold first line, short lines, lots of white space.",
    style:
      "Style: short and punchy. Open with one bold, curiosity-or-contrarian one-liner that stops the scroll. Very short lines, generous white space between them, one idea per line. Conversational and confident. End with a crisp takeaway and a soft, human call-to-engage (a question or invitation).",
  },
  {
    id: "systems-and-frameworks",
    name: "Systems and frameworks",
    blurb: "Calm and structured. Turns the work into repeatable steps.",
    style:
      "Style: calm, authoritative operator. Frame the work as a repeatable framework or system. Use a short numbered or stepped structure. Practical, no hype, every line earns its place. Close with a distilled principle the reader can apply.",
  },
  {
    id: "story-led",
    name: "Story-led",
    blurb: "Opens on a moment, lands a broader lesson.",
    style:
      "Style: reflective storytelling. Open with a small, vivid, concrete moment from the work. Build to a broader lesson about craft, growth, or perseverance. Warm and thoughtful. The technical detail is the vehicle for a human insight.",
  },
  {
    id: "practical-list",
    name: "Practical list",
    blurb: "The result first, then exactly how. Easy to scan.",
    style:
      "Style: dense and scannable. Lead with the outcome, then give a tight 'here's exactly how' list of concrete steps or lessons. Every bullet is actionable. Confident but not boastful.",
  },
  {
    id: "playful",
    name: "Playful",
    blurb: "Rhythm and wit. Makes dry topics fun to read.",
    style:
      "Style: playful copywriting craft. Strong rhythm and deliberate line breaks. Make a technical, mundane topic genuinely fun and readable. Witty but substantive. The cleverness serves the point, it never replaces it.",
  },
];

export function getWritingStyle(id: string): WritingStyle {
  return WRITING_STYLES.find((s) => s.id === id) ?? WRITING_STYLES[0];
}
