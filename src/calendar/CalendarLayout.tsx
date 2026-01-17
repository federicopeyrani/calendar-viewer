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
      className="snap-x snap-proximity overflow-x-auto h-full grid grid-flow-col gap-x-2"
      style={{
        gridTemplateRows: condensedWeights,
        gridTemplateColumns: `repeat(${columns}, minmax(max(calc(100vw/7),8rem),auto))`,
      }}
    >
      {children}
    </div>
  );
};

CalendarLayout.Cell = ({
  rowSpan = 1,
  gridRowStart,
  columnSpan = 1,
  gridColumnStart,
  children,
}: CellProps) => (
  <div
    className="snap-start text-black my-1 shadow-sm bg-white p-2 rounded-xl min-h-fit"
    style={{
      gridRowEnd: `span ${rowSpan}`,
      ...(gridRowStart && { gridRowStart }),
      gridColumnEnd: `span ${columnSpan}`,
      ...(gridColumnStart && { gridColumnStart }),
    }}
  >
    {children}
  </div>
);

export { CalendarLayout };
