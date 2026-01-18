import { type PropsWithChildren, useMemo } from "react";
import { weightsToGridTemplate } from "./weightsToGridTemplate";

interface CalendarLayoutProps extends PropsWithChildren {
  columns: number;
  weights: number[];
}

interface CellProps extends PropsWithChildren {
  rowSpan?: number;
  gridRowStart?: number;
  columnSpan?: number;
  gridColumnStart?: number;
}

const HEADER_ROWS = 1;

const CalendarLayout = ({
  children,
  columns,
  weights,
}: CalendarLayoutProps) => {
  const condensedWeights = useMemo(
    () => weightsToGridTemplate(weights),
    [weights],
  );

  return (
    <div
      className="relative snap-x snap-proximity overflow-x-auto h-full grid grid-flow-col"
      style={{
        gridTemplateRows: `repeat(${HEADER_ROWS}, auto) ${condensedWeights}`,
        gridTemplateColumns: `repeat(${columns}, minmax(max(calc(100vw/7),8rem),auto))`,
      }}
    >
      {children}
    </div>
  );
};

CalendarLayout.DayHeader = ({ children }: PropsWithChildren) => (
  <div className="snap-start row-start-1 row-span-1">
    <div className="w-px bg-linear-0 from-transparent via-stone-700 to-transparent absolute h-screen top-0 bottom-0 -translate-x-1/2" />
    {children}
  </div>
);

CalendarLayout.Cell = ({
  rowSpan = 1,
  gridRowStart,
  columnSpan = 1,
  gridColumnStart,
  children,
}: CellProps) => (
  <div
    className="flex items-stretch justify-stretch"
    style={{
      gridRowStart: gridRowStart ? gridRowStart + HEADER_ROWS : undefined,
      gridRowEnd: `span ${rowSpan}`,
      gridColumnStart,
      gridColumnEnd: `span ${columnSpan}`,
    }}
  >
    {children}
  </div>
);

export { CalendarLayout };
