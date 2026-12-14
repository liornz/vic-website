'use client';

/**
 * next/image loader for pre-resized WebP files made by scripts/build-images.mjs, so images are
 * served as plain static files instead of through Vercel's paid Image Optimization.
 * Widths must be in image-sizes.json (next.config passes them to next/image).
 */
type LoaderProps = { src: string; width: number; quality?: number };

/** Paths build-images.mjs pre-resizes: /images/... and /videos/... (video posters). */
export const RESIZED = /^\/(images|videos)\//;

/** URL of the pre-resized copy of a /images/... or /videos/... file at the given width. */
export const resizedSrc = (src: string, width: number) =>
  encodeURI(`/_img${decodeURI(src).replace(/\.[^./]+$/, '')}-${width}.webp`);

export default function imageLoader({ src, width }: LoaderProps) {
  if (RESIZED.test(src)) return resizedSrc(src, width);
  // Anything else (bundled imports such as the logo) is served as is; the query only keeps
  // each srcset entry distinct.
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
