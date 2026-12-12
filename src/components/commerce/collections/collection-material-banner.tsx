import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import type { Product } from "@/lib/commerce";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";
import styles from "@/components/commerce/collections/collection-shop.module.css";

export function CollectionMaterialBanner({
  products,
}: {
  products: readonly Product[];
}) {
  const product = products.find((item) => item.details?.material || item.details?.fit);
  if (!product) return null;

  return (
    <section
      aria-labelledby="collection-material-heading"
      className={styles.materialSection}
    >
      <Container>
        <div className={styles.materialBanner}>
          <Image
            alt="Ivory fabric moving in soft light"
            className={styles.materialImage}
            fill
            loading="lazy"
            sizes="(min-width: 768px) 80vw, 100vw"
            src="/journal/journal-fabric-v1.jpg"
          />
          <div className={styles.materialShade} />
          <div className={styles.materialCopy}>
            <p><AnimatedEclipseText text="The BEYOND collection" /></p>
            <h2
              id="collection-material-heading"
            >
              Four perspectives.
            </h2>
            <p className={styles.materialTagline}>One mindset.</p>
            <Link
              className={styles.materialCta}
              href="/about"
            >
              <AnimatedEclipseText text="Discover beyond" /> <ArrowRight aria-hidden="true" size={15} />
            </Link>
            <ol className={styles.perspectiveIndex} aria-label="The four BEYOND perspectives">
              <li>Time</li><li>Fear</li><li>Reality</li><li>Limits</li>
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
