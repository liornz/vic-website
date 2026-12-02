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
