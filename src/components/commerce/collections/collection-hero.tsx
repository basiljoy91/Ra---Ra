import Image from "next/image";
import type { CSSProperties } from "react";

import { Container } from "@/components/layout/container";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";
import styles from "@/components/commerce/collections/collection-shop.module.css";
import type { CollectionCatalogEntry } from "@/types/collection";

interface CollectionHeroProps {
  entry: CollectionCatalogEntry;
  productCount?: number;
}

type FocalPointStyle = CSSProperties & {
  "--collection-hero-position-mobile"?: string;
  "--collection-hero-position-tablet"?: string;
  "--collection-hero-position-desktop"?: string;
};

export function CollectionHero({ entry, productCount }: CollectionHeroProps) {
  const { story } = entry;
  const media = story.heroMedia?.desktop;
  const mobileMedia = story.heroMedia?.mobile;
  const focalPoint = story.heroMedia?.focalPoint;
  const imageStyle: FocalPointStyle = {
    "--collection-hero-position-mobile": focalPoint?.mobile ?? "50% 50%",
    "--collection-hero-position-tablet": focalPoint?.tablet ?? "50% 50%",
    "--collection-hero-position-desktop": focalPoint?.desktop ?? "50% 50%",
  };

  return (
    <section
      aria-labelledby="collection-heading"
      className={styles.hero}
    >
      {media ? (
        <picture className="absolute inset-0">
          {mobileMedia ? <source media="(max-width: 767px)" srcSet={mobileMedia.url} /> : null}
          <Image
            alt={media.alt}
            className="collection-shop-hero-image h-full w-full object-cover"
            fetchPriority="high"
            height={media.height ?? 1122}
            priority
            sizes="100vw"
            src={media.url}
            style={imageStyle}
            width={media.width ?? 1402}
          />
        </picture>
      ) : null}
      <div className={styles.heroShade} />
      <Container className={styles.heroInner}>
        <div className={styles.heroCopy}>
          {story.eyebrow ? (
            <p className={styles.heroEyebrow}>
              {story.eyebrow}
            </p>
          ) : null}
          <h1
            className={styles.heroTitle}
            id="collection-heading"
          >
            <AnimatedEclipseText text={story.title} />
          </h1>
          <p className={styles.heroIntroduction}>
            {story.introduction}
          </p>
          <div className={styles.heroActions}>
            <a
              className={styles.heroCta}
              href="#collection-products-heading"
            >
              Explore collection <span aria-hidden="true">→</span>
            </a>
            {productCount !== undefined ? (
              <span className={styles.heroProductCount}>
                {productCount} {productCount === 1 ? "product" : "products"}
              </span>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
