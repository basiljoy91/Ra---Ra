import { ProductCardActions } from "@/components/commerce/product-card/product-card-actions.client";
import { ProductCardDetails } from "@/components/commerce/product-card/product-card-details";
import { ProductCardMedia } from "@/components/commerce/product-card/product-card-media";
import type { Product } from "@/lib/commerce";
import {
  getProductBadges,
  getProductCardActionVariants,
  getProductColourOptions,
  isProductSoldOut,
} from "@/lib/commerce";
import { cn, getMoneyRange } from "@/lib/utilities";
import type {
  ProductCardHeadingLevel,
  ProductCardImageRatio,
  ProductCardQuickAddHandler,
  ProductCardVariant,
} from "@/types/product-card";

export interface ProductCardProps {
  product: Product;
  variant?: ProductCardVariant;
  imageRatio?: ProductCardImageRatio;
  showAlternateImage?: boolean;
  showBadges?: boolean;
  showColourOptions?: boolean;
  showQuickAdd?: boolean;
  priority?: boolean;
  imageSizes?: string;
  headingLevel?: ProductCardHeadingLevel;
  collectionLabel?: string;
  quickAddAction?: ProductCardQuickAddHandler;
  className?: string;
  overlayQuickAdd?: boolean;
  animateBeyondTitle?: boolean;
}

export function ProductCard({
  product,
  variant = "standard",
  imageRatio = "portrait",
  showAlternateImage,
  showBadges = true,
  showColourOptions,
  showQuickAdd,
  priority = false,
  imageSizes =
    "(min-width: 1280px) 22vw, (min-width: 768px) 31vw, (min-width: 640px) 50vw, 100vw",
  headingLevel = 3,
  collectionLabel,
  quickAddAction,
  className,
  overlayQuickAdd = false,
  animateBeyondTitle = false,
}: ProductCardProps) {
  const productHref = `/products/${product.handle}`;
  const soldOut = isProductSoldOut(product);
  const badges = showBadges ? getProductBadges(product, soldOut) : [];
  const colourOptions = getProductColourOptions(product);
  const actionVariants = getProductCardActionVariants(product);
  const priceRange = getMoneyRange(
    product.variants
      .filter((productVariant) => productVariant.available)
      .map((productVariant) => productVariant.price),
  );
  const resolvedShowAlternate =
    showAlternateImage ?? variant === "standard";
  const resolvedShowColours = showColourOptions ?? variant === "standard";
  const resolvedShowQuickAdd = showQuickAdd ?? variant === "standard";
  const cardActions = (
    <ProductCardActions
      colourOptions={colourOptions}
      overlay={overlayQuickAdd}
      productHref={productHref}
      productId={product.id}
      productTitle={product.title}
      quickAddAction={quickAddAction}
      showColourOptions={resolvedShowColours && !overlayQuickAdd}
      showQuickAdd={resolvedShowQuickAdd && !product.priceIsPlaceholder}
      soldOut={soldOut}
      variants={actionVariants}
    />
  );

  return (
    <article
      data-product-id={product.id}
      className={cn(
        "product-card min-w-0",
        variant === "editorial" && "max-w-[34rem]",
        className,
      )}
      data-product-card-variant={variant}
    >
      <ProductCardMedia
        alternateImage={product.images[1]}
        badges={badges}
        imageRatio={imageRatio}
        primaryImage={product.images[0]}
        priority={priority}
        sizes={imageSizes}
        productHref={productHref}
        productTitle={product.title}
        showAlternateImage={resolvedShowAlternate}
        soldOut={soldOut}
        overlayAction={overlayQuickAdd ? cardActions : undefined}
      />
      <ProductCardDetails
        collectionLabel={collectionLabel}
        animateBeyondTitle={animateBeyondTitle}
        compareAtPrice={product.compareAtPrice}
        headingLevel={headingLevel}
        price={product.price}
        pricePending={Boolean(product.priceIsPlaceholder)}
        priceRange={priceRange}
        productHref={productHref}
        title={product.title}
        variant={variant}
      >
        {overlayQuickAdd ? null : cardActions}
      </ProductCardDetails>
    </article>
  );
}
