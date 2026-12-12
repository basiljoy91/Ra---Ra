import Image from "next/image";
import Link from "next/link";

import { CollectionMobileSaveButton } from "@/components/commerce/collections/collection-mobile-save-button.client";
import styles from "@/components/commerce/collections/collection-shop.module.css";
import { ProductPrice } from "@/components/commerce/product-card/product-price";
import type { Product } from "@/lib/commerce";
import { getMoneyRange } from "@/lib/utilities";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";

export function CollectionMobileProductCard({
  product,
  index,
}: {
  product: Product;
  index: number;
}) {
  const productHref = `/products/${product.handle}`;
  const priceRange = getMoneyRange(
    product.variants
      .filter((variant) => variant.available)
      .map((variant) => variant.price),
  );

  return (
    <article className={styles.mobileProductCard}>
      <div className={styles.mobileProductMedia}>
        <Link aria-label={`View ${product.title}`} href={productHref}>
          {product.images[0] ? (
            <Image
              alt={product.images[0].alt}
              fill
              loading="lazy"
              sizes="(max-width: 767px) 48vw, 1px"
              src={product.images[0].url}
            />
          ) : null}
        </Link>
        {product.isNew ? <span className={styles.mobileProductBadge}>New</span> : null}
        <div className={styles.mobileSaveButton}>
          <CollectionMobileSaveButton productId={product.id} productTitle={product.title} />
        </div>
        <span className={styles.mobileStoryIndex} aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / 04
        </span>
      </div>
      <div className={styles.mobileProductDetails}>
        <p>RA &amp; RA</p>
        <h3>
          <Link className="no-underline hover:underline" href={productHref}>
            <AnimatedEclipseText text={product.title} />
          </Link>
        </h3>
        <div className={styles.mobileProductPrice}>
          <ProductPrice
            compareAtPrice={product.compareAtPrice}
            pending={Boolean(product.priceIsPlaceholder)}
            price={product.price}
            priceRange={priceRange}
          />
        </div>
        <p className={styles.mobileProductNote}>{product.shortDescription ?? "BEYOND Collection"}</p>
      </div>
    </article>
  );
}
