"use client";

import { useEffect, useRef } from "react";

const CELL = 4;
const DAMP = 0.975;

/** Water surface over the page: every click drops a ripple that spreads, bounces and fades. */
export function Ripple() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    let w = 0;
    let h = 0;
    let cur = new Float32Array(0);
    let prev = new Float32Array(0);
    let img: ImageData;
    let running = false;

    const resize = () => {
      w = Math.ceil(innerWidth / CELL) + 2;
      h = Math.ceil(innerHeight / CELL) + 2;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w * CELL}px`;
      canvas.style.height = `${h * CELL}px`;
      cur = new Float32Array(w * h);
      prev = new Float32Array(w * h);
      img = g.createImageData(w, h);
    };

    const drop = (cx: number, cy: number, r: number, force: number) => {
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d > r) continue;
          const px = cx + x;
          const py = cy + y;
          if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue;
          prev[py * w + px] += force * Math.cos((d / r) * (Math.PI / 2));
        }
      }
    };

    const step = () => {
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) / 2 - prev[i]) * DAMP;
        }
      }
      [cur, prev] = [prev, cur];
    };

    const paint = () => {
      const px = img.data;
      let energy = 0;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          const slope = (cur[i - 1] - cur[i + 1]) * 0.6 + (cur[i - w] - cur[i + w]);
          energy = Math.max(energy, Math.abs(cur[i]));
          const o = i * 4;
          if (slope > 0) {
            const a = Math.min(slope * 2.2, 200);
            px[o] = 200;
            px[o + 1] = 242;
            px[o + 2] = 255;
            px[o + 3] = a;
          } else {
            px[o] = 2;
            px[o + 1] = 10;
            px[o + 2] = 22;
            px[o + 3] = Math.min(-slope * 1.4, 120);
          }
        }
      }
      g.putImageData(img, 0, 0);
      return energy;
    };

    const loop = () => {
      step();
      step();
      if (paint() < 0.6) {
        cur.fill(0);
        prev.fill(0);
        g.clearRect(0, 0, w, h);
        running = false;
        return;
      }
      requestAnimationFrame(loop);
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drop(Math.round(e.clientX / CELL) + 1, Math.round(e.clientY / CELL) + 1, 4, 260);
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointerdown", down, { passive: true });
    return () => {
      removeEventListener("resize", resize);
      removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={ref} className="ripple" aria-hidden />;
}
