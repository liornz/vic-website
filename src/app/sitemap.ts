import type { MetadataRoute } from 'next';
import { languages } from '@/app/i18n/settings';
import { getCategoryFileNames, getFileData, getFileNamesPerCategory } from '@/utils/data-utils';

const BASE_URL = 'https://www.victoralaluf.com';

const stripMd = (f: string) => f.replace(/\.md$/, '');
const stripExt = (f: string) => f.replace(/\.(jpe?g|png|jfif)$/i, '');

/** One entry per page, with its EN/ES alternates. Paths are without the language prefix. */
function entry(path: string, priority: number): MetadataRoute.Sitemap[number] {
  const url = (lng: string) => `${BASE_URL}/${lng}${path}`;
  return {
    url: url('en'),
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority,
    alternates: { languages: Object.fromEntries(languages.map((l) => [l, url(l)])) },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: [string, number][] = [
    ['', 1],
    ['/works', 0.9],
    ['/press', 0.6],
    ['/contact', 0.5],
  ];

  for (const category of getCategoryFileNames('en').map(stripMd)) {
    paths.push([`/works/${category}`, 0.8]);
    for (const slug of getFileNamesPerCategory(category, 'en').map(stripMd)) {
      // An artwork page is addressed by one of its images; list it once, by its first image.
      const first = getFileData(category, 'en', slug).images?.split('/').find(Boolean);
      if (first) paths.push([`/works/${category}/${slug}/${stripExt(first)}`, 0.7]);
    }
  }

  // Every page exists in both languages: emit each language's URL with the alternates.
  return paths.flatMap(([path, priority]) =>
    languages.map((lng) => ({ ...entry(path, priority), url: `${BASE_URL}/${lng}${path}` })),
  );
}
