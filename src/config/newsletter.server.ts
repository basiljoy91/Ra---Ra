import "server-only";

export type NewsletterConfiguration = {
  enabled: boolean;
  endpoint: string | null;
  secret: string | null;
  providerName: string | null;
  consentVersion: string;
};

function resolveHttpsEndpoint(value: string | undefined): string | null {
  if (!value?.trim()) return null;

  try {
    const endpoint = new URL(value.trim());
    if (endpoint.protocol !== "https:") return null;
    return endpoint.toString();
  } catch {
    return null;
  }
}

export function getNewsletterConfiguration(): NewsletterConfiguration {
  const endpoint = resolveHttpsEndpoint(process.env.RA_NEWSLETTER_SUBSCRIBE_ENDPOINT);
  const secret = process.env.RA_NEWSLETTER_SUBSCRIBE_SECRET?.trim() || null;
  const providerName = process.env.RA_NEWSLETTER_PROVIDER_NAME?.trim() || null;

  return {
    enabled: Boolean(endpoint && secret && providerName),
    endpoint,
    secret,
    providerName,
    consentVersion: "2026-12-11",
  };
}
