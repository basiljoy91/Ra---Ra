"use client";

import {
  ArrowRight,
  Box,
  CreditCard,
  Package,
  RefreshCw,
  Ruler,
  Search,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import styles from "@/app/contact/contact.module.css";

const topics = [
  { href: "/shipping", title: "Orders & Delivery", description: "Check your order, shipping and delivery.", icon: Package, keywords: "order status delivery shipping sendung bestellung" },
  { href: "/returns", title: "Returns & Refunds", description: "Exchanges, returns and refund process.", icon: RefreshCw, keywords: "exchange return refund widerruf rücksendung" },
  { href: "/size-guide", title: "Size Guide", description: "Find your fit.", icon: Ruler, keywords: "size fit measurement größe passform" },
  { href: "/faq#payment", title: "Payments", description: "Payment methods and security.", icon: CreditCard, keywords: "payment checkout card zahlung" },
  { href: "/faq#products", title: "Product Questions", description: "Materials, care and other details.", icon: Box, keywords: "product material care wash pflege" },
  { href: "/faq", title: "Account & FAQs", description: "Manage your account and common questions.", icon: UserRound, keywords: "account login faq konto" },
] as const;

export function SupportTopics() {
  const [query, setQuery] = useState("");
  const visibleTopics = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return topics;
    return topics.filter((topic) => `${topic.title} ${topic.description} ${topic.keywords}`.toLowerCase().includes(normalized));
  }, [query]);

  return (
    <section className={styles.topicSection} aria-label="Help topics">
      <label className={styles.topicSearch}>
        <span className="sr-only">Search help topics</span>
        <Search aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help topics..."
        />
      </label>

      <div className={styles.topicGrid}>
        {visibleTopics.map((topic) => {
          const Icon = topic.icon;
          return (
            <Link className={styles.topicCard} href={topic.href} key={topic.title}>
              <Icon aria-hidden="true" className={styles.topicIcon} />
              <span className={styles.topicText}>
                <strong>{topic.title}</strong>
                <small>{topic.description}</small>
              </span>
              <ArrowRight aria-hidden="true" className={styles.topicArrow} />
            </Link>
          );
        })}
      </div>
      {visibleTopics.length === 0 ? (
        <p className={styles.noResults}>No matching topic. Send us a request below and we&apos;ll help.</p>
      ) : null}
    </section>
  );
}
