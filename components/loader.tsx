"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/**
 * Full-screen intro loader. Shows the F&T mark over an animated progress
 * sweep, then lifts away with a smooth curtain reveal. Runs once per load.
 */
export function Loader() {
  const reduce = useReducedMotion();
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setDone(true), reduce ? 200 : 1600);
    return () => clearTimeout(t);
  }, [reduce]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
          initial={{ opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-hidden
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-7"
          >
            <span className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              F&amp;T
              <span className="text-muted"> Marketing</span>
            </span>

            {/* progress sweep */}
            <div className="h-[2px] w-44 overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full w-full origin-left bg-ink"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: reduce ? 0.2 : 1.4, ease: [0.65, 0, 0.35, 1] }}
              />
            </div>

            <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-muted">
              Fayetteville, AR
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
