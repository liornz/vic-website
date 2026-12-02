import { WifiOffIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import StatusMessage from '@/components/layout/status-message';

type OfflinePageProps = {
  params: Promise<{ lng: string }>;
};

export default async function OfflinePage({ params }: OfflinePageProps) {
  const { lng } = await params;
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'offline');
  return (
    <StatusMessage title={t('title')} description={t('sub')}>
      <WifiOffIcon aria-hidden className="size-10 text-muted-foreground/60" />
    </StatusMessage>
  );
}
