import { afterEach, describe, expect, it, vi } from "vitest";
import { findPreview } from "@/lib/preview";

afterEach(() => vi.restoreAllMocks());

describe("pinned original excerpts", () => {
  it("does not search for a replacement when a strict original is unavailable", async () => {
    const appended: string[] = [];
    vi.spyOn(document.head, "appendChild").mockImplementation(<T extends Node>(node: T): T => {
      if (node instanceof HTMLScriptElement) {
        appended.push(node.src);
        const callbackName = new URL(node.src).searchParams.get("callback");
        if (callbackName) {
          const callback = (window as unknown as Record<string, unknown>)[callbackName];
          if (typeof callback === "function") queueMicrotask(() => callback({ error: { message: "Unavailable" } }));
        }
      }
      return node;
    });
    const preview = await findPreview({ query: "BTS Dynamite", dz: 1560787612, strict: true });
    expect(preview).toBeNull();
    expect(appended).toHaveLength(1);
    expect(new URL(appended[0] ?? "https://invalid.example").pathname).toBe("/track/1560787612");
  });
});