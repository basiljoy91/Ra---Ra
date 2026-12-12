"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { useLiquidGlassMotion } from "@/components/navigation/use-liquid-glass-motion";
import { cn } from "@/lib/utilities";

type LiquidGlassNavLinkProps = ComponentProps<typeof Link>;

export function LiquidGlassNavLink({
  className,
  ...props
}: LiquidGlassNavLinkProps) {
  const {
    setElement,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
  } = useLiquidGlassMotion<HTMLAnchorElement>();

  return (
    <Link
      {...props}
      ref={setElement}
      className={cn("liquid-glass-nav-item", className)}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    />
  );
}
