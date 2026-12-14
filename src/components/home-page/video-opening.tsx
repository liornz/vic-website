'use client';

import * as React from 'react';
import Picture from '@/components/ui/picture';

type NetworkInfo = { saveData?: boolean };

// The poster is a preloaded AVIF/WebP image (the page's main image), so it isn't slowed down by
// the video. The video (~2.5 MB) is only fetched after the page has loaded, and not at all with
// reduced motion or Data Saver; it fades in over the poster once it plays.
// No autoPlay attribute: playback starts from the effect.
export default function VideoOpening() {
  const ref = React.useRef<HTMLVideoElement>(null);
  const [load, setLoad] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    const net = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    if (net?.saveData) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (query.matches) return;

    let idle = 0;
    const start = () => {
      idle = window.requestIdleCallback?.(() => setLoad(true), { timeout: 2000 }) ?? window.setTimeout(() => setLoad(true), 0);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  React.useEffect(() => {
    const video = ref.current;
    if (!load || !video) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [load]);

  return (
    <div className="relative h-[70svh] overflow-hidden bg-black md:h-[85svh]">
      {/* 16:9 poster cropped to fill a 70/85svh box: on tall screens it's height that sets the
          width needed. Poster is 1920×1080 like the video, so when the video fades in Chrome
          doesn't count it as a new, larger LCP element. */}
      <Picture
        src="/videos/vic3-poster.jpg"
        alt=""
        fill
        sizes="(min-width: 768px) max(100vw, calc(85vh * 16 / 9)), max(100vw, calc(70vh * 16 / 9))"
        preload
        className="object-cover"
      />
      {load && (
        <video
          ref={ref}
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden
          onPlaying={() => setPlaying(true)}
          // 1px short of the poster: Chrome only takes a later paint as the new LCP if it's larger,
          // and sub-pixel rounding otherwise makes the video a few px² bigger than the poster.
          className={`absolute inset-x-0 top-0 h-[calc(100%-1px)] w-full object-cover transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
        >
          <source src="/videos/vic3.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
