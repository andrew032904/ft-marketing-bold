"use client";

import * as React from "react";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Loader } from "@/components/loader";

/** Client-side shell: intro loader + Lenis smooth scrolling. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <Loader />
      {children}
    </SmoothScroll>
  );
}
