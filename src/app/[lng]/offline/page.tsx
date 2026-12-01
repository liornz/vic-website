import { useTranslation } from '@/app/i18n';
import styles from '../error.module.scss';

type OfflinePageProps = {
  params: Promise<{ lng: string }>;
};

export default async function OfflinePage({ params }: OfflinePageProps) {
  const { lng } = await params;
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'offline');
  return (
    <div className={styles.section}>
      <h1 className={styles.title}>{t('title')}</h1>
      <p className={styles.sub}>{t('sub')}</p>
    </div>
  );
}
