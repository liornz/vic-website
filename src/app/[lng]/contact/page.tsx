import React from 'react';
import Contact from '../../../components/contact-page/contact';
import { Metadata } from 'next';
import { useTranslation } from '@/app/i18n';
import { getMessages } from '@/app/i18n/messages';
import { pageAlternates } from '@/lib/utils';

interface Props {
  params: Promise<{ lng: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'contact');
  return { title: `Victor Alaluf Art - ${t('title')}`, description: t('intro'), alternates: pageAlternates(lng, '/contact') };
}

const ContactPage: React.FC<Props> = async (props) => {
  const { lng } = await props.params;
  return <Contact messages={await getMessages(lng, 'contact')} />;
};

export default ContactPage;
