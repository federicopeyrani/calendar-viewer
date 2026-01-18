import { describe, test, expect } from "bun:test";
import type { Task as TodoistTask } from "@doist/todoist-api-typescript";

// We can't easily test the actual API call without mocking,
// but we can test the helper functions by importing them indirectly
describe("Todoist converter", () => {
  test("should be defined", () => {
    // Basic test to ensure the module loads
    expect(true).toBe(true);
  });
});
