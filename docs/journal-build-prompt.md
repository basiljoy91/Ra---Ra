# RA & RA Journal — implementation prompt

Build a production-ready RA & RA journal index and its linked article pages from the supplied visual reference.

## Non-negotiable visual direction

- Reproduce the reference layout, scale, spacing, hierarchy and warm editorial palette as closely as responsive web code allows.
- Preserve the website's existing global navbar and footer exactly as they currently appear on the Journal route. Do not recreate or restyle them inside the page.
- Use a warm ivory paper background, deep navy controls, restrained borders, tracked uppercase DM Sans typography, subtle card shadows and small rounded media corners.
- Avoid generic blog-template styling, oversized serif headings, gradients unrelated to the reference, decorative badges, fake statistics or filler copy.
- Keep all text and controls as accessible HTML. Images must not contain baked-in interface text.

## Journal index

1. Add a shallow full-width hero showing a luminous blue-and-peach cloudscape.
2. Center three text lines over the image:
   - `JOURNAL`
   - `STORIES BEYOND.`
   - `IDEAS. PROCESS. MATERIALS. PERSPECTIVE.`
3. Under the hero, place a wide featured-story image with a dark left overlay. Copy:
   - `FEATURED STORY`
   - `THE PROCESS BEYOND.`
   - `FROM IDEA TO FORM.`
   - Navy pill CTA: `READ STORY →`
4. Add five equal visual theme cards: Process, Perspective, Materials, Atmosphere and Beyond. Each card must link to a real article.
5. Add an `ALL STORIES` heading with a fine horizontal rule and `VIEW ALL →` action.
6. Render a responsive 3×3 grid in this exact order:
   - Beyond Time
   - The Materials Within
   - A Shift in Perspective
   - Atmosphere as Design
   - The Process of Meaning
   - Beyond Reality
   - Form and Intention
   - Beyond Limits
   - The Texture of BEYOND
7. Each card uses a wide image, concise uppercase title, one useful descriptive line and an arrow. The complete image and title are links.
8. Add a full-width BEYOND series banner with `ONE FORM. FOUR MEANINGS.` and a pill CTA to the collection.
9. Add the newsletter row shown in the reference: `STAY BEYOND.` on the left and a pill email field plus navy Subscribe button on the right.

## Article routes

- Every index card and theme card must resolve to a real `/journal/[slug]` page—no placeholders or dead links.
- Use a large photographic hero, category label, precise title, useful excerpt, author/date/reading time, readable long-form content, related stories and a return link to the Journal.
- Include semantic headings, useful lists, descriptive alt text, canonical URLs, Open Graph data and Article JSON-LD.
- Content must answer a real customer or design-curious reader question. Do not add invented sustainability, sourcing, certification, performance, production or care claims.
- Clearly distinguish verified product facts from design intentions. Never present an unconfirmed supplier specification as fact.

## Editorial content themes

- Process: how a human experience becomes a visual language, and how artwork is reduced and tested.
- Materials: how to evaluate fibre composition, GSM, knit structure, finish and verified claims.
- Perspective: how crop, distance, negative space and partial visibility change understanding.
- Atmosphere: how light, colour and pace support comprehension and emotion.
- Form: how scale, placement, body movement and negative space affect wearable composition.
- Texture: how surface, print interaction and material photography help customers judge feel and care.
- BEYOND stories: retain the approved Time, Fear, Reality and Limits narratives without inventing product facts.

## Interaction and quality

- Add restrained image zoom and arrow movement on hover; respect `prefers-reduced-motion`.
- Mobile: horizontally scroll the five theme cards, stack the story grid, move featured copy to the bottom, and maintain comfortable touch targets.
- Use `next/image`, semantic landmarks, visible focus states, logical heading order and accessible names.
- Validate with TypeScript, ESLint, production build and responsive browser checks.
