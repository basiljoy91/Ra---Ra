"use client";

import { usePathname } from "next/navigation";

import { LiquidGlassNavLink } from "@/components/navigation/liquid-glass-nav-link";
import { NavigationDropdown } from "@/components/navigation/navigation-dropdown";
import { useLocale } from "@/components/i18n/locale-provider.client";
import { cn, isNavigationHrefCurrent } from "@/lib/utilities";
import type { NavigationItem } from "@/types/navigation";

interface DesktopNavigationProps {
  items: readonly NavigationItem[];
}

export function DesktopNavigation({ items }: DesktopNavigationProps) {
  const pathname = usePathname();
  const { translate } = useLocale();
  const enabledItems = items.filter((item) => item.enabled !== false);

  return (
    <nav aria-label={translate("Primary navigation")} className="h-full">
      <ul role="list" className="m-0 flex h-full list-none items-center gap-1 p-0">
        {enabledItems.map((item) => (
          <li key={item.id} className="flex h-full items-center">
            {item.children?.some((child) => child.enabled !== false) ? (
              <NavigationDropdown item={item} pathname={pathname} />
            ) : item.href ? (
              <LiquidGlassNavLink
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                aria-current={
                  isNavigationHrefCurrent(pathname, item.href) ? "page" : undefined
                }
              className={cn(
                  "inline-flex min-h-11 items-center rounded-sm px-3 text-[0.6875rem] font-medium tracking-[0.1em] uppercase no-underline",
                  isNavigationHrefCurrent(pathname, item.href) && "text-accent",
                )}
              >
                {translate(item.label)}
              </LiquidGlassNavLink>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}
