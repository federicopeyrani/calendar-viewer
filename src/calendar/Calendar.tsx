import { CalendarLayout } from "@/calendar/CalendarLayout.tsx";
import type { CalendarLayoutAdapter } from "@/calendar/CalendarLayoutAdapter.ts";
import { defaultCalendarSlotConfig } from "@/calendar/config.ts";

export const Calendar = ({ adapter }: { adapter: CalendarLayoutAdapter }) => {
  const columns = adapter.getTotalDays();
  const cells = adapter.assignToSlots(defaultCalendarSlotConfig);

  return (
    <div className="overflow-hidden h-full">
      <CalendarLayout columns={columns} weights={adapter.getWeights()}>
        {/* Render each grid cell */}
        {cells.map((cell, index) => (
          <CalendarLayout.Cell
            key={`${cell.date.toISOString()}-${cell.layout.gridRowStart}-${index}`}
            rowSpan={cell.layout.rowSpan}
            gridRowStart={cell.layout.gridRowStart}
            columnSpan={cell.layout.columnSpan}
            gridColumnStart={cell.layout.gridColumnStart}
          >
            {/* Render events in this cell */}
            {cell.events.map((event) => (
              <div key={event.uid} className="wrap-anywhere">
                <h3 className="mb-1">{event.summary}</h3>
                <p className="text-sm">
                  {event.startDate.toJSDate().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {event.endDate.toJSDate().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))}
          </CalendarLayout.Cell>
        ))}
      </CalendarLayout>
    </div>
  );
};
