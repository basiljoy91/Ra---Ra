# RA & RA — Legal-readiness review

**Review date:** 11 December 2026  
**Scope:** repository implementation and owner-confirmed facts only  
**Status:** working review; not a lawyer's approval and not a launch clearance

This review compares the current storefront implementation with official German and EU sources. It deliberately keeps all legal pages marked as drafts. A qualified German lawyer must review the final facts, Shopify configuration and final wording before publication.

## Executive conclusion

The repository now has a strong technical structure for German consumer-facing pages, contact, consent and the electronic withdrawal function. It does not yet have enough verified business and operational data to accept real orders safely.

The following owner decisions are recorded:

- Product prices remain at zero as development placeholders because final pricing is deferred. They must not be treated as a public offer.
- RA & RA pays the direct cost of ordinary change-of-mind withdrawal returns.
- Wishlist is removed for the initial launch.
- Global `noindex,nofollow` remains active until the owner gives a separate instruction.
- The current interim locale implementation is server-rendered cookie selection (`ra_locale`) with English/German content. Dedicated `/de/...` and `/en/...` routes are deferred until the pre-indexing SEO migration.

## Findings

| Area | Current finding | Status / required action |
|---|---|---|
| Impressum | Name, proprietor, legal form, email and phone exist. The full serviceable street address is absent. | **Blocker.** § 5 DDG requires name and establishment address to be readily accessible. Add the complete business address and any applicable register/VAT identifiers. |
| Prices | Commerce scaffolding still exposes zero placeholder prices. | **Blocker.** § 3 PAngV requires the total price when goods are offered to consumers with prices. Keep indexing and ordering disabled until real total prices and VAT treatment are approved. |
| Checkout | Shopify hosts checkout, but contract formation, accepted payment methods, delivery restrictions/rates and delivery times are not approved. | **Blocker.** Audit Shopify checkout and notifications, then align Terms, Shipping and Privacy. § 312j BGB requires payment/delivery information and an unambiguous payment-order action. |
| Ordinary withdrawal postage | Policy states that RA & RA pays the direct return cost. | **Wording decision confirmed.** This is permitted by § 357(5) BGB. A return address and tested prepaid-label or reimbursement process are still required. |
| Electronic withdrawal | `/widerruf` is prominent in footer/mobile links, collects name, contract identifier and confirmation email, and uses a separate “Widerruf bestätigen” step. Success requires durable storage and queued acknowledgement. | **Frontend complete; backend blocker.** Configure and test the durable endpoint. Under § 356a BGB the function must stay continuously available during the withdrawal period and immediately send a durable acknowledgement containing the declaration, date and time. |
| Contact submissions | Validated server action and honest failure state exist. | **Backend blocker.** Configure the durable endpoint and verify delivery, retention, deletion and support ownership. |
| Newsletter | Production adapter requires an approved provider to create a pending subscription and send double opt-in. No form is rendered without configuration. | **Safe but disabled.** Select a provider, execute a DPA/processor review and configure the endpoint. Consent basis: Art. 6(1)(a) and Art. 7 GDPR; email advertising generally requires prior express consent under § 7 UWG. Preserve the exact consent wording and double-opt-in evidence. |
| Analytics | A Plausible adapter and real accept/reject/revoke control exist. No script loads without both configuration and consent. | **Safe but disabled.** Provider selection, DPA, privacy details, retention and Shopify Pixel audit remain required. § 25 TDDDG requires consent before non-essential device access/storage. |
| Privacy | The draft correctly distinguishes verified repository behavior from unresolved production processors. | **Blocker.** Add host/processor roles, countries, transfers, retention, supervisory authority and the final Shopify app/pixel/payment inventory. |
| Cookies | Necessary cart, country, locale and preference storage are documented. Optional analytics is technically gated. | **Needs production audit.** Verify Shopify checkout cookies/apps/pixels separately. |
| VSBG | Participation choice and employee threshold are not confirmed. | **Blocker for final wording.** § 36 VSBG requires a website/terms statement unless the ten-or-fewer-employee exception applies; § 37 duties after an unresolved dispute remain relevant. |
| Accessibility / BFSG | The code has solid keyboard, focus, reduced-motion and responsive foundations. Business-size exception status is unknown. | **Needs determination and QA.** Online shops are e-commerce services under BFSG; service microenterprises with fewer than ten employees and at most €2m annual turnover are exempt, but voluntary accessibility remains recommended. |
| Locale / SEO | English and German can be chosen and switched; global robots remain blocked. | **Acceptable prelaunch.** Migrate to `/de/...` and `/en/...`, translated server metadata, canonicals and hreflang before indexing. Do not enable indexing until prices, legal pages, operational policies and provider audits are approved. |

