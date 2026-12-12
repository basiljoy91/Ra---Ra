import type { ReactNode } from "react";

import { EditorialHero } from "@/components/editorial/editorial-hero";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import type { EditorialHeroConfig } from "@/types/editorial";

interface EditorialLayoutProps {
  hero: EditorialHeroConfig;
  children: ReactNode;
  as?: "article" | "div";
}

export function EditorialLayout({
  hero,
  children,
  as: Element = "div",
}: EditorialLayoutProps) {
  return (
    <LocalizedContent>
      <Element data-brand-page>
        <EditorialHero config={hero} />
        {children}
      </Element>
    </LocalizedContent>
  );
}
