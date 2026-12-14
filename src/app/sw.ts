import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from 'serwist';
import {
  CacheableResponsePlugin,
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  RangeRequestsPlugin,
  Serwist,
  StaleWhileRevalidate,
} from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const DAY = 24 * 60 * 60;

// Next responses carry `Vary: rsc, next-router-*`; without ignoreVary, expiry's
// cache.delete(url) matches nothing and expired entries stay in the cache forever.
const expiration = (maxEntries: number, maxAgeSeconds: number) =>
  new ExpirationPlugin({ maxEntries, maxAgeSeconds, matchOptions: { ignoreVary: true } });

// Media is requested in byte ranges (206), which caches can't store. Fetch the whole file
// instead so it gets cached (200); RangeRequestsPlugin then serves ranges from the cache.
const mediaPlugins = (maxEntries: number) => [
  { requestWillFetch: async ({ request }: { request: Request }) => new Request(request.url, { credentials: request.credentials }) },
  new CacheableResponsePlugin({ statuses: [200] }),
  new RangeRequestsPlugin(),
  expiration(maxEntries, DAY),
];

// Ported from the former next-pwa `cache.js` runtime caching rules.
const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: /^https:\/\/fonts\.(?:gstatic)\.com\/.*/i,
    handler: new CacheFirst({ cacheName: 'google-fonts-webfonts', plugins: [expiration(4, 365 * DAY)] }),
  },
  {
    matcher: /^https:\/\/fonts\.(?:googleapis)\.com\/.*/i,
    handler: new StaleWhileRevalidate({ cacheName: 'google-fonts-stylesheets', plugins: [expiration(4, 7 * DAY)] }),
  },
  {
    matcher: /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
    handler: new StaleWhileRevalidate({ cacheName: 'static-font-assets', plugins: [expiration(4, 7 * DAY)] }),
  },
  {
    matcher: /\.(?:jpg|jpeg|gif|png|svg|ico|webp|avif)$/i,
    handler: new StaleWhileRevalidate({ cacheName: 'static-image-assets', plugins: [expiration(64, DAY)] }),
  },
  {
    matcher: /\/_next\/image\?url=.+$/i,
    handler: new StaleWhileRevalidate({ cacheName: 'next-image', plugins: [expiration(64, DAY)] }),
  },
  {
    matcher: /\.(?:mp3|wav|ogg)$/i,
    handler: new CacheFirst({
      cacheName: 'static-audio-assets',
      plugins: mediaPlugins(32),
    }),
  },
  {
    matcher: /\.(?:mp4)$/i,
    handler: new CacheFirst({
      cacheName: 'static-video-assets',
      plugins: mediaPlugins(32),
    }),
  },
  {
    matcher: /\.(?:js)$/i,
    handler: new StaleWhileRevalidate({ cacheName: 'static-js-assets', plugins: [expiration(32, DAY)] }),
  },
  {
    matcher: /\.(?:css|less|scss)$/i,
    handler: new StaleWhileRevalidate({ cacheName: 'static-style-assets', plugins: [expiration(32, DAY)] }),
  },
  {
    matcher: /\.(?:json|xml|csv)$/i,
    handler: new NetworkFirst({ cacheName: 'static-data-assets', plugins: [expiration(32, DAY)] }),
  },
  {
    matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/api/'),
    method: 'GET',
    handler: new NetworkFirst({ cacheName: 'apis', networkTimeoutSeconds: 10, plugins: [expiration(16, DAY)] }),
  },
  {
    // HTML documents get their own cache so RSC prefetches (in `others`) can't evict them.
    matcher: ({ request, sameOrigin }) => sameOrigin && request.destination === 'document',
    handler: new NetworkFirst({ cacheName: 'pages', networkTimeoutSeconds: 10, plugins: [expiration(32, DAY)] }),
  },
  {
    matcher: ({ url, sameOrigin }) => sameOrigin && !url.pathname.startsWith('/api/'),
    handler: new NetworkFirst({ cacheName: 'others', networkTimeoutSeconds: 10, plugins: [expiration(32, DAY)] }),
  },
  {
    matcher: ({ sameOrigin }) => !sameOrigin,
    handler: new NetworkFirst({ cacheName: 'cross-origin', networkTimeoutSeconds: 10, plugins: [expiration(32, 60 * 60)] }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: '/es/offline',
        matcher: ({ request }) => request.destination === 'document' && /^\/es(\/|$)/.test(new URL(request.url).pathname),
      },
      {
        url: '/en/offline',
        matcher: ({ request }) => request.destination === 'document',
      },
    ],
  },
});

serwist.addEventListeners();
