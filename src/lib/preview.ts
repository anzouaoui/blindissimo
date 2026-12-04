/** Looks up a 30-second iTunes preview from the browser (Apple allows cross-site requests). */
export async function findPreview(query: string): Promise<string | null> {
  for (const country of ["fr", "us"]) {
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=5&country=${country}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const json = (await res.json()) as { results?: { previewUrl?: string }[] };
      const hit = json.results?.find((r) => r.previewUrl)?.previewUrl;
      if (hit) return hit;
    } catch {
      /* try next store */
    }
  }
  return null;
}
