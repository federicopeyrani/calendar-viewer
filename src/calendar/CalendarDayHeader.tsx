export const CalendarDayHeader = ({ date }: { date: Date }) => {
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;

  return (
    <div
      className={`py-4 flex flex-col gap-1 items-center ${isWeekend ? "bg-linear-to-b from-stone-700 to-stone-700/0" : ""}`}
    >
      <h2 className="text-xl font-bold text-stone-100 relative z-10">
        {date.toLocaleDateString(undefined, {
          day: "numeric",
        })}
      </h2>
      <h3 className="text-xs uppercase font-medium text-stone-400 relative z-10">
        {date.toLocaleDateString(undefined, {
          weekday: "short",
        })}
      </h3>
    </div>
  );
};
