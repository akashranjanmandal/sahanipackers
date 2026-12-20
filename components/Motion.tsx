"use client";
import { MotionConfig } from "motion/react";
/** Honour the visitor's reduced-motion setting everywhere. */
export default function Motion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
