import { describe, expect, it } from "vitest";
import { formatMoneyInput, isPositiveMoneyInput, parseMoneyInput } from "@/lib/formatMoneyInput";

describe("formatMoneyInput", () => {
  it("formats thousands with spaces", () => {
    expect(formatMoneyInput("1250000")).toBe("1 250 000");
    expect(formatMoneyInput("1 250 000")).toBe("1 250 000");
    expect(formatMoneyInput("500")).toBe("500");
  });

  it("parses formatted values", () => {
    expect(parseMoneyInput("1 250 000")).toBe(1_250_000);
    expect(parseMoneyInput("35000")).toBe(35_000);
    expect(parseMoneyInput("")).toBeNaN();
  });

  it("detects positive money input", () => {
    expect(isPositiveMoneyInput("1 000")).toBe(true);
    expect(isPositiveMoneyInput("0")).toBe(false);
    expect(isPositiveMoneyInput("")).toBe(false);
  });
});
