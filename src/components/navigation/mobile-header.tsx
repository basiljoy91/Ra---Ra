"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLocale } from "@/components/i18n/locale-provider.client";
import { Container } from "@/components/layout/container";
import { BrandLogo } from "@/components/navigation/brand-logo";
import { HeaderActions } from "@/components/navigation/header-actions";

interface MobileHeaderProps {
  menuOpen: boolean;
  activeDialog: "search" | "cart" | "account" | null;
  searchEnabled: boolean;
  cartEnabled: boolean;
  accountEnabled: boolean;
  cartCount: number;
  onMenu: () => void;
  onSearch: () => void;
  onCart: () => void;
  onAccount: () => void;
}

export function MobileHeader({
  menuOpen,
  activeDialog,
  searchEnabled,
  cartEnabled,
  accountEnabled,
  cartCount,
  onMenu,
  onSearch,
  onCart,
  onAccount,
}: MobileHeaderProps) {
  const { translate } = useLocale();
  const pathname = usePathname();

  if (pathname.startsWith("/collections/")) {
    return (
      <Container className="grid h-[var(--header-height-mobile)] grid-cols-[1fr_auto] items-center gap-3 px-5 min-[64rem]:hidden">
        <Link
          className="justify-self-start font-sans text-[1.55rem] font-medium tracking-[0.14em] no-underline"
          href="/"
          aria-label={translate("Ra & Ra home")}
        >
          RA &amp; RA
        </Link>
        <HeaderActions
          searchEnabled={searchEnabled}
          cartEnabled={cartEnabled}
          accountEnabled={false}
          cartCount={cartCount}
          onSearch={onSearch}
          onCart={onCart}
          onAccount={onAccount}
          compact
          activeDialog={activeDialog}
          className="justify-self-end gap-1"
        />
      </Container>
    );
  }

  return (
    <Container className="grid h-[var(--header-height-mobile)] grid-cols-[1fr_auto_1fr] items-center gap-1 max-[47.999rem]:px-3 min-[64rem]:hidden">
      <button
        type="button"
        aria-label={translate("Open navigation menu")}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation-drawer"
        onClick={onMenu}
        className="inline-flex size-11 items-center justify-center justify-self-start rounded-full border border-transparent transition-colors duration-[var(--duration-fast)] hover:border-border hover:bg-surface-muted"
      >
        <Menu aria-hidden="true" size={21} strokeWidth={1.7} />
      </button>

      <Link
        className="hidden justify-self-center font-serif text-[1.9rem] font-bold leading-none tracking-[-0.045em] no-underline max-[47.999rem]:block"
        href="/"
        aria-label={translate("Ra & Ra home")}
      >
        Ra &amp; Ra
      </Link>
      <BrandLogo compact className="justify-self-center max-[47.999rem]:hidden" />

      <HeaderActions
        searchEnabled={searchEnabled}
        cartEnabled={cartEnabled}
        accountEnabled={accountEnabled}
        cartCount={cartCount}
        onSearch={onSearch}
        onCart={onCart}
        onAccount={onAccount}
        compact
        activeDialog={activeDialog}
        className="justify-self-end"
      />
    </Container>
  );
}
