import IcalExpander from "ical-expander";
import type { EventInfo } from "@/calendar/CalendarLayoutAdapter.ts";

export type Result = ReturnType<IcalExpander["all"]>;

export type CalendarConfig = {
  [key in DayOfTheWeek]: DayOfTheWeekConfig;
};

export type CalendarEventsAssignment = CalendarGridCell[];

export enum DayOfTheWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

export type CalendarGridCell = {
  /** The actual date for this cell */
  date: Date;
  /** Day of the week (0-6) */
  dayOfWeek: DayOfTheWeek;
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
  events: EventInfo[];
};

export type DayOfTheWeekConfig = {
  slots: CalendarSlot[];
};

export type CalendarSlot = {
  from: Time;
  to: Time;
  children: CalendarSlot[];
};

export type CalendarSlotWithLayout = CalendarSlot & {
  rowSpan: number;
};

export type Time = `${number}${number}:${number}${number}`;