## Electronic withdrawal implementation review

The current two-step form matches the structural requirements of § 356a BGB:

1. A clearly labelled, always-reachable “Vertrag widerrufen” route exists.
2. The form collects the customer name, order/contract reference and an electronic confirmation address.
3. A separate confirmation stage uses “Widerruf bestätigen”.
4. The server action refuses to show success unless the backend confirms durable persistence, a persisted timestamp and a queued durable acknowledgement.

The external backend must return an authenticated receipt and send the customer an acknowledgement containing the submitted declaration, date and time. Monitoring, replay/idempotency, provider retention and failure escalation must be tested before launch.

## Newsletter implementation review

The storefront only renders newsletter forms when all server-side configuration values are present. A successful response requires `{ accepted: true, status: "pending_confirmation", reference: "..." }`. The provider must:

- send a double-opt-in confirmation email;
- keep evidence of the exact consent text/version, request and confirmation timestamps;
- provide a simple unsubscribe mechanism in every marketing email;
- suppress unconfirmed addresses from marketing;
- document deletion/retention and processor terms;
- never treat the unconfirmed form submission as marketing consent.

## Analytics and consent review

The optional adapter supports Plausible and remains disabled by default. When configured, the script is not rendered until the user accepts analytics. Rejection is equivalent to “necessary only”; the choice can be changed under Cookie Settings and is remembered for 180 days.

Before activation, record the provider entity, processing role, server locations, data fields, retention, legal basis, DPA and any international transfer mechanism. Audit Shopify Customer Privacy, apps and checkout pixels independently—the Next.js control cannot govern undisclosed Shopify-side tracking.

## Required external actions before order acceptance

1. Supply the complete business and return addresses.
2. Decide VAT treatment and publishable identifiers.
3. Replace zero placeholders with approved total prices and market/currency rules.
4. Approve Shopify contract formation, payment methods, shipping prices and delivery timing.
5. Configure/test the free-return workflow.
6. Deploy and test the durable contact/withdrawal backend and acknowledgement email.
7. Either configure the newsletter provider with double opt-in or keep newsletter disabled.
8. Either approve/configure analytics and complete its privacy audit or keep analytics disabled.
9. Confirm VSBG employee count/participation statement and BFSG microenterprise status.
10. Obtain qualified German legal review of the final pages and checkout.
11. Only then instruct the development team to remove global `noindex,nofollow` and add locale-route canonicals/hreflang.

## Official sources consulted

- [§ 5 DDG — general provider information](https://www.gesetze-im-internet.de/ddg/__5.html)
- [§ 3 PAngV — total price requirement](https://www.gesetze-im-internet.de/pangv_2022/__3.html)
- [§ 312j BGB — electronic commerce/payment-order requirements](https://www.gesetze-im-internet.de/bgb/__312j.html)
- [§ 356a BGB — electronic withdrawal function](https://www.gesetze-im-internet.de/bgb/BJNR001950896.html#BJNR001950896BJNE036612377)
- [§ 357 BGB — effects and direct return costs](https://www.gesetze-im-internet.de/bgb/__357.html)
- [§ 25 TDDDG — terminal-device consent](https://www.gesetze-im-internet.de/ttdsg/__25.html)
- [§ 7 UWG — email advertising consent](https://www.gesetze-im-internet.de/uwg_2004/__7.html)
- [GDPR Articles 6 and 7 — lawful basis and consent](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/)
- [German DPA guidance on direct marketing and double opt-in](https://www.bfdi.bund.de/SharedDocs/Downloads/DE/DSK/Orientierungshilfen/DSK_20181107_Orientierungshilfe_Direktwerbung.pdf?__blob=publicationFile&v=5)
- [§ 36 VSBG — dispute-resolution information](https://www.gesetze-im-internet.de/vsbg/__36.html)
- [Federal Accessibility Centre — BFSG and online shops](https://www.bundesfachstelle-barrierefreiheit.de/DE/Barrierefreiheitsstaerkungsgesetz/E-Commerce/online-shops_node)
- [Directive (EU) 2023/2673 — withdrawal function, applicable from 19 June 2026](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023L2673)
