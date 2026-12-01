'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import en from '../i18n/locales/en/error.json';
import es from '../i18n/locales/es/error.json';
import styles from './error.module.scss';

// Same approach as not-found.tsx: texts imported directly, language read from the URL.
const texts: Record<string, typeof en> = { en, es };

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const segment = usePathname()?.split('/')[1] ?? '';
  const t = texts[segment] ?? en;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <h1 className={styles.title}>{t.title}</h1>
      </div>
      <button className={styles.button} onClick={() => reset()}>
        {t.tryAgain}
      </button>
    </div>
  );
}
