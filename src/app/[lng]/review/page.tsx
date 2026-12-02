// REVIEW ONLY: index of artwork text changes. Delete with data/review and components/review.
import Link from 'next/link';
import { getFileData } from '@/utils/data-utils';
import { getReviewEntries } from '@/components/review/review-text';

export const metadata = { title: 'Text review', robots: { index: false } };

export default async function ReviewIndex({ params }: { params: Promise<{ lng: string }> }) {
  const { lng } = await params;
  const rows = Object.entries(getReviewEntries())
    .filter(([k]) => k.startsWith(`${lng}/`))
    .map(([k, e]) => {
      const [, category, slug] = k.split('/');
      const d = getFileData(category, lng, slug);
      const img = d.images.split('/')[0].replace(/\.(jpe?g|png|jfif)$/i, '');
      return { category, slug, title: d.title, href: `/${lng}/works/${category}/${slug}/${img}`, ...e };
    })
    .sort((a, b) => a.status.localeCompare(b.status) || a.category.localeCompare(b.category));

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="mb-2 font-serif text-3xl">Artwork text review ({lng.toUpperCase()})</h1>
      <p className="mb-8 text-sm opacity-70">
        {rows.length} pages · other language: <Link className="underline" href={`/${lng === 'en' ? 'es' : 'en'}/review`}>{lng === 'en' ? 'ES' : 'EN'}</Link>
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left opacity-70">
            <th className="py-2">Status</th>
            <th>Category</th>
            <th>Work</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.href} className="border-b align-top">
              <td className="py-2 pr-3 font-semibold">{r.status}</td>
              <td className="pr-3">{r.category}</td>
              <td className="pr-3">
                <Link className="underline" href={r.href}>{r.title}</Link>
              </td>
              <td className="opacity-80">{[r.note, r.meta && `Details: ${r.meta}`].filter(Boolean).join(' ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
