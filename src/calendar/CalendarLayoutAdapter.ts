import type {
  Result,
  CalendarConfig,
  CalendarEventsAssignment,
  Time,
  DayOfTheWeek,
  CalendarGridCell,
} from "@/calendar/type.ts";
import type ICAL from "ical.js";
import {
  timeToGridRow,
  calculateDuration,
  durationToRowSpan,
  QUARTERS_PER_DAY,
} from "@/calendar/utils.ts";

export interface DayEvents {
  /** The date in YYYY-MM-DD format (local timezone) */
  date: string;
  /** Events that occur on this day */
  events: EventInfo[];
}

export interface EventInfo {
  /** Event UID */
  uid: string;
  /** Event summary/title */
  summary: string;
  /** Start time */
  startDate: ICAL.Time;
  /** End time */
  endDate: ICAL.Time;
  /** Location if available */
  location?: string;
  /** Description if available */
  description?: string;
  /** Color if available */
  color?: string;
  /** Whether this is a recurring event occurrence */
  isOccurrence: boolean;
}

export class CalendarLayoutAdapter {
  private static DAY_MILLISECONDS = 24 * 60 * 60 * 1000;
  private static WEIGHT_EMPTY = 0.125;
  private static WEIGHT_FILLED = 1;

  private constructor(
    private readonly days: Map<string, DayEvents>,
    private readonly firstDate: Date,
  ) {}

  static from(result: Result): CalendarLayoutAdapter {
    const dayMap = new Map<string, DayEvents>();

    const addEventToDay = (dateStr: string, eventInfo: EventInfo): void => {
      if (!dayMap.has(dateStr)) {
        dayMap.set(dateStr, {
          date: dateStr,
          events: [],
        });
      }
      dayMap.get(dateStr)!.events.push(eventInfo);
    };

    const addEventToDays = (eventInfo: EventInfo): void => {
      const dates = CalendarLayoutAdapter.getDateRange(
        eventInfo.startDate,
        eventInfo.endDate,
      );
      dates.forEach((dateStr) => addEventToDay(dateStr, eventInfo));
    };

    const createEventInfo = (
      uid: string,
      summary: string,
      startDate: ICAL.Time,
      endDate: ICAL.Time,
      location: string | undefined,
      description: string | undefined,
      color: string | undefined,
      isOccurrence: boolean,
    ): EventInfo => ({
      uid,
      summary,
      startDate,
      endDate,
      location: location || undefined,
      description: description || undefined,
      color: color || undefined,
      isOccurrence,
    });

    // Process regular events
    result.events.forEach((event) => {
      const eventInfo = createEventInfo(
        event.uid,
        event.summary,
        event.startDate,
        event.endDate,
        event.location,
        event.description,
        event.color,
        false,
      );
      addEventToDays(eventInfo);
    });

    // Process recurring event occurrences
    result.occurrences.forEach(({ item, startDate, endDate }) => {
      const eventInfo = createEventInfo(
        item.uid,
        item.summary,
        startDate,
        endDate,
        item.location,
        item.description,
        item.color,
        true,
      );
      addEventToDays(eventInfo);
    });

    const sortedDates = Array.from(dayMap.keys()).sort();
    const firstDateStr = sortedDates[0];

    if (!firstDateStr) {
      throw new Error("No events found to determine the first date.");
    }

    const firstDate = CalendarLayoutAdapter.parseDate(firstDateStr);

    return new CalendarLayoutAdapter(dayMap, firstDate);
  }

