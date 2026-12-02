'use client';

import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import type { GalleryImage } from './artwork-gallery';

// Must match next.config images.deviceSizes (Next defaults) or /_next/image rejects the width.
const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const optimized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

export type LightboxLabels = {
  previous: string;
  next: string;
  close: string;
  zoomIn: string;
  zoomOut: string;
  gallery: string;
  slide: string;
};

type Props = {
  images: GalleryImage[];
  alt: string;
  open: boolean;
  index: number;
  onClose: () => void;
  onView: (index: number) => void;
  labels: LightboxLabels;
};

export default function ArtworkLightbox({ images, alt, open, index, onClose, onView, labels }: Props) {
  const single = images.length < 2;
  const slides = images.map((img) => ({
    // Original file as the largest source so deep zoom shows full detail.
    src: img.src,
    width: img.width,
    height: img.height,
    alt,
    srcSet: [
      ...DEVICE_SIZES.filter((w) => w < img.width).map((w) => ({
        src: optimized(img.src, w),
        width: w,
        height: Math.round((img.height * w) / img.width),
      })),
      { src: img.src, width: img.width, height: img.height },
    ],
  }));

  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={slides}
      plugins={single ? [Zoom] : [Zoom, Counter]}
      on={{ view: ({ index: i }) => onView(i) }}
      carousel={{ finite: single, padding: 0 }}
      // Max zoom = source px × ratio ÷ on-screen px, so ratio 4 guarantees ≥4× (more on phones).
      zoom={{ maxZoomPixelRatio: 4, scrollToZoom: true }}
      controller={{ closeOnBackdropClick: true, closeOnPullDown: true }}
      render={single ? { buttonPrev: () => null, buttonNext: () => null } : undefined}
      counter={{ separator: ' / ' }}
      styles={{ container: { backgroundColor: 'rgb(10 10 10)' } }}
      labels={{
        Previous: labels.previous,
        Next: labels.next,
        Close: labels.close,
        'Zoom in': labels.zoomIn,
        'Zoom out': labels.zoomOut,
        Lightbox: labels.gallery,
        'Photo gallery': labels.gallery,
        '{index} of {total}': labels.slide,
      }}
    />
  );
}
