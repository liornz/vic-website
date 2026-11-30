import withPlaiceholder from '@plaiceholder/next';
import withSerwistInit from '@serwist/next';

const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? crypto.randomUUID();

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  // Only precache small static assets from /public; artwork images/videos use runtime caching.
  globPublicPatterns: ['images/icons/**/*', 'images/logo/**/*'],
  additionalPrecacheEntries: [
    { url: '/en/offline', revision },
    { url: '/es/offline', revision },
  ],
  disable: process.env.NODE_ENV === 'development',
});

/**
 * @type {import('next').NextConfig}
 */
const config = {};

export default withSerwist(withPlaiceholder(config));
