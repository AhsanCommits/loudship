"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function DraftCard({ draft, index }: { draft: string; index: number }) {
  const [text, setText] = useState(draft);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async (): Promise<boolean> => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      return true;
    } catch {
      setFailed(true);
      setTimeout(() => setFailed(false), 4000);
      return false;
    }
  };

  const copyAndOpen = async () => {
    // Copy first; surface failure (below) so the user knows to copy manually
    // before LinkedIn opens to an empty composer.
    await copy();
    window.open("https://www.linkedin.com/feed/", "_blank", "noopener,noreferrer");
  };

  return (
    <Card className="rise overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <label htmlFor={`draft-${index}`} className="label">Draft {index + 1}</label>
        <span className="text-xs text-faint">{text.length} characters</span>
      </div>
      <textarea
        id={`draft-${index}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setCopied(false);
        }}
        // Browsers without field-sizing get a fixed height and scroll.
        rows={12}
        className="field-sizing-content block min-h-32 w-full resize-none px-4 py-4 text-base leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      />
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
        <Button variant={copied ? "subtle" : "primary"} size="md" onClick={copy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" size="md" onClick={copyAndOpen}>
          <ExternalLink className="h-3.5 w-3.5" /> Copy &amp; open LinkedIn
        </Button>
        {failed && (
          <span role="alert" className="text-xs text-danger">
            Copy failed. Select the text above and copy it yourself.
          </span>
        )}
      </div>
    </Card>
  );
}
