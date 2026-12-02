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
    <nav aria-label={label} className={cn('flex items-center text-xs font-medium tracking-[0.18em]', className)}>
      {languages.map((l, i) => {
        const active = l === lng;
        return (
          <span key={l} className="flex items-center">
            {i > 0 && <span aria-hidden className={cn('mx-1.5 h-3 w-px', inverted ? 'bg-white/40' : 'bg-border')} />}
            <Link
              href={switchLocalePath(pathname, lng, l)}
              hrefLang={l}
              lang={l}
              aria-label={languageNames[l] ?? l}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'rounded px-1 py-1 uppercase transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                active
                  ? inverted
                    ? 'text-white'
                    : 'text-foreground'
                  : inverted
                    ? 'text-white/60 hover:text-white'
                    : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {l}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
