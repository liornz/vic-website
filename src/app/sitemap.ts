import type { MetadataRoute } from 'next';
import { languages } from '@/app/i18n/settings';
import { SITE_URL as BASE_URL, stripExt } from '@/lib/utils';
import { getCategoryFileNames, getFileData, getFileNamesPerCategory } from '@/utils/data-utils';


const stripMd = (f: string) => f.replace(/\.md$/, '');

/** One entry per page, with its EN/ES alternates. Paths are without the language prefix. */
function entry(path: string, priority: number, images: string[] = []): MetadataRoute.Sitemap[number] {
  const url = (lng: string) => `${BASE_URL}/${lng}${path}`;
  return {
    url: url('en'),
    changeFrequency: 'monthly',
    priority,
    // Image sitemap: lets Google Images find every photo of the work.
    ...(images.length && { images: images.map((src) => new URL(encodeURI(src), BASE_URL).href) }),
    alternates: { languages: Object.fromEntries(languages.map((l) => [l, url(l)])) },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: [string, number, string[]?][] = [
    ['', 1],
    ['/works', 0.9],
    ['/press', 0.6],
    ['/contact', 0.5],
  ];

  for (const category of getCategoryFileNames('en').map(stripMd)) {
    paths.push([`/works/${category}`, 0.8, [`/images/categories/${category}/${category}-top.jpg`]]);
    for (const slug of getFileNamesPerCategory(category, 'en').map(stripMd)) {
      // An artwork page is addressed by one of its images; list it once, by its first image.
      const images = getFileData(category, 'en', slug).images?.split('/').filter(Boolean) ?? [];
      if (images.length)
        paths.push([
          `/works/${category}/${slug}/${stripExt(images[0])}`,
          0.7,
          images.map((img) => `/images/works/${category}/${slug}/${img}`),
        ]);
    }
  }

  // Every page exists in both languages: emit each language's URL with the alternates.
  return paths.flatMap(([path, priority, images]) =>
    languages.map((lng) => ({ ...entry(path, priority, images), url: `${BASE_URL}/${lng}${path}` })),
  );
}
