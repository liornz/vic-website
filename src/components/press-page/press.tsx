import Link from 'next/link';
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import { localeHref } from '@/lib/utils';
import { formatPressDate, pressGroups, type PressArticle, type PressExhibition } from './press-data';

type Props = { lng: string };

const labelClass = 'text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase';

export default async function Press({ lng }: Props) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'press');

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 pb-24 sm:px-6 lg:px-8 lg:pt-16">
      <header className="mb-12 max-w-2xl lg:mb-16">
        <h1 className="m-0 font-serif text-5xl font-medium tracking-tight sm:text-6xl">{t('title')}</h1>
        <p className="mt-4 mb-0 text-base leading-relaxed text-muted-foreground sm:text-lg">{t('intro')}</p>
      </header>

      <div className="lg:grid lg:grid-cols-[10rem_1fr] lg:gap-12">
        <nav aria-label={t('groups-nav')} className="mb-10 lg:mb-0">
          <ul className="m-0 flex list-none gap-5 p-0 lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:flex-col lg:gap-3">
            {pressGroups.map(({ id }) => (
              <li key={id}>
                <a href={`#${id}`} className={`${labelClass} transition-colors hover:text-foreground`}>
                  {t(`group-${id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-16">
          {pressGroups.map((group) => (
            <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="scroll-mt-8">
              <h2 id={`${group.id}-heading`} className={`m-0 mb-6 flex items-center gap-4 ${labelClass}`}>
                {t(`group-${group.id}`)}
                <span aria-hidden className="h-px flex-1 bg-border" />
              </h2>
              <div className="space-y-6">
                {group.exhibitions.map((ex, i) => (
                  <Exhibition key={i} lng={lng} exhibition={ex} fallbackTitle={t('other')} newTab={t('new-tab')} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function Exhibition({
  lng,
  exhibition,
  fallbackTitle,
  newTab,
}: {
  lng: string;
  exhibition: PressExhibition;
  fallbackTitle: string;
  newTab: string;
}) {
  const meta = [
    exhibition.venue,
    exhibition.place,
    exhibition.date && formatPressDate(lng, exhibition.date),
  ].filter(Boolean);

  return (
    <article className="overflow-hidden rounded-lg border bg-card">
      <header className="px-5 pt-5 pb-4 sm:px-6">
        <h3 className="m-0 font-serif text-2xl leading-tight font-medium">{exhibition.title ?? fallbackTitle}</h3>
        {meta.length > 0 && <p className="mt-1 mb-0 text-sm text-muted-foreground">{meta.join(' · ')}</p>}
      </header>
      <ul className="m-0 list-none divide-y border-t p-0">
        {exhibition.articles.map((article) => (
          <li key={`${article.outlet}-${article.date}`}>
            <ArticleRow lng={lng} article={article} newTab={newTab} />
          </li>
        ))}
      </ul>
    </article>
  );
}

const rowClass =
  'group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:px-6';

function ArticleRow({ lng, article, newTab }: { lng: string; article: PressArticle; newTab: string }) {
  const content = (
    <>
      <span className="min-w-0 flex-1 font-medium">{article.outlet}</span>
      <time dateTime={article.date} className="shrink-0 text-sm text-muted-foreground tabular-nums">
        {formatPressDate(lng, article.date)}
      </time>
      {article.kind === 'external' ? (
        <ArrowUpRightIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
        />
      ) : (
        <ArrowRightIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-brand"
        />
      )}
    </>
  );

  if (article.kind === 'internal') {
    return (
      <Link href={localeHref(lng, `/press/${article.slug}`)} className={rowClass}>
        {content}
      </Link>
    );
  }

  return (
    <a href={article.href} target="_blank" rel="noreferrer" className={rowClass}>
      {content}
      <span className="sr-only"> ({newTab})</span>
    </a>
  );
}
