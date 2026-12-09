"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { roster } from "./roster";

const AUTO_MS = 7000;
const HOLD_MS = 15000;

type Api = { show: (url: string) => void; dispose: () => void };

export function Stage() {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Api | null>(null);
  const clickRef = useRef<HTMLAudioElement | null>(null);
  const touchedRef = useRef(0);
  const [idx, setIdx] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let api: Api | null = null;
    let gone = false;
    import("./scene")
      .then(({ createStage, preload }) => {
        if (gone) return;
        try {
          api = createStage(hostRef.current!, () => setReady(true));
        } catch {
          setFailed(true);
          return;
        }
        apiRef.current = api;
        api.show(roster[0].url);
        preload(roster[1].url).catch(() => {});
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      api?.dispose();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.show(roster[idx].url);
    import("./scene").then(({ preload }) => {
      preload(roster[(idx + 1) % roster.length].url).catch(() => {});
      preload(roster[(idx - 1 + roster.length) % roster.length].url).catch(() => {});
    });
  }, [idx]);

  const go = useCallback((to: number) => {
    touchedRef.current = Date.now();
    const a = (clickRef.current ??= new Audio("/audio/switch.mp3"));
    a.currentTime = 0;
    a.volume = 0.6;
    a.play().catch(() => {});
    setIdx((to + roster.length) % roster.length);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden || Date.now() - touchedRef.current < HOLD_MS) return;
      setIdx((i) => (i + 1) % roster.length);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [go, idx]);

  const c = roster[idx];

  return (
    <div className="stage">
      <div className="stage-canvas" ref={hostRef} aria-hidden>
        {!ready && !failed && <div className="stage-loading">Warming up the stage…</div>}
        {failed && <div className="stage-loading">3D needs WebGL. The app itself works fine without it.</div>}
      </div>

      <div className="bubble glass" key={c.id} aria-live="polite">
        {c.line}
      </div>

      <div className="plate">
        <button className="arrow glass" onClick={() => go(idx - 1)} aria-label="Previous character">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="who" key={c.id}>
          <h2>{c.name}</h2>
          <p>{c.tagline}</p>
        </div>
        <button className="arrow glass" onClick={() => go(idx + 1)} aria-label="Next character">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="dots" role="tablist" aria-label="Characters">
        {roster.map((r, i) => (
          <button key={r.id} role="tab" aria-selected={i === idx} aria-label={r.name} className={i === idx ? "on" : ""} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}
