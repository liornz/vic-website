'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Picture from '@/components/ui/picture';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeftIcon, ChevronRightIcon, Maximize2Icon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LightboxLabels } from './artwork-lightbox';
import type { EdgeColors } from '@/lib/edge-colors';

// Lightbox JS + CSS only load the first time someone opens it.
const ArtworkLightbox = dynamic(() => import('./artwork-lightbox'), { ssr: false });

export type GalleryImage = {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  edges: EdgeColors;
};

// Paints only the empty bands beside the contained image in its edge colours. Band sizes use
// container units, so whichever axis has bars gets them and the other collapses to 0.
function barStyle({ width: w, height: h, edges }: GalleryImage): React.CSSProperties {
  const tb = `max(0px, calc((100cqh - 100cqw * ${h} / ${w}) / 2 + 1px))`;
  const lr = `max(0px, calc((100cqw - 100cqh * ${w} / ${h}) / 2 + 1px))`;
  const solid = (c: string) => `linear-gradient(${c}, ${c})`;
  return {
    backgroundImage: [edges.top, edges.bottom, edges.left, edges.right].map(solid).join(','),
    backgroundSize: `100% ${tb}, 100% ${tb}, ${lr} 100%, ${lr} 100%`,
    backgroundPosition: 'top, bottom, left, right',
    backgroundRepeat: 'no-repeat',
  };
}

export type GalleryLabels = LightboxLabels & {
  enlarge: string;
  thumbnails: string;
  /** Template with {{index}}. */
  showImage: string;
};

type Props = {
  images: GalleryImage[];
  initialIndex: number;
  alt: string;
  labels: GalleryLabels;
  onSelect: (index: number) => void;
};

const fill = (template: string, values: Record<string, number>) =>
  template.replace(/\{\{?(\w+)\}?\}/g, (_, k) => String(values[k] ?? ''));

const overlayButton =
  'inline-flex items-center justify-center rounded-full bg-background/85 text-foreground shadow-md ring-1 ring-black/5 backdrop-blur transition hover:bg-background focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none active:scale-95';

export default function ArtworkGallery({ images, initialIndex, alt, labels, onSelect }: Props) {
  const total = images.length;
  const multiple = total > 1;

  const [mainRef, mainApi] = useEmblaCarousel({ loop: multiple, startIndex: initialIndex, duration: 24 });
  const [thumbRef, thumbApi] = useEmblaCarousel({ align: 'center', containScroll: 'trimSnaps', dragFree: true, startIndex: initialIndex });
  const [selected, setSelected] = React.useState(initialIndex);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [lightboxMounted, setLightboxMounted] = React.useState(false);

  const onSelectRef = React.useRef(onSelect);
  React.useEffect(() => {
    onSelectRef.current = onSelect;
  });

  React.useEffect(() => {
    if (!mainApi) return;
    const handle = () => {
      const i = mainApi.selectedScrollSnap();
      setSelected(i);
      thumbApi?.scrollTo(i);
      onSelectRef.current(i);
    };
    mainApi.on('select', handle);
    return () => {
      mainApi.off('select', handle);
    };
  }, [mainApi, thumbApi]);

  const scrollPrev = () => mainApi?.scrollPrev();
  const scrollNext = () => mainApi?.scrollNext();

  const openLightbox = () => {
    setLightboxMounted(true);
    setLightboxOpen(true);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollNext();
    }
  };

  // Load the first image and its neighbours eagerly; the rest lazily.
  const isNear = (i: number) => {
    const d = Math.abs(i - initialIndex);
    return d <= 1 || d === total - 1;
  };

  const slideLabel = (i: number) => fill(labels.slide, { index: i + 1, total, current: i + 1 });

  return (
    <div>
      <section
        aria-roledescription="carousel"
        aria-label={labels.gallery}
        onKeyDown={onKeyDown}
        className="group/gallery relative"
      >
        <div
          ref={mainRef}
          tabIndex={multiple ? 0 : -1}
          className="overflow-hidden rounded-xl bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
        >
          <div className="flex touch-pan-y">
            {images.map((img, i) => (
              <div
                key={img.src}
                role="group"
                aria-roledescription="slide"
                aria-label={slideLabel(i)}
                className="relative h-[58svh] min-h-72 min-w-0 shrink-0 grow-0 basis-full [container-type:size] md:h-[calc(100svh-var(--header-height)-16rem)] md:min-h-96 md:max-h-[52rem]"
              >
                <div aria-hidden className="absolute inset-0" style={barStyle(img)} />
                <button
                  type="button"
                  onClick={openLightbox}
                  aria-label={labels.enlarge}
                  tabIndex={-1}
                  className="absolute inset-0 cursor-zoom-in focus-visible:outline-none"
                >
                  <Picture
                    src={img.src}
                    width={img.width}
                    height={img.height}
                    alt={`${alt} — ${slideLabel(i)}`}
                    placeholder="blur"
                    blurDataURL={img.blurDataURL}
                    sizes="(min-width: 1280px) 900px, (min-width: 1024px) 70vw, 100vw"
                    preload={i === initialIndex}
                    loading={i === initialIndex ? undefined : isNear(i) ? 'eager' : 'lazy'}
                    draggable={false}
                    className="size-full object-contain select-none"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {multiple && (
          <>
            <button
              type="button"
              onClick={scrollPrev}
              aria-label={labels.previous}
              className={cn(overlayButton, 'absolute top-1/2 left-2 size-10 -translate-y-1/2 sm:left-3 sm:size-11')}
            >
              <ChevronLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              aria-label={labels.next}
              className={cn(overlayButton, 'absolute top-1/2 right-2 size-10 -translate-y-1/2 sm:right-3 sm:size-11')}
            >
              <ChevronRightIcon className="size-5" />
            </button>
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur">
              {selected + 1} / {total}
            </span>
          </>
        )}
        <button
          type="button"
          onClick={openLightbox}
          aria-label={labels.enlarge}
          className={cn(overlayButton, 'absolute top-3 right-3 size-10')}
        >
          <Maximize2Icon className="size-4" />
        </button>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {slideLabel(selected)}
        </p>
      </section>

      {multiple && (
        <div ref={thumbRef} className="mt-3 overflow-hidden px-1 py-1">
          <ul aria-label={labels.thumbnails} className="m-0 flex list-none gap-2 p-0">
            {images.map((img, i) => {
              const active = i === selected;
              return (
                <li key={img.src} className="shrink-0 grow-0">
                  <button
                    type="button"
                    onClick={() => mainApi?.scrollTo(i)}
                    aria-label={fill(labels.showImage, { index: i + 1 })}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'relative block size-16 overflow-hidden rounded-md bg-muted ring-offset-2 ring-offset-background transition sm:size-20',
                      'focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-foreground focus-visible:outline-none',
                      active ? 'opacity-100 ring-2 ring-brand' : 'opacity-55 hover:opacity-100'
                    )}
                  >
                    <Picture
                      src={img.src}
                      alt=""
                      fill
                      sizes="80px"
                      placeholder="blur"
                      blurDataURL={img.blurDataURL}
                      draggable={false}
                      className="object-cover select-none"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {lightboxMounted && (
        <ArtworkLightbox
          images={images}
          alt={alt}
          open={lightboxOpen}
          index={selected}
          onClose={() => setLightboxOpen(false)}
          onView={(i) => {
            if (i !== mainApi?.selectedScrollSnap()) mainApi?.scrollTo(i, true);
          }}
          labels={labels}
        />
      )}
    </div>
  );
}
