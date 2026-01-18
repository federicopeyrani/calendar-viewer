import "./index.css";
import { useEffect, useMemo, useState } from "react";
import wretch from "wretch";
import type { Entry } from "@/entries/types.ts";
import { Calendar } from "@/calendar/Calendar.tsx";
import { CalendarLayoutAdapter } from "@/calendar/CalendarLayoutAdapter.ts";
import { from as fromIcs } from "@/converters/ics.ts";
import { Task } from "@/entries/Task.ts";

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
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 2);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 14);
      endDate.setHours(23, 59, 59, 999);

      // Fetch calendar events
      const calendarRes = await wretch().url("/calendar").get().text();
      const calendarEvents = fromIcs(calendarRes, { startDate, endDate });

      // Fetch Todoist tasks
      const allEntries: Entry[] = [...calendarEvents];

      try {
        const todoistUrl = `/todoist?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;
        const todoistRes = await wretch().url(todoistUrl).get().json<any>();
        const tasks = todoistRes.map(
          (task: { id: string; title: string; startDate: string }) =>
            new Task(task.id, task.title, new Date(task.startDate)),
        );
        allEntries.push(...tasks);
      } catch (error) {
        console.error("Failed to fetch Todoist tasks:", error);
      }

      setEntries(allEntries);
    })();
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden">
      {adapter && <Calendar adapter={adapter} />}
    </div>
  );
};
