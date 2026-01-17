import "./index.css";
import IcalExpander from "ical-expander";
import { useEffect, useMemo, useState } from "react";
import wretch from "wretch";
import type { Result } from "@/calendar/type.ts";
import { Calendar } from "@/calendar/Calendar.tsx";
import { CalendarLayoutAdapter } from "@/calendar/CalendarLayoutAdapter.ts";

export const App = () => {
  const [icalData, setIcalData] = useState<Result>();

  const adapter = useMemo(() => {
    if (!icalData) {
      return undefined;
    }

    return CalendarLayoutAdapter.from(icalData);
  }, [icalData]);

  useEffect(() => {
    (async () => {
      const res = await wretch().url("/calendar").get().text();
      const ical = new IcalExpander({ ics: res, maxIterations: 1000 });

      const firstDayOfThisWeek = new Date();
      firstDayOfThisWeek.setDate(
        firstDayOfThisWeek.getDate() - firstDayOfThisWeek.getDay(),
      );
      firstDayOfThisWeek.setHours(0, 0, 0, 0);

      const lastDayOfThisWeek = new Date(firstDayOfThisWeek);
      lastDayOfThisWeek.setDate(lastDayOfThisWeek.getDate() + 14);
      lastDayOfThisWeek.setHours(23, 59, 59, 999);

      setIcalData(ical.between(firstDayOfThisWeek, lastDayOfThisWeek));
    })();
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden">
      {adapter && <Calendar adapter={adapter} />}
    </div>
  );
};
