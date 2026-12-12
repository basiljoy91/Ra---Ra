import { ProductDetailTabs } from "@/components/commerce/product-detail/product-detail-tabs.client";
import { ProductPrimaryExperience } from "@/components/commerce/product-detail/product-primary-experience.client";
import { ProductStorySection } from "@/components/commerce/product-detail/product-story-section";
import styles from "@/components/commerce/product-detail/product-detail-mobile.module.css";
import { RelatedProducts } from "@/components/commerce/product-detail/related-products";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import type { Product } from "@/lib/commerce";
import type {
  AddToCartHandler,
  BuyNowHandler,
} from "@/types/product-detail";

interface ProductPageTemplateProps {
  product: Product;
  familyProducts: readonly Product[];
  relatedProducts: readonly Product[];
  collection?: { handle: string; title: string };
  addToCartAction: AddToCartHandler;
  buyNowAction: BuyNowHandler;
}

export function ProductPageTemplate({
  product,
  familyProducts,
  relatedProducts,
  collection,
  addToCartAction,
  buyNowAction,
}: ProductPageTemplateProps) {
  return (
    <LocalizedContent>
      <article className="product-detail-page">
      <Section as="div" className={`pb-4 pt-5 sm:pb-5 sm:pt-7 lg:pb-2 ${styles.primarySection}`} spacing="sm">
        <Container className={styles.primaryContainer}>
          <ProductPrimaryExperience
            addToCartAction={addToCartAction}
            buyNowAction={buyNowAction}
            familyProducts={familyProducts.map(
              ({ handle, id, productType, title }) => ({
                handle,
                id,
                title,
                ...(productType ? { productType } : {}),
              }),
            )}
            key={product.id}
            product={product}
            {...(collection ? { collectionTitle: collection.title } : {})}
          />
        </Container>
      </Section>
      <ProductDetailTabs product={product} />
      <ProductStorySection product={product} />
      <RelatedProducts products={relatedProducts} />
      <div aria-hidden="true" className="h-20 lg:hidden" />
      </article>
    </LocalizedContent>
  );
}
