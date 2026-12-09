"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "sippy-music";

const read = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};
const write = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
};

/** Background music. Tries to start on load; if the browser blocks autoplay, starts on the first click or key press. */
export function Music() {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = ref.current!;
    a.volume = 0.35;
    const start = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(".music")) return;
      if (read() && a.paused) a.play().catch(() => {});
    };
    const opts = { once: true, capture: true };
    const arm = () => {
      addEventListener("pointerdown", start, opts);
      addEventListener("keydown", start, opts);
    };
    if (read()) a.play().catch(arm);
    return () => {
      removeEventListener("pointerdown", start, opts);
      removeEventListener("keydown", start, opts);
    };
  }, []);

  const toggle = () => {
    const a = ref.current!;
    if (a.paused) {
      write(true);
      a.play().catch(() => {});
    } else {
      write(false);
      a.pause();
    }
  };

  return (
    <>
      <audio ref={ref} src="/audio/theme.mp3" loop preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button className="music glass pill" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"}>
        <span className={`eq${playing ? " live" : ""}`} aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        {playing ? "Music on" : "Music off"}
      </button>
    </>
  );
}
