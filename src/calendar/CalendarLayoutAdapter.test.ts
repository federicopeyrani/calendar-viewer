import { describe, test, expect } from "bun:test";
import { CalendarLayoutAdapter } from "./CalendarLayoutAdapter";
import type { Result, CalendarConfig } from "./type";
import type ICAL from "ical.js";

// Helper to create a mock ICAL.Time
const createMockIcalTime = (dateStr: string, timeStr: string): ICAL.Time => {
  const parts = dateStr.split("-").map(Number);
  const timeParts = timeStr.split(":").map(Number);

  const year = parts[0]!;
  const month = parts[1]!;
  const day = parts[2]!;
  const hours = timeParts[0]!;
  const minutes = timeParts[1]!;

  const jsDate = new Date(year, month - 1, day, hours, minutes);

  return {
    toJSDate: () => jsDate,
  } as ICAL.Time;
};

// Helper to create a mock event
const createMockEvent = (
  uid: string,
  summary: string,
  startDateStr: string,
  startTimeStr: string,
  endDateStr: string,
  endTimeStr: string,
): ICAL.Event =>
  ({
    uid,
    summary,
    startDate: createMockIcalTime(startDateStr, startTimeStr),
    endDate: createMockIcalTime(endDateStr, endTimeStr),
    location: "",
    description: "",
    color: "",
  }) as ICAL.Event;

