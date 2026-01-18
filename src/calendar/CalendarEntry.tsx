import type { Entry } from "@/entries/types.ts";
import { CalendarEvent } from "@/entries/CalendarEvent.ts";
import { Task } from "@/entries/Task.ts";

export const CalendarEntry = ({ entry }: { entry: Entry }) => {
  switch (true) {
    case entry instanceof CalendarEvent && entry.isAllDayEvent():
      return (
        <div className="bg-linear-to-b from-stone-600 via-40% via-stone-600/20 to-stone-600/0 text-stone-100 w-full p-2 rounded-t-xl min-h-fit">
          <h3 className="text-sm font-medium mb-1">{entry.title}</h3>
          <EntryTime entry={entry} />
        </div>
      );

    case entry instanceof CalendarEvent:
      return (
        <div className="bg-indigo-200  text-indigo-950 w-full p-2 rounded-xl min-h-fit mr-4 my-0.5">
          <h3 className="text-sm font-medium mb-1">{entry.title}</h3>
          <EntryTime entry={entry} />
        </div>
      );

    case entry instanceof Task:
      return (
        <div className="bg-red-200 text-red-950 w-full p-2 rounded-xl min-h-fit mr-4 my-0.5">
          <h3 className="text-sm font-medium mb-1">
            <input
              className="row-start-1 mr-2"
              type="checkbox"
              checked={false}
              readOnly
            />
            {entry.title}
          </h3>
          <EntryTime entry={entry} />
        </div>
      );
  }

  return null;
};

const EntryTime = ({ entry }: { entry: Entry }) => {
  if (entry.isDayEvent()) {
    return null;
  }

  if (!entry.endDate) {
    return (
      <p className="text-xs">
        {entry.startDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>
    );
  }

  return (
    <p className="text-xs">
      {entry.startDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}
      {" - "}
      {entry.endDate?.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </p>
  );
};
