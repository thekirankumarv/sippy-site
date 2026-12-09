export const SITE = "https://getsippy.vercel.app";
export const RELEASES = "https://github.com/thekirankumarv/sippy-releases/releases";
export const LATEST = `${RELEASES}/latest`;
export const COFFEE = "https://buymeacoffee.com/thekirankumarv";
const API = "https://api.github.com/repos/thekirankumarv/sippy-releases/releases/latest";

export type Asset = { url: string; size: number };
export type Latest = { version: string; mac: Asset | null; windows: Asset | null };

const pick = (assets: { name: string; browser_download_url: string; size: number }[], suffix: string) => {
  const a = assets.find((x) => x.name.endsWith(suffix));
  return a ? { url: a.browser_download_url, size: a.size } : null;
};

/** Newest installers on sippy-releases; null falls back to the releases page. */
export async function latest(): Promise<Latest | null> {
  try {
    const res = await fetch(API, { headers: { Accept: "application/vnd.github+json" }, next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const r = await res.json();
    const assets = r.assets ?? [];
    return {
      version: String(r.tag_name).replace(/^v/i, ""),
      mac: pick(assets, ".dmg"),
      windows: pick(assets, "-setup.exe"),
    };
  } catch {
    return null;
  }
}
