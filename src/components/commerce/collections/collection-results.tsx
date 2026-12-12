import { ActiveFilterSummary } from "@/components/commerce/collections/active-filter-summary";
import { CollectionEmptyState } from "@/components/commerce/collections/collection-empty-state";
import { CollectionMobileProductList } from "@/components/commerce/collections/collection-mobile-product-list";
import { CollectionPagination } from "@/components/commerce/collections/collection-pagination";
import { CollectionProductGrid } from "@/components/commerce/collections/collection-product-grid";
import { CollectionToolbar } from "@/components/commerce/collections/collection-toolbar";
import { DesktopFilterPanel } from "@/components/commerce/collections/desktop-filter-panel.client";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import styles from "@/components/commerce/collections/collection-shop.module.css";
import {
  buildCollectionHref,
  countActiveFilters,
  emptySelectedFilters,
} from "@/lib/collections";
import type {
  CollectionFilter,
  CollectionQueryResult,
  CollectionQueryState,
} from "@/types/collection";
import type { ProductCardQuickAddHandler } from "@/types/product-card";

interface CollectionResultsProps {
  collectionHandle: string;
  collectionLabel: string;
  filters: readonly CollectionFilter[];
  query: CollectionQueryResult;
  quickAddAction?: ProductCardQuickAddHandler;
  state: CollectionQueryState;
}

export function CollectionResults({
  collectionHandle,
  collectionLabel,
  filters,
  query,
  quickAddAction,
  state,
}: CollectionResultsProps) {
  const activeCount = countActiveFilters(state);
  const sidebarActiveCount = activeCount;
  const visibleFilters = filters;
  const clearHref = buildCollectionHref(collectionHandle, state, {
    selected: emptySelectedFilters(),
    priceMin: undefined,
    priceMax: undefined,
    page: 1,
  });
  const collectionHref = `/collections/${collectionHandle}`;

  return (
    <Section
      aria-labelledby="collection-products-heading"
      className={styles.results}
      spacing="md"
      tone="background"
    >
      <Container>
        <CollectionToolbar
          activeCount={sidebarActiveCount}
          clearHref={clearHref}
          collectionHandle={collectionHandle}
          collectionLabel={collectionLabel}
          filteredTotal={query.filteredTotal}
          filters={visibleFilters}
          state={state}
          totalProducts={query.totalProducts}
          hasActiveQuery={activeCount > 0}
        />
        <div className={styles.catalogueLayout}>
          <DesktopFilterPanel
            activeCount={sidebarActiveCount}
            clearHref={clearHref}
            filters={visibleFilters}
            key={`${state.sort}-${state.page}-${sidebarActiveCount}-${state.priceMin ?? ""}-${state.priceMax ?? ""}`}
            state={state}
          />
          <div className={styles.productsColumn}>
            <ActiveFilterSummary
              clearHref={clearHref}
              collectionHandle={collectionHandle}
              filters={filters}
              state={state}
            />
            {query.products.length > 0 ? (
              <>
                <CollectionProductGrid
                  collectionLabel={collectionLabel}
                  products={query.products}
                  {...(quickAddAction ? { quickAddAction } : {})}
                />
                <CollectionMobileProductList
                  products={query.products}
                />
                <CollectionPagination
                  collectionHandle={collectionHandle}
                  page={query.page}
                  state={state}
                  totalPages={query.totalPages}
                />
              </>
            ) : (
              <div className="mt-8">
                <CollectionEmptyState
                  clearHref={clearHref}
                  collectionHref={collectionHref}
                  kind="no-matches"
                />
              </div>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
