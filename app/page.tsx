import { Fx } from "./fx";
import { Music } from "./music";
import { Ripple } from "./ripple";
import { Stage } from "./stage";
import { COFFEE, LATEST, latest, type Asset } from "./site";

export const revalidate = 3600;

const mb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1048576))} MB`;

const Apple = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="os">
    <path d="M16.37 12.7c-.02-2.2 1.8-3.27 1.88-3.32-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.65.8-3.33.8-.7 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.55 2.68-.4 6.63 1.1 8.8.74 1.06 1.61 2.25 2.75 2.2 1.11-.04 1.53-.71 2.87-.71 1.33 0 1.71.71 2.88.69 1.19-.02 1.94-1.07 2.66-2.14.85-1.23 1.19-2.43 1.2-2.49-.02-.01-2.3-.88-2.34-3.53zM14.2 6.25c.6-.74 1.02-1.75.9-2.77-.88.04-1.94.59-2.56 1.32-.56.64-1.05 1.68-.92 2.67.98.08 1.98-.5 2.58-1.22z" />
  </svg>
);
const Windows = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="os">
    <path d="M3 5.1l7.4-1v7.2H3V5.1zm0 13.8l7.4 1v-7.1H3v6.1zm8.3 1.1L21 21.4v-8.6h-9.7V20zm0-15.9v7.2H21V2.6l-9.7 1.5z" />
  </svg>
);
const Cup = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="os">
    <path d="M4 8h13v5a6 6 0 01-6 6H10a6 6 0 01-6-6V8zm13 1.5h1.5a2.5 2.5 0 010 5H16.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M8 3.5c0 1 1 1 1 2M12 3.5c0 1 1 1 1 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

function Get({ os, asset, small }: { os: "mac" | "windows"; asset: Asset | null; small?: boolean }) {
  const mac = os === "mac";
  return (
    <a className={`get${mac ? " primary" : " glass"}${small ? " small" : ""}`} href={asset?.url ?? LATEST}>
      <span className="shine" aria-hidden />
      {mac ? <Apple /> : <Windows />}
      <span>
        <b>Download for {mac ? "Mac" : "Windows"}</b>
        {!small && <small>{mac ? "Apple silicon and Intel" : "Windows 10 and 11, 64-bit"}{asset ? `, ${mb(asset.size)}` : ""}</small>}
      </span>
    </a>
  );
}

const features = [
  { title: "A goal that fits you", body: "Start from about 33 ml per kg of body weight, then set it anywhere from 1 to 5 litres." },
  { title: "Reminders that read the room", body: "Pick an interval and your active hours. When you're ahead of pace, Sippy waits a little longer." },
  { title: "Center or corner", body: "Let your character take the stage, or peek in from the corner while you keep working." },
  { title: "Log from anywhere", body: "Press ⌘⌥W on Mac or Ctrl+Alt+W on Windows, or use the tray menu. No window needed." },
  { title: "Streaks and history", body: "A weekly chart against your goal, a 12-week view, and your current and best streak." },
  { title: "Stays on your computer", body: "Your log is a file on your machine. The only network call is the update check." },
];

export default async function Home() {
  const rel = await latest();
  const version = rel?.version;

  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">
          <img src="/logo.png" alt="" width={30} height={30} />
          Sippy
        </a>
        <nav aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#download">Download</a>
        </nav>
        <Music />
      </header>

      <main id="top">
        <section className="hero">
          <div className="lab" aria-hidden />
          <div className="hero-copy">
            <h1>
              <span className="l">Drink water.</span> <span className="l">Someone&apos;s watching.</span>
            </h1>
            <p className="lede enter" style={{ "--d": "0.35s" } as React.CSSProperties}>
              Sippy is a small desktop app that reminds you to drink. Pick a 3D character, set a daily goal, and they show up
              on your screen when it&apos;s time for a glass.
            </p>
            <div className="ctas enter" style={{ "--d": "0.5s" } as React.CSSProperties}>
              <Get os="mac" asset={rel?.mac ?? null} />
              <Get os="windows" asset={rel?.windows ?? null} />
            </div>
            <p className="fine enter" style={{ "--d": "0.65s" } as React.CSSProperties}>Free{version ? `, version ${version}` : ""}. Use the arrows or drag the character to turn them.</p>
          </div>
          <div className="stage-wrap">
            <Stage />
          </div>
        </section>

        <section className="how" id="how">
          <h2 className="title" data-reveal>How a reminder goes</h2>
          <div className="how-grid">
            <ol className="steps">
              <li data-reveal>
                <h3>Sippy sits in your menu bar</h3>
                <p>It starts with your computer and stays out of the way until the next glass is due.</p>
              </li>
              <li data-reveal style={{ "--d": "0.1s" } as React.CSSProperties}>
                <h3>Your character pops up</h3>
                <p>With one of their lines, how much you&apos;ve had today, and a choice of cup size.</p>
              </li>
              <li data-reveal style={{ "--d": "0.2s" } as React.CSSProperties}>
                <h3>Log it, snooze it, or skip it</h3>
                <p>Logging makes them happy. Snooze gives you 10 minutes. Skip, and they look a little sad.</p>
              </li>
            </ol>
            <div className="desk" aria-hidden data-tilt data-reveal>
              <div className="desk-bar">
                <i />
                <i />
                <i />
              </div>
              <div className="pop glass">
                <img src="/logo.png" alt="" width={44} height={44} />
                <p className="pop-line">Nanba, time for some water!</p>
                <p className="pop-meta">1.2 L of 2.5 L today</p>
                <div className="pop-cups">
                  <span>150 ml</span>
                  <span className="on">250 ml</span>
                  <span>400 ml</span>
                </div>
                <div className="pop-actions">
                  <span className="pop-primary">I drank 250 ml</span>
                  <span>Snooze 10m</span>
                  <span className="ghost">Skip</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <h2 className="title" data-reveal>Small app, thought through</h2>
          <dl>
            {features.map((f, i) => (
              <div key={f.title} data-reveal style={{ "--d": `${(i % 3) * 0.08}s` } as React.CSSProperties}>
                <dt>{f.title}</dt>
                <dd>{f.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="download" id="download">
          <div className="download-card glass" data-spot data-reveal>
            <img src="/logo.png" alt="" width={84} height={84} className="download-icon" />
            <h2>Get Sippy</h2>
            <p>Free for Mac and Windows. Updates install from inside the app.</p>
            <div className="ctas center">
              <Get os="mac" asset={rel?.mac ?? null} />
              <Get os="windows" asset={rel?.windows ?? null} />
            </div>
            <details className="install">
              <summary>First launch shows a warning?</summary>
              <p>
                <b>Mac:</b> Sippy isn&apos;t notarized by Apple yet. Open it once, then go to System Settings, Privacy &amp; Security, and
                click Open Anyway.
              </p>
              <p>
                <b>Windows:</b> if SmartScreen appears, click More info, then Run anyway.
              </p>
            </details>
          </div>

          <a className="coffee glass" data-spot data-reveal href={COFFEE} target="_blank" rel="noopener noreferrer">
            <span className="cup">
              <Cup />
              <i className="steam" aria-hidden />
            </span>
            <span>
              <b>Buy me a coffee</b>
              <small>Sippy is free. If it keeps you hydrated, a coffee keeps me building.</small>
            </span>
            <span className="go">Support</span>
          </a>
        </section>
      </main>

      <footer className="foot">
        <span>Sippy</span>
        <a href={LATEST.replace(/\/latest$/, "")}>Release notes</a>
        <a href={COFFEE} target="_blank" rel="noopener noreferrer">
          Buy me a coffee
        </a>
      </footer>
      <Fx />
      <Ripple />
    </>
  );
}
