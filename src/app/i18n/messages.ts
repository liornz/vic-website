import { fallbackLng, languages } from './settings';
import type { Messages } from './t';

/** Load one namespace's strings on the server to pass to client components. */
export async function getMessages(lng: string, ns: string): Promise<Messages> {
  const lang = languages.includes(lng) ? lng : fallbackLng;
  return (await import(`./locales/${lang}/${ns}.json`)).default;
}
