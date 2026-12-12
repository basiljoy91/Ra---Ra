import { ArrowRight } from "lucide-react";
import Link from "next/link";

import styles from "@/components/commerce/collections/collection-shop.module.css";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";

export function CollectionMobileJournalBanner() {
  return (
    <>
      <section className={styles.mobileJournalBanner} aria-labelledby="mobile-shop-journal-title">
        <div>
          <h2 id="mobile-shop-journal-title"><AnimatedEclipseText text="The BEYOND Journal" /></h2>
          <p>Ideas, people, and perspectives.</p>
          <Link href="/journal">Explore Journal <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
      <nav className={styles.mobileShopFooterNav} aria-label="Shop page navigation">
        <Link aria-current="page" href="/collections/beyond">Shop</Link>
        <Link href="/about">About</Link>
        <Link href="/journal">Journal</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </>
  );
}
