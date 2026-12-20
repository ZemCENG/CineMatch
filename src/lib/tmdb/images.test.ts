import { describe, expect, it } from "vitest";
import { sizedTmdbUrl, tmdbImageSrc, tmdbImageUrl } from "./images";

describe("tmdbImageUrl", () => {
  it("returns null without a path", () => {
    expect(tmdbImageUrl(null, "w342")).toBeNull();
    expect(tmdbImageSrc(undefined)).toBeNull();
  });
});

describe("sizedTmdbUrl", () => {
  const src = tmdbImageSrc("/abc.jpg")!;

  it.each([
    [48, "w92"],
    [92, "w92"],
    [256, "w342"],
    [384, "w500"],
    [640, "w780"],
    [1080, "w1280"],
  ])("picks the smallest size that fits %ipx", (width, size) => {
    expect(sizedTmdbUrl(src, width)).toBe(`https://image.tmdb.org/t/p/${size}/abc.jpg`);
  });

  it("falls back to the original for very wide screens", () => {
    expect(sizedTmdbUrl(src, 3840)).toBe("https://image.tmdb.org/t/p/original/abc.jpg");
  });

  it("leaves other URLs alone", () => {
    expect(sizedTmdbUrl("https://example.com/x.jpg", 300)).toBe("https://example.com/x.jpg");
    expect(sizedTmdbUrl("/local.png", 300)).toBe("/local.png");
  });
});
