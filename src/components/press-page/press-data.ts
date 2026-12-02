import { embedSlug, pressEmbeds, pressImages } from './press-items';

/** ISO-like partial date: 'YYYY', 'YYYY-MM' or 'YYYY-MM-DD'. Formatted per locale at render time. */
export type PressDate = `${number}` | `${number}-${string}`;

export type PressArticle = {
  outlet: string;
  date: PressDate;
} & (
  | { kind: 'internal'; slug: string } // our /press/[slug] viewer (must be in the press-items allowlist)
  | { kind: 'external'; href: string } // opens in a new tab
);

export type PressExhibition = {
  /** Proper name, kept in its original language. Omit for uncategorised coverage. */
  title?: string;
  venue?: string;
  place?: string;
  date?: PressDate;
  articles: PressArticle[];
};

export type PressGroupId = 'de' | 'en' | 'es';

export type PressGroup = {
  id: PressGroupId;
  exhibitions: PressExhibition[];
};

const embed = (key: keyof typeof pressEmbeds) => embedSlug(pressEmbeds[key]);
const image = (key: keyof typeof pressImages) => pressImages[key];

export const pressGroups: PressGroup[] = [
  {
    id: 'de',
    exhibitions: [
      {
        title: 'Vanitas',
        venue: 'Bernheimer Contemporary',
        place: 'München',
        date: '2014-09',
        articles: [
          { outlet: 'München Architektur Online Magazin', date: '2014-09', kind: 'internal', slug: embed('muenchenArchitektur') },
          { outlet: 'Art Investor Magazin', date: '2014-09', kind: 'external', href: '/articles/ArtInvestor_12_14.pdf' },
          { outlet: 'Münchner Abendzeitung', date: '2014-09', kind: 'internal', slug: image('abendzeitung') },
          { outlet: 'Frankfurter Allgemeine Zeitung', date: '2014-09-12', kind: 'internal', slug: embed('faz') },
          {
            outlet: 'Die Welt',
            date: '2014-09-13',
            kind: 'external',
            href: 'https://www.welt.de/print/die_welt/kultur/article132206370/Muenchner-Materialismus.html',
          },
          {
            outlet: 'Handelsblatt',
            date: '2014-09-15',
            kind: 'external',
            href: 'https://www.handelsblatt.com/arts_und_style/kunstmarkt/galerienrundgang-muenchen-kreative-demonstranten/10704832-all.html',
          },
          { outlet: 'MUCBOOK', date: '2014-09-15', kind: 'internal', slug: embed('mucbook') },
          {
            outlet: 'tabularasa – Zeitung für Gesellschaft & Kultur',
            date: '2014-09-24',
            kind: 'external',
            href: 'https://www.tabularasamagazin.de/vanitas-contemporary-art-in-der-galerie-bernheimer/',
          },
          { outlet: 'Exklusiv München', date: '2014-12-13', kind: 'internal', slug: embed('exklusivMuenchen') },
        ],
      },
      {
        title: 'Who Cares',
        venue: 'Bernheimer Contemporary',
        place: 'Berlin',
        date: '2015-07',
        articles: [
          { outlet: 'EXBERLINER', date: '2015-07', kind: 'internal', slug: embed('exberliner') },
          {
            outlet: 'gallerytalk.net',
            date: '2015-11-26',
            kind: 'external',
            href: 'https://www.gallerytalk.net/die-metamorphose-des-victor-alaluf/',
          },
        ],
      },
      {
        title: 'Jüdisches Museum Berlin',
        articles: [
          {
            outlet: 'BILANZ',
            date: '2014-08-20',
            kind: 'external',
            href: 'https://www.handelszeitung.ch/panorama/kunstautomat-auf-knopfdruck-kunst',
          },
          {
            outlet: 'Barfuß im Dunkeln',
            date: '2015-03-01',
            kind: 'external',
            href: 'https://www.jmberlin.de/blog/2015/03/barfuss-im-dunkeln/',
          },
        ],
      },
    ],
  },
  {
    id: 'en',
    exhibitions: [
      {
        title: 'Vanitas',
        venue: 'Bernheimer Contemporary',
        place: 'München',
        date: '2014-09',
        articles: [
          { outlet: 'The fluctibus magazine', date: '2014-09-11', kind: 'internal', slug: embed('fluctibus') },
          { outlet: 'Watch Fine Arts London', date: '2014-09-14', kind: 'internal', slug: embed('watchFineArts') },
          { outlet: 'The Art Newspaper', date: '2014-11', kind: 'internal', slug: image('artNews') },
        ],
      },
      {
        title: 'Who Cares',
        venue: 'Bernheimer Contemporary',
        place: 'Berlin',
        date: '2015-07',
        articles: [{ outlet: 'Mystylery', date: '2015-07-23', kind: 'internal', slug: embed('mystylery') }],
      },
      {
        title: 'The Taste of Addiction',
        venue: 'Bernheimer Contemporary',
        place: 'Berlin',
        date: '2015-07',
        articles: [
          {
            outlet: 'Lodown Magazine',
            date: '2015-11-03',
            kind: 'external',
            href: 'http://lodownmagazine.com/pulse/taste-addiction',
          },
        ],
      },
      {
        title: 'Jüdisches Museum Berlin',
        articles: [
          {
            outlet: 'Barefoot in the Dark',
            date: '2015-03-01',
            kind: 'external',
            href: 'https://www.jmberlin.de/blog-en/2015/03/barefoot-in-the-dark/',
          },
        ],
      },
    ],
  },
  {
    id: 'es',
    exhibitions: [
      {
        title: 'Descalzo en la Oscuridad',
        venue: 'Museo Juan Yaparí',
        place: 'Posadas, Misiones, Argentina',
        date: '2013-03',
        articles: [
          {
            outlet: 'El Territorio',
            date: '2013-03-10',
            kind: 'external',
            href: 'https://cdn.elterritorio.com.ar/notaimpresa.aspx?c=7919885976373638',
          },
          { outlet: 'Primera Edición', date: '2013-03-14', kind: 'internal', slug: embed('primeraEdicion') },
          {
            outlet: 'El Territorio',
            date: '2013-03-16',
            kind: 'external',
            href: 'https://cdn.elterritorio.com.ar/notaimpresa.aspx?c=1107315940974202',
          },
        ],
      },
      {
        articles: [
          {
            outlet: 'El Territorio',
            date: '2012-03-07',
            kind: 'external',
            href: 'https://cdn.elterritorio.com.ar/notaimpresa.aspx?c=5040768954416006',
          },
        ],
      },
    ],
  },
];

/** Locale-aware display of a partial date, e.g. ('es', '2014-09-12') → '12 sept 2014'. */
export function formatPressDate(lng: string, date: PressDate) {
  const [y, m, d] = date.split('-').map(Number);
  const value = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return new Intl.DateTimeFormat(lng, {
    timeZone: 'UTC',
    year: 'numeric',
    month: m ? (d ? 'short' : 'long') : undefined,
    day: d ? 'numeric' : undefined,
  }).format(value);
}
