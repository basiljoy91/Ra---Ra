import { CollectionSortControl } from "@/components/commerce/collections/collection-sort-control.client";
import { MobileFilterDrawer } from "@/components/commerce/collections/mobile-filter-drawer.client";
import type {
  CollectionFilter,
  CollectionQueryState,
} from "@/types/collection";
import styles from "@/components/commerce/collections/collection-shop.module.css";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";

interface CollectionToolbarProps {
  collectionHandle: string;
  collectionLabel: string;
  filters: readonly CollectionFilter[];
  state: CollectionQueryState;
  activeCount: number;
  clearHref: string;
  filteredTotal: number;
  totalProducts: number;
  hasActiveQuery: boolean;
}

export function CollectionToolbar({
  collectionHandle,
  collectionLabel,
  filters,
  state,
  activeCount,
  clearHref,
  filteredTotal,
  totalProducts,
  hasActiveQuery,
}: CollectionToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div>
        <p className={styles.toolbarEyebrow}>
          <AnimatedEclipseText text={`${collectionLabel} collection`} />
        </p>
        <h2
          className={styles.toolbarTitle}
          id="collection-products-heading"
        >
          All products
        </h2>
        <p
          aria-atomic="true"
          aria-live="polite"
          className={styles.resultCount}
          role="status"
        >
          {hasActiveQuery ? "Filtered to" : "Showing"} {filteredTotal} of {totalProducts}{" "}
          {totalProducts === 1 ? "product" : "products"}
        </p>
      </div>
      <div className={styles.toolbarActions}>
        <div className="lg:hidden">
          <MobileFilterDrawer
            activeCount={activeCount}
            clearHref={clearHref}
            currentResultCount={filteredTotal}
            filters={filters}
            state={state}
          />
        </div>
        <CollectionSortControl
          collectionHandle={collectionHandle}
          state={state}
        />
      </div>
    </div>
  );
}
