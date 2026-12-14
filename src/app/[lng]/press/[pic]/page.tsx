import type { Metadata } from 'next';
import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeftIcon, ArrowUpRightIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import { findPressItem } from '@/components/press-page/press-items';
import { localeHref } from '@/lib/utils';

interface Props {
  params: Promise<{ lng: string; pic: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng, pic } = await params;
  if (!findPressItem(pic)) notFound();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'press');
  return {
    title: `${t('article')} - ${pic}`,
    description: t('meta-description'),
    // Scanned clipping viewer: thin page, keep it out of the index (the press list page is indexed).
    robots: { index: false, follow: true },
  };
}

export default async function PressArticleViewer({ params }: Props) {
  const { lng, pic } = await params;
  const item = findPressItem(pic);
  if (!item) notFound();

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'press');
  const title = `${t('article')} - ${pic}`;

  return (
    <div>
      <div className="h-12 border-b bg-background">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href={localeHref(lng, '/press')}
            className="group inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
            {t('back')}
          </Link>
          {item.kind === 'embed' && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
            >
              {t('open-original')}
              <ArrowUpRightIcon aria-hidden className="size-4" />
              <span className="sr-only"> ({t('new-tab')})</span>
            </a>
          )}
        </div>
      </div>

      {item.kind === 'embed' ? (
        <iframe
          src={item.url}
          title={title}
          className="block h-[calc(100svh-var(--header-height)-3rem)] w-full border-0"
        />
      ) : (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <Picture src={item.src} alt={title} width={2000} height={1428} className="h-auto w-full" />
        </div>
      )}
    </div>
  );
}
