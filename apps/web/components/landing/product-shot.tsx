"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { AppPreview } from "@/components/landing/app-preview";

/* The live app window starts tilted back in perspective and settles flat as you scroll to it. */
export function ProductShot() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

  return (
    <div ref={ref} className="[perspective:1600px]">
      <motion.div
        style={reduce ? undefined : { rotateX, scale, transformOrigin: "50% 100%" }}
        className="relative"
      >
        <div aria-hidden className="glow absolute inset-x-[8%] -top-16 h-56" />
        <div className="relative">
          <AppPreview />
        </div>
      </motion.div>
    </div>
  );
}
