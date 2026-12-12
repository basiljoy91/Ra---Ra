"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

type GlassMotionBindings<T extends HTMLElement> = {
  setElement: (node: T | null) => void;
  onPointerEnter: (event: ReactPointerEvent<T>) => void;
  onPointerMove: (event: ReactPointerEvent<T>) => void;
  onPointerLeave: () => void;
};

type MotionAxis = {
  current: number;
  target: number;
  velocity: number;
};

const SPRING = 0.12;
const DAMPING = 0.72;
const REST_THRESHOLD = 0.001;

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

/**
 * Gives one navigation control its own lightweight spring and moving light
 * source. Values are written directly to CSS custom properties so pointer
 * movement never causes React renders.
 */
export function useLiquidGlassMotion<T extends HTMLElement>(): GlassMotionBindings<T> {
  const elementRef = useRef<T>(null);
  const frameRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const xRef = useRef<MotionAxis>({ current: 0, target: 0, velocity: 0 });
  const yRef = useRef<MotionAxis>({ current: 0, target: 0, velocity: 0 });

  const startMotion = useCallback(() => {
    if (frameRef.current !== null) {
      return;
    }

    function paint() {
      const element = elementRef.current;
      if (!element) {
        frameRef.current = null;
        return;
      }

      const x = xRef.current;
      const y = yRef.current;

      x.velocity = (x.velocity + (x.target - x.current) * SPRING) * DAMPING;
      y.velocity = (y.velocity + (y.target - y.current) * SPRING) * DAMPING;
      x.current += x.velocity;
      y.current += y.velocity;

      const speed = Math.min(1, Math.hypot(x.velocity, y.velocity) * 5.5);
      element.style.setProperty("--glass-light-x", `${50 + x.current * 42}%`);
      element.style.setProperty("--glass-light-y", `${50 + y.current * 44}%`);
      element.style.setProperty("--glass-shift-x", `${x.current * 1.8}px`);
      element.style.setProperty("--glass-shift-y", `${y.current * 0.9 - 1}px`);
      element.style.setProperty("--glass-shadow-x", `${x.current * -0.9}px`);
      element.style.setProperty("--glass-rotate-x", `${y.current * -1.4}deg`);
      element.style.setProperty("--glass-rotate-y", `${x.current * 1.8}deg`);
      element.style.setProperty("--glass-energy", `${0.56 + speed * 0.32}`);

      const atRest =
        Math.abs(x.target - x.current) < REST_THRESHOLD &&
        Math.abs(y.target - y.current) < REST_THRESHOLD &&
        Math.abs(x.velocity) < REST_THRESHOLD &&
        Math.abs(y.velocity) < REST_THRESHOLD;

      if (atRest && !activeRef.current) {
        frameRef.current = null;
        return;
      }

      frameRef.current = window.requestAnimationFrame(paint);
    }

    frameRef.current = window.requestAnimationFrame(paint);
  }, []);

  const setElement = useCallback((node: T | null) => {
    elementRef.current = node;
  }, []);

  const updateTarget = useCallback(
    (event: ReactPointerEvent<T>) => {
      if (event.pointerType === "touch") {
        return;
      }

      const bounds = event.currentTarget.getBoundingClientRect();
      xRef.current.target = clamp(
        ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
        -1,
        1,
      );
      yRef.current.target = clamp(
        ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
        -1,
        1,
      );
      startMotion();
    },
    [startMotion],
  );

  const onPointerEnter = useCallback(
    (event: ReactPointerEvent<T>) => {
      activeRef.current = true;
      event.currentTarget.dataset.glassActive = "true";
      updateTarget(event);
    },
    [updateTarget],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      if (activeRef.current) {
        updateTarget(event);
      }
    },
    [updateTarget],
  );

  const onPointerLeave = useCallback(() => {
    activeRef.current = false;
    xRef.current.target = 0;
    yRef.current.target = 0;
    elementRef.current?.removeAttribute("data-glass-active");
    startMotion();
  }, [startMotion]);

  useEffect(
    () => () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    },
    [],
  );

  return { setElement, onPointerEnter, onPointerMove, onPointerLeave };
}
