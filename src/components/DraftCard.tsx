"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function DraftCard({ text, index }: { text: string; index: number }) {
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
      <div className="flex items-center justify-between border-b border-line/70 px-4 py-2.5">
        <span className="label">Draft {index + 1}</span>
        <span className="text-xs text-faint">{text.length} chars</span>
      </div>
      <p className="whitespace-pre-wrap px-4 py-4 text-sm leading-relaxed text-foreground/95">
        {text}
      </p>
      <div className="flex items-center gap-2 border-t border-line/70 px-4 py-3">
        <Button variant={copied ? "subtle" : "signal"} size="sm" onClick={copy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" size="sm" onClick={copyAndOpen}>
          <ExternalLink className="h-3.5 w-3.5" /> Copy &amp; open LinkedIn
        </Button>
        {failed && (
          <span role="alert" className="text-xs text-signal-2">
            Copy failed. Select the text above and copy it yourself.
          </span>
        )}
      </div>
    </Card>
  );
}
