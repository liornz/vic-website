'use client'

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { useEffect, useRef, useState } from "react";
import styles from "./artwork.module.scss";
import { artwork } from "../../../types/types";
import { AiOutlineLeft } from "react-icons/ai";
import { AiOutlineRight } from "react-icons/ai";
import PreviewArtwork from "./preview-artwork";
import { useTranslation } from '../../../app/i18n/client';

type ArtworkImageProps = {
  blurDataURL: string;
  src: string;
  height: number;
  width: number;
  type?: string | undefined;
};

interface Props {
  artwork: artwork;
  lng: string;
  category: string;
  imageName: string;
  imageProps: ArtworkImageProps;
  prevImageProps?: ArtworkImageProps;
  nextImageProps?: ArtworkImageProps;
}

const Artwork: React.FC<Props> = (props) => {
  const { t } = useTranslation(props.lng, 'common');
  const [imagePreview, setImagePreview] = useState(false);
  const router = useRouter();
  const { artwork, imageProps, prevImageProps, nextImageProps, imageName, category } = props;
  const imagesArray = artwork.images.split("/");
  const imageNamesArray = artwork.imageNames.split("/");
  const imageIndex = imagesArray.findIndex(
    (image) => image.replace(/\.jpg$|\.png$|\.jfif$/, "") === imageName
  );

  const nextImage = (index: number) => {
    if (index === imagesArray.length - 1) {
      return imagesArray[0].replace(/\.jpg$|\.png$|\.jfif$/, "");
    } else {
      return imagesArray[index + 1].replace(/\.jpg$|\.png$|\.jfif$/, "");
    }
  };

  const previousImage = (index: number) => {
    if (index === 0) {
      return imagesArray[imagesArray.length - 1].replace(
        /\.jpg$|\.png$|\.jfif$/,
        ""
      );
    } else {
      return imagesArray[index - 1].replace(/\.jpg$|\.png$|\.jfif$/, "");
    }
  };

  const nextImagePath = `/works/${artwork.categorySlug}/${
    artwork.slug
  }/${nextImage(imageIndex)}`;

  const previousImagePath = `/works/${artwork.categorySlug}/${
    artwork.slug
  }/${previousImage(imageIndex)}`;

  useEffect(() => {
    if (imagesArray.length < 2) return;
    router.prefetch(previousImagePath);
    router.prefetch(nextImagePath);
  }, [router, previousImagePath, nextImagePath, imagesArray.length]);

  const openPreviewHandler = () => {
    setImagePreview(true);
  };
  const closePreviewHandler = () => {
    setImagePreview(false);
  };

  // Swipe start point; a ref so a re-render between touchstart and touchmove keeps it.
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  function handleTouchStart(evt: React.TouchEvent<HTMLDivElement>) {
    const firstTouch = evt.touches[0];
    touchStart.current = { x: firstTouch.clientX, y: firstTouch.clientY };
  }

  function handleTouchMove(evt: React.TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    if (!start) {
      return;
    }

    const xUp = evt.touches[0].clientX;
    const yUp = evt.touches[0].clientY;

    const xDiff = start.x - xUp;
    const yDiff = start.y - yUp;

    if (Math.abs(xDiff) > Math.abs(yDiff)) {
      if (xDiff > 0) {
        router.push(nextImagePath);
      } else {
        router.push(previousImagePath);
      }
    } else {
      // if (yDiff > 0) {
      //   console.log('swipe down');
      //   /* down swipe */
      // } else {
      //   console.log('swipe up');
      //   /* up swipe */
      // }
    }
    touchStart.current = null;
  }

  const artworkData = (
    <div className={styles.data}>
      {imageNamesArray[imageIndex] ? (
        <h1>{imageNamesArray[imageIndex]}</h1>
      ) : null}
      <h3>{artwork.materials}</h3>
      <p>{artwork.measurements}</p>
      <p>{artwork.year}</p>
      <p
        className={styles.image_count}
        style={imagesArray.length < 2 ? { display: "none" } : {}}
      >
        {`Image ${imageIndex + 1} out of ${imagesArray.length}`}
      </p>
      <p className={styles.mobile}>{t('swipe_image')}</p>
      {/* <p className={styles.mobile}>{t('click_image')}</p> */}
    </div>
  );

  return (
    <>
      <h1 className={styles.title}>{artwork.title}</h1>
      <div className={styles.main}>
        {artworkData}
        <div className={styles.image_carousel}>
          <Link href={previousImagePath}>
            <span
              role="button"
              className={styles.button_minus}
              style={imagesArray.length < 2 ? { display: "none" } : {}}
            >
              <AiOutlineLeft size="2rem" />
            </span>
          </Link>

          <div
            className={styles.image_container}
            // onClick={openPreviewHandler}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
          >
            <Image
              className={styles.image}
              {...imageProps}
              placeholder="blur"
              alt={artwork.title}
              sizes="90vw"
              style={{
                objectFit: "contain",
                objectPosition: "50% 50%",
                height: "100%",
                width: "100%",
              }}
              priority
            />
          </div>
          <div className={styles.sr_preload} aria-hidden>
            {prevImageProps ? (
              <Image
                {...prevImageProps}
                alt=""
                aria-hidden
                loading="eager"
                sizes="90vw"
              />
            ) : null}
            {nextImageProps ? (
              <Image
                {...nextImageProps}
                alt=""
                aria-hidden
                loading="eager"
                sizes="90vw"
              />
            ) : null}
          </div>
          <Link href={nextImagePath}>
            <span
              role="button"
              className={styles.button_plus}
              style={imagesArray.length < 2 ? { display: "none" } : {}}
            >
              <AiOutlineRight size="2rem" />
            </span>
          </Link>
        </div>
      </div>
      <div className={styles.details}>
        <ReactMarkdown>
          {artwork.content}
        </ReactMarkdown>
      </div>
      {imagePreview ? (
        <PreviewArtwork
          imageProps={imageProps}
          imageTitle={artwork.title}
          close={closePreviewHandler}
        />
      ) : null}
    </>
  );
};

export default Artwork;
