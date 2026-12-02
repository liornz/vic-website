import About from '@/components/home-page/about';
import VideoOpening from '@/components/home-page/video-opening';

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
