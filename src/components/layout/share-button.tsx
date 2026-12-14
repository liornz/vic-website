'use client';

import * as React from 'react';
import { DropdownMenu } from 'radix-ui';
import { CheckIcon, LinkIcon, QrCodeIcon, ShareIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import QrDialog, { type QrLabels } from './qr-dialog';

export type ShareLabels = { share: string; shareVia: string; copyLink: string; copied: string; qrCode: string; qr: QrLabels };

type Props = { labels: ShareLabels; className?: string };

const noopSubscribe = () => () => {};

const itemClass =
  'flex cursor-default items-center gap-2.5 rounded-sm px-3 py-2.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground';

// Menu: native share sheet (when supported), copy link, QR code for scanning from another device.
export default function ShareButton({ labels, className }: Props) {
  const canShare = React.useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === 'function',
    () => false
  );
  const [copied, setCopied] = React.useState(false);
  const [qrOpen, setQrOpen] = React.useState(false);
  const [url, setUrl] = React.useState('');

  const share = async () => {
    const text = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content;
    try {
      await navigator.share({ title: document.title, text, url: window.location.href });
    } catch {}
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const showQr = () => {
    setUrl(window.location.href);
    setQrOpen(true);
  };

  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <Button variant="ghost" size="icon-lg" aria-label={copied ? labels.copied : labels.share} title={copied ? labels.copied : labels.share} className={className}>
            {copied ? <CheckIcon className="size-5" /> : <ShareIcon className="size-5" />}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={4}
            className="z-50 min-w-44 rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
          >
            {canShare && (
              <DropdownMenu.Item className={itemClass} onSelect={share}>
                <ShareIcon />
                {labels.shareVia}
              </DropdownMenu.Item>
            )}
            <DropdownMenu.Item className={itemClass} onSelect={copy}>
              <LinkIcon />
              {labels.copyLink}
            </DropdownMenu.Item>
            <DropdownMenu.Item className={itemClass} onSelect={showQr}>
              <QrCodeIcon />
              {labels.qrCode}
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <span aria-live="polite" className="sr-only">
        {copied ? labels.copied : ''}
      </span>
      <QrDialog open={qrOpen} onOpenChange={setQrOpen} url={url} labels={labels.qr} />
    </>
  );
}