describe("CalendarLayoutAdapter", () => {
  describe("assignToSlots", () => {
    test("should assign events based on time and calculate grid position", () => {
      // Create a simple config (no longer used for positioning, but kept for API compatibility)
      const config: CalendarConfig = {
        0: { slots: [] },
        1: { slots: [] },
        2: { slots: [] },
        3: { slots: [] },
        4: { slots: [] },
        5: { slots: [] },
        6: { slots: [] },
      };

      // Create mock result with an event on Monday morning
      const mockResult: Result = {
        events: [
          createMockEvent(
            "event-1",
            "Morning Meeting",
            "2026-01-19", // Monday, Jan 19, 2026
            "10:00",
            "2026-01-19",
            "11:00",
          ),
        ],
        occurrences: [],
      };

      const adapter = CalendarLayoutAdapter.from(mockResult);
      const assignment = adapter.assignToSlots(config);

      // Should have one cell
      expect(assignment).toHaveLength(1);

      const cell = assignment[0]!;
      expect(cell.date).toEqual(new Date(2026, 0, 19)); // Jan 19, 2026
      expect(cell.dayOfWeek).toBe(1); // Monday
      expect(cell.events).toHaveLength(1);
      expect(cell.events[0]!.summary).toBe("Morning Meeting");

      // Should have layout information based on time
      // 10:00 = 40 quarter hours from midnight (10 * 4) = row 41 (1-based)
      expect(cell.layout.gridRowStart).toBe(41);
      // 1 hour duration = 4 quarter hours
      expect(cell.layout.rowSpan).toBe(4);
      expect(cell.layout.columnSpan).toBe(1);
      expect(cell.layout.gridColumnStart).toBe(1); // First column
    });

    test("should calculate rowSpan based on event duration", () => {
      const config: CalendarConfig = {
        0: { slots: [] },
        1: { slots: [] },
        2: { slots: [] },
        3: { slots: [] },
        4: { slots: [] },
        5: { slots: [] },
        6: { slots: [] },
      };

      // Event that spans 5 hours
      const mockResult: Result = {
        events: [
          createMockEvent(
            "event-1",
            "Long Meeting",
            "2026-01-19",
            "10:00",
            "2026-01-19",
            "15:00", // 5 hours
          ),
        ],
        occurrences: [],
      };

      const adapter = CalendarLayoutAdapter.from(mockResult);
      const assignment = adapter.assignToSlots(config);

      expect(assignment).toHaveLength(1);
      const cell = assignment[0]!;
      // 5 hours = 300 minutes = 20 quarter hours
      expect(cell.layout.rowSpan).toBe(20);
      expect(cell.layout.gridRowStart).toBe(41); // 10:00
    });

    test("should create separate cells for events at different times", () => {
      const config: CalendarConfig = {
        0: { slots: [] },
        1: { slots: [] },
        2: { slots: [] },
        3: { slots: [] },
        4: { slots: [] },
        5: { slots: [] },
        6: { slots: [] },
      };

      const mockResult: Result = {
        events: [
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
        ],
        occurrences: [],
      };

      const adapter = CalendarLayoutAdapter.from(mockResult);
      const assignment = adapter.assignToSlots(config);

      // Should have 2 cells (different start times)
      expect(assignment).toHaveLength(2);
      expect(assignment[0]!.events[0]!.summary).toBe("Meeting 1");
      expect(assignment[0]!.layout.gridRowStart).toBe(41); // 10:00
      expect(assignment[1]!.events[0]!.summary).toBe("Meeting 2");
      expect(assignment[1]!.layout.gridRowStart).toBe(47); // 11:30 = 46 quarter hours + 1
    });

    test("should handle events on different days", () => {
      const config: CalendarConfig = {
        0: {
          slots: [
            {
              from: "00:00",
              to: "23:59",
              children: [],
            },
          ],
        },
        1: {
          slots: [
            {
              from: "00:00",
              to: "23:59",
              children: [],
            },
          ],
        },
        2: { slots: [] },
        3: { slots: [] },
        4: { slots: [] },
        5: { slots: [] },
        6: { slots: [] },
      };

      const mockResult: Result = {
        events: [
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
        ],
        occurrences: [],
      };

      const adapter = CalendarLayoutAdapter.from(mockResult);
      const assignment = adapter.assignToSlots(config);

      // Should have assignments for both Sunday and Monday
      expect(assignment).toHaveLength(2);

      // Find Sunday and Monday cells
      const sundayCell = assignment.find((c) => c.dayOfWeek === 0);
      const mondayCell = assignment.find((c) => c.dayOfWeek === 1);

      expect(sundayCell).toBeDefined();
      expect(sundayCell!.events[0]!.summary).toBe("Sunday Event");
      expect(sundayCell!.date).toEqual(new Date(2026, 0, 18));
      expect(sundayCell!.layout.gridColumnStart).toBe(1); // First date, first column

      expect(mondayCell).toBeDefined();
      expect(mondayCell!.events[0]!.summary).toBe("Monday Event");
      expect(mondayCell!.date).toEqual(new Date(2026, 0, 19));
      expect(mondayCell!.layout.gridColumnStart).toBe(2); // Second date, second column
    });

    test("should handle recurring occurrences", () => {
      const config: CalendarConfig = {
        0: { slots: [] },
        1: {
          slots: [
            {
              from: "00:00",
              to: "23:59",
              children: [
                {
                  from: "09:00",
                  to: "13:00",
                  children: [],
                },
              ],
            },
          ],
        },
        2: { slots: [] },
        3: { slots: [] },
        4: { slots: [] },
        5: { slots: [] },
        6: { slots: [] },
      };

      const mockResult: Result = {
        events: [],
        occurrences: [
          {
            item: createMockEvent(
              "recur-1",
              "Weekly Standup",
              "2026-01-19",
              "10:00",
              "2026-01-19",
              "10:30",
            ),
            startDate: createMockIcalTime("2026-01-19", "10:00"),
            endDate: createMockIcalTime("2026-01-19", "10:30"),
            recurrenceId: createMockIcalTime("2026-01-19", "10:00"),
          },
        ],
      };

      const adapter = CalendarLayoutAdapter.from(mockResult);
      const assignment = adapter.assignToSlots(config);

      expect(assignment).toHaveLength(1);
      const cell = assignment[0]!;
      expect(cell.events).toHaveLength(1);
      expect(cell.events[0]!.summary).toBe("Weekly Standup");
      expect(cell.events[0]!.isOccurrence).toBe(true);
    });
  });
});
