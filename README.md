# Sippy website

**Live: [getsippy.vercel.app](https://getsippy.vercel.app)**

The landing page for [Sippy](https://getsippy.vercel.app), a desktop water reminder for Mac and Windows. Pick a 3D character, set a daily goal, and they pop up on your screen when it's time for a glass.

## What's on the page

- **3D character stage.** Nine characters on a glowing platform, rendered with three.js. Switch with the arrows, the dots or the arrow keys, or drag to turn them. It moves to the next character on its own when left alone.
- **Sound.** A click when you switch characters and background music with an on/off toggle that is remembered.
- **Water ripple.** Every click sends a ripple across the page.
- **Downloads.** The Mac and Windows buttons always point at the newest installers from [sippy-releases](https://github.com/thekirankumarv/sippy-releases/releases/latest), refreshed every hour.

## Stack

| | |
| --- | --- |
| Framework | Next.js 16, React 19, TypeScript |
| 3D | three.js with GLTFLoader and Meshopt |
| Styling | Plain CSS, liquid glass matching the app |
| Hosting | Vercel, with the 3D models in Vercel Blob |

## Project layout

```
app/
  page.tsx     page sections and download buttons
  stage.tsx    character carousel, controls and click sound
  scene.ts     three.js stage, lighting, model loading and transitions
  roster.ts    character names, taglines and lines
  music.tsx    background music toggle
  ripple.tsx   click ripple
  fx.tsx       scroll reveals, card spotlight and tilt
  site.ts      site URLs and latest release lookup
public/
  audio/       music and click sound
```

## 3D models

The character models are not in this repository. In production they load from Vercel Blob, set with `NEXT_PUBLIC_MODELS_URL`. For local work, put the `.glb` files in `public/models/` (ignored by git) and leave the variable unset.

## Develop

```bash
npm install
npm run dev        # http://localhost:3240
npm run check      # build and type check
```

Pushing to `main` deploys to production.

## License

Private. All rights reserved. The characters, models and music may not be reused.
