'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import en from '../i18n/locales/en/error.json';
import es from '../i18n/locales/es/error.json';
import styles from './error.module.scss';

// Texts imported directly (not via the async i18n loader) so the 404 renders in the
// server HTML without suspending. not-found gets no params: read the language from the URL.
const texts: Record<string, typeof en> = { en, es };

export default function NotFound() {
  const segment = usePathname()?.split('/')[1] ?? '';
  const lng = segment in texts ? segment : 'en';
  const t = texts[lng];
  return (
    <div className={styles.section}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>{t.notFoundTitle}</h1>
      <p className={styles.sub}>{t.notFoundSub}</p>
      <Link href={`/${lng}`} className={styles.button}>
        {t.home}
      </Link>
    </div>
  );
}
