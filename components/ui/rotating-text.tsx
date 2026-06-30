"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

export type AnimationMode = "slide" | "fade" | "blur" | "flip" | "drop";

interface RotatingTextProps {
  words: string[];
  /** ms each word stays before rotating */
  interval?: number;
  mode?: AnimationMode;
  className?: string;
}

const animations: Record<AnimationMode, Variants> = {
  slide: {
    initial: { y: "100%", opacity: 0 },
    animate: { y: "0%", opacity: 1 },
    exit: { y: "-100%", opacity: 0 },
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  blur: {
    initial: { opacity: 0, filter: "blur(12px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(12px)" },
  },
  flip: {
    initial: { rotateX: 90, opacity: 0 },
    animate: { rotateX: 0, opacity: 1 },
    exit: { rotateX: -90, opacity: 0 },
  },
  drop: {
    initial: { y: "-80%", opacity: 0, scale: 0.8 },
    animate: { y: "0%", opacity: 1, scale: 1 },
    exit: { y: "80%", opacity: 0, scale: 0.8 },
  },
};

const reducedVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * Cycles through a list of words with five animation modes.
 * An invisible sizer holds the width of the longest word so surrounding
 * text never reflows as words change. Honors prefers-reduced-motion.
 */
export function RotatingText({
  words,
  interval = 2500,
  mode = "slide",
  className,
}: RotatingTextProps) {
  const reduce = useReducedMotion();
  const [index, setIndex] = React.useState(0);

  const next = React.useCallback(() => {
    setIndex((i) => (i + 1) % words.length);
  }, [words.length]);

  React.useEffect(() => {
    if (words.length <= 1) return;
    const id = setInterval(next, interval);
    return () => clearInterval(id);
  }, [next, interval, words.length]);

  const transition: Transition = { duration: 0.5, ease: [0.32, 0.72, 0, 1] };
  // Reduced motion: fall back to a plain crossfade.
  const variants = reduce ? reducedVariants : animations[mode];

  return (
    <span
      className={cn("relative inline-flex overflow-hidden align-bottom", className)}
      style={{ perspective: mode === "flip" ? 600 : undefined }}
      aria-live="polite"
    >
      {/* invisible placeholder reserves width of the longest word */}
      <span className="invisible whitespace-nowrap px-[0.05em]">
        {words.reduce((a, b) => (a.length > b.length ? a : b), "")}
      </span>

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[index]}
          className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
          variants={variants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={transition}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// Alias matching the source component's export name, so either import works:
//   import { Component as RotatingText } from "@/components/ui/rotating-text";
//   import { RotatingText } from "@/components/ui/rotating-text";
export { RotatingText as Component };
