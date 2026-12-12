import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { cn } from "@/lib/utilities";

import { BeyondIllustration } from "./beyond-illustration";
import styles from "./beyond-loader.module.css";
import type { BeyondLoaderProps, BeyondLoaderVariant } from "./beyond-loader.types";

const variantLabels: Record<BeyondLoaderVariant, string> = {
  portal: "Beyond portal",
  "time-signal": "Time signal",
  "infinite-threshold": "Infinite threshold",
};

export function BeyondLoader({
  size = "medium",
  fullscreen = false,
  className,
  label = "Loading",
  background,
  variant = "portal",
}: BeyondLoaderProps) {
  const resolvedBackground = background ?? (fullscreen ? "surface" : "transparent");

  return (
    <div
      aria-atomic="true"
      aria-busy="true"
      aria-label={label}
      aria-live="polite"
      className={cn(styles.root, className)}
      data-background={resolvedBackground}
      data-fullscreen={fullscreen ? "true" : "false"}
      data-size={size}
      data-variant={variant}
      role="status"
    >
      <div className={styles.artwork}>
        <BeyondIllustration variant={variant} />
        <div aria-hidden="true" className={styles.signature}>
          <span className={styles.wordmark}>
            RA <span className={styles.slash}>/</span> RA
          </span>
          <span className={styles.variantLabel}>{variantLabels[variant]}</span>
        </div>
      </div>
      <VisuallyHidden>{label}</VisuallyHidden>
    </div>
  );
}
