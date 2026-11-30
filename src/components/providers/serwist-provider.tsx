'use client';

import { SerwistProvider as BaseSerwistProvider } from '@serwist/next/react';

// sw.js is a classic (IIFE) bundle. Serwist's default `type: 'module'` registration is fetched
// without cookies, so Vercel's preview protection redirects it and registration fails.
const swOptions = { type: 'classic' } as const;

export function SerwistProvider({ children }: { children: React.ReactNode }) {
  return (
    <BaseSerwistProvider swUrl="/sw.js" disable={process.env.NODE_ENV === 'development'} options={swOptions}>
      {children}
    </BaseSerwistProvider>
  );
}
