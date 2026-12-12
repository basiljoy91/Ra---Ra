# RA & RA — BEYOND Editorial Homepage Implementation Prompt

Design and implement a production-ready, responsive fashion homepage for **RA & RA / Collection 01: BEYOND**. Use the supplied references as visual direction, not as content to copy blindly.

## Creative direction

Create a restrained editorial experience that feels like a luxury campaign film rather than a product catalogue. The primary palette is deep ink, charcoal, warm ivory, stone, and natural black. Do not apply blue, teal, sepia, desaturation, or hue-shifting filters to campaign imagery. Preserve the supplied photography, natural skin tones, landscape colour, and true black garments.

Use the existing font pairing: a clean geometric sans for navigation, labels, calls to action, and the main campaign headline; an elegant high-contrast serif italic for the manifesto. Typography must be precisely spaced, with uppercase labels, generous tracking, tight editorial serif leading, and a clear mobile scale.

## Page structure

1. **Sticky utility/header area**
   - Keep the existing commerce navigation, language switcher, search, and bag functionality.
   - Use a translucent warm-stone surface with subtle blur and a fine neutral divider.
   - Preserve large touch targets, visible focus states, and keyboard navigation.

2. **Campaign-film hero**
   - Full-width cinematic image/video with a restrained neutral-black readability overlay.
   - Center the copy vertically and horizontally.
   - Eyebrow: `COLLECTION 01 · B E Y O N D`, with carefully tracked letters and the O represented by a broken ivory eclipse ring with two glowing endpoints.
   - Headline: `THE THINGS WE CARRY.`
   - Supporting line: `WE CREATE THE DESIGN. YOU GIVE IT MEANING.`
   - Pill CTA: `EXPLORE BEYOND →`.
   - Keep accessible play/pause and mute controls. Autoplay muted, pause video when off-screen, respect reduced-motion and data-saving preferences, and retain an image fallback.
   - The eclipse ring should rotate very slowly by default and respond more clearly on hover/focus. Easter egg: activating it reveals a subtle constellation layer and the line `What you see is never the whole story.` It must work with mouse, keyboard, and screen readers and never block navigation.

3. **Atmosphere/detail strip**
   - Four wide, shallow artwork details, numbered 01–04.
   - On desktop, display as a precise four-column row. On mobile, use a snap-scrolling horizontal rail.
   - Do not colour-grade these images. Details must remain true to the supplied source.

4. **Four narrative chapters**
   - Introduce the section with `THE THINGS WE CARRY.` and a short paragraph explaining Time, Fear, Reality, and Limits.
   - Show exactly four large editorial cards: Beyond Time, Beyond Fear, Beyond Reality, Beyond Limits.
   - Treat these as narrative entry points, not a dense product grid: no prices, ratings, quick-add controls, swatches, or promotional badges.
   - Each card includes number, title, short meaning, and arrow. Use a slow image zoom and slight arrow shift on hover/focus.
   - Add one restrained `Explore the collection` CTA after the cards.

5. **Manifesto feature**
   - Recreate the supplied lake editorial composition: image across the full section, subjects to the left, copy positioned on the right.
   - Large italic serif copy: `WE CREATE THE DESIGN. YOU GIVE IT MEANING.`
   - Supporting copy: `You do not have to explain what it means to you—or see it the way we do.`
   - Ivory rectangular CTA: `ABOUT BEYOND →`.
   - On mobile, use the supplied portrait crop and place text in a bottom gradient rather than covering faces.

6. **Journal**
   - Three compact visual notes: Beyond Routine, Beyond Places, Beyond Perspective.
   - Use wide cinematic crops, subtle metadata, and a `View all` link.
   - Avoid adding more products or promotional blocks.

7. **Newsletter**
   - Midnight-blue band with a concise studio-letter message, pill email field, and light subscribe button.
   - Preserve consent, validation, pending, success, and error states. Never simulate a successful signup when no provider is configured.

8. **Full utility footer**
   - Adapt the supplied multi-column footer layout into a deep ink background with warm-ivory type, matching the manifesto section while preserving every utility and legal link.
   - Desktop columns: brand/tagline, Shop, Support, About RA & RA, Legal, language/market.
   - Add the statutory withdrawal row and legal/copyright bottom row.
   - Mobile: compact brand lockup, accessible disclosure groups, full-width withdrawal action, market/language, legal links, and copyright.

## Motion and interaction standards

- Use calm, purposeful motion only: 180–250 ms for controls, 600–900 ms for image/reveal transitions, and smooth cubic-bezier easing.
- Animate sections once as they enter the viewport with opacity plus a small vertical shift.
- Never animate layout dimensions, trap scroll, hijack the cursor, or add autoplay sound.
- All animation must collapse under `prefers-reduced-motion: reduce`.
- Horizontal mobile rails must use native touch scrolling and scroll snap.

## UX, accessibility, and quality requirements

- Semantic landmarks and heading order; descriptive image alt text; decorative images have empty alt text.
- Minimum 44px interactive targets, clear focus-visible states, adequate color contrast, keyboard-operable controls, and polite live regions for media/newsletter status.
- Optimize images with responsive `sizes`, use the existing desktop/mobile campaign assets, and avoid layout shift.
- Maintain existing locale, market, legal, Shopify, search, bag, and newsletter integrations.
- Test at 375px, 768px, 1024px, 1440px, and 1920px. No horizontal page overflow; intentional rails may scroll internally.
- Do not add fake testimonials, fake prices, stock pressure, discount badges, or excessive product repetition.
