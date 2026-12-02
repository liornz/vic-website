import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from '@/app/i18n';
import Brand from '@/components/layout/brand';
import SocialLinks from '@/components/layout/social-links';
import { localeHref } from '@/lib/utils';
import sinFronteras from '../../../public/images/logo/sin-fronteras.png';

type FooterProps = {
  lng: string;
};

const EMAIL = 'vicalaluf@gmail.com';

export default async function Footer({ lng }: FooterProps) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'footer');
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t: tNav } = await useTranslation(lng, 'nav');

  const links = [
    { path: '/works', label: tNav('works') },
    { path: '/press', label: tNav('press') },
    { path: '/contact', label: tNav('contact') },
  ];

  return (
    <footer className="bg-neutral-950 text-neutral-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <Brand lng={lng} inverted />
          <p className="m-0 max-w-xs text-sm leading-relaxed">{t('logo-subtitle')}</p>
          <a href={`mailto:${EMAIL}`} className="inline-block text-sm text-neutral-200 underline-offset-4 hover:underline">
            {EMAIL}
          </a>
        </div>

        <nav aria-label={tNav('mainNav')}>
          <ul className="m-0 list-none space-y-2 p-0">
            {links.map(({ path, label }) => (
              <li key={path}>
                <Link
                  href={localeHref(lng, path)}
                  className="text-xs font-medium tracking-[0.18em] text-neutral-300 uppercase transition-colors hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-4">
          <SocialLinks className="-ml-2.5" itemClassName="text-neutral-300 hover:bg-white/10 hover:text-white" />
          <a
            href="https://sinfronteras-travelblog.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-3 text-xs tracking-[0.18em] text-neutral-300 uppercase transition-colors hover:text-white"
          >
            <Image src={sinFronteras} alt="" className="h-8 w-auto" />
            Sin Fronteras
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto my-0 max-w-7xl px-4 py-5 text-xs tracking-wide sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Victor Alaluf · {t('rights')}
        </p>
      </div>
    </footer>
  );
}
