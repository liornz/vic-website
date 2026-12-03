import { Metadata } from 'next';
import path from 'node:path';
import fs from 'node:fs/promises';
import { getPlaiceholder } from 'plaiceholder';
import { useTranslation } from '@/app/i18n';
import ArtCard, { ArtGrid } from '@/components/works/art-card';
import { getAllCategoriesData, getArtworksPerCategory } from '@/utils/data-utils';
import { localeHref, pageAlternates } from '@/lib/utils';

interface Props {
  params: Promise<{ lng: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'works');
  return {
    title: `Victor Alaluf Art - ${t('title')}`,
    description: t('intro'),
    alternates: pageAlternates(lng, '/works'),
  };
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default async function WorksPage({ params }: Props) {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'works');
  const categories = getAllCategoriesData(lng);

  const tiles = await Promise.all(
    categories.map(async (category) => {
      const src = `/images/categories/${category.slug}/${category.image}`;
      const { base64, metadata } = await getPlaiceholder(await fs.readFile(path.join('./public', src)));
      return {
        category,
        count: getArtworksPerCategory(category.slug, lng).length,
        image: { src, blurDataURL: base64, width: metadata.width, height: metadata.height },
      };
    })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6 lg:px-8 lg:pt-16">
      <header className="mb-10 max-w-2xl lg:mb-14">
        <h1 className="m-0 font-serif text-5xl leading-none font-medium sm:text-6xl">{t('title')}</h1>
        <p className="mt-4 mb-0 text-lg text-pretty text-muted-foreground">{t('intro')}</p>
      </header>
      <ArtGrid className="lg:grid-cols-2">
        {tiles.map(({ category, count, image }, i) => (
          <ArtCard
            key={category.slug}
            variant="category"
            href={localeHref(lng, `/works/${category.slug}`)}
            image={image}
            title={capitalize(category.name)}
            eyebrow={t('count', { count })}
            priority={i < 2}
          />
        ))}
      </ArtGrid>
    </div>
  );
}
