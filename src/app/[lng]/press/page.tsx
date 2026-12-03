import type { Metadata } from 'next';
import { useTranslation } from '@/app/i18n';
import Press from '@/components/press-page/press';
import { pageAlternates } from '@/lib/utils';

interface Props {
  params: Promise<{ lng: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'press');
  return { title: t('meta-title'), description: t('meta-description'), alternates: pageAlternates(lng, '/press') };
}

export default async function PressPage({ params }: Props) {
  const { lng } = await params;
  return <Press lng={lng} />;
}
