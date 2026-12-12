# RA & RA — service integration contracts

These contracts describe the external services the storefront expects. They do not create a provider or data store by themselves. All endpoints must use HTTPS in production, authenticate the bearer secret, suppress sensitive payloads from logs and implement idempotency.

## Contact and electronic withdrawal

Environment:

```text
RA_LEGAL_SUBMISSION_ENDPOINT=https://…
RA_LEGAL_SUBMISSION_SECRET=…
RA_LEGAL_RATE_LIMIT_SALT=…
```

The endpoint receives `POST` requests with `x-ra-event` set to `contact.requested` or `withdrawal.declared`, an `idempotency-key` header, and `{ schemaVersion, event, payload }` JSON.

Contact response:

```json
{ "accepted": true, "reference": "contact_…", "persistedAt": "2026-12-11T12:00:00.000Z" }
```

Withdrawal response (all fields required for storefront success):

```json
{
  "accepted": true,
  "reference": "withdrawal_…",
  "persistedAt": "2026-12-11T12:00:00.000Z",
  "durableAcknowledgementQueued": true
}
```

The withdrawal acknowledgement email must include the submitted declaration, contract identifier, date and time. The service must durably persist before returning success, deduplicate idempotency keys and expose monitored retry/failure handling.

## Newsletter double opt-in

Environment:

```text
RA_NEWSLETTER_PROVIDER_NAME=…
RA_NEWSLETTER_SUBSCRIBE_ENDPOINT=https://…
RA_NEWSLETTER_SUBSCRIBE_SECRET=…
```

The endpoint receives `newsletter.subscription.requested` with the email, locale, consent version, request timestamp and `doubleOptInRequired: true`.

Required response:

```json
{ "accepted": true, "status": "pending_confirmation", "reference": "doi_…" }
```

The endpoint must send the confirmation email but must not add the address to marketing until the unique confirmation link is used. It must retain auditable consent evidence and make withdrawal/unsubscribe as easy as consent.

## Optional analytics

Supported adapter: Plausible. It is disabled unless all variables below are set:

```text
ANALYTICS_PROVIDER=plausible
PLAUSIBLE_SITE_DOMAIN=raundra.com
PLAUSIBLE_SCRIPT_SRC=https://…
```

The script is rendered only after an explicit analytics consent. Provider terms, data fields, retention and international transfers must be documented before enabling these variables.
