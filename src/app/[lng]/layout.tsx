import { SpeedInsights } from '@vercel/speed-insights/next';
import { dir } from 'i18next';
import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { languages } from '../i18n/settings';
import './globals.css';

export async function generateStaticParams() {
    return languages.map((lng) => ({ lng }));
}

import Footer from '@/components/footer/footer';
import SiteHeader from '@/components/layout/site-header';
import CookiesProviderWrapper from '@/components/providers/cookies-provider';
import { SerwistProvider } from '@/components/providers/serwist-provider';
import { getAllCategoriesData } from '@/utils/data-utils';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../../../styles/globals.scss';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const cormorant = Cormorant_Garamond({
    subsets: ['latin'],
    weight: ['400', '500', '600'],
    style: ['normal', 'italic'],
    variable: '--font-cormorant',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'Victor Alaluf - Artist Portfolio',
    description: 'Artwork Portfolio of Victor Alaluf - A Conceptual Artist in the flieds of Installation, Sculpture and Drawing',
    verification: {
        google: 'g9rOuYhxp85PFoEn6Ib1IRk6ogMouW5ZlU5tk-djwhE',
    },
    formatDetection: {
        telephone: false,
    },
    manifest: '/manifest.json',
};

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
    return (
        <html lang={lng} dir={dir(lng)} className={`${inter.variable} ${cormorant.variable}`}>
            <body className="flex min-h-dvh flex-col">
                <SerwistProvider>
                <CookiesProviderWrapper>
                    <SiteHeader lng={lng} categories={navCategories} />
                    <main className="relative flex-1 pt-(--header-height)">{children}</main>
                    <Footer lng={lng} />
                    <ToastContainer />
                </CookiesProviderWrapper>
                </SerwistProvider>
                <SpeedInsights />
            </body>
        </html>
    );
}
