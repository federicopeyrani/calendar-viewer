import "./index.css";
import { useEffect, useMemo, useState } from "react";
import wretch from "wretch";
import type { Entry } from "@/entries/types.ts";
import { Calendar } from "@/calendar/Calendar.tsx";
import { CalendarLayoutAdapter } from "@/calendar/CalendarLayoutAdapter.ts";
import { from as fromIcs } from "@/converters/ics.ts";

export const App = () => {
  const [entries, setEntries] = useState<Entry[]>();

  const adapter = useMemo(() => {
    if (!entries) {
      return undefined;
    }

    return CalendarLayoutAdapter.from(entries);
  }, [entries]);

  useEffect(() => {
    (async () => {
      const res = await wretch().url("/calendar").get().text();

      const firstDayOfThisWeek = new Date();
      firstDayOfThisWeek.setDate(
        firstDayOfThisWeek.getDate() - firstDayOfThisWeek.getDay(),
      );
      firstDayOfThisWeek.setHours(0, 0, 0, 0);

      const lastDayOfThisWeek = new Date(firstDayOfThisWeek);
      lastDayOfThisWeek.setDate(lastDayOfThisWeek.getDate() + 14);
      lastDayOfThisWeek.setHours(23, 59, 59, 999);

      const calendarEvents = fromIcs(res, {
        startDate: firstDayOfThisWeek,
        endDate: lastDayOfThisWeek,
      });
      setEntries(calendarEvents);
    })();
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden">
      {adapter && <Calendar adapter={adapter} />}
    </div>
  );
};
