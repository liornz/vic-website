import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export type CardImage = {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
};

type Props = {
  href: string;
  image: CardImage;
  title: string;
  /** Muted lines under the title (materials, size…). */
  meta?: (string | undefined)[];
  /** Big category tile: title over the image instead of below it. */
  variant?: 'artwork' | 'category';
  eyebrow?: string;
  priority?: boolean;
};

export function ArtGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <ul
      className={cn(
        'm-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14',
        className
      )}
    >
      {children}
    </ul>
  );
}

export default function ArtCard({ href, image, title, meta = [], variant = 'artwork', eyebrow, priority }: Props) {
  const lines = meta.filter(Boolean);

  if (variant === 'category') {
    return (
      <li>
        <Link
          href={href}
          className="group relative block aspect-4/3 overflow-hidden rounded-xl bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none"
        >
          <Picture
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            placeholder="blur"
            blurDataURL={image.blurDataURL}
            preload={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
            <span className="font-serif text-3xl leading-none font-medium">{title}</span>
            {eyebrow && <span className="shrink-0 text-xs tracking-[0.16em] text-white/80 uppercase">{eyebrow}</span>}
          </span>
        </Link>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={href}
        className="group block rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        <span className="relative block aspect-4/3 overflow-hidden rounded-xl bg-muted">
          <Picture
            src={image.src}
            alt={`${title} – Victor Alaluf`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            placeholder="blur"
            blurDataURL={image.blurDataURL}
            preload={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </span>
        <span className="mt-4 block font-serif text-2xl leading-tight font-medium transition-colors group-hover:text-foreground/70">
          {title}
        </span>
        {lines.map((line, i) => (
          <span key={i} className={cn('block text-sm text-muted-foreground', i === 0 ? 'mt-1' : 'mt-0.5 tabular-nums')}>
            {line}
          </span>
        ))}
      </Link>
    </li>
  );
}