  /**
   * Assign events to grid cells based on their times and dates.
   * Returns a flat array of grid cells where each cell represents events at a specific time on a specific date.
   * Grid positioning is based on:
   * - Rows: 15-minute intervals (quarter hours) throughout the day
   * - Columns: Individual dates in chronological order
   */
  assignToSlots(_config: CalendarConfig): CalendarEventsAssignment {
    const cells: CalendarGridCell[] = [];

    // Get all dates sorted
    const sortedDates = Array.from(this.days.keys()).sort();

    // For each date, create cells for events
    sortedDates.forEach((dateStr, dateIndex) => {
      const date = CalendarLayoutAdapter.parseDate(dateStr);
      const dayOfWeek = date.getDay() as DayOfTheWeek;
      const dayEvents = this.days.get(dateStr)!;

      const gridColumnStart = this.getDaysDifference(this.firstDate, date) + 1; // 1-based index

      // Group events that have the same start time
      const timeEventMap = new Map<string, EventInfo[]>();

      dayEvents.events.forEach((event) => {
        const key = this.extractTime(event.startDate);

        if (!timeEventMap.has(key)) {
          timeEventMap.set(key, []);
        }
        timeEventMap.get(key)!.push(event);
      });

      // Create grid cells for each time group
      timeEventMap.forEach((events) => {
        // For now, each event gets its own cell
        events.forEach((event) => {
          const eventStart = this.extractTime(event.startDate);
          const eventEnd = this.extractTime(event.endDate);
          const duration = calculateDuration(eventStart, eventEnd);

          cells.push({
            date,
            dayOfWeek,
            layout: {
              rowSpan: durationToRowSpan(duration),
              gridRowStart: timeToGridRow(eventStart),
              gridColumnStart,
              columnSpan: 1, // Single column (single day)
            },
            events: [event],
          });
        });
      });
    });

    return cells;
  }

  getWeights(): number[] {
    const weights = Array.from({ length: QUARTERS_PER_DAY }).map(
      () => CalendarLayoutAdapter.WEIGHT_EMPTY,
    );

    // For each day
    this.days.forEach((events) => {
      // For each quarter hour
      for (let i = 0; i < QUARTERS_PER_DAY; i++) {
        // Find if any event overlaps this quarter hour

        const quarterStartMinutes = i * 15;
        const quarterEndMinutes = quarterStartMinutes + 15;

        const hasEvent = events.events.some((event) => {
          const eventStartJs = event.startDate.toJSDate();
          const eventEndJs = event.endDate.toJSDate();

          const eventStartMinutes =
            eventStartJs.getHours() * 60 + eventStartJs.getMinutes();
          const eventEndMinutes =
            eventEndJs.getHours() * 60 + eventEndJs.getMinutes();

          return (
            eventStartMinutes < quarterEndMinutes &&
            eventEndMinutes > quarterStartMinutes
          );
        });

        weights[i]! = Math.max(
          weights[i] ?? CalendarLayoutAdapter.WEIGHT_EMPTY,
          hasEvent
            ? CalendarLayoutAdapter.WEIGHT_FILLED
            : CalendarLayoutAdapter.WEIGHT_EMPTY,
        );
      }
    });

    return weights;
  }

  /** Format JavaScript Date as YYYY-MM-DD */
  private static formatDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /** Generate all date strings between start and end (inclusive) */
  private static getDateRange(
    startDate: ICAL.Time,
    endDate: ICAL.Time,
  ): string[] {
    const startJsDate = startDate.toJSDate();
    const endJsDate = endDate.toJSDate();
    const dates: string[] = [];

    const current = new Date(startJsDate);
    while (current <= endJsDate) {
      dates.push(CalendarLayoutAdapter.formatDateString(current));
      current.setDate(current.getDate() + 1);
    }

    return dates;
  }

  /** Parse date string (YYYY-MM-DD) to Date object */
  private static parseDate(dateStr: string): Date {
    const parts = dateStr.split("-").map(Number);
    const year = parts[0]!;
    const month = parts[1]! - 1; // Month is 0-indexed in Date
    const day = parts[2]!;
    return new Date(year, month, day);
  }

  private getDaysDifference(start: Date, end: Date): number {
    const timeDiff = end.getTime() - start.getTime();
    return Math.floor(timeDiff / CalendarLayoutAdapter.DAY_MILLISECONDS);
  }

  /** Extract time from ICAL.Time in HH:MM format */
  private extractTime(icalTime: ICAL.Time): Time {
    const jsDate = icalTime.toJSDate();
    const hours = String(jsDate.getHours()).padStart(2, "0");
    const minutes = String(jsDate.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}` as Time;
  }

  /**
   * Get the total number of unique dates that have events.
   * This can be used to determine the number of columns needed.
   */
  getTotalDays(): number {
    const sortedDates = Array.from(this.days.keys()).sort();
    const lastDate = sortedDates[sortedDates.length - 1];

    if (!lastDate) {
      return 0;
    }

    const last = CalendarLayoutAdapter.parseDate(lastDate);

    const daysDifference = this.getDaysDifference(this.firstDate, last) + 1;

    console.log("getTotalDays:", {
      first: this.firstDate,
      last,
      daysDifference,
    });

    return Math.max(daysDifference, 7);
  }
}
