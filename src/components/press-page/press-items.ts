import { convertUrl } from '@/utils/url-utils';

// The only articles /press/[pic] will show. Anything else is a 404, so the page
// can't be used to frame arbitrary sites or probe for files.

// Scanned articles in public/images/press/<name>.jpg
export const pressImages = {
  abendzeitung: 'muenchner-abendzeitung',
  artNews: 'ARTNEWS-article',
} as const;

// External articles shown in an iframe (host + path, no scheme, no #fragment)
export const pressEmbeds = {
  muenchenArchitektur: 'www.muenchenarchitektur.com/beitrag/22099-vanitas',
  faz: 'www.faz.net/aktuell/feuilleton/kunst-und-architektur/open-art-2014-zieht-die-art-basel-nach-muenchen-13150324-p2.html',
  mucbook: 'www.mucbook.de/knochen-gold-und-ein-brot-aus-beton/',
  exklusivMuenchen: 'www.exklusiv-muenchen.de/news/isabel-bernheimer-interview-29173',
  exberliner: 'www.exberliner.com/whats-on/art/who-cares-exhibition/',
  watchFineArts: 'watchfineartslondon.wordpress.com/2014/09/14/berlinese-still-lifes-in-munich/',
  fluctibus: 'www.fluctibus.com/central/2014/09/11/vanitas/',
  mystylery: 'mystylery.com/en/blog/2015/07/23/isabel-bernheimers-exhibition-who-cares/',
  primeraEdicion: 'www.primeraedicion.com.ar/nota/105216/mi-muestra-habla-de-esa-oscuridad-en-la-que-nos-podemos-encontrar/',
} as const;

export const embedSlug = (url: string) => convertUrl(`external-${url}`);

const imageNames = new Set<string>(Object.values(pressImages));
const embedBySlug = new Map(Object.values(pressEmbeds).map((u) => [embedSlug(u), `https://${u}`]));

export type PressItem = { kind: 'image'; src: string } | { kind: 'embed'; url: string };

export const findPressItem = (slug: string): PressItem | undefined => {
  const url = embedBySlug.get(slug);
  if (url) return { kind: 'embed', url };
  if (imageNames.has(slug)) return { kind: 'image', src: `/images/press/${slug}.jpg` };
  return undefined;
};
