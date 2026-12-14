'use client';

import * as React from 'react';
import { Dialog } from 'radix-ui';
import { DownloadIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type QrLabels = { title: string; hint: string; download: string; close: string };

type Props = { open: boolean; onOpenChange: (open: boolean) => void; url: string; labels: QrLabels };

// QR is rendered client-side (uqr, lazy-loaded): no network, no image quota.
export default function QrDialog({ open, onOpenChange, url, labels }: Props) {
  const [svg, setSvg] = React.useState('');

  React.useEffect(() => {
    if (!open || !url) return;
    let cancelled = false;
    import('uqr').then(({ renderSVG }) => {
      if (!cancelled) setSvg(renderSVG(url, { ecc: 'M', border: 2 }));
    });
    return () => {
      cancelled = true;
    };
  }, [open, url]);

  const download = () => {
    if (!svg) return;
    const img = new Image();
    img.onload = () => {
      const size = 1024;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, size, size);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `qr-${slugFromUrl(url)}.png`;
      a.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 rounded-lg bg-background p-6 shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95">
          <Dialog.Title className="font-semibold">{labels.title}</Dialog.Title>
          <Dialog.Description className="-mt-2 text-sm text-muted-foreground">{labels.hint}</Dialog.Description>
          <div
            role="img"
            aria-label={labels.title}
            className="aspect-square w-full max-w-72 bg-white [&_svg]:size-full"
            // uqr output for our own URL; no user-controlled markup.
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <p className="w-full truncate text-center text-xs text-muted-foreground">{url}</p>
          <Button variant="outline" onClick={download} disabled={!svg}>
            <DownloadIcon />
            {labels.download}
          </Button>
          <Dialog.Close className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
            <XIcon className="size-5" />
            <span className="sr-only">{labels.close}</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function slugFromUrl(url: string) {
  const last = new URL(url).pathname.split('/').filter(Boolean).pop();
  return last || 'home';
}
