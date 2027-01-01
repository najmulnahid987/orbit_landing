'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface CopyChecksumButtonProps {
  checksum: string;
  fileName: string;
}

export function CopyChecksumButton({ checksum, fileName }: CopyChecksumButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(checksum);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy SHA-256 checksum for ${fileName}`}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-button border border-border-strong bg-button-secondary px-3 text-[11px] font-medium text-text-muted transition-colors duration-150 hover:bg-button-secondary-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          <span className="text-emerald-800">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
