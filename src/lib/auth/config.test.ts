import { describe, expect, it } from "vitest";
import { readAuthConfig, toCapabilities } from "./config";

const secret = "x".repeat(32);

describe("readAuthConfig", () => {
  it("is disabled without a database or secret", () => {
    expect(readAuthConfig({})).toBeNull();
    expect(readAuthConfig({ DATABASE_URL: "postgres://x" })).toBeNull();
    expect(toCapabilities(null)).toEqual({ enabled: false, google: false, email: false });
  });

  it("enables email only when Google keys are missing", () => {
    const config = readAuthConfig({ DATABASE_URL: "postgres://x", BETTER_AUTH_SECRET: secret });
    expect(toCapabilities(config)).toEqual({ enabled: true, google: false, email: true });
  });

  it("enables Google when both keys are set", () => {
    const config = readAuthConfig({
      DATABASE_URL: "postgres://x",
      BETTER_AUTH_SECRET: secret,
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "s",
    });
    expect(config?.google).toEqual({ clientId: "id", clientSecret: "s" });
  });

  it("rejects a short secret", () => {
    expect(() =>
      readAuthConfig({ DATABASE_URL: "postgres://x", BETTER_AUTH_SECRET: "short" }),
    ).toThrow(/32/);
  });
});
