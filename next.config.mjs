import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const worksDir = path.join(process.cwd(), 'data', 'en', 'works');
const imageSizes = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'image-sizes.json'), 'utf-8'));

/**
 * /:lng/works/:category/:slug (no image) → its first image. Done here, not with redirect() in
 * the page, because config redirects keep the query string (utm params) and pages stay static.
 */
function artworkRedirects() {
  return fs.readdirSync(worksDir).flatMap((category) =>
    fs.readdirSync(path.join(worksDir, category)).flatMap((file) => {
      const slug = file.replace(/\.md$/, '');
      const { images } = matter(fs.readFileSync(path.join(worksDir, category, file), 'utf-8')).data;
      const first = images?.split('/').find(Boolean)?.replace(/\.(jpe?g|png|jfif)$/i, '');
      if (!first) return [];
      return [
        {
          source: `/:lng(en|es)/works/${category}/${slug}`,
          destination: `/:lng/works/${category}/${slug}/${first}`,
          permanent: false,
        },
      ];
    })
  );
}

/**
 * @type {import('next').NextConfig}
 */
const config = {
  // Pre-resized WebP files from scripts/build-images.mjs instead of Vercel's paid optimizer.
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: imageSizes.deviceSizes,
    imageSizes: imageSizes.imageSizes,
  },
  async redirects() {
    return artworkRedirects();
  },
};

export default config;
