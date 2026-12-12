import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleMetadata } from "@/components/editorial/article-metadata";
import { ArticleStructuredData } from "@/components/editorial/article-structured-data";
import { RichText } from "@/components/editorial/rich-text";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import { Container } from "@/components/layout/container";
import { siteConfig } from "@/config/site";
import { getJournalArticle, getRelatedJournalArticles, journalArticles } from "@/data/journal-stories";
import { buildAbsoluteUrl } from "@/lib/utilities";
import styles from "./article.module.css";

interface JournalArticleRouteProps { params: Promise<{ slug: string }>; }

export function generateStaticParams() {
  return journalArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: JournalArticleRouteProps): Promise<Metadata> {
  const article = getJournalArticle((await params).slug);
  if (!article) return {};
  const canonicalUrl = buildAbsoluteUrl(`/journal/${article.slug}`, siteConfig.siteUrl);
  return {
    title: `${article.title} — RA & RA Journal`,
    description: article.excerpt,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: canonicalUrl,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: article.heroImage ? [{ url: article.heroImage.url, width: article.heroImage.width, height: article.heroImage.height, alt: article.heroImage.alt }] : [],
    },
  };
}

export default async function JournalArticlePage({ params }: JournalArticleRouteProps) {
  const article = getJournalArticle((await params).slug);
  if (!article) notFound();
  const related = getRelatedJournalArticles(article);

  return (
    <LocalizedContent>
      <article className={styles.page}>
        <ArticleStructuredData article={article} />
        <header className={styles.hero}>
          {article.heroImage ? <Image alt={article.heroImage.alt} className={styles.heroImage} fill priority sizes="100vw" src={article.heroImage.url} /> : null}
          <div className={styles.heroShade} aria-hidden="true" />
          <Container width="full" className={styles.heroInner}>
            <Link className={styles.backLink} href="/journal"><ArrowLeft aria-hidden="true" size={15} /> Journal</Link>
            <div className={styles.heroCopy}>
              <p>{article.category ?? "Journal"}</p>
              <h1>{article.title}.</h1>
              <span>{article.excerpt}</span>
            </div>
          </Container>
        </header>

        <section className={styles.body}>
          <Container width="content" className={styles.bodyInner}>
            <ArticleMetadata article={article} />
            <RichText blocks={article.content} className={styles.prose!} />
          </Container>
        </section>

        {related.length ? (
          <section className={styles.related} aria-labelledby="related-heading">
            <Container width="full" className={styles.relatedInner}>
              <div className={styles.relatedHeader}>
                <div><p>Continue reading</p><h2 id="related-heading">Related stories</h2></div>
                <Link href="/journal">View all <ArrowRight aria-hidden="true" size={15} /></Link>
              </div>
              <div className={styles.relatedGrid}>
                {related.map((item) => (
                  <article key={item.slug}>
                    <Link className={styles.relatedImage} href={`/journal/${item.slug}`}>
                      <Image alt={item.heroImage?.alt ?? item.title} fill sizes="(min-width: 64rem) 31vw, 100vw" src={item.heroImage!.url} />
                    </Link>
                    <h3><Link href={`/journal/${item.slug}`}>{item.title}</Link></h3>
                    <p>{item.excerpt}</p>
                  </article>
                ))}
              </div>
            </Container>
          </section>
        ) : null}
      </article>
    </LocalizedContent>
  );
}
