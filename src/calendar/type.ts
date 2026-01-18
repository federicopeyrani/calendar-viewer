import type { BaseEntry } from "@/entries/BaseEntry.ts";

export type CalendarHeaderCell = {
  /** The actual date for this header cell */
  date: Date;
  /** Grid column where this header cell starts (1-based, based on date) */
  gridColumnStart: number;
};

export type CalendarGridCell = {
  /** The actual date for this cell */
  date: Date;
  /** Layout information for grid positioning */
  layout: {
    /** How many rows this cell spans (based on event duration) */
    rowSpan: number;
    /** Grid row where this cell starts (1-based, based on event start time) */
    gridRowStart: number;
    /** Grid column where this cell starts (1-based, based on date) */
    gridColumnStart: number;
    /** How many columns this cell spans (typically 1) */
    columnSpan: number;
  };
  /** Events assigned to this cell */
  events: BaseEntry[];
};

export type Time = `${number}${number}:${number}${number}`;
