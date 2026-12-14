import { SpeedInsights } from '@vercel/speed-insights/next';
import { dir } from 'i18next';
import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { getMessages } from '@/app/i18n/messages';
import { useTranslation } from '../i18n';
import { languages } from '../i18n/settings';
import './globals.css';

export async function generateStaticParams() {
    return languages.map((lng) => ({ lng }));
}

import Footer from '@/components/footer/footer';
import SiteHeader from '@/components/layout/site-header';
import { SerwistProvider } from '@/components/providers/serwist-provider';
import { getAllCategoriesData } from '@/utils/data-utils';
import { Toaster } from '@/components/ui/sonner';
import { JsonLd, PERSON_ID, WEBSITE_ID, abs } from '@/lib/json-ld';
import { SITE_URL } from '@/lib/utils';
import { socialLinks } from '@/components/layout/social-links';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const cormorant = Cormorant_Garamond({
    subsets: ['latin'],
    weight: ['400', '500'],
    style: 'normal',
    variable: '--font-cormorant',
    display: 'swap',
});
// Italic only shows in the artwork subtitle: own family, not preloaded, so it doesn't compete
// with the page's main image on first load.
const cormorantItalic = Cormorant_Garamond({
    subsets: ['latin'],
    weight: ['400', '500'],
    style: 'italic',
    variable: '--font-cormorant-italic',
    display: 'swap',
    preload: false,
});

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'common');
  return {
    title: { default: t('siteTitle'), template: '%s | Victor Alaluf' },
    description: t('siteDescription'),
    openGraph: {
        siteName: 'Victor Alaluf',
        type: 'website',
        locale: lng === 'es' ? 'es_ES' : 'en_US',
        alternateLocale: lng === 'es' ? 'en_US' : 'es_ES',
    },
    twitter: { card: 'summary_large_image' },
    verification: {
        google: 'g9rOuYhxp85PFoEn6Ib1IRk6ogMouW5ZlU5tk-djwhE',
    },
    formatDetection: {
        telephone: false,
    },
    manifest: '/manifest.json',
  };
}

export const viewport: Viewport = {
    themeColor: '#faf9f7',
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
};

type RootLayoutProps = {
    children: React.ReactNode;
    params: Promise<{ lng: string }>;
};

export default async function RootLayout({ children, params }: RootLayoutProps) {
    const { lng } = await params;
    const categories = getAllCategoriesData(lng);
    const navCategories = categories.map(({ name, slug, image }) => ({ name, slug, image }));
    // Server-side i18n helper (async function), not a React hook despite its name.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { t } = await useTranslation(lng, 'nav');
    const common = await getMessages(lng, 'common');
    const siteLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': WEBSITE_ID,
                url: SITE_URL,
                name: 'Victor Alaluf',
                inLanguage: ['en', 'es'],
                publisher: { '@id': PERSON_ID },
            },
            {
                '@type': 'Person',
                '@id': PERSON_ID,
                name: 'Victor Alaluf',
                url: SITE_URL,
                image: abs('/opengraph-image.png'),
                jobTitle: common.jobTitle,
                description: common.siteDescription,
                alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Haifa' },
                award: [
                    'International Confederation of Art Critics – 6th Prize (2016)',
                    'Vidra Foundation Award in contemporary art (2007)',
                ],
                sameAs: socialLinks.map((l) => l.href),
            },
        ],
    };
    return (
        <html lang={lng} dir={dir(lng)} className={`${inter.variable} ${cormorant.variable} ${cormorantItalic.variable}`}>
            <body className="flex min-h-dvh flex-col">
                <SerwistProvider>
                    <a
                        href="#main"
                        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background focus:shadow-lg"
                    >
                        {t('skipToContent')}
                    </a>
                    <SiteHeader lng={lng} categories={navCategories} messages={await getMessages(lng, 'nav')} />
                    <main id="main" tabIndex={-1} className="relative flex-1 pt-(--header-height) focus:outline-none">{children}</main>
                    <Footer lng={lng} />
                    <Toaster />
                </SerwistProvider>
                <JsonLd data={siteLd} />
                <SpeedInsights />
            </body>
        </html>
    );
}
