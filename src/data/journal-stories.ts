import { beyondDesigns } from "@/data/beyond-collection";
import type { ProductImage } from "@/lib/commerce";
import type { EditorialBlock, JournalArticle } from "@/types/editorial";

function image(url: string, alt: string, width = 1536, height = 1024): ProductImage {
  return { url, alt, width, height };
}

const studio = "Ra & Ra Studio";
const publishedAt = "2026-11-18";
const updatedAt = "2026-12-12";

const processArticle: JournalArticle = {
  slug: "process-of-meaning",
  title: "The Process of Meaning",
  excerpt: "How an abstract human experience becomes a restrained visual language—without prescribing what it must mean to the wearer.",
  author: studio,
  publishedAt,
  updatedAt,
  category: "Process",
  readingTime: "6 min read",
  heroImage: beyondDesigns[2]!.hero.desktop,
  featured: true,
  contentStatus: "production",
  relatedSlugs: ["form-and-intention", "materials-within", "beyond-reality"],
  content: [
    { type: "paragraph", content: "The process behind BEYOND does not begin with a graphic. It begins with a question: how can an experience that cannot be held—time, fear, reality or limitation—be given a form without being reduced to a slogan?" },
    { type: "heading", level: 2, content: "Begin with the experience, not the image" },
    { type: "paragraph", content: "Each story is first written in ordinary language. We look for the part that feels recognisable: a moment that stayed, a truth that was difficult to say, a perspective that changed, or a definition of the self that no longer fits. This written core acts as a filter for every later visual decision." },
    { type: "heading", level: 2, content: "Reduce until the idea can breathe" },
    { type: "paragraph", content: "Early sketches are deliberately broad. Lines, circles, interruptions, measured marks and open space are tested for what they communicate before decoration is considered. Elements that merely look impressive are removed. What remains must support the idea and remain legible at the scale of a garment." },
    { type: "list", items: ["Write the emotional premise in one clear sentence.", "Translate it into a small vocabulary of forms.", "Test the composition from distance and at close range.", "Remove anything that explains too much.", "Check that the artwork and garment behave as one object."] },
    { type: "image", image: beyondDesigns[2]!.images[8]!, caption: "A close view of the circular BEYOND Reality artwork and its restrained line language." },
    { type: "heading", level: 2, content: "Leave space for the wearer" },
    { type: "paragraph", content: "A finished design should be specific enough to carry intention and open enough to collect new associations. That balance is the final test. The studio provides the structure; the wearer completes the meaning through memory, context and use." },
    { type: "quote", quote: "We create the design. You give it meaning." },
  ],
};

const materialsArticle: JournalArticle = {
  slug: "materials-within",
  title: "The Materials Within",
  excerpt: "A practical guide to reading cotton, knit structure, weight and finish—and why verified material claims matter.",
  author: studio,
  publishedAt,
  updatedAt,
  category: "Materials",
  readingTime: "7 min read",
  heroImage: image("/journal/journal-water-v1.jpg", "Warm sunlight reflected across calm blue water"),
  contentStatus: "production",
  relatedSlugs: ["texture-of-beyond", "form-and-intention", "process-of-meaning"],
  content: [
    { type: "paragraph", content: "Material is not a specification added after design. It determines how a T-shirt falls, how its surface catches light, how artwork sits on the cloth and how the piece changes through repeated wear." },
    { type: "heading", level: 2, content: "Four things worth reading on a product page" },
    { type: "list", style: "ordered", items: ["Fibre composition: what the yarn is made from.", "Fabric weight: useful context, but never a complete measure of quality.", "Knit structure: how loops are organised and how the fabric stretches or recovers.", "Finish and care: treatments, wash behaviour and instructions confirmed for the final production garment."] },
    { type: "heading", level: 2, content: "Weight is not the same as quality" },
    { type: "paragraph", content: "GSM describes grams per square metre. A higher number can create a denser hand, but yarn quality, knitting consistency, finishing and construction remain equally important. Two fabrics with the same GSM may feel and perform very differently." },
    { type: "image", image: image("/editorial/washed-cotton-macro.png", "Macro view of a dark cotton textile surface", 1600, 1067), caption: "Texture reveals yarn, knit and finishing decisions that a number alone cannot explain." },
    { type: "heading", level: 2, content: "Why we separate intention from confirmation" },
    { type: "paragraph", content: "A responsible product description distinguishes the design target from the production fact. Fibre names, weight, construction, care and origin should be published as confirmed only after supplier documentation and final sampling agree. Clear status is more useful than confident but unverified language." },
    { type: "callout", title: "Customer check", body: "Before buying, compare fibre composition, garment measurements, care information and return terms—not only marketing adjectives." },
  ],
};

