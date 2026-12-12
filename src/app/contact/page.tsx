import {
  ArrowRight,
  Box,
  Mail,
  Package,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SupportContactForm } from "@/components/forms/contact/contact-form";
import { SupportTopics } from "@/components/support/support-topics.client";
import { submitLegalContact } from "@/features/legal/legal-submissions";
import { createLegalMetadata } from "@/lib/legal/metadata";

import styles from "./contact.module.css";

export const metadata = createLegalMetadata(
  "/contact",
  "Support & Kontakt",
  "Hilfe zu Bestellungen, Versand, Rücksendungen, Größen, Produkten und Kundenkonto bei Ra & Ra.",
);

export default function ContactPage() {
  return (
    <div className={styles.page} data-contact-support-page>
      <section className={styles.hero} aria-labelledby="contact-heading">
        <Image
          alt="A Ra & Ra model wearing a black Beyond Limits T-shirt"
          className={styles.heroImage}
          fill
          priority
          sizes="100vw"
          src="/products/beyond-limits/female-concrete-editorial.png"
        />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>RA &amp; RA / SUPPORT <span aria-hidden="true" /></p>
          <h1 id="contact-heading">How can we help?</h1>
          <p>We&apos;re here for you.</p>
        </div>
      </section>

      <div className={styles.content}>
        <SupportTopics />

        <Link className={styles.withdrawal} href="/widerruf">
          <Package aria-hidden="true" />
          <span aria-hidden="true" className={styles.withdrawalDivider} />
          <span>Statutory withdrawal · Start online without a login or reason</span>
          <ArrowRight aria-hidden="true" className={styles.withdrawalArrow} />
        </Link>

        <section className={styles.contactSection} aria-labelledby="request-heading">
          <div className={styles.contactIntro}>
            <p className={styles.eyebrow}>CONTACT <span aria-hidden="true" /></p>
            <h2>We&apos;re happy to help</h2>
            <p>Questions about your order, a return or your account? Our support team is here for you.</p>
            <span aria-hidden="true" className={styles.introRule} />
            <p>Browse the help topics above or send a request — we&apos;ll get back to you as soon as possible.</p>
          </div>

          <div className={styles.formPanel}>
            <div className={styles.formHeading}>
              <h2 id="request-heading">Send a request</h2>
              <p>Can&apos;t find what you&apos;re looking for? Send us a message and we&apos;ll get back to you.</p>
            </div>
            <SupportContactForm action={submitLegalContact} />
          </div>
        </section>

        <section className={styles.quickContacts} aria-label="Direct support links">
          <a href="mailto:contact@raundra.com" className={styles.quickContact}>
            <Mail aria-hidden="true" />
            <span><strong>Contact us</strong><small>contact@raundra.com</small></span>
          </a>
          <Link href="/returns" className={styles.quickContact}>
            <Box aria-hidden="true" />
            <span><strong>Shipping &amp; returns</strong><small>View details <ArrowRight aria-hidden="true" /></small></span>
          </Link>
        </section>
      </div>

      <div className={styles.horizon} aria-hidden="true">
        <Image alt="" fill sizes="100vw" src="/journal/journal-sky-v1.jpg" />
        <i className={styles.mountainBack} />
        <i className={styles.mountainFront} />
      </div>
    </div>
  );
}
