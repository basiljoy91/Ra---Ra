"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "@/components/homepage/homepage.module.css";
import { beyondDesigns } from "@/data/beyond-collection";

const statements = {
  "beyond-time": ["What passes", "can still", "remain."],
  "beyond-fear": ["Courage does", "not need", "an audience."],
  "beyond-reality": ["We create", "the design.", "You give it", "meaning."],
  "beyond-limits": ["You are", "allowed to", "change."],
} as const;

const descriptions = {
  "beyond-time": "Not every memory needs to be extraordinary. Some are precious simply because they were ours.",
  "beyond-fear": "Not every act of courage needs an audience.",
  "beyond-reality": "You do not have to explain what it means to you—or see it the way we do.",
  "beyond-limits": "You do not have to remain the person you once believed you were.",
} as const;

const AUTO_ADVANCE_MS = 7_500;

export function MovingManifesto() {
  const [activeIndex, setActiveIndex] = useState(2);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const activeStory = beyondDesigns[activeIndex]!;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    const frame = window.requestAnimationFrame(update);
    media.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (paused || interacting || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % beyondDesigns.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [interacting, paused, reducedMotion]);

  function move(direction: -1 | 1) {
    setActiveIndex((index) => (index + direction + beyondDesigns.length) % beyondDesigns.length);
  }

  return (
    <section
      aria-label="BEYOND philosophy stories"
      aria-roledescription="carousel"
      className={styles.editorialManifesto}
      data-story={activeStory.handle}
      onPointerEnter={() => setInteracting(true)}
      onPointerLeave={() => setInteracting(false)}
    >
      <div className={styles.manifestoSlides} aria-live="off">
        {beyondDesigns.map((story, index) => (
          <div
            aria-hidden={index !== activeIndex}
            className={styles.manifestoSlide}
            data-active={index === activeIndex}
            key={story.handle}
          >
            <Image
              alt={index === activeIndex ? story.hero.desktop.alt : ""}
              className={`${styles.manifestoCarouselImage} ${styles.manifestoDesktopImage}`}
              fill
              priority={index === 2}
              sizes="(min-width: 48rem) 100vw, 1px"
              src={story.hero.desktop.url}
            />
            <Image
              alt={index === activeIndex ? story.hero.mobile.alt : ""}
              className={`${styles.manifestoCarouselImage} ${styles.manifestoMobileImage}`}
              fill
              sizes="(max-width: 47.999rem) 100vw, 1px"
              src={story.hero.mobile.url}
            />
          </div>
        ))}
      </div>

      <div className={styles.manifestoShade} aria-hidden="true" />

      <div className={styles.manifestoCopy} key={activeStory.handle} aria-live="polite">
        <p className={styles.lightEyebrow}>
          The {activeStory.title} philosophy
        </p>
        <h2>
          {statements[activeStory.handle].map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p>{descriptions[activeStory.handle]}</p>
        <Link className={styles.creamButton} href={`/journal/${activeStory.handle}`}>
          About {activeStory.title}
          <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </div>

      <div className={styles.manifestoControls} role="group" aria-label="Choose a BEYOND story">
        <button aria-label="Previous story" onClick={() => move(-1)} type="button">
          <ArrowLeft aria-hidden="true" size={18} />
        </button>
        <span aria-live="polite">0{activeIndex + 1} / 04</span>
        <button aria-label={paused ? "Resume automatic slides" : "Pause automatic slides"} onClick={() => setPaused((value) => !value)} type="button">
          {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
        </button>
        <button aria-label="Next story" onClick={() => move(1)} type="button">
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </section>
  );
}
