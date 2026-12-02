'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeftIcon } from 'lucide-react';
import en from '../i18n/locales/en/error.json';
import es from '../i18n/locales/es/error.json';
import { Button } from '@/components/ui/button';
import StatusMessage from '@/components/layout/status-message';

// Texts imported directly (not via the async i18n loader) so the 404 renders in the
// server HTML without suspending. not-found gets no params: read the language from the URL.
const texts: Record<string, typeof en> = { en, es };

export default function NotFound() {
  const segment = usePathname()?.split('/')[1] ?? '';
  const lng = segment in texts ? segment : 'en';
  const t = texts[lng];
  return (
    <StatusMessage code="404" title={t.notFoundTitle} description={t.notFoundSub}>
      <Button asChild size="lg">
        <Link href={`/${lng}`}>
          <ArrowLeftIcon />
          {t.home}
        </Link>
      </Button>
    </StatusMessage>
  );
}
