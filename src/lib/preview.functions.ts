import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getPreview = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ query: z.string().min(2).max(200) }).parse(d))
  .handler(async ({ data }) => {
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(data.query)}&media=music&entity=song&limit=5&country=fr`;
      const res = await fetch(url);
      if (!res.ok) return { previewUrl: null as string | null };
      const json = (await res.json()) as { results?: { previewUrl?: string }[] };
      const hit = json.results?.find((r) => r.previewUrl);
      return { previewUrl: hit?.previewUrl ?? null };
    } catch (e) {
      console.error("preview lookup failed", e);
      return { previewUrl: null as string | null };
    }
  });
