import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Prefix an app path with the locale, e.g. localeHref('es', '/works') → '/es/works'. */
export function localeHref(lng: string, path: string) {
  return path === '/' ? `/${lng}` : `/${lng}${path}`;
}

/** Same page in another locale: /en/works/x → /es/works/x. */
export function switchLocalePath(pathname: string, from: string, to: string) {
  if (pathname === `/${from}`) return `/${to}`;
  if (pathname.startsWith(`/${from}/`)) return `/${to}${pathname.slice(from.length + 1)}`;
  return `/${to}${pathname}`;
}

export const SITE_URL = 'https://www.victoralaluf.com';

/** Image file name → URL segment: 'foo-1.jpg' → 'foo-1'. */
export const stripExt = (file: string) => file.replace(/\.(jpe?g|png|jfif)$/i, '');

/** Metadata `alternates` for a page: canonical in its own language + EN/ES pair. Relative to metadataBase. */
export function pageAlternates(lng: string, path: string) {
  return {
    canonical: localeHref(lng, path),
    languages: { en: localeHref('en', path), es: localeHref('es', path) },
  };
}
