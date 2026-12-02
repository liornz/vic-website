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

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const cormorant = Cormorant_Garamond({
    subsets: ['latin'],
    weight: ['400', '500'],
    style: ['normal', 'italic'],
    variable: '--font-cormorant',
    display: 'swap',
});

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'common');
  return {
    metadataBase: new URL('https://www.victoralaluf.com'),
    title: t('siteTitle'),
    description: t('siteDescription'),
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
    return (
        <html lang={lng} dir={dir(lng)} className={`${inter.variable} ${cormorant.variable}`}>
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
                <SpeedInsights />
            </body>
        </html>
    );
}
