import { findPressItem } from '@/components/press-page/press-items';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ lng: string; pic: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pic } = await params;
  if (!findPressItem(pic)) notFound();
  return {
    title: `Victor Alaluf Art - Press Article - ${pic}`,
    description: `Victor Alaluf Art - Press Article - ${pic}`,
  };
}

const ImageViewer: React.FC<Props> = async ({ params }) => {
  const { pic } = await params;
  const item = findPressItem(pic);
  if (!item) notFound();

  if (item.kind === 'embed') {
    return <iframe src={item.url} title={`Press article - ${pic}`} style={{ width: '100%', height: '100vh', border: 0 }} />;
  }

  return (
    <Image
      src={item.src}
      alt={`Press article - ${pic}`}
      width={2000}
      height={1428}
      style={{ width: '100%', height: 'auto' }}
    />
  );
};

export default ImageViewer;
