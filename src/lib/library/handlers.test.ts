import { describe, expect, it } from "vitest";
import { createLibraryHandlers } from "./handlers";
import { EMPTY_LIBRARY } from "./model";
import { createMemoryLibraryRepository } from "./repository";

const url = "http://localhost/api/library";

function setup(userId: string | null = "u1") {
  const repository = createMemoryLibraryRepository();
  const handlers = createLibraryHandlers({ repository, getUserId: async () => userId });
  return { repository, handlers };
}

const sample = {
  version: 1,
  favorites: [{ id: 1, title: "Dune", posterPath: null, year: 2021, rating: 7.8, addedAt: "x" }],
  watchlist: [],
};

describe("library API", () => {
  it("rejects guests", async () => {
    const { handlers } = setup(null);
    expect((await handlers.GET(new Request(url))).status).toBe(401);
    const put = new Request(url, { method: "PUT", body: JSON.stringify(sample) });
    expect((await handlers.PUT(put)).status).toBe(401);
  });

  it("returns an empty library for a new user", async () => {
    const { handlers } = setup();
    const res = await handlers.GET(new Request(url));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(EMPTY_LIBRARY);
  });

  it("saves and returns the library", async () => {
    const { handlers, repository } = setup();
    const res = await handlers.PUT(
      new Request(url, { method: "PUT", body: JSON.stringify(sample) }),
    );
    expect(res.status).toBe(204);
    expect(await repository.get("u1")).toEqual(sample);
  });

  it("rejects invalid bodies", async () => {
    const { handlers } = setup();
    const bad = await handlers.PUT(new Request(url, { method: "PUT", body: "{nope" }));
    expect(bad.status).toBe(400);
    const wrong = await handlers.PUT(
      new Request(url, { method: "PUT", body: JSON.stringify({ favorites: "x" }) }),
    );
    expect(wrong.status).toBe(400);
  });
});
