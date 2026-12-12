import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { JournalIndexStructuredData } from "@/components/editorial/journal-index-structured-data";
import { NewsletterForm } from "@/components/forms/newsletter/newsletter-form";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import { Container } from "@/components/layout/container";
import { editorialHomepage } from "@/config/editorial-homepage";
import { siteConfig } from "@/config/site";
import { journalArticles, journalIndexSlugs } from "@/data/journal-stories";
import { submitNewsletterSignup } from "@/features/newsletter/newsletter-signup";
import { buildAbsoluteUrl } from "@/lib/utilities";
import styles from "./journal.module.css";

const title = "Stories Beyond — The RA & RA Journal";
const description =
  "Explore considered stories about clothing design, cotton, material texture, creative process, visual perspective and the ideas behind the RA & RA BEYOND collection.";

const categoryCards = [
  { label: "Process", href: "/journal/process-of-meaning", image: "/journal/journal-cotton-v1.jpg" },
  { label: "Perspective", href: "/journal/shift-in-perspective", image: "/journal/journal-fabric-v1.jpg" },
  { label: "Materials", href: "/journal/materials-within", image: "/editorial/washed-cotton-macro.png" },
  { label: "Atmosphere", href: "/journal/atmosphere-as-design", image: "/journal/journal-sky-v1.jpg" },
  { label: "Beyond", href: "/journal/beyond-time", image: "/campaign/hero-beyond-time.png" },
] as const;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: buildAbsoluteUrl("/journal", siteConfig.siteUrl) },
  openGraph: {
    title,
    description,
    url: buildAbsoluteUrl("/journal", siteConfig.siteUrl),
    images: [{
      url: "/journal/journal-sky-v1.jpg",
      width: 2176,
      height: 728,
      alt: "Warm clouds opening across a pale blue sky",
    }],
  },
};

export default function JournalIndexPage() {
  const stories = journalIndexSlugs.flatMap((slug) => {
    const article = journalArticles.find((candidate) => candidate.slug === slug);
    return article ? [article] : [];
  });
  const featured = journalArticles.find((article) => article.slug === "process-of-meaning")!;

  return (
    <LocalizedContent>
      <div className={styles.page} data-journal-index>
        <JournalIndexStructuredData articles={journalArticles} />

        <section className={styles.hero} aria-labelledby="journal-heading">
          <Image alt="Warm peach clouds across an open blue sky" className={styles.heroImage} fill priority sizes="100vw" src="/journal/journal-sky-v1.jpg" />
          <div className={styles.heroShade} aria-hidden="true" />
          <div className={styles.heroCopy}>
            <p>Journal</p>
            <h1 id="journal-heading">Stories Beyond.</h1>
            <span>Ideas. Process. Materials. Perspective.</span>
          </div>
        </section>

        <main className={styles.content} id="journal-stories">
          <Container width="full" className={styles.inner}>
            <article className={styles.featured}>
              <Image alt={featured.heroImage?.alt ?? featured.title} className={styles.featuredImage} fill priority sizes="(min-width: 1280px) 92rem, 100vw" src={featured.heroImage!.url} />
              <div className={styles.featuredShade} aria-hidden="true" />
              <div className={styles.featuredCopy}>
                <p>Featured story</p>
                <span aria-hidden="true" />
                <h2>The process<br />beyond.</h2>
                <strong>From idea to form.</strong>
                <Link href={`/journal/${featured.slug}`}>Read story <ArrowRight aria-hidden="true" size={16} /></Link>
              </div>
            </article>

            <nav aria-label="Journal themes" className={styles.categories}>
              {categoryCards.map((category) => (
                <Link href={category.href} key={category.label}>
                  <Image alt="" fill sizes="(min-width: 64rem) 20vw, 50vw" src={category.image} />
                  <span aria-hidden="true" />
                  <strong>{category.label}</strong>
                  <ArrowRight aria-hidden="true" size={20} />
                </Link>
              ))}
            </nav>

            <section aria-labelledby="all-stories-heading" className={styles.storiesSection}>
              <header className={styles.sectionHeader}>
                <h2 id="all-stories-heading">All stories</h2>
                <span aria-hidden="true" />
                <a href="#all-stories-heading">View all <ArrowRight aria-hidden="true" size={15} /></a>
              </header>

              <div className={styles.storyGrid}>
                {stories.map((article) => (
                  <article className={styles.storyCard} key={article.slug}>
                    <Link className={styles.storyImageLink} href={`/journal/${article.slug}`}>
                      <Image alt={article.heroImage?.alt ?? article.title} fill sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 48vw, 100vw" src={article.heroImage!.url} />
                    </Link>
                    <div className={styles.storyCardCopy}>
                      <div>
                        <h3><Link href={`/journal/${article.slug}`}>{article.title}.</Link></h3>
                        <p>{article.excerpt}</p>
                      </div>
                      <Link aria-label={`Read ${article.title}`} href={`/journal/${article.slug}`}><ArrowRight aria-hidden="true" size={20} /></Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className={styles.seriesBanner} aria-labelledby="series-heading">
              <Image alt="Models wearing black RA & RA BEYOND T-shirts in an architectural setting" fill sizes="(min-width: 1280px) 92rem, 100vw" src="/campaign/beyond-v2/desktop/beyond-limits.png" />
              <div aria-hidden="true" />
              <div className={styles.seriesCopy}>
                <p>The BEYOND series</p>
                <h2 id="series-heading">One form.<br />Four meanings.</h2>
                <Link href="/collections/beyond">Explore the series <ArrowRight aria-hidden="true" size={15} /></Link>
              </div>
            </section>
          </Container>
        </main>

        <section className={styles.newsletter} aria-labelledby="journal-newsletter-heading">
          <Container width="full" className={styles.newsletterInner}>
            <h2 id="journal-newsletter-heading">Stay beyond.</h2>
            <NewsletterForm action={submitNewsletterSignup} config={editorialHomepage.newsletter} variant="editorial" />
          </Container>
        </section>
      </div>
    </LocalizedContent>
  );
}
