import { useEffect, useState } from "react";
import type { CalendarLayoutAdapter } from "@/calendar/CalendarLayoutAdapter.ts";

export const CurrentTimeLine = ({
  adapter,
}: {
  adapter: CalendarLayoutAdapter;
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date());
    };

    // Update every minute
    const intervalId = setTimeout(
      () => {
        updateTime();
        // Set up recurring interval after first update
        const recurringId = setInterval(updateTime, 60000);
        return () => clearInterval(recurringId);
      },
      (60 - new Date().getSeconds()) * 1000,
    );

    return () => clearTimeout(intervalId);
  }, []);

  const layout = adapter.getLayoutForDateTime(currentTime);

  if (!layout) {
    return null;
  }

  return (
    <div
      className="h-0.5 bg-red-500 relative pointer-events-none z-10"
      style={{
        gridRowStart: layout.gridRowStart,
        gridRowEnd: `span ${layout.rowSpan}`,
        gridColumnStart: layout.gridColumnStart,
        gridColumnEnd: `span ${layout.columnSpan}`,
      }}
    >
      <div className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3 h-3 bg-red-500 rounded-full" />
    </div>
  );
};
