'use client';

import * as React from 'react';

// No autoPlay attribute: playback starts from the effect so reduced-motion users see the poster.
export default function VideoOpening() {
  const ref = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return (
    <div className="bg-black">
      <video
        ref={ref}
        loop
        muted
        playsInline
        preload="metadata"
        poster="/videos/vic3-poster.jpg"
        aria-hidden
        className="block h-[70svh] w-full object-cover md:h-[85svh]"
      >
        <source src="/videos/vic3.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
