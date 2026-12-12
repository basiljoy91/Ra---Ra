export type BeyondLoaderSize = "small" | "medium" | "large";

export type BeyondLoaderBackground = "transparent" | "surface";

export type BeyondLoaderVariant =
  | "portal"
  | "time-signal"
  | "infinite-threshold";

export interface BeyondLoaderProps {
  size?: BeyondLoaderSize;
  fullscreen?: boolean;
  className?: string;
  label?: string;
  background?: BeyondLoaderBackground;
  variant?: BeyondLoaderVariant;
}
