"use client";

import { Moon, Sun } from "lucide-react";
import { BrandLogo } from "@/components/navigation/brand-logo";
import { DesktopNavigation } from "@/components/navigation/desktop-navigation";
import { HeaderActions } from "@/components/navigation/header-actions";
import { Container } from "@/components/layout/container";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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

type HomeHeaderTheme = "day" | "night";

function HomepageThemeToggle() {
  const [theme, setTheme] = useState<HomeHeaderTheme>("day");

  useEffect(() => {
    const stored = window.localStorage.getItem("ra.home-header-theme");
    if (stored !== "night") return;

    const frame = window.requestAnimationFrame(() => {
      setTheme("night");
      document.documentElement.dataset.homeTheme = "night";
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  function chooseTheme(nextTheme: HomeHeaderTheme) {
    setTheme(nextTheme);
    document.documentElement.dataset.homeTheme = nextTheme;
    window.localStorage.setItem("ra.home-header-theme", nextTheme);
  }

  return (
    <div
      aria-label="Homepage appearance"
      className="home-theme-toggle inline-flex h-8 items-center rounded-full border border-current/35 bg-[#101820] p-[2px]"
      data-theme={theme}
      role="group"
    >
      <button
        aria-label="Use light navigation"
        aria-pressed={theme === "day"}
        className="grid size-7 place-items-center rounded-full transition-[background-color,color] duration-200 aria-pressed:bg-[#f6ead9] aria-pressed:text-[#171715]"
        onClick={() => chooseTheme("day")}
        type="button"
      >
        <Sun aria-hidden="true" size={15} strokeWidth={1.9} />
      </button>
      <button
        aria-label="Use dark navigation"
        aria-pressed={theme === "night"}
        className="grid size-7 place-items-center rounded-full text-white transition-[background-color,color] duration-200 aria-pressed:bg-white aria-pressed:text-[#171715]"
        onClick={() => chooseTheme("night")}
        type="button"
      >
        <Moon aria-hidden="true" size={15} strokeWidth={1.9} />
      </button>
    </div>
  );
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
          <HomepageThemeToggle />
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
        <Link
          href="/journal"
          className="inline-flex min-h-11 items-center px-2 text-[0.6875rem] font-medium tracking-[0.1em] uppercase no-underline"
        >
          Journal
        </Link>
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
