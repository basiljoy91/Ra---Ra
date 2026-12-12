"use client";

import { BrandLogo } from "@/components/navigation/brand-logo";
import { DesktopNavigation } from "@/components/navigation/desktop-navigation";
import { HeaderActions } from "@/components/navigation/header-actions";
import { LiquidGlassNavLink } from "@/components/navigation/liquid-glass-nav-link";
import { Container } from "@/components/layout/container";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavigationItem } from "@/types/navigation";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

interface DesktopHeaderProps {
  navigation: readonly NavigationItem[];
  searchEnabled: boolean;
  cartEnabled: boolean;
  accountEnabled: boolean;
  cartCount: number;
  onSearch: () => void;
  onCart: () => void;
  onAccount: () => void;
  activeDialog: "search" | "cart" | "account" | null;
}

export function DesktopHeader({
  navigation,
  searchEnabled,
  cartEnabled,
  accountEnabled,
  cartCount,
  onSearch,
  onCart,
  onAccount,
  activeDialog,
}: DesktopHeaderProps) {
  const pathname = usePathname();

  if (pathname === "/") {
    return (
      <Container className="home-desktop-header hidden h-[var(--header-height-desktop)] min-[64rem]:grid min-[64rem]:grid-cols-[1fr_auto_1fr] min-[64rem]:items-center min-[64rem]:gap-8">
        <Link
          aria-label="Ra & Ra home"
          className="justify-self-start font-sans text-[1.05rem] font-semibold tracking-[0.24em] no-underline"
          href="/"
        >
          RA &amp; RA
        </Link>

        <DesktopNavigation items={navigation} />

        <div className="flex items-center justify-self-end gap-2">
          <LanguageSwitcher />
          <HeaderActions
            searchEnabled={searchEnabled}
            cartEnabled={cartEnabled}
            accountEnabled={accountEnabled}
            cartCount={cartCount}
            onSearch={onSearch}
            onCart={onCart}
            onAccount={onAccount}
            activeDialog={activeDialog}
            className="home-header-actions"
          />
        </div>
      </Container>
    );
  }

  return (
    <Container className="hidden h-[var(--header-height-desktop)] min-[64rem]:grid min-[64rem]:grid-cols-[1fr_auto_1fr] min-[64rem]:items-center min-[64rem]:gap-5">
      <DesktopNavigation
        items={navigation.filter((item) => item.id !== "journal").slice(0, 3)}
      />
      <BrandLogo className="justify-self-center" />
      <div className="flex items-center justify-self-end gap-3">
        <LanguageSwitcher compact />
        <LiquidGlassNavLink
          href="/journal"
          className="inline-flex min-h-11 items-center px-3 text-[0.6875rem] font-medium tracking-[0.1em] uppercase no-underline"
        >
          Journal
        </LiquidGlassNavLink>
        <HeaderActions
          searchEnabled={searchEnabled}
          cartEnabled={cartEnabled}
          accountEnabled={accountEnabled}
          cartCount={cartCount}
          onSearch={onSearch}
          onCart={onCart}
          onAccount={onAccount}
          activeDialog={activeDialog}
          className="justify-self-end"
        />
      </div>
    </Container>
  );
}
