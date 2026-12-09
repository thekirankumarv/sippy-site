"use client";

import { useEffect } from "react";

/** Scroll reveals, cursor spotlight on [data-spot], and tilt on [data-tilt]. */
export function Fx() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const spot = target?.closest<HTMLElement>("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--x", `${e.clientX - r.left}px`);
        spot.style.setProperty("--y", `${e.clientY - r.top}px`);
      }
      const tilt = target?.closest<HTMLElement>("[data-tilt]");
      if (tilt && !still) {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `perspective(1100px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
      }
    };
    const leave = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-tilt]") : null;
      if (el && !(e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) el.style.transform = "";
    };
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, true);
    return () => {
      io.disconnect();
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave, true);
    };
  }, []);
  return null;
}
