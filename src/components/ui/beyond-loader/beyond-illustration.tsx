import styles from "./beyond-loader.module.css";
import type { BeyondLoaderVariant } from "./beyond-loader.types";

interface BeyondIllustrationProps {
  variant: BeyondLoaderVariant;
}

const tickPositions = [
  92, 102, 112, 122, 132, 142, 152, 162, 198, 208, 218, 228, 238, 248,
  258, 268,
];

function TimelineTicks({ emphasized = false }: { emphasized?: boolean }) {
  return (
    <g className={styles.timelineTicks}>
      {tickPositions.map((x, index) => {
        const height = emphasized && index % 4 === 0 ? 18 : index % 2 === 0 ? 12 : 8;

        return (
          <line
            key={x}
            x1={x}
            x2={x}
            y1={112 - height / 2}
            y2={112 + height / 2}
          />
        );
      })}
    </g>
  );
}

function PortalIllustration() {
  return (
    <g data-visual="beyond-portal">
      <g className={styles.portalOrbit}>
        <ellipse cx="180" cy="112" rx="106" ry="48" transform="rotate(-24 180 112)" />
        <circle className={styles.orbitNode} cx="80" cy="83" r="3" />
        <circle className={styles.orbitNodeMuted} cx="280" cy="141" r="2" />
      </g>

      <circle className={styles.portalGuide} cx="180" cy="112" r="72" />
      <path
        className={`${styles.portalArc} ${styles.portalArcLeft}`}
        d="M180 40A72 72 0 0 0 180 184"
        pathLength="100"
      />
      <path
        className={`${styles.portalArc} ${styles.portalArcRight}`}
        d="M180 40A72 72 0 0 1 180 184"
        pathLength="100"
      />

      <path
        className={`${styles.lunarFragment} ${styles.lunarFragmentLeft}`}
        d="M164 45A70 70 0 0 0 164 179A58 58 0 0 1 164 45Z"
      />
      <path
        className={`${styles.lunarFragment} ${styles.lunarFragmentRight}`}
        d="M196 45A70 70 0 0 1 196 179A58 58 0 0 0 196 45Z"
      />

      <g className={styles.surfaceMarks}>
        <circle cx="135" cy="73" r="3.2" />
        <circle cx="124" cy="99" r="1.8" />
        <circle cx="139" cy="145" r="4.1" />
        <circle cx="222" cy="76" r="2.4" />
        <circle cx="236" cy="116" r="3.6" />
        <circle cx="220" cy="151" r="1.8" />
      </g>

      <g className={styles.timeline}>
        <line className={styles.timelineBase} x1="53" x2="307" y1="112" y2="112" />
        <line className={styles.timelineSweep} x1="53" x2="307" y1="112" y2="112" pathLength="100" />
        <TimelineTicks />
        <circle className={styles.timelineMarker} cx="126" cy="112" r="5.5" />
        <circle className={styles.timelineMarkerDelayed} cx="234" cy="112" r="5.5" />
      </g>

      <g className={styles.threshold}>
        <line x1="180" x2="180" y1="28" y2="196" />
        <circle className={styles.thresholdCore} cx="180" cy="112" r="3.5" />
      </g>

      <g className={styles.calibrationMarks}>
        <line x1="180" x2="180" y1="18" y2="24" />
        <line x1="180" x2="180" y1="200" y2="206" />
        <line x1="43" x2="49" y1="112" y2="112" />
        <line x1="311" x2="317" y1="112" y2="112" />
      </g>
    </g>
  );
}

function TimeSignalIllustration() {
  return (
    <g data-visual="time-signal">
      <circle className={styles.timeGuide} cx="112" cy="112" r="61" />
      <circle className={styles.timeGuide} cx="248" cy="112" r="61" />

      <path
        className={`${styles.timeMoon} ${styles.timeMoonLeft}`}
        d="M112 51A61 61 0 0 0 112 173A48 48 0 0 1 112 51Z"
      />
      <path
        className={`${styles.timeMoon} ${styles.timeMoonRight}`}
        d="M248 51A61 61 0 0 1 248 173A48 48 0 0 0 248 51Z"
      />

      <g className={styles.timeSurfaceMarks}>
        <circle cx="78" cy="76" r="3" />
        <circle cx="67" cy="112" r="1.8" />
        <circle cx="83" cy="148" r="4" />
        <circle cx="278" cy="77" r="2" />
        <circle cx="292" cy="119" r="4" />
        <circle cx="277" cy="150" r="2.5" />
      </g>

      <g className={styles.timeline}>
        <line className={styles.timelineBase} x1="41" x2="319" y1="112" y2="112" />
        <line className={styles.timeSignalSweep} x1="41" x2="306" y1="112" y2="112" pathLength="100" />
        <TimelineTicks emphasized />
        <circle className={styles.timelineMarker} cx="112" cy="112" r="6" />
        <circle className={styles.timelineMarkerDelayed} cx="248" cy="112" r="6" />
      </g>

      <g className={styles.timeAxis}>
        <line x1="112" x2="112" y1="36" y2="188" />
        <line x1="248" x2="248" y1="91" y2="133" />
      </g>

      <g className={styles.trailingSignal}>
        <circle cx="324" cy="112" r="2.5" />
        <circle cx="334" cy="112" r="2" />
        <circle cx="343" cy="112" r="1.5" />
      </g>
    </g>
  );
}

function InfiniteThresholdIllustration() {
  const infinityPath =
    "M58 112C88 57 140 57 180 112C220 167 272 167 302 112C272 57 220 57 180 112C140 167 88 167 58 112";

  return (
    <g data-visual="infinite-threshold">
      <path className={styles.infinityGuide} d={infinityPath} />
      <path className={styles.infinityDraw} d={infinityPath} pathLength="100" />
      <path className={styles.infinityRunner} d={infinityPath} pathLength="100" />
      <path className={styles.infinityRunnerDelayed} d={infinityPath} pathLength="100" />

      <g className={styles.infinityThreshold}>
        <line x1="180" x2="180" y1="34" y2="190" />
        <line x1="174" x2="186" y1="112" y2="112" />
        <circle cx="180" cy="112" r="4" />
      </g>

      <g className={styles.infinityBrackets}>
        <path d="M76 63H58V81" />
        <path d="M284 161H302V143" />
      </g>

      <g className={styles.infinityNodes}>
        <circle cx="100" cy="83" r="3" />
        <circle cx="260" cy="141" r="3" />
      </g>
    </g>
  );
}

export function BeyondIllustration({ variant }: BeyondIllustrationProps) {
  return (
    <svg
      aria-hidden="true"
      className={styles.illustration}
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      viewBox="0 0 360 224"
      xmlns="http://www.w3.org/2000/svg"
    >
      {variant === "portal" ? <PortalIllustration /> : null}
      {variant === "time-signal" ? <TimeSignalIllustration /> : null}
      {variant === "infinite-threshold" ? <InfiniteThresholdIllustration /> : null}
    </svg>
  );
}
