"use client";

import { Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLocale } from "@/components/i18n/locale-provider.client";
import styles from "@/components/homepage/campaign-video-hero.module.css";
import { beyondCollectionHero } from "@/data/beyond-collection";

const DESKTOP_VIDEO = "/videos/beyond-hero-desktop.mp4";
const MOBILE_VIDEO = "/videos/beyond-hero-mobile.mp4";
const MOBILE_QUERY = "(max-width: 47.999rem)";
const LOAD_TIMEOUT_MS = 15_000;

type PlaybackState = "poster" | "loading" | "playing" | "paused" | "error";

type NetworkInformation = {
  downlink?: number;
  effectiveType?: string;
  saveData?: boolean;
};

function shouldDeferAutoplay() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;

  return reducedMotion || connection?.saveData === true;
}

export function CampaignVideoHero() {
  const { locale } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mutedRef = useRef(true);
  const loadTimerRef = useRef<number | null>(null);
  const controlsTimerRef = useRef<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("poster");
  const [hasDecodedFrame, setHasDecodedFrame] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [soundControlVisible, setSoundControlVisible] = useState(false);
  const [meaningRevealed, setMeaningRevealed] = useState(false);

  const copy = locale === "de"
    ? {
        eyebrow: "KOLLEKTION 01",
        title: "THE THINGS WE CARRY.",
        description: "WIR GESTALTEN DAS DESIGN. DU GIBST IHM BEDEUTUNG.",
        cta: "BEYOND ENTDECKEN",
        reveal: "Die verborgene Bedeutung zeigen",
        secret: "Was du siehst, ist nie die ganze Geschichte.",
        unmute: "Ton einschalten",
        mute: "Ton ausschalten",
        loading: "Kampagnenfilm wird geladen",
        unavailable: "Kampagnenfilm nicht verfügbar. Kampagnenbild wird angezeigt.",
      }
    : {
        eyebrow: "COLLECTION 01",
        title: "THE THINGS WE CARRY.",
        description: "WE CREATE THE DESIGN. YOU GIVE IT MEANING.",
        cta: "EXPLORE BEYOND",
        reveal: "Reveal the hidden meaning",
        secret: "What you see is never the whole story.",
        unmute: "Turn sound on",
        mute: "Mute campaign film",
        loading: "Loading campaign film",
        unavailable: "Campaign film unavailable. Showing campaign image.",
      };

  const clearLoadTimer = useCallback(() => {
    if (loadTimerRef.current === null) return;
    window.clearTimeout(loadTimerRef.current);
    loadTimerRef.current = null;
  }, []);

  const revealSoundControl = useCallback(() => {
    if (!hasDecodedFrame) return;

    setSoundControlVisible(true);
    if (controlsTimerRef.current !== null) {
      window.clearTimeout(controlsTimerRef.current);
    }
    controlsTimerRef.current = window.setTimeout(() => {
      setSoundControlVisible(false);
      controlsTimerRef.current = null;
    }, 2_800);
  }, [hasDecodedFrame]);

  useEffect(() => {
    return () => {
      if (controlsTimerRef.current !== null) {
        window.clearTimeout(controlsTimerRef.current);
      }
    };
  }, []);

  const requestVideo = useCallback((force = false) => {
    if (!force && shouldDeferAutoplay()) {
      setPlaybackState("poster");
      return;
    }

    setPlaybackState("loading");
    setSource(window.matchMedia(MOBILE_QUERY).matches ? MOBILE_VIDEO : DESKTOP_VIDEO);
  }, []);

  const playVideo = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      await video.play();
    } catch {
      setPlaybackState(video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? "paused" : "poster");
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    let requestTimer: number | null = null;
    const syncViewport = () => {
      if (requestTimer !== null) window.clearTimeout(requestTimer);
      const nextIsMobile = media.matches;
      setIsMobile(nextIsMobile);
      setHasDecodedFrame(false);
      setSource(null);
      setPlaybackState("poster");
      setSoundControlVisible(false);
      requestTimer = window.setTimeout(() => requestVideo(), 350);
    };

    syncViewport();
    media.addEventListener("change", syncViewport);
    return () => {
      if (requestTimer !== null) window.clearTimeout(requestTimer);
      media.removeEventListener("change", syncViewport);
    };
  }, [requestVideo]);

  useEffect(() => {
    if (!source) return;
    const video = videoRef.current;
    if (!video) return;

    clearLoadTimer();
    loadTimerRef.current = window.setTimeout(() => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return;
      video.pause();
      setSource(null);
      setPlaybackState("error");
    }, LOAD_TIMEOUT_MS);

    video.muted = mutedRef.current;
    video.load();
    void playVideo();

    return clearLoadTimer;
  }, [clearLoadTimer, playVideo, source]);

  useEffect(() => {
    const hero = videoRef.current?.closest("section");
    const video = videoRef.current;
    if (!hero || !video || !source) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          video.pause();
          return;
        }
        void video.play().catch(() => undefined);
      },
      { threshold: 0.2 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [source]);

  function toggleSound() {
    const video = videoRef.current;
    if (!video || !hasDecodedFrame) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    mutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    revealSoundControl();

    if (!nextMuted && video.paused) {
      void playVideo();
    }
  }

  const posterAsset = isMobile
    ? beyondCollectionHero.mobile
    : beyondCollectionHero.desktop;
  return (
    <section
      aria-labelledby="homepage-video-hero-title"
      className={styles.hero}
      data-has-frame={hasDecodedFrame}
      data-meaning-revealed={meaningRevealed}
      onPointerUp={(event) => {
        const target = event.target;
        if (target instanceof Element && target.closest("a, button")) return;
        revealSoundControl();
      }}
    >
      <Image
        alt={posterAsset.alt}
        className={styles.poster}
        fill
        priority
        sizes="100vw"
        src={posterAsset.url}
      />
      <video
        aria-hidden="true"
        className={styles.video}
        data-visible={hasDecodedFrame}
        disablePictureInPicture
        loop
        onCanPlay={() => {
          clearLoadTimer();
          setHasDecodedFrame(true);
        }}
        onError={() => {
          clearLoadTimer();
          setHasDecodedFrame(false);
          setSoundControlVisible(false);
          setSource(null);
          setPlaybackState("error");
        }}
        muted={isMuted}
        onPause={() => {
          if (hasDecodedFrame) setPlaybackState("paused");
        }}
        onPlaying={() => {
          clearLoadTimer();
          setHasDecodedFrame(true);
          setPlaybackState("playing");
        }}
        playsInline
        poster={posterAsset.url}
        preload={source ? "auto" : "none"}
        ref={videoRef}
        src={source ?? undefined}
      />

      <div aria-hidden="true" className={styles.shade} />

      <div aria-hidden="true" className={styles.hiddenSky}>
        {Array.from({ length: 14 }, (_, index) => <i key={index} />)}
      </div>

      <div className={styles.copy}>
        <p className={styles.eyebrow}>
          <span>{copy.eyebrow}</span>
          <span aria-hidden="true">·</span>
          <span className={styles.beyondWord}>
            <span className={styles.wordSegment}>BEY</span>
            <button
              aria-label={copy.reveal}
              aria-pressed={meaningRevealed}
              className={styles.eclipseButton}
              onClick={() => setMeaningRevealed((value) => !value)}
              title={copy.reveal}
              type="button"
            >
              <span aria-hidden="true" />
            </button>
            <span className={styles.wordSegment}>ND</span>
          </span>
        </p>
        <h1 id="homepage-video-hero-title">{copy.title}</h1>
        <p className={styles.description}>{copy.description}</p>
        <Link className={styles.cta} href="/collections/beyond">
          {copy.cta} <span aria-hidden="true">→</span>
        </Link>
      </div>

      <p className={styles.secretMessage} aria-live="polite">
        {meaningRevealed ? copy.secret : ""}
      </p>

      {hasDecodedFrame ? (
        <div
          className={styles.mediaControls}
          data-visible={soundControlVisible}
        >
          <button
            aria-label={isMuted ? copy.unmute : copy.mute}
            aria-pressed={!isMuted}
            className={styles.mediaControl}
            onFocus={revealSoundControl}
            onClick={toggleSound}
            title={isMuted ? copy.unmute : copy.mute}
            type="button"
          >
            {isMuted ? <VolumeX aria-hidden="true" size={15} /> : <Volume2 aria-hidden="true" size={15} />}
          </button>
        </div>
      ) : null}

      <p aria-live="polite" className={styles.liveStatus}>
        {playbackState === "loading"
          ? copy.loading
          : playbackState === "error"
            ? copy.unavailable
            : ""}
      </p>
    </section>
  );
}
