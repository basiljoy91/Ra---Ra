import "server-only";

export type AnalyticsPublicConfiguration = {
  enabled: boolean;
  provider: "plausible" | null;
  providerName: string | null;
  siteDomain: string | null;
  scriptSrc: string | null;
};

function validHttpsUrl(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function getAnalyticsConfiguration(): AnalyticsPublicConfiguration {
  const provider = process.env.ANALYTICS_PROVIDER?.trim().toLowerCase();
  if (provider !== "plausible") {
    return {
      enabled: false,
      provider: null,
      providerName: null,
      siteDomain: null,
      scriptSrc: null,
    };
  }

  const siteDomain = process.env.PLAUSIBLE_SITE_DOMAIN?.trim() || null;
  const scriptSrc = validHttpsUrl(process.env.PLAUSIBLE_SCRIPT_SRC);
  const enabled = Boolean(siteDomain && scriptSrc);

  return {
    enabled,
    provider: enabled ? "plausible" : null,
    providerName: enabled ? "Plausible Analytics" : null,
    siteDomain: enabled ? siteDomain : null,
    scriptSrc: enabled ? scriptSrc : null,
  };
}
