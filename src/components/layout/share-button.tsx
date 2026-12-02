'use client';

import * as React from 'react';
import { CheckIcon, ShareIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = { label: string; copiedLabel: string; className?: string };

// Native share sheet (works inside the installed app too); falls back to copying the link.
export default function ShareButton({ label, copiedLabel, className }: Props) {
  const [copied, setCopied] = React.useState(false);

  const share = async () => {
    const text = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content;
    const data = { title: document.title, text, url: window.location.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      onClick={share}
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      className={className}
    >
      {copied ? <CheckIcon className="size-5" /> : <ShareIcon className="size-5" />}
      <span aria-live="polite" className="sr-only">{copied ? copiedLabel : ''}</span>
    </Button>
  );
}