const perspectiveArticle: JournalArticle = {
  slug: "shift-in-perspective",
  title: "A Shift in Perspective",
  excerpt: "How framing, distance and partial visibility can turn the familiar into something newly considered.",
  author: studio,
  publishedAt,
  updatedAt,
  category: "Perspective",
  readingTime: "5 min read",
  heroImage: image("/journal/journal-fabric-v1.jpg", "Ivory fabric moving through soft sculptural folds"),
  contentStatus: "production",
  relatedSlugs: ["beyond-reality", "atmosphere-as-design", "form-and-intention"],
  content: [
    { type: "paragraph", content: "Perspective is not only where we stand. It is what the frame includes, what it leaves outside and how long we are willing to look before deciding that we understand." },
    { type: "heading", level: 2, content: "Use the frame as an active element" },
    { type: "paragraph", content: "Cropping can make an ordinary surface feel monumental. Distance can reveal rhythm that disappears at close range. Partial forms invite the eye to continue beyond the visible edge. In the BEYOND visual system, these are not effects; they mirror the idea that any first view is incomplete." },
    { type: "image", image: image("/journal/journal-fabric-v1.jpg", "Close view of warm ivory fabric folds"), caption: "A change in scale turns fabric from an object into a landscape." },
    { type: "heading", level: 2, content: "Three ways to look again" },
    { type: "list", items: ["Change distance before changing the subject.", "Look at the negative space as carefully as the object.", "Ask what information the image withholds and whether that absence is useful."] },
    { type: "paragraph", content: "This approach is useful beyond photography. Product pages become clearer when they alternate complete views, functional details and contextual images. Each scale answers a different customer question." },
  ],
};

const atmosphereArticle: JournalArticle = {
  slug: "atmosphere-as-design",
  title: "Atmosphere as Design",
  excerpt: "Light, air, colour and pace are structural choices that shape how a story feels before a word is read.",
  author: studio,
  publishedAt,
  updatedAt,
  category: "Atmosphere",
  readingTime: "5 min read",
  heroImage: image("/journal/journal-sky-v1.jpg", "Peach clouds illuminated across a pale blue sky", 2176, 728),
  contentStatus: "production",
  relatedSlugs: ["shift-in-perspective", "process-of-meaning", "beyond-limits"],
  content: [
    { type: "paragraph", content: "Atmosphere is often treated as decoration added after the layout is complete. In practice, it is part of the information architecture. Contrast determines what is noticed first. Empty space controls pace. Light changes the emotional temperature of the same object." },
    { type: "heading", level: 2, content: "Build mood from useful decisions" },
    { type: "paragraph", content: "A quiet palette can make material detail easier to see. A dark ground can hold white type with clarity. Warm highlights can connect a human portrait to an otherwise minimal system. The strongest atmosphere supports comprehension instead of competing with it." },
    { type: "image", image: image("/journal/journal-sky-v1.jpg", "Golden clouds against an open blue sky", 2176, 728), caption: "The open centre creates a natural reading field while the cloud mass carries emotion around it." },
    { type: "heading", level: 2, content: "Consistency without repetition" },
    { type: "paragraph", content: "A brand world stays coherent when images share a logic of light, space and restraint—not when every frame is identical. Cotton, water, architecture and portraiture can belong together when their contrast, crop and visual pace speak the same language." },
  ],
};

const formArticle: JournalArticle = {
  slug: "form-and-intention",
  title: "Form and Intention",
  excerpt: "A study in balance: how proportion, placement and negative space turn a concept into a wearable composition.",
  author: studio,
  publishedAt,
  updatedAt,
  category: "Process",
  readingTime: "6 min read",
  heroImage: image("/journal/journal-fabric-v1.jpg", "Layered ivory textile forms in soft daylight"),
  contentStatus: "production",
  relatedSlugs: ["process-of-meaning", "materials-within", "texture-of-beyond"],
  content: [
    { type: "paragraph", content: "Intention becomes visible through proportion. A mark can be conceptually correct and still feel wrong if its scale, position or relationship to the garment has not been resolved." },
    { type: "heading", level: 2, content: "Design the garment, not a floating rectangle" },
    { type: "paragraph", content: "Artwork is tested against seams, shoulders, drape and the movement of the body. Front and back compositions are considered together. The space around a graphic is treated as deliberately as the graphic itself." },
    { type: "image", image: beyondDesigns[0]!.images[2]!, caption: "Placement is judged in relation to the full back, not in isolation on a screen." },
    { type: "heading", level: 2, content: "A practical hierarchy" },
    { type: "list", items: ["Establish the primary form and its viewing distance.", "Use secondary marks to guide rather than decorate.", "Check balance on multiple body sizes.", "Review how folds interrupt the artwork in motion.", "Preserve enough quiet space for the composition to remain legible."] },
    { type: "paragraph", content: "The final form should feel inevitable, but that simplicity is usually the result of repeated adjustment rather than a single inspired gesture." },
  ],
};

