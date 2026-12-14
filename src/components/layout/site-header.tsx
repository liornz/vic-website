'use client';

import * as React from 'react';
import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRightIcon, MenuIcon } from 'lucide-react';
import { createT, type Messages } from '@/app/i18n/t';
import { cn, localeHref } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import Brand from './brand';
import ShareButton from './share-button';
import LanguageSwitcher from './language-switcher';
import SocialLinks from './social-links';

export type NavCategory = { name: string; slug: string; image: string };

type Props = {
  lng: string;
  categories: NavCategory[];
  /** 'nav' namespace strings, loaded on the server. */
  messages: Messages;
};

const categoryImage = (c: NavCategory) => `/images/categories/${c.slug}/${c.image}`;
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Hide on scroll down, reveal on scroll up; `scrolled` once off the very top. */
function useScrollState() {
  const [state, setState] = React.useState({ scrolled: false, hidden: false });
  React.useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      setState((prev) => {
        const scrolled = y > 8;
        // Small threshold so tiny scroll jitter doesn't flicker the header.
        const hidden = y < 120 ? false : delta > 4 ? true : delta < -4 ? false : prev.hidden;
        return prev.scrolled === scrolled && prev.hidden === hidden ? prev : { scrolled, hidden };
      });
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return state;
}

export default function SiteHeader({ lng, categories, messages }: Props) {
  const t = createT(messages);
  const pathname = usePathname();
  const { scrolled, hidden } = useScrollState();
  const [menuOpen, setMenuOpen] = React.useState(false);

  // Close the mobile menu after any navigation (incl. language switch, back/forward).
  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // Home (video) and category pages (image hero) open full-bleed: float the header over them until scrolled.
  const hasHero = pathname === `/${lng}` || new RegExp(`^/${lng}/works/[^/]+/?$`).test(pathname);
  const overHero = hasHero && !scrolled;

  const isActive = (path: string) => {
    const href = localeHref(lng, path);
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      'relative inline-flex h-10 items-center px-3 text-[0.78rem] font-medium uppercase tracking-[0.18em] transition-colors outline-none',
      'after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300',
      'hover:after:scale-x-100 focus-visible:after:scale-x-100 data-[state=open]:after:scale-x-100',
      active && 'after:scale-x-100',
      overHero ? 'text-white/85 hover:text-white' : 'text-foreground/75 hover:text-foreground',
      active && (overHero ? 'text-white' : 'text-foreground')
    );

  const primaryLinks = [
    { path: '/press', label: t('press') },
    { path: '/contact', label: t('contact') },
  ];

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 h-(--header-height) transition-[transform,background-color,border-color,box-shadow] duration-300',
        overHero
          ? 'border-b border-transparent bg-linear-to-b from-black/70 via-black/35 to-transparent [text-shadow:0_1px_8px_rgb(0_0_0/0.45)]'
          : 'border-b bg-background/85 shadow-[0_1px_12px_-6px_rgb(0_0_0/0.15)] backdrop-blur-md',
        hidden && !menuOpen && '-translate-y-full'
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand lng={lng} inverted={overHero} />

        {/* Desktop */}
        <div className="hidden items-center gap-4 md:ml-auto md:flex lg:gap-6">
          <NavigationMenu aria-label={t('mainNav')}>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger className={navLinkClass(isActive('/works'))}>{t('works')}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[min(34rem,calc(100vw-2rem))] p-3">
                    <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
                      {categories.map((c) => (
                        <li key={c.slug}>
                          <NavigationMenuLink asChild active={isActive(`/works/${c.slug}`)}>
                            <Link
                              href={localeHref(lng, `/works/${c.slug}`)}
                              className="group/cat flex items-center gap-3 rounded-lg p-2 transition-colors outline-none hover:bg-accent focus-visible:bg-accent data-active:bg-accent"
                            >
                              <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                                <Picture
                                  src={categoryImage(c)}
                                  alt=""
                                  fill
                                  sizes="56px"
                                  className="object-cover transition-transform duration-500 group-hover/cat:scale-110"
                                />
                              </span>
                              <span className="font-serif text-lg leading-tight">{capitalize(c.name)}</span>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                    <NavigationMenuLink asChild>
                      <Link
                        href={localeHref(lng, '/works')}
                        className="mt-2 flex items-center justify-between border-t px-3 pt-3 pb-1 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground"
                      >
                        {t('viewAll')}
                        <ArrowRightIcon className="size-4" />
                      </Link>
                    </NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              {primaryLinks.map(({ path, label }) => (
                <NavigationMenuItem key={path}>
                  <NavigationMenuLink asChild active={isActive(path)}>
                    <Link href={localeHref(lng, path)} className={navLinkClass(isActive(path))}>
                      {label}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <span aria-hidden className={cn('hidden h-5 w-px lg:block', overHero ? 'bg-white/30' : 'bg-border')} />
          <LanguageSwitcher lng={lng} label={t('language')} inverted={overHero} />
        </div>

        {/* All screens */}
        <ShareButton
          labels={{
            share: t('share'),
            shareVia: t('shareVia'),
            copyLink: t('copyLink'),
            copied: t('linkCopied'),
            qrCode: t('qrCode'),
            qr: { title: t('qrCode'), hint: t('qrHint'), download: t('download'), close: t('close') },
          }}
          className={cn('ml-auto md:-mr-2 md:ml-1 lg:ml-3', overHero && 'text-white hover:bg-white/10 hover:text-white')} />

        {/* Mobile */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={t('openMenu')}
              className={cn('-mr-2 md:hidden', overHero && 'text-white hover:bg-white/10 hover:text-white')}
            >
              <MenuIcon className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" closeLabel={t('closeMenu')} className="gap-0 overflow-y-auto">
            <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
            <SheetDescription className="sr-only">{t('mainNav')}</SheetDescription>
            <div className="flex h-(--header-height) shrink-0 items-center px-4">
              <Brand lng={lng} onClick={() => setMenuOpen(false)} />
            </div>

            <nav aria-label={t('mainNav')} className="flex flex-1 flex-col px-4 pt-4 pb-6">
              <SheetClose asChild>
                <Link
                  href={localeHref(lng, '/works')}
                  aria-current={pathname === localeHref(lng, '/works') ? 'page' : undefined}
                  className="flex items-baseline justify-between border-b py-3 font-serif text-3xl"
                >
                  {t('works')}
                  <span className="font-sans text-xs tracking-[0.18em] text-muted-foreground uppercase">
                    {t('allWorks')}
                  </span>
                </Link>
              </SheetClose>
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 py-4">
                {categories.map((c) => {
                  const active = isActive(`/works/${c.slug}`);
                  return (
                    <li key={c.slug}>
                      <SheetClose asChild>
                        <Link
                          href={localeHref(lng, `/works/${c.slug}`)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'group/cat relative block aspect-4/3 overflow-hidden rounded-lg bg-muted',
                            active && 'ring-2 ring-brand ring-offset-2 ring-offset-background'
                          )}
                        >
                          <Picture
                            src={categoryImage(c)}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 45vw, 180px"
                            className="object-cover transition-transform duration-500 group-active/cat:scale-105"
                          />
                          <span className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-2.5 font-serif text-lg leading-tight text-white">
                            {capitalize(c.name)}
                          </span>
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>
              {primaryLinks.map(({ path, label }) => (
                <SheetClose asChild key={path}>
                  <Link
                    href={localeHref(lng, path)}
                    aria-current={isActive(path) ? 'page' : undefined}
                    className={cn(
                      'border-b py-3 font-serif text-3xl transition-colors',
                      isActive(path) ? 'text-foreground' : 'text-foreground/80'
                    )}
                  >
                    {label}
                  </Link>
                </SheetClose>
              ))}

              <div className="mt-auto flex items-center justify-between pt-8">
                <LanguageSwitcher lng={lng} label={t('language')} className="text-sm" />
                <SocialLinks itemClassName="text-muted-foreground hover:bg-accent hover:text-foreground" />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
