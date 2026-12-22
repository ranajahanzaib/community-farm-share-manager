"use client";
import { gsap } from "gsap";
import { useEffect, useRef } from "react";
export default function HarvestEntrance({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.from(".heroInner", { y: 8, duration: 0.35, ease: "power2.out" });
    }, ref);
    return () => context.revert();
  }, []);
  return <div ref={ref}>{children}</div>;
}