const textureArticle: JournalArticle = {
  slug: "texture-of-beyond",
  title: "The Texture of BEYOND",
  excerpt: "Material touch, matte surfaces and print interaction: why texture changes both perception and wear.",
  author: studio,
  publishedAt,
  updatedAt,
  category: "Materials",
  readingTime: "6 min read",
  heroImage: image("/editorial/washed-cotton-macro.png", "Close view of a dark woven cotton surface", 1600, 1067),
  contentStatus: "production",
  relatedSlugs: ["materials-within", "form-and-intention", "process-of-meaning"],
  content: [
    { type: "paragraph", content: "Texture is where visual design meets the hand. A matte black surface absorbs light differently from a glossy one. Dense cloth supports a different silhouette from a fluid knit. Print and fabric create a single surface, not two separate decisions." },
    { type: "heading", level: 2, content: "What texture communicates" },
    { type: "paragraph", content: "Fine, even texture can make line work appear precise. Irregular texture introduces variation and softness. Surface sheen changes contrast as the wearer moves. These qualities influence both the first photograph and the hundredth wear." },
    { type: "image", image: image("/editorial/washed-cotton-macro.png", "Macro detail of washed dark cotton", 1600, 1067), caption: "A macro view helps customers understand surface character that a front-on product image cannot show." },
    { type: "heading", level: 2, content: "What customers should be shown" },
    { type: "list", items: ["A clear macro image in neutral light.", "The fabric composition and confirmed weight.", "How the print sits on or enters the surface.", "Care guidance for the final production method.", "Honest notes on natural variation where relevant."] },
    { type: "paragraph", content: "Good material communication is not poetic language alone. It combines atmosphere with information a customer can use to judge fit, feel and care." },
  ],
};

const designArticles = beyondDesigns.map<JournalArticle>((design) => ({
  slug: design.handle,
  title: design.title,
  excerpt: design.shortDescription,
  author: studio,
  publishedAt,
  updatedAt,
  category: "BEYOND Story",
  readingTime: "5 min read",
  heroImage: design.hero.desktop,
  contentStatus: "production",
  relatedSlugs: beyondDesigns
    .filter((candidate) => candidate.handle !== design.handle)
    .map((candidate) => candidate.handle),
  content: [
    { type: "callout", title: design.corePhilosophy, body: design.shortDescription },
    ...design.collectionStoryParagraphs.map((content) => ({ type: "paragraph", content }) as const),
    { type: "image", image: design.images[2] ?? design.images[0]!, caption: `The ${design.title} artwork in context.` },
    { type: "quote", quote: design.signatureStatement },
  ] satisfies readonly EditorialBlock[],
}));

export const journalArticles: readonly JournalArticle[] = [
  designArticles[0]!,
  materialsArticle,
  perspectiveArticle,
  atmosphereArticle,
  processArticle,
  designArticles[1]!,
  designArticles[2]!,
  formArticle,
  designArticles[3]!,
  textureArticle,
];

export const journalIndexSlugs = [
  "beyond-time",
  "materials-within",
  "shift-in-perspective",
  "atmosphere-as-design",
  "process-of-meaning",
  "beyond-reality",
  "form-and-intention",
  "beyond-limits",
  "texture-of-beyond",
] as const;

export function getJournalArticle(slug: string): JournalArticle | undefined {
  return journalArticles.find((article) => article.slug === slug);
}

export function getRelatedJournalArticles(article: JournalArticle): readonly JournalArticle[] {
  const related = new Set(article.relatedSlugs ?? []);
  return journalArticles.filter((candidate) => related.has(candidate.slug)).slice(0, 3);
}
