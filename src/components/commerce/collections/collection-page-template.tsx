import { CollectionEmptyState } from "@/components/commerce/collections/collection-empty-state";
import { CollectionHero } from "@/components/commerce/collections/collection-hero";
import { CollectionMaterialBanner } from "@/components/commerce/collections/collection-material-banner";
import { CollectionMobileJournalBanner } from "@/components/commerce/collections/collection-mobile-journal-banner";
import { CollectionMobileSearch } from "@/components/commerce/collections/collection-mobile-search.client";
import { CollectionNewsletter } from "@/components/commerce/collections/collection-newsletter";
import { CollectionResults } from "@/components/commerce/collections/collection-results";
import { CollectionServiceStrip } from "@/components/commerce/collections/collection-service-strip";
import styles from "@/components/commerce/collections/collection-shop.module.css";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import type {
  CollectionCatalogEntry,
  CollectionFilter,
  CollectionQueryResult,
  CollectionQueryState,
} from "@/types/collection";
import type { ProductCardQuickAddHandler } from "@/types/product-card";

interface CollectionPageTemplateProps {
  entry: CollectionCatalogEntry;
  filters: readonly CollectionFilter[];
  query: CollectionQueryResult;
  quickAddAction?: ProductCardQuickAddHandler;
  state: CollectionQueryState;
}

export function CollectionPageTemplate({
  entry,
  filters,
  query,
  quickAddAction,
  state,
}: CollectionPageTemplateProps) {
  const active = entry.status === "active";

  return (
    <LocalizedContent>
      <div className={styles.page} data-shop-collection>
        <CollectionMobileSearch />
        <CollectionHero
          entry={entry}
          {...(active ? { productCount: query.totalProducts } : {})}
        />
        {active ? (
          <>
          <CollectionResults
            collectionHandle={entry.collection.handle}
            collectionLabel={entry.collection.title}
            filters={filters}
            query={query}
            state={state}
            {...(quickAddAction ? { quickAddAction } : {})}
          />
          <CollectionMaterialBanner products={entry.collection.products} />
            <CollectionMobileJournalBanner />
            <CollectionServiceStrip />
            <CollectionNewsletter />
          </>
        ) : (
          <Section spacing="md" tone="background">
            <Container>
              <CollectionEmptyState
                collectionHref={`/collections/${entry.collection.handle}`}
                kind="collection-empty"
              />
            </Container>
          </Section>
        )}
      </div>
    </LocalizedContent>
  );
}
