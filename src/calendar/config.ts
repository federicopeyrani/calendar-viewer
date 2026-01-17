import type { CalendarConfig, CalendarSlot } from "@/calendar/type.ts";

const createDaySlots = (): CalendarSlot[] => [
  {
    from: "00:00",
    to: "23:59",
    children: [
      {
        from: "00:00",
        to: "08:59",
        children: [],
      },
      {
        from: "09:00",
        to: "12:59",
        children: [],
      },
      {
        from: "13:00",
        to: "18:59",
        children: [],
      },
      {
        from: "19:00",
        to: "23:59",
        children: [],
      },
    ],
  },
];

export const defaultCalendarSlotConfig: CalendarConfig = {
  0: { slots: createDaySlots() },
  1: { slots: createDaySlots() },
  2: { slots: createDaySlots() },
  3: { slots: createDaySlots() },
  4: { slots: createDaySlots() },
  5: { slots: createDaySlots() },
  6: { slots: createDaySlots() },
};
