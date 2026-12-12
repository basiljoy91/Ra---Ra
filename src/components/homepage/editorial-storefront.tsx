import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { CampaignVideoHero } from "@/components/homepage/campaign-video-hero.client";
import { HomepageNewsletter } from "@/components/homepage/homepage-newsletter";
import { MovingManifesto } from "@/components/homepage/moving-manifesto.client";
import { RevealOnScroll } from "@/components/homepage/reveal-on-scroll.client";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";
import styles from "@/components/homepage/homepage.module.css";
import { editorialHomepage } from "@/config/editorial-homepage";
import { siteConfig } from "@/config/site";
import { beyondDesigns } from "@/data/beyond-collection";
import { submitNewsletterSignup } from "@/features/newsletter/newsletter-signup";

const atmosphere = [
  { src: "/products/beyond-time/back-artwork-detail.png", alt: "Lunar artwork detail from Beyond Time" },
  { src: "/products/beyond-fear/front-artwork-detail.png", alt: "Fine line artwork detail from Beyond Fear" },
  { src: "/products/beyond-reality/front-artwork-detail.png", alt: "Eclipse artwork detail from Beyond Reality" },
  { src: "/products/beyond-limits/artwork-detail.png", alt: "Boundary artwork detail from Beyond Limits" },
] as const;

const journalNotes = [
  { title: "Beyond routine", number: "Field note 01", href: "/journal/beyond-time", image: "/campaign/beyond-v2/desktop/beyond-time.png" },
  { title: "Beyond places", number: "Field note 02", href: "/journal/beyond-reality", image: "/campaign/beyond-v2/desktop/beyond-reality.png" },
  { title: "Beyond perspective", number: "Field note 03", href: "/journal/beyond-limits", image: "/campaign/beyond-v2/desktop/beyond-limits.png" },
] as const;

export function EditorialStorefront() {
  return (
    <LocalizedContent>
      <div className={styles.bluePage} data-editorial-homepage>
        <CampaignVideoHero />

        <RevealOnScroll>
          <section className={styles.atmosphere} aria-label="Details from the BEYOND collection">
            {atmosphere.map((item, index) => (
              <div className={styles.atmosphereFrame} key={item.src}>
                <Image alt={item.alt} className={styles.atmosphereImage} fill sizes="(max-width: 48rem) 50vw, 25vw" src={item.src} />
                <span aria-hidden="true">0{index + 1}</span>
              </div>
            ))}
          </section>
        </RevealOnScroll>

        <RevealOnScroll>
          <section className={styles.chapterSection} id="beyond-collection" aria-labelledby="chapters-title">
            <div className={styles.sectionIntro}>
              <div>
                <p className={styles.blueEyebrow}>Collection 01 / four perspectives</p>
                <h2 id="chapters-title">The things we carry.</h2>
              </div>
              <p>
                Time, Fear, Reality and Limits—four human experiences translated
                into a quiet visual language. The artwork is intentional. The
                interpretation is yours.
              </p>
            </div>

            <div className={styles.chapterGrid}>
              {beyondDesigns.map((story) => (
                <Link className={styles.chapterCard} href={`/journal/${story.handle}`} key={story.handle}>
                  <Image alt={story.images[2]!.alt} className={styles.chapterImage} fill sizes="(max-width: 48rem) 85vw, (max-width: 64rem) 50vw, 25vw" src={story.images[2]!.url} />
                  <span className={styles.chapterShade} aria-hidden="true" />
                  <span className={styles.chapterNumber}>{story.number}</span>
                  <span className={styles.chapterCopy}>
                    <strong><AnimatedEclipseText text={story.title} /></strong>
                    <small>{story.corePhilosophy}</small>
                  </span>
                  <ArrowRight className={styles.chapterArrow} aria-hidden="true" size={20} />
                </Link>
              ))}
            </div>

            <div className={styles.collectionAction}>
              <Link className={styles.blueOutlineButton} href="/collections/beyond">
                Explore the collection <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </section>
        </RevealOnScroll>

        <RevealOnScroll>
          <MovingManifesto />
        </RevealOnScroll>

        <RevealOnScroll>
          <section className={styles.journalSection} aria-labelledby="journal-title">
            <div className={styles.journalHeading}>
              <div>
                <p className={styles.blueEyebrow}>Notes on what stays with us</p>
                <h2 id="journal-title">Journal</h2>
              </div>
              <Link href="/journal">View all <ArrowRight aria-hidden="true" size={15} /></Link>
            </div>
            <div className={styles.journalGrid}>
              {journalNotes.map((note) => (
                <Link className={styles.journalCard} href={note.href} key={note.href}>
                  <span className={styles.journalImageWrap}>
                    <Image alt="" className={styles.journalImage} fill sizes="(max-width: 48rem) 88vw, 33vw" src={note.image} />
                  </span>
                  <span className={styles.journalMeta}>{note.number}</span>
                  <strong><AnimatedEclipseText text={note.title} /></strong>
                  <ArrowRight aria-hidden="true" size={17} />
                </Link>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        {siteConfig.newsletterEnabled ? (
          <HomepageNewsletter action={submitNewsletterSignup} config={editorialHomepage.newsletter} />
        ) : (
          <section className={styles.newsletterUnavailable} aria-labelledby="studio-letters-title">
            <div>
              <p className={styles.lightEyebrow}>Letters from the studio</p>
              <h2 id="studio-letters-title"><AnimatedEclipseText text="Stay beyond." /></h2>
            </div>
            <p>Collection stories, studio notes, and the ideas behind what we make.</p>
            <Link className={styles.creamButton} href="/journal">
              Read the journal <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </section>
        )}
      </div>
    </LocalizedContent>
  );
}
