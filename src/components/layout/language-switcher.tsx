'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { languages } from '@/app/i18n/settings';
import { cn, switchLocalePath } from '@/lib/utils';

const languageNames: Record<string, string> = { en: 'English', es: 'Español' };

type Props = {
  lng: string;
  label: string;
  className?: string;
  /** Light text for use over the home video. */
  inverted?: boolean;
};

export default function LanguageSwitcher({ lng, label, className, inverted }: Props) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={label}
      className={cn(
        'flex items-center gap-0.5 rounded-full border p-0.5 text-[0.7rem] font-medium tracking-[0.14em]',
        inverted ? 'border-white/30 bg-black/10' : 'border-border bg-background/60',
        className
      )}
    >
      {languages.map((l) => {
        const active = l === lng;
        return (
          <Link
            key={l}
            href={switchLocalePath(pathname, lng, l)}
            hrefLang={l}
            lang={l}
            aria-label={languageNames[l] ?? l}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'inline-flex h-7 min-w-9 items-center justify-center rounded-full px-2.5 uppercase transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
              active
                ? inverted
                  ? 'bg-white text-neutral-900 [text-shadow:none]'
                  : 'bg-foreground text-background'
                : inverted
                  ? 'text-white/75 hover:text-white'
                  : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {l}
          </Link>
        );
      })}
    </nav>
  );
}
