import { type PropsWithChildren, useMemo } from "react";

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
  const condensedWeights = useMemo(() => {
    let templateRowsString = "";
    let sameWeightsStreak = 0;

    weights.forEach((weight, index) => {
      const currentWeight = weights[index - 1];

      if (currentWeight === undefined) {
        templateRowsString += "repeat(";
        sameWeightsStreak = 1;
      } else if (weight !== currentWeight) {
        templateRowsString += `${sameWeightsStreak}, ${currentWeight}fr) repeat(`;
        sameWeightsStreak = 1;
      } else {
        sameWeightsStreak += 1;
      }
    });

    templateRowsString += `${sameWeightsStreak}, ${
      weights[weights.length - 1]
    }fr)`;

    return templateRowsString;
  }, [weights]);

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
