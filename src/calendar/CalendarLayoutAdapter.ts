import type {
  CalendarGridCell,
  CalendarHeaderCell,
  Time,
} from "@/calendar/type.ts";
import type { Entry } from "@/entries/types.ts";
import {
  calculateDuration,
  durationToRowSpan,
  QUARTERS_PER_DAY,
  timeToGridRow,
} from "@/calendar/utils.ts";

export interface DayEvents {
  /** The date in YYYY-MM-DD format (local timezone) */
  date: string;
  /** Events that occur on this day */
  events: Entry[];
}

export class CalendarLayoutAdapter {
  private static DAY_MILLISECONDS = 24 * 60 * 60 * 1000;
  private static WEIGHT_EMPTY = 1 / 8;
  private static WEIGHT_FILLED = 1;

  private constructor(
    private readonly days: Map<string, DayEvents>,
    private readonly firstDate: Date,
  ) {}

  static from(entries: Entry[]): CalendarLayoutAdapter {
    const dayMap = new Map<string, DayEvents>();

    const addEventToDay = (dateStr: string, eventInfo: Entry): void => {
      if (!dayMap.has(dateStr)) {
        dayMap.set(dateStr, {
          date: dateStr,
          events: [],
        });
      }
      dayMap.get(dateStr)!.events.push(eventInfo);
    };

    // Process calendar events
    entries.forEach((entry) => {
      if (!entry.endDate) {
        const dateStr = CalendarLayoutAdapter.formatDateString(entry.startDate);
        addEventToDay(dateStr, entry);
        return;
      }

      CalendarLayoutAdapter.getDateRange(
        entry.startDate,
        entry.endDate,
      ).forEach((dateStr) => addEventToDay(dateStr, entry));
    });

    const sortedDates = Array.from(dayMap.keys()).sort();
    const firstDateStr = sortedDates[0];

    if (!firstDateStr) {
      throw new Error("No events found to determine the first date.");
    }

    const firstDate = CalendarLayoutAdapter.parseDate(firstDateStr);

    return new CalendarLayoutAdapter(dayMap, firstDate);
  }

  getHeaders(): CalendarHeaderCell[] {
    const lastDateStr = Array.from(this.days.keys()).sort().pop();

    if (!lastDateStr) {
      return [];
    }

    const lastDate = CalendarLayoutAdapter.parseDate(lastDateStr);

    return Array.from({
      length: this.getDaysDifference(this.firstDate, lastDate) + 1,
    }).map((_, index) => ({
      date: new Date(
        this.firstDate.getTime() +
          index * CalendarLayoutAdapter.DAY_MILLISECONDS,
      ),
      gridColumnStart: index + 1,
    }));
  }

  /**
   * Assign events to grid cells based on their times and dates.
   * Returns a flat array of grid cells where each cell represents events at a specific time on a specific date.
   * Grid positioning is based on:
   * - Rows: 15-minute intervals (quarter hours) throughout the day
   * - Columns: Individual dates in chronological order
   */
  getCells(): CalendarGridCell[] {
    const cells: CalendarGridCell[] = [];

    // Get all dates sorted
    const sortedDates = Array.from(this.days.keys()).sort();

    // For each date, create cells for events
    sortedDates.forEach((dateStr) => {
      const date = CalendarLayoutAdapter.parseDate(dateStr);
      const dayEvents = this.days.get(dateStr)!;

      const gridColumnStart = this.getDaysDifference(this.firstDate, date) + 1; // 1-based index

      // Group events that have the same start time
      const timeEventMap = new Map<string, Entry[]>();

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
          const eventEnd = event.endDate
            ? this.extractTime(event.endDate)
            : undefined;
          const duration = eventEnd
            ? calculateDuration(eventStart, eventEnd)
            : 1;

          cells.push({
            date,
            layout: {
              gridRowStart: event.isDayEvent() ? 1 : timeToGridRow(eventStart),
              rowSpan: event.isAllDayEvent()
                ? QUARTERS_PER_DAY
                : durationToRowSpan(duration),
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

        const hasEvent = events.events.find((event) => {
          const eventStartMinutes =
            event.startDate.getHours() * 60 + event.startDate.getMinutes();
          const eventEndMinutes =
            (event.endDate?.getHours() ?? event.startDate.getHours()) * 60 +
            (event.endDate?.getMinutes() ?? event.startDate.getMinutes());

          return (
            eventStartMinutes < quarterEndMinutes &&
            eventEndMinutes > quarterStartMinutes
          );
        });

        if (!hasEvent) {
          continue;
        }

        const eventDuration = hasEvent.endDate
          ? calculateDuration(
              this.extractTime(hasEvent.startDate),
              this.extractTime(hasEvent.endDate),
            )
          : 1;

        weights[i]! = Math.max(
          weights[i] ?? CalendarLayoutAdapter.WEIGHT_EMPTY,
          (QUARTERS_PER_DAY / eventDuration) *
            CalendarLayoutAdapter.WEIGHT_FILLED,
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
  private static getDateRange(startDate: Date, endDate: Date): string[] {
    const dates: string[] = [];

    const current = new Date(startDate);
    while (current < endDate) {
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

  /** Extract time from Date in HH:MM format */
  private extractTime(date: Date): Time {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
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

    return Math.max(daysDifference, 7);
  }

  /**
   * Get the layout object for positioning an element at a specific date and time.
   * @param date The date and time to position the element at
   * @returns Layout object with grid positioning, or null if date is outside range
   */
  getLayoutForDateTime(date: Date): {
    gridRowStart: number;
    rowSpan: number;
    gridColumnStart: number;
    columnSpan: number;
  } | null {
    const dateStr = CalendarLayoutAdapter.formatDateString(date);
    const gridColumnStart = this.getDaysDifference(this.firstDate, date) + 1;

    // Check if date is within range
    if (gridColumnStart < 1 || gridColumnStart > this.getTotalDays()) {
      return null;
    }

    const time = this.extractTime(date);
    const gridRowStart = timeToGridRow(time);

    return {
      gridRowStart,
      rowSpan: 1,
      gridColumnStart,
      columnSpan: 1,
    };
  }
}
