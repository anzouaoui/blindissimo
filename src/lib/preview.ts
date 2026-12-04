/**
 * Finds the 30-second excerpt of a piece, from the player's browser.
 * Each piece carries a hand-checked Deezer track id (an original recording, not a cover);
 * the track is fetched fresh each time because Deezer preview links expire.
 * Deezer's API has no CORS, so it is called via JSONP.
 */
let jsonpId = 0;
function jsonp<T>(url: string): Promise<T | null> {
  return new Promise((resolve) => {
    const cb = `__dz${Date.now()}_${jsonpId++}`;
    const script = document.createElement("script");
    const w = window as unknown as Record<string, unknown>;
    const done = (v: T | null) => { delete w[cb]; script.remove(); clearTimeout(t); resolve(v); };
    const t = setTimeout(() => done(null), 8000);
    w[cb] = (res: T) => done(res);
    script.onerror = () => done(null);
    script.src = `${url}${url.includes("?") ? "&" : "?"}output=jsonp&callback=${cb}`;
    document.head.appendChild(script);
  });
}

export async function findPreview(piece: { query: string; dz?: number; strict?: boolean }): Promise<string | null> {
  if (piece.dz) {
    const track = await jsonp<{ preview?: string }>(`https://api.deezer.com/track/${piece.dz}`);
    if (track?.preview) return track.preview;
  }
  if (piece.strict) return null;
  const res = await jsonp<{ data?: { preview?: string }[] }>(
    `https://api.deezer.com/search?q=${encodeURIComponent(piece.query)}&limit=5`,
  );
  return res?.data?.find((d) => d.preview)?.preview ?? null;
}
