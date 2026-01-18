import { CalendarLayout } from "@/calendar/CalendarLayout.tsx";
import type { CalendarLayoutAdapter } from "@/calendar/CalendarLayoutAdapter.ts";
import { CalendarEntry } from "@/calendar/CalendarEntry.tsx";
import { CalendarDayHeader } from "@/calendar/CalendarDayHeader.tsx";
import { CurrentTimeLine } from "@/calendar/CurrentTimeLine.tsx";

export const Calendar = ({ adapter }: { adapter: CalendarLayoutAdapter }) => {
  const columns = adapter.getTotalDays();
  const headerCells = adapter.getHeaders();
  const cells = adapter.getCells();

  return (
    <div className="overflow-hidden h-full">
      <CalendarLayout columns={columns} weights={adapter.getWeights()}>
        {headerCells.map((headerCell) => (
          <CalendarLayout.DayHeader key={headerCell.date.toISOString()}>
            <CalendarDayHeader date={headerCell.date} />
          </CalendarLayout.DayHeader>
        ))}

        {cells.map((cell, index) => (
          <CalendarLayout.Cell
            key={`${cell.date.toISOString()}-${cell.layout.gridRowStart}-${index}`}
            rowSpan={cell.layout.rowSpan}
            gridRowStart={cell.layout.gridRowStart}
            columnSpan={cell.layout.columnSpan}
            gridColumnStart={cell.layout.gridColumnStart}
          >
            {cell.events.map((event) => (
              <CalendarEntry key={event.id} entry={event} />
            ))}
          </CalendarLayout.Cell>
        ))}

        <CurrentTimeLine adapter={adapter} />
      </CalendarLayout>
    </div>
  );
};
