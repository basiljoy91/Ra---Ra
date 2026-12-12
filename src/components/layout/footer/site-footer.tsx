import Link from "next/link";

import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { Container } from "@/components/layout/container";
import { MarketSelector } from "@/components/layout/footer/market-selector.client";
import styles from "@/components/layout/footer/site-footer.module.css";
import { BrandLogo } from "@/components/navigation/brand-logo";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";
import type { StorefrontMarketOption } from "@/config/storefront-markets";
import type { FooterConfig } from "@/types/footer";

type SiteFooterProps = {
  config: FooterConfig;
  marketOptions: readonly StorefrontMarketOption[];
  selectedCountryCode: string;
};

export function SiteFooter({ config, marketOptions, selectedCountryCode }: SiteFooterProps) {
  return (
    <footer className={styles.footer} data-site-footer>
      <Container className={styles.desktopFooter} width="full">
        <div className={styles.footerMain}>
          <div className={styles.brandColumn}>
            <BrandLogo large className={styles.brandLogo!} />
            <p>{config.tagline}</p>
          </div>

          <nav aria-label="Footer navigation" className={styles.navigation}>
            {config.navigationGroups.map((group) => (
              <section key={group.id} aria-labelledby={`footer-${group.id}`}>
                <h2 id={`footer-${group.id}`}>{group.label}</h2>
                <ul role="list">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      <Link href={link.href}>
                        {link.label.toLowerCase().includes("beyond") ? (
                          <AnimatedEclipseText text={link.label} />
                        ) : link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>

          <div className={styles.marketColumn}>
            <LanguageSwitcher />
            <MarketSelector initialCountryCode={selectedCountryCode} markets={marketOptions} />
            <p>Payment methods are displayed exclusively in Shopify checkout.</p>
          </div>
        </div>

        <div className={styles.withdrawalRow}>
          <p>Declare your statutory withdrawal online — without a login or a reason.</p>
          <Link href="/widerruf">Declare withdrawal</Link>
        </div>

        <div className={styles.bottomRow}>
          <p>{config.copyrightNotice}</p>
          <div>
            <Link href="/impressum">Legal notice</Link><span aria-hidden="true">|</span>
            <Link href="/privacy">Privacy</Link><span aria-hidden="true">|</span>
            <Link href="/terms">Terms</Link><span aria-hidden="true">|</span>
            <Link href="/cookie-einstellungen">Cookie settings</Link>
          </div>
        </div>
      </Container>

      <Container className={styles.mobileFooter} width="full">
        <div className={styles.mobileBrand}>
          <BrandLogo large className={styles.brandLogo!} />
          <p>{config.tagline}</p>
        </div>

        <nav aria-label="Mobile footer navigation" className={styles.mobileNavigation}>
          {config.navigationGroups.map((group) => (
            <details key={group.id}>
              <summary>{group.label}<span aria-hidden="true">+</span></summary>
              <ul role="list">
                {group.links.map((link) => (
                  <li key={link.id}>
                    <Link href={link.href}>
                      {link.label.toLowerCase().includes("beyond") ? (
                        <AnimatedEclipseText text={link.label} />
                      ) : link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>

        <Link className={styles.mobileWithdrawal} href="/widerruf">Declare withdrawal</Link>

        <div className={styles.mobileMarket}>
          <span>{config.market.marketLabel} · {config.market.currencyLabel}</span>
          <LanguageSwitcher compact />
        </div>

        <div className={styles.mobileLegal}>
          <Link href="/impressum">Legal notice</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/cookie-einstellungen">Cookie settings</Link>
        </div>
        <p className={styles.mobileCopyright}>{config.copyrightNotice}</p>
      </Container>
    </footer>
  );
}
