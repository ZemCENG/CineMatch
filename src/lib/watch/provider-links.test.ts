import { describe, expect, it } from "vitest";
import { providerLink } from "./provider-links";

const fallback = "https://www.themoviedb.org/movie/11036/watch?locale=TR";

describe("providerLink", () => {
  it("opens Netflix search for the title, encoded", () => {
    expect(providerLink("Netflix", "Not Defteri & Ötesi", fallback)).toEqual({
      href: "https://www.netflix.com/search?q=Not%20Defteri%20%26%20%C3%96tesi",
      direct: true,
    });
  });

  it.each([
    ["Amazon Prime Video", "https://www.primevideo.com/"],
    ["Amazon Video", "https://www.primevideo.com/"],
    ["Disney Plus", "https://www.disneyplus.com/"],
    ["Apple TV Store", "https://tv.apple.com/"],
    ["MUBI", "https://mubi.com/"],
    ["YouTube Premium", "https://www.youtube.com/"],
  ])("knows %s", (name, prefix) => {
    expect(providerLink(name, "X", fallback)?.href.startsWith(prefix)).toBe(true);
  });

  it("falls back to the TMDB watch page for other services", () => {
    expect(providerLink("puhutv", "X", fallback)).toEqual({ href: fallback, direct: false });
  });

  it("returns null when there is nothing to link to", () => {
    expect(providerLink("puhutv", "X", null)).toBeNull();
  });
});
