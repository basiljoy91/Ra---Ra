"use server";

import { randomUUID } from "node:crypto";

import { cookies } from "next/headers";

import { getNewsletterConfiguration } from "@/config/newsletter.server";
import { isAppLocale, localeCookieName } from "@/i18n/config";
import { validateNewsletterEmail } from "@/lib/validation/newsletter";
import type { NewsletterFormState } from "@/types/newsletter";

const REQUEST_TIMEOUT_MS = 8_000;

type ProviderReceipt = {
  accepted?: unknown;
  status?: unknown;
  reference?: unknown;
};

function messages(locale: "de" | "en") {
  return locale === "de"
    ? {
        invalid: "Bitte prüfe die markierte E-Mail-Adresse.",
        unavailable: "Die Newsletter-Anmeldung ist derzeit nicht verfügbar.",
        failure: "Die Anmeldung konnte nicht gespeichert werden. Bitte versuche es später erneut.",
        success: "Fast geschafft. Bitte bestätige die Anmeldung über den Link in deiner E-Mail.",
      }
    : {
        invalid: "Please check the highlighted email address.",
        unavailable: "Newsletter signup is currently unavailable.",
        failure: "Your signup could not be saved. Please try again later.",
        success: "Almost there. Please confirm your subscription using the link in your email.",
      };
}

export async function submitNewsletterSignup(
  previousState: NewsletterFormState,
  formData: FormData,
): Promise<NewsletterFormState> {
  const submissionCount = previousState.submissionCount + 1;
  const cookieStore = await cookies();
  const storedLocale = cookieStore.get(localeCookieName)?.value;
  const locale = isAppLocale(storedLocale) ? storedLocale : "en";
  const copy = messages(locale);

  if (String(formData.get("companyWebsite") ?? "").trim()) {
    return { status: "success", message: copy.success, submissionCount };
  }

  const validation = validateNewsletterEmail(formData.get("email"));
  if (!validation.valid) {
    return {
      status: "error",
      message: copy.invalid,
      submissionCount,
      fieldErrors: { email: validation.message },
    };
  }

  const configuration = getNewsletterConfiguration();
  if (!configuration.enabled || !configuration.endpoint || !configuration.secret) {
    return { status: "error", message: copy.unavailable, submissionCount };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const idempotencyKey = randomUUID();

  try {
    const response = await fetch(configuration.endpoint, {
      method: "POST",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        accept: "application/json",
        authorization: `Bearer ${configuration.secret}`,
        "content-type": "application/json",
        "idempotency-key": idempotencyKey,
        "x-ra-event": "newsletter.subscription.requested",
      },
      body: JSON.stringify({
        schemaVersion: 1,
        event: "newsletter.subscription.requested",
        email: validation.email,
        locale,
        source: "storefront",
        consentVersion: configuration.consentVersion,
        doubleOptInRequired: true,
        requestedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      return { status: "error", message: copy.failure, submissionCount };
    }

    const receipt = (await response.json()) as ProviderReceipt;
    const accepted = receipt.accepted === true;
    const pendingConfirmation = receipt.status === "pending_confirmation";
    const hasReference =
      typeof receipt.reference === "string" && receipt.reference.trim().length > 0;

    if (!accepted || !pendingConfirmation || !hasReference) {
      return { status: "error", message: copy.failure, submissionCount };
    }

    return { status: "success", message: copy.success, submissionCount };
  } catch {
    return { status: "error", message: copy.failure, submissionCount };
  } finally {
    clearTimeout(timeout);
  }
}
