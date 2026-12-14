import { Metadata } from 'next';
import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import path from 'node:path';
import fs from 'node:fs/promises';
import { getPlaiceholder } from 'plaiceholder';
import { ChevronRightIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import ArtCard, { ArtGrid } from '@/components/works/art-card';
import {
  categoryExists,
  getArtworksPerCategory,
  getCategoryFileData,
  getCategoryFileNames,
} from '@/utils/data-utils';
import { localeHref, pageAlternates, stripExt } from '@/lib/utils';
import { JsonLd, PERSON_ID, abs, breadcrumbs } from '@/lib/json-ld';

interface Props {
  params: Promise<{ lng: string; category: string }>;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, lng } = await params;
  if (!categoryExists(category, lng)) notFound();
  const { name } = getCategoryFileData(category, lng);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'works');
  return {
    title: capitalize(name),
    description: `${capitalize(name)} - Victor Alaluf. ${t('intro')}`,
    openGraph: { images: [`/images/categories/${category}/${category}-top.jpg`] },
    alternates: pageAlternates(lng, `/works/${category}`),
  };
}

export default async function CategoryPage({ params }: Props) {
  const { lng, category } = await params;
  if (!categoryExists(category, lng)) notFound();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'works');
  const categoryData = getCategoryFileData(category, lng);
  const artworks = getArtworksPerCategory(category, lng);

  const heroSrc = `/images/categories/${category}/${category}-top.jpg`;
  const hero = await getPlaiceholder(await fs.readFile(path.join('./public', heroSrc)));

  const cards = await Promise.all(
    artworks.map(async (artwork) => {
      const src = `/images/works/${artwork.categorySlug}/${artwork.slug}/${artwork.mainImage}`;
      const { base64, metadata } = await getPlaiceholder(await fs.readFile(path.join('./public', src)));
      return { artwork, image: { src, blurDataURL: base64, width: metadata.width, height: metadata.height } };
    })
  );

  const name = capitalize(categoryData.name);
  const pageUrl = abs(localeHref(lng, `/works/${category}`));
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': pageUrl,
        url: pageUrl,
        name: `${name} – Victor Alaluf`,
        inLanguage: lng,
        author: { '@id': PERSON_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: artworks.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: abs(localeHref(lng, `/works/${a.categorySlug}/${a.slug}/${stripExt(a.images.split('/')[0])}`)),
            name: a.title,
          })),
        },
      },
      breadcrumbs(lng, [
        [t('title'), '/works'],
        [name, `/works/${category}`],
      ]),
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <section className="relative -mt-(--header-height) h-[55svh] min-h-80 overflow-hidden bg-neutral-900 md:h-[62svh]">
        <Picture
          src={heroSrc}
          alt=""
          fill
          sizes="100vw"
          placeholder="blur"
          blurDataURL={hero.base64}
          preload
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-black/40" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
          <nav aria-label="Breadcrumb">
            <ol className="m-0 flex list-none items-center gap-1.5 p-0 text-xs font-medium tracking-[0.16em] text-white/75 uppercase">
              <li>
                <Link href={localeHref(lng, '/works')} className="transition-colors hover:text-white">
                  {t('title')}
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRightIcon className="size-3.5" />
              </li>
              <li aria-current="page" className="text-white">
                {name}
              </li>
            </ol>
          </nav>
          <h1 className="mt-3 mb-0 font-serif text-5xl leading-none font-medium text-white sm:text-7xl">
            {name}
          </h1>
          <p className="mt-3 mb-0 text-sm tracking-[0.16em] text-white/80 uppercase">
            {t('count', { count: artworks.length })}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8 lg:pt-16">
        <ArtGrid>
          {cards.map(({ artwork, image }, i) => (
            <ArtCard
              key={artwork.slug}
              href={localeHref(
                lng,
                `/works/${artwork.categorySlug}/${artwork.slug}/${stripExt(artwork.images.split('/')[0])}`
              )}
              image={image}
              title={artwork.title}
              meta={[artwork.materials, artwork.measurements]}
              priority={i < 3}
            />
          ))}
        </ArtGrid>
      </div>
    </>
  );
}

export async function generateStaticParams() {
  const slugs = getCategoryFileNames('en').map((fileName) => fileName.replace(/\.md$/, ''));
  return ['en', 'es'].flatMap((lng) => slugs.map((category) => ({ category, lng })));
}
