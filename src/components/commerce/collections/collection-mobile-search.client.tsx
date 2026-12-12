"use client";

import { ArrowLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";

import styles from "@/components/commerce/collections/collection-shop.module.css";

export function CollectionMobileSearch() {
  const router = useRouter();

  return (
    <div className={styles.mobileSearchRow}>
      <button aria-label="Go back" onClick={() => router.back()} type="button">
        <ArrowLeft aria-hidden="true" />
      </button>
      <button
        aria-label="Search products and collections"
        className={styles.mobileSearchTrigger}
        onClick={() => window.dispatchEvent(new Event("ra:open-search"))}
        type="button"
      >
        <Search aria-hidden="true" />
        <span>Search products, collections…</span>
      </button>
    </div>
  );
}
