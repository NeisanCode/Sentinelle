import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("joins class names and omits falsy values", () => {
    expect(cn("card", false, null, "active", undefined)).toBe("card active");
  });
});
