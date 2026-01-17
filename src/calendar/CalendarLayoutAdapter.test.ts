import { describe, test, expect } from "bun:test";
import { CalendarLayoutAdapter } from "./CalendarLayoutAdapter";
import type { Entry } from "@/entries/types.ts";
import { CalendarEvent } from "@/entries/CalendarEvent.ts";

// Helper to create a mock calendar event
const createMockEvent = (
  uid: string,
  summary: string,
  startDateStr: string,
  startTimeStr: string,
  endDateStr: string,
  endTimeStr: string,
  isRecurringInstance = false,
): CalendarEvent => {
  const startParts = startDateStr.split("-").map(Number);
  const startTimeParts = startTimeStr.split(":").map(Number);
  const endParts = endDateStr.split("-").map(Number);
  const endTimeParts = endTimeStr.split(":").map(Number);

  const startDate = new Date(
    startParts[0]!,
    startParts[1]! - 1,
    startParts[2]!,
    startTimeParts[0]!,
    startTimeParts[1]!,
  );

  const endDate = new Date(
    endParts[0]!,
    endParts[1]! - 1,
    endParts[2]!,
    endTimeParts[0]!,
    endTimeParts[1]!,
  );

  return new CalendarEvent(
    uid,
    summary,
    startDate,
    endDate,
    undefined,
    undefined,
    undefined,
    isRecurringInstance,
  );
};

describe("CalendarLayoutAdapter", () => {
  describe("assignToSlots", () => {
    test("should assign events based on time and calculate grid position", () => {
      // Create mock entries with an event on Monday morning
      const mockEntries: Entry[] = [
        createMockEvent(
          "event-1",
          "Morning Meeting",
          "2026-01-19", // Monday, Jan 19, 2026
          "10:00",
          "2026-01-19",
          "11:00",
        ),
      ];

      const adapter = CalendarLayoutAdapter.from(mockEntries);
      const assignment = adapter.assignToSlots();

      // Should have one cell
      expect(assignment).toHaveLength(1);

      const cell = assignment[0]!;
      expect(cell.date).toEqual(new Date(2026, 0, 19)); // Jan 19, 2026
      expect(cell.date.getDay()).toBe(1); // Monday
      expect(cell.events).toHaveLength(1);
      expect(cell.events[0]!.title).toBe("Morning Meeting");

      // Should have layout information based on time
      // 10:00 = 40 quarter hours from midnight (10 * 4) = row 41 (1-based)
      expect(cell.layout.gridRowStart).toBe(41);
      // 1 hour duration = 4 quarter hours
      expect(cell.layout.rowSpan).toBe(4);
      expect(cell.layout.columnSpan).toBe(1);
      expect(cell.layout.gridColumnStart).toBe(1); // First column
    });

    test("should calculate rowSpan based on event duration", () => {
      // Event that spans 5 hours
      const mockEntries: Entry[] = [
        createMockEvent(
          "event-1",
          "Long Meeting",
          "2026-01-19",
          "10:00",
          "2026-01-19",
          "15:00", // 5 hours
        ),
      ];

      const adapter = CalendarLayoutAdapter.from(mockEntries);
      const assignment = adapter.assignToSlots();

      expect(assignment).toHaveLength(1);
      const cell = assignment[0]!;
      // 5 hours = 300 minutes = 20 quarter hours
      expect(cell.layout.rowSpan).toBe(20);
      expect(cell.layout.gridRowStart).toBe(41); // 10:00
    });

    test("should create separate cells for events at different times", () => {
      const mockEntries: Entry[] = [
        createMockEvent(
          "event-1",
          "Meeting 1",
          "2026-01-19",
          "10:00",
          "2026-01-19",
          "11:00",
        ),
        createMockEvent(
          "event-2",
          "Meeting 2",
          "2026-01-19",
          "11:30",
          "2026-01-19",
          "12:30",
        ),
      ];

      const adapter = CalendarLayoutAdapter.from(mockEntries);
      const assignment = adapter.assignToSlots();

      // Should have 2 cells (different start times)
      expect(assignment).toHaveLength(2);
      expect(assignment[0]!.events[0]!.title).toBe("Meeting 1");
      expect(assignment[0]!.layout.gridRowStart).toBe(41); // 10:00
      expect(assignment[1]!.events[0]!.title).toBe("Meeting 2");
      expect(assignment[1]!.layout.gridRowStart).toBe(47); // 11:30 = 46 quarter hours + 1
    });

    test("should handle events on different days", () => {
      const mockEntries: Entry[] = [
        createMockEvent(
          "event-1",
          "Sunday Event",
          "2026-01-18",
          "10:00",
          "2026-01-18",
          "11:00",
        ),
        createMockEvent(
          "event-2",
          "Monday Event",
          "2026-01-19",
          "10:00",
          "2026-01-19",
          "11:00",
        ),
      ];

      const adapter = CalendarLayoutAdapter.from(mockEntries);
      const assignment = adapter.assignToSlots();

      // Should have assignments for both Sunday and Monday
      expect(assignment).toHaveLength(2);

      // Find Sunday and Monday cells
      const sundayCell = assignment.find((c) => c.date.getDay() === 0);
      const mondayCell = assignment.find((c) => c.date.getDay() === 1);

      expect(sundayCell).toBeDefined();
      expect(sundayCell!.events[0]!.title).toBe("Sunday Event");
      expect(sundayCell!.date).toEqual(new Date(2026, 0, 18));
      expect(sundayCell!.layout.gridColumnStart).toBe(1); // First date, first column

      expect(mondayCell).toBeDefined();
      expect(mondayCell!.events[0]!.title).toBe("Monday Event");
      expect(mondayCell!.date).toEqual(new Date(2026, 0, 19));
      expect(mondayCell!.layout.gridColumnStart).toBe(2); // Second date, second column
    });

    test("should handle recurring occurrences", () => {
      const mockEntries: Entry[] = [
        createMockEvent(
          "recur-1",
          "Weekly Standup",
          "2026-01-19",
          "10:00",
          "2026-01-19",
          "10:30",
          true, // isRecurringInstance
        ),
      ];

      const adapter = CalendarLayoutAdapter.from(mockEntries);
      const assignment = adapter.assignToSlots();

      expect(assignment).toHaveLength(1);
      const cell = assignment[0]!;
      expect(cell.events).toHaveLength(1);
      expect(cell.events[0]!.title).toBe("Weekly Standup");
      expect((cell.events[0]! as CalendarEvent).isRecurringInstance).toBe(true);
    });
  });
});
