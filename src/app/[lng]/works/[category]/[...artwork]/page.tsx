import { artworkExists, getCategoryFileData, getCategoryFileNames, getFileData, getFileNamesPerCategory } from '../../../../../utils/data-utils';
import { notFound, redirect } from 'next/navigation';
import React from 'react';
import { getPlaiceholder } from 'plaiceholder';
import { Metadata } from 'next';
import { getMessages } from '@/app/i18n/messages';
import ReactMarkdown from 'react-markdown';
import { excerpt } from '@/lib/excerpt';
import Artwork from '@/components/works/single-artwork-page/artwork';
import path from "node:path";
import fs from "node:fs/promises";
import { getEdgeColors } from '@/lib/edge-colors';
import { localeHref, pageAlternates, stripExt } from '@/lib/utils';

interface Props {
  params: Promise<{ lng: string; category: string; artwork: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, artwork, lng } = await params;
  if (artwork.length > 2 || !artworkExists(category, lng, artwork[0])) notFound();
  const fileData = getFileData(category, lng, artwork[0]);
  const images = fileData.images.split('/');
  const image = images.find((f) => stripExt(f) === artwork[1]) ?? images[0];
  const title = `Victor Alaluf Art - ${fileData.title}`;
  const description = excerpt(fileData.content) || `${fileData.title} - Victor Alaluf (${fileData.year})`;

  return {
    title,
    description,
    openGraph: { title, description, images: [`/images/works/${category}/${artwork[0]}/${image}`] },
    // One page per image: point them all at the first image's URL (the one in the sitemap).
    alternates: pageAlternates(lng, `/works/${category}/${artwork[0]}/${stripExt(images[0])}`),
  };
}

const SingleDestinationPage: React.FC<Props> = async (props) => {
  const { lng, category, artwork } = await props.params;

  const [artworkIdentifier, imageName] = artwork;
  if (artwork.length > 2 || !artworkExists(category, lng, artworkIdentifier)) notFound();

  const fileData = getFileData(category, lng, artworkIdentifier);
  const imagesArray = fileData.images.split('/');
  // /works/x/slug (no image) → first image. next.config redirects() normally handles this
  // first (keeping the query string); this is the fallback.
  if (artwork.length === 1) redirect(localeHref(lng, `/works/${category}/${artworkIdentifier}/${stripExt(imagesArray[0])}`));

  const imagePropsArray = await Promise.all(
    imagesArray.map(async (image) => {
      const imagePath = `/images/works/${category}/${artwork[0]}/${image}`;
      const file = await fs.readFile(path.join("./public", imagePath));
      const [{ base64, metadata }, edges] = await Promise.all([getPlaiceholder(file), getEdgeColors(file)]);
      return {
        edges,
        width: metadata.width,
        height: metadata.height,
        src: imagePath,
        blurDataURL: base64,
      };
    })
  ).then((values) => values);

  const imageIndex = imagesArray.findIndex(
    (image) => stripExt(image) === imageName
  );
  if (imageIndex === -1) notFound();

  // Some work folders (photography, video-art) have no category file yet.
  let categoryName = category;
  try {
    categoryName = getCategoryFileData(category, lng).name;
  } catch {}

  return (
    <Artwork
      artwork={fileData}
      images={imagePropsArray}
      initialIndex={imageIndex}
      categoryName={categoryName}
      lng={lng}
      messages={await getMessages(lng, 'common')}
      worksLabel={(await getMessages(lng, 'nav')).works}
      body={fileData.content.trim() ? <ReactMarkdown>{fileData.content}</ReactMarkdown> : undefined}
    />
  );
};

export default SingleDestinationPage;

export async function generateStaticParams() {
  try {
    const pathsArray: {
      category: string;
      artwork: string[];
      lng: string;
    }[] = [];
    
    const categoryFileNames = getCategoryFileNames('en');
    const categoryFileSlugs = categoryFileNames.map((FileName) =>
      FileName.replace(/\.md$/, '')
    );
    
    for (const category of categoryFileSlugs) {
      const fileNames = getFileNamesPerCategory(category, 'en');
      const fileSlugs = fileNames.map((fileName) =>
        fileName.replace(/\.md$/, '')
      );
      
      for (const file of fileSlugs) {
        try {
          const fileData = getFileData(category, 'en', file);
          if (fileData.images) {
            const imageNamesArray = fileData.images
              .split('/')
              .filter(img => img.trim()) // Filter out empty strings
              .map(stripExt);

            // Create paths for both languages
            const pathsEn = imageNamesArray.map((imageName) => ({ 
              category, 
              artwork: [file, imageName], 
              lng: 'en' 
            }));

            const pathsEs = imageNamesArray.map((imageName) => ({ 
              category, 
              artwork: [file, imageName], 
              lng: 'es' 
            }));
            
            pathsArray.push(...pathsEn, ...pathsEs);
          }
        } catch (error) {
          console.warn(`Error processing file ${file} in category ${category}:`, error);
          // Continue with other files even if one fails
        }
      }
    }
    
    return pathsArray;
  } catch (error) {
    console.error('Error in generateStaticParams:', error);
    return [];
  }
}
