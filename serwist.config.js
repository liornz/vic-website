// @ts-check
import { serwist } from '@serwist/next/config';

export default serwist({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  precachePrerendered: false,
  globPatterns: [
    '.next/static/**/*.{js,css,ico,png,svg,webp,woff2}',
    '.next/server/app/{en,es}/offline.html',
    'public/images/icons/**/*',
    'public/images/logo/**/*',
  ],
});
