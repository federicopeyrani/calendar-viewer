import { describe, expect, test } from "bun:test";
import { weightsToGridTemplate } from "./weightsToGridTemplate";

describe("weightsToGridTemplate", () => {
  test("returns empty string for empty array", () => {
    const result = weightsToGridTemplate([]);
    expect(result).toBe("");
  });

  test("handles single weight", () => {
    const result = weightsToGridTemplate([1]);
    expect(result).toBe("repeat(1, 1fr)");
  });

  test("handles multiple identical weights", () => {
    const result = weightsToGridTemplate([1, 1, 1, 1]);
    expect(result).toBe("repeat(4, 1fr)");
  });

  test("handles two different weight groups", () => {
    const result = weightsToGridTemplate([1, 1, 2, 2]);
    expect(result).toBe("repeat(2, 1fr) repeat(2, 2fr)");
  });

  test("handles three different weight groups", () => {
    const result = weightsToGridTemplate([1, 1, 2, 2, 3, 3]);
    expect(result).toBe("repeat(2, 1fr) repeat(2, 2fr) repeat(2, 3fr)");
  });

  test("handles alternating weights", () => {
    const result = weightsToGridTemplate([1, 2, 1, 2]);
    expect(result).toBe(
      "repeat(1, 1fr) repeat(1, 2fr) repeat(1, 1fr) repeat(1, 2fr)",
    );
  });

  test("handles complex pattern with varying counts", () => {
    const result = weightsToGridTemplate([1, 2, 2, 3, 3, 3, 1]);
    expect(result).toBe(
      "repeat(1, 1fr) repeat(2, 2fr) repeat(3, 3fr) repeat(1, 1fr)",
    );
  });

  test("handles decimal weights", () => {
    const result = weightsToGridTemplate([0.5, 0.5, 1.5]);
    expect(result).toBe("repeat(2, 0.5fr) repeat(1, 1.5fr)");
  });

  test("handles zero weights", () => {
    const result = weightsToGridTemplate([0, 0, 1, 1]);
    expect(result).toBe("repeat(2, 0fr) repeat(2, 1fr)");
  });

  test("handles single group with large count", () => {
    const result = weightsToGridTemplate(Array(10).fill(2));
    expect(result).toBe("repeat(10, 2fr)");
  });
});
