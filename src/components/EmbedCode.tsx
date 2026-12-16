"use client";

import { useRef, useState } from "react";

/** Read-only embed code with a copy button. Falls back to selecting the text where the clipboard isn't allowed. */
export function EmbedCode({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async (box: HTMLTextAreaElement | null) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      box?.select();
    }
  };
  const ref = useRef<HTMLTextAreaElement>(null);
  return (
    <div>
      <textarea
        ref={ref}
        readOnly
        rows={5}
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full resize-y border border-line bg-soft p-3 font-mono text-xs leading-relaxed text-ink"
        defaultValue={code}
      />
      <button type="button" onClick={() => copy(ref.current)} className="btn mt-2" aria-live="polite">
        {copied ? "Copied" : "Copy the code"}
      </button>
    </div>
  );
}
