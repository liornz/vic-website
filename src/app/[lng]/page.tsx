import type { Metadata } from 'next';
import About from '@/components/home-page/about';
import VideoOpening from '@/components/home-page/video-opening';
import { pageAlternates } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  const { lng } = await params;
  return { alternates: pageAlternates(lng, '/') };
}

export default async function Page({ params }: { params: Promise<{ lng: string }> }) {
  const { lng } = await params;

  return (
    <>
      {/* Pull the video up under the transparent header. */}
      <div className="-mt-(--header-height)">
        <VideoOpening />
      </div>
      <About lng={lng} />
    </>
  );
}
