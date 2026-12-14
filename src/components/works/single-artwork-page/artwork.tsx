'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';
import { createT, type Messages } from '@/app/i18n/t';
import { localeHref, stripExt } from '@/lib/utils';
import type { artwork } from '@/utils/types';
import ArtworkGallery, { type GalleryImage } from './artwork-gallery';

interface Props {
  artwork: artwork;
  images: GalleryImage[];
  initialIndex: number;
  categoryName: string;
  lng: string;
  /** 'common' namespace strings, loaded on the server. */
  messages: Messages;
  /** Breadcrumb label for the works index. */
  worksLabel: string;
  /** Artwork text, rendered on the server so react-markdown stays out of the client bundle. */
  body?: React.ReactNode;
}


const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Artwork({ artwork, images, initialIndex, categoryName, lng, messages, worksLabel, body }: Props) {
  const t = createT(messages);
  const [selected, setSelected] = React.useState(initialIndex);

  const imageFiles = artwork.images.split('/');
  const imageNames = artwork.imageNames ? artwork.imageNames.split('/') : [];
  const currentName = imageNames[selected];

  const handleSelect = (i: number) => {
    setSelected(i);
    // Keep the URL shareable without a server round trip per image.
    const path = localeHref(lng, `/works/${artwork.categorySlug}/${artwork.slug}/${stripExt(imageFiles[i])}`);
    // null, not history.state: Next's own state carries __NA, which makes its patched
    // replaceState skip the router sync, leaving usePathname (language switcher) stale.
    if (window.location.pathname !== path) window.history.replaceState(null, '', path);
  };

  const details = [
    { label: t('materials'), value: artwork.materials },
    { label: t('dimensions'), value: artwork.measurements },
    { label: t('year'), value: artwork.year },
  ].filter((d) => d.value);

  return (
    <article className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 lg:px-8 lg:pt-10">
      <header className="mb-6 lg:mb-8">
        <nav aria-label="Breadcrumb">
          <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            <li>
              <Link href={localeHref(lng, '/works')} className="transition-colors hover:text-foreground">
                {worksLabel}
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRightIcon className="size-3.5" />
            </li>
            <li>
              <Link
                href={localeHref(lng, `/works/${artwork.categorySlug}`)}
                className="transition-colors hover:text-foreground"
              >
                {capitalize(categoryName)}
              </Link>
            </li>
          </ol>
        </nav>
        <h1 className="mt-3 mb-0 font-serif text-4xl leading-tight font-medium text-balance sm:text-5xl">
          {artwork.title}
        </h1>
        {currentName && (
          <p className="mt-1 mb-0 font-serif-italic text-xl text-muted-foreground italic sm:text-2xl">{currentName}</p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12">
        <ArtworkGallery
          images={images}
          initialIndex={initialIndex}
          alt={`${artwork.title}${artwork.materials ? `, ${artwork.materials}` : ''}${artwork.year ? ` (${artwork.year})` : ''} – Victor Alaluf`}
          onSelect={handleSelect}
          labels={{
            previous: t('previous_image'),
            next: t('next_image'),
            close: t('close'),
            zoomIn: t('zoom_in'),
            zoomOut: t('zoom_out'),
            gallery: t('gallery'),
            slide: t('slide_label', { current: '{index}', total: '{total}' }),
            enlarge: t('enlarge_image'),
            thumbnails: t('thumbnails'),
            showImage: t('show_image', { index: '{index}' }),
          }}
        />

        {details.length > 0 && (
          <aside className="lg:pt-1">
            <dl className="m-0 divide-y border-y">
              {details.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[7rem_1fr] items-baseline gap-4 py-3.5 lg:grid-cols-1 lg:gap-1">
                  <dt className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">{label}</dt>
                  <dd className="m-0 text-[0.95rem]">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </div>

      {body && (
        <div className="mx-auto mt-14 max-w-[68ch] text-[1.05rem] leading-[1.75] text-pretty text-foreground/85 lg:mt-20 [&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-foreground [&_h3]:mt-10 [&_h3]:mb-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-foreground [&_p]:my-4">
          {body}
        </div>
      )}
    </article>
  );
}
