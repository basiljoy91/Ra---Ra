import { Headphones, PackageCheck, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";

import styles from "@/components/commerce/collections/collection-shop.module.css";
import { Container } from "@/components/layout/container";

const assurances = [
  {
    href: "/shipping",
    label: "Delivery information",
    detail: "Timing and cost shown clearly",
    Icon: PackageCheck,
  },
  {
    href: "/returns",
    label: "Returns & withdrawal",
    detail: "Read the complete process",
    Icon: RefreshCw,
  },
  {
    href: "/privacy",
    label: "Secure checkout",
    detail: "Checkout is hosted by Shopify",
    Icon: ShieldCheck,
  },
  {
    href: "/contact",
    label: "Customer support",
    detail: "We are here to help",
    Icon: Headphones,
  },
] as const;

export function CollectionServiceStrip() {
  return (
    <section className={styles.serviceStrip} aria-label="Shopping information">
      <Container>
        <ul role="list">
          {assurances.map(({ href, label, detail, Icon }) => (
            <li key={label}>
              <Link href={href}>
                <Icon aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{detail}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
