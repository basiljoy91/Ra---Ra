"use client";

import { House, Search, ShoppingBag, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLocale } from "@/components/i18n/locale-provider.client";
import { ShopInlineSearch } from "@/components/navigation/shop-inline-search";
import { cn } from "@/lib/utilities";

export function MobileBottomNavigation({
  cartCount,
  onSearch,
  onCart,
}: {
  cartCount: number;
  onSearch: () => void;
  onCart: () => void;
}) {
  const pathname = usePathname();
  const { translate } = useLocale();
  const shopActive =
    pathname.startsWith("/collections") || pathname.startsWith("/products");
  const itemClass =
    "relative flex min-h-14 min-w-0 flex-1 items-center justify-center gap-0.5 px-1 pt-1 pb-0.5 text-[0.625rem] font-semibold no-underline transition-colors";

  return (
    <nav
      aria-label={translate("Homepage shortcuts")}
      className="fixed inset-x-0 bottom-0 z-[30] min-h-[var(--mobile-bottom-nav-height)] items-stretch border-t border-[#c7c0b7] bg-[#f2eee7]/97 px-1 pb-[env(safe-area-inset-bottom)] text-[#171715] shadow-[0_-0.5rem_1.5rem_rgb(23_23_21_/_0.08)] backdrop-blur-md"
      data-mobile-bottom-navigation
    >
      <Link aria-current={pathname === "/" ? "page" : undefined} className={cn(itemClass, pathname === "/" && "font-bold")} href="/">
        <span className="flex flex-col items-center gap-0.5"><House aria-hidden="true" fill={pathname === "/" ? "currentColor" : "none"} size={20} strokeWidth={1.6} />{translate("Home")}</span>
      </Link>
      <Link aria-current={shopActive ? "page" : undefined} className={cn(itemClass, shopActive && "font-bold")} href="/collections/beyond">
        <span className="flex flex-col items-center gap-0.5"><ShoppingBag aria-hidden="true" size={20} strokeWidth={1.6} />{translate("Shop")}</span>
      </Link>
      {shopActive ? (
        <ShopInlineSearch placement="bottom" />
      ) : (
        <button className={itemClass} type="button" onClick={onSearch} aria-label={translate("Open search")}>
          <span className="flex flex-col items-center gap-0.5"><Search aria-hidden="true" size={20} strokeWidth={1.6} />{translate("Search")}</span>
        </button>
      )}
      <button className={itemClass} type="button" onClick={onCart} aria-label={translate(`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`)}>
        <span className="relative flex flex-col items-center gap-0.5">
          <ShoppingCart aria-hidden="true" size={21} strokeWidth={1.6} />{translate("Cart")}
          {cartCount > 0 ? (
            <span aria-hidden="true" className="absolute -top-1 left-[calc(50%+0.2rem)] grid min-h-4 min-w-4 place-items-center rounded-full bg-[#111] px-1 text-[0.5625rem] leading-none text-white">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          ) : null}
        </span>
      </button>
    </nav>
  );
}
