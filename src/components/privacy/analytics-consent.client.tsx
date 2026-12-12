"use client";

import Script from "next/script";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useLocale } from "@/components/i18n/locale-provider.client";
import type { AnalyticsPublicConfiguration } from "@/config/analytics.server";

const CONSENT_COOKIE = "ra_analytics_consent";
const CONSENT_MAX_AGE = 60 * 60 * 24 * 180;

type AnalyticsPreference = "accepted" | "rejected" | null;

type AnalyticsConsentContextValue = {
  configuration: AnalyticsPublicConfiguration;
  preference: AnalyticsPreference;
  ready: boolean;
  setPreference: (preference: Exclude<AnalyticsPreference, null>) => void;
};

const AnalyticsConsentContext = createContext<AnalyticsConsentContextValue | null>(null);

function readPreference(): AnalyticsPreference {
  const value = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))
    ?.split("=")[1];
  return value === "accepted" || value === "rejected" ? value : null;
}

export function AnalyticsConsentManager({
  children,
  configuration,
}: {
  children: ReactNode;
  configuration: AnalyticsPublicConfiguration;
}) {
  const { locale } = useLocale();
  const [preference, setPreferenceState] = useState<AnalyticsPreference>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPreferenceState(readPreference());
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const setPreference = useCallback((next: Exclude<AnalyticsPreference, null>) => {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${next}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secure}`;
    setPreferenceState(next);
  }, []);

  const value = useMemo(
    () => ({ configuration, preference, ready, setPreference }),
    [configuration, preference, ready, setPreference],
  );
  const copy = locale === "de"
    ? {
        title: "Dürfen wir die Nutzung anonymisiert messen?",
        text: "Optionale Analyse hilft uns, die Nutzerführung zu verbessern. Sie wird nur nach deiner Einwilligung geladen und kann jederzeit in den Cookie-Einstellungen deaktiviert werden.",
        accept: "Analyse erlauben",
        reject: "Nur notwendige",
      }
    : {
        title: "May we measure site usage?",
        text: "Optional analytics helps us improve the experience. It loads only after your consent and can be disabled at any time in Cookie Settings.",
        accept: "Allow analytics",
        reject: "Necessary only",
      };

  return (
    <AnalyticsConsentContext.Provider value={value}>
      {children}
      {configuration.enabled && preference === "accepted" && configuration.scriptSrc && configuration.siteDomain ? (
        <Script
          data-domain={configuration.siteDomain}
          id="ra-consented-analytics"
          src={configuration.scriptSrc}
          strategy="afterInteractive"
        />
      ) : null}
      {configuration.enabled && ready && preference === null ? (
        <section
          aria-labelledby="analytics-consent-title"
          className="fixed right-3 bottom-[calc(var(--mobile-bottom-nav-height)+0.75rem+env(safe-area-inset-bottom))] left-3 z-[var(--z-toast)] mx-auto max-w-2xl border border-border bg-surface p-5 text-foreground shadow-[var(--shadow-raised)] md:right-5 md:bottom-5 md:left-auto md:p-6"
          role="dialog"
        >
          <h2 className="font-serif text-2xl leading-none" id="analytics-consent-title">{copy.title}</h2>
          <p className="mt-3 text-sm leading-6 text-foreground-muted">{copy.text}</p>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button className="min-h-11 border border-border px-4 text-sm font-semibold" onClick={() => setPreference("rejected")} type="button">
              {copy.reject}
            </button>
            <button className="min-h-11 bg-button px-4 text-sm font-semibold text-button-foreground" onClick={() => setPreference("accepted")} type="button">
              {copy.accept}
            </button>
          </div>
        </section>
      ) : null}
    </AnalyticsConsentContext.Provider>
  );
}

export function AnalyticsConsentControls() {
  const context = useContext(AnalyticsConsentContext);
  const { locale } = useLocale();
  if (!context) throw new Error("AnalyticsConsentControls must be rendered inside AnalyticsConsentManager.");

  const { configuration, preference, ready, setPreference } = context;
  const copy = locale === "de"
    ? {
        unavailable: "Derzeit ist kein optionaler Analysedienst konfiguriert. Es werden keine Analyse-Skripte geladen.",
        status: "Aktuelle Auswahl",
        accepted: "Analyse erlaubt",
        rejected: "Nur notwendige Technologien",
        undecided: "Noch keine Auswahl",
        accept: "Analyse erlauben",
        reject: "Analyse deaktivieren",
      }
    : {
        unavailable: "No optional analytics service is currently configured. No analytics scripts are loaded.",
        status: "Current choice",
        accepted: "Analytics allowed",
        rejected: "Necessary technologies only",
        undecided: "No choice yet",
        accept: "Allow analytics",
        reject: "Disable analytics",
      };

  if (!configuration.enabled) return <p>{copy.unavailable}</p>;
  const status = !ready || preference === null
    ? copy.undecided
    : preference === "accepted"
      ? copy.accepted
      : copy.rejected;

  return (
    <div className="border border-border bg-surface p-5">
      <p><strong>{copy.status}:</strong> {status}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button className="min-h-11 bg-button px-4 text-sm font-semibold text-button-foreground" onClick={() => setPreference("accepted")} type="button">
          {copy.accept}
        </button>
        <button className="min-h-11 border border-border px-4 text-sm font-semibold" onClick={() => setPreference("rejected")} type="button">
          {copy.reject}
        </button>
      </div>
    </div>
  );
}
