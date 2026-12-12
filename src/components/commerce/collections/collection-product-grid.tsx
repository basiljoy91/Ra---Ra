import { ProductCard } from "@/components/commerce/product-card/product-card";
import type { Product } from "@/lib/commerce";
import type { ProductCardQuickAddHandler } from "@/types/product-card";
import styles from "@/components/commerce/collections/collection-shop.module.css";

interface CollectionProductGridProps {
  products: readonly Product[];
  collectionLabel: string;
  quickAddAction?: ProductCardQuickAddHandler;
}

export function CollectionProductGrid({
  products,
  collectionLabel,
  quickAddAction,
}: CollectionProductGridProps) {
  return (
    <ul
      className={styles.productGrid}
      role="list"
    >
      {products.map((product) => {
        const artworkImage = product.images[2];
        const collectionProduct = artworkImage
          ? {
              ...product,
              images: [
                artworkImage,
                product.images[0] ?? artworkImage,
                ...product.images.filter((image) => image !== artworkImage),
              ],
            }
          : product;

        return (
          <li className="min-w-0" key={product.id}>
            <ProductCard
              collectionLabel={collectionLabel}
              headingLevel={3}
              imageSizes="(min-width: 1280px) 18vw, (min-width: 1024px) 24vw, (min-width: 768px) 46vw, 1px"
              priority={false}
              product={collectionProduct}
              overlayQuickAdd
              animateBeyondTitle
              showColourOptions={false}
              {...(quickAddAction ? { quickAddAction } : {})}
            />
          </li>
        );
      })}
    </ul>
  );
}
