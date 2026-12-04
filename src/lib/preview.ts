/**
 * Finds a 30-second excerpt for a search query, from the player's browser.
 * Deezer first (JSONP: its API has no CORS), then iTunes as a fallback (Apple often blocks/limits).
 */
let jsonpId = 0;
function deezer(query: string): Promise<string | null> {
  return new Promise((resolve) => {
    const cb = `__dz${Date.now()}_${jsonpId++}`;
    const script = document.createElement("script");
    const w = window as unknown as Record<string, unknown>;
    const done = (v: string | null) => { delete w[cb]; script.remove(); clearTimeout(t); resolve(v); };
    const t = setTimeout(() => done(null), 8000);
    w[cb] = (res: { data?: { preview?: string }[] }) => done(res.data?.find((d) => d.preview)?.preview ?? null);
    script.onerror = () => done(null);
    script.src = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=5&output=jsonp&callback=${cb}`;
    document.head.appendChild(script);
  });
}

async function itunes(query: string): Promise<string | null> {
  try {
    const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=5&country=fr`);
    if (!res.ok) return null;
    const json = (await res.json()) as { results?: { previewUrl?: string }[] };
    return json.results?.find((r) => r.previewUrl)?.previewUrl ?? null;
  } catch {
    return null;
  }
}

export async function findPreview(query: string): Promise<string | null> {
  return (await deezer(query)) ?? (await itunes(query));
}
