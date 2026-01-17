import ICAL from "ical.js";
import IcalExpander from "ical-expander";
import { CalendarEvent } from "@/entries/CalendarEvent.ts";

export interface Options {
  startDate?: Date;
  endDate?: Date;
}

export const from = (
  icsText: string,
  options: Options = {},
): CalendarEvent[] => {
  const result = getExpansionResult(icsText, options);

  const events: CalendarEvent[] = [];

  // Process regular events
  result.events
    .map((event) => convert(event, false))
    .forEach((event) => events.push(event));

  // Process recurring event occurrences
  result.occurrences.forEach(({ item, startDate, endDate }) => {
    item.startDate = startDate;
    item.endDate = endDate;
    events.push(convert(item, true));
  });

  return events;
};

const getExpansionResult = (text: string, { startDate, endDate }: Options) => {
  const ical = new IcalExpander({ ics: text, maxIterations: 1000 });

  if (startDate && endDate) {
    return ical.between(startDate, endDate);
  }

  if (startDate) {
    return ical.after(startDate);
  }

  if (endDate) {
    return ical.before(endDate);
  }

  return ical.all();
};

const convert = (event: ICAL.Event, isRecurringInstance: boolean) =>
  new CalendarEvent(
    event.uid,
    event.summary,
    event.startDate.toJSDate(),
    event.endDate.toJSDate(),
    event.location,
    event.description,
    event.color,
    isRecurringInstance,
  );
