import { describe, expect, it } from "vitest";

import { parseWaitlist } from "./waitlist";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const VALID = {
  name: "  Ada  ",
  email: "Ada@Example.com",
  city: "Paris",
  practices: "3",
  lens: "tint",
  consent: "on",
};

describe("parseWaitlist", () => {
  it("accepts a complete entry, trimmed, with the email lower-cased", () => {
    const result = parseWaitlist(form(VALID));
    expect(result).toEqual({
      ok: true,
      entry: {
        name: "Ada",
        email: "ada@example.com",
        city: "Paris",
        practices: "3",
        lens: "tint",
        consent: true,
      },
    });
  });

  it("names every missing field and returns what was sent", () => {
    const result = parseWaitlist(form({ name: "Ada" }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(
      ["city", "consent", "email", "lens", "practices"].sort(),
    );
    expect(result.values.name).toBe("Ada");
  });

  it("rejects options that are not on the form", () => {
    const result = parseWaitlist(form({ ...VALID, practices: "12", lens: "mirror" }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.practices).toBeDefined();
    expect(result.errors.lens).toBeDefined();
  });

  it("rejects an incomplete email and over-long text", () => {
    const result = parseWaitlist(form({ ...VALID, email: "ada@example", city: "x".repeat(121) }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.email).toMatch(/complete/);
    expect(result.errors.city).toMatch(/shorter/);
  });

  it("requires consent", () => {
    const result = parseWaitlist(form({ ...VALID, consent: "" }));
    expect(result.ok).toBe(false);
  });
});
