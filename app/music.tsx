"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "sippy-music-v2";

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

/** Background music, on by default. Browsers block sound until the first click or key press, so it keeps trying until one lands. */
export function Music() {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const a = ref.current!;
    a.volume = 0.35;
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    const stop = () => events.forEach((t) => removeEventListener(t, start, true));
    const start = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(".music")) return;
      if (!read()) return stop();
      a.play().then(stop, () => {});
    };
    if (read()) {
      a.play().catch(() => {
        setWaiting(true);
        events.forEach((t) => addEventListener(t, start, true));
      });
    }
    return stop;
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
      <audio ref={ref} src="/audio/theme.mp3" loop preload="auto" onPlay={() => (setPlaying(true), setWaiting(false))} onPause={() => setPlaying(false)} />
      <button className={`music glass pill${waiting && !playing ? " waiting" : ""}`} onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"}>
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
