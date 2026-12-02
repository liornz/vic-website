import { Loader2 } from 'lucide-react';
import { useTranslation } from '../../app/i18n/client';
import { Button } from '@/components/ui/button';

type Props = {
  lng: string;
  pending: boolean;
};

export default function SubmitButton({ lng, pending }: Props) {
  const { t } = useTranslation(lng, 'contact');
  return (
    <Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full sm:w-auto sm:min-w-36">
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {pending ? t('submitting') : t('button')}
    </Button>
  );
}
