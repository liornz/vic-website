'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { RotateCcwIcon } from 'lucide-react';
import en from '../i18n/locales/en/error.json';
import es from '../i18n/locales/es/error.json';
import { Button } from '@/components/ui/button';
import StatusMessage from '@/components/layout/status-message';

// Same approach as not-found.tsx: texts imported directly, language read from the URL.
const texts: Record<string, typeof en> = { en, es };

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const segment = usePathname()?.split('/')[1] ?? '';
  const t = texts[segment] ?? en;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusMessage title={t.title}>
      <Button size="lg" onClick={() => reset()}>
        <RotateCcwIcon />
        {t.tryAgain}
      </Button>
    </StatusMessage>
  );
}
