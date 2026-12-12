import { CollectionMobileProductCard } from "@/components/commerce/collections/collection-mobile-product-card";
import type { Product } from "@/lib/commerce";
import styles from "@/components/commerce/collections/collection-shop.module.css";

export function CollectionMobileProductList({
  products,
}: {
  products: readonly Product[];
}) {
  return (
    <ul className={styles.mobileProductGrid} role="list">
      {products.map((product, index) => (
        <li key={product.id}>
          <CollectionMobileProductCard
            index={index}
            product={product}
          />
        </li>
      ))}
    </ul>
  );
}
