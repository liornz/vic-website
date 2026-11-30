// @ts-check
import { randomUUID } from 'node:crypto';
import { serwist } from '@serwist/next/config';

// Changes every deploy so the offline pages are re-fetched when content changes.
const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? randomUUID();

export default serwist({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  precachePrerendered: false,
  globPatterns: [
    '.next/static/**/*.{js,css,ico,png,svg,webp,woff2}',
    'public/images/icons/**/*',
    'public/images/logo/**/*',
  ],
  // Listed explicitly: on Vercel the prerendered HTML isn't at .next/server/app/**, so a glob misses it.
  additionalPrecacheEntries: [
    { url: '/en/offline', revision },
    { url: '/es/offline', revision },
  ],
});
