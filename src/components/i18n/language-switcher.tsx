"use client";

import { useLocale } from "@/components/i18n/locale-provider.client";
import { cn } from "@/lib/utilities";

export function LanguageSwitcher({ className }: { className?: string; compact?: boolean }) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      aria-label={locale === "de" ? "Sprache ändern" : "Change language"}
      className={cn("language-switcher-pill", className)}
      data-locale={locale}
      role="group"
    >
      {(["en", "de"] as const).map((option) => (
        <button
          aria-label={option === "en" ? "Use English" : "Deutsch verwenden"}
          aria-pressed={locale === option}
          key={option}
          onClick={() => setLocale(option)}
          type="button"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
