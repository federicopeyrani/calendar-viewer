export const CalendarDayHeader = ({ date }: { date: Date }) => {
  const today = new Date();
  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const isWeekend = date.getDay() === 0 || date.getDay() === 6;

  return (
    <div
      className={`py-4 flex flex-col gap-1 items-center ${isWeekend ? "bg-linear-to-b from-stone-700 to-stone-700/0" : ""}`}
    >
      <div
        className={`flex flex-col items-center rounded-full aspect-square p-2 ${isToday ? "bg-stone-200 text-stone-800" : "text-stone-100"}`}
      >
        <h2 className="text-xl font-bold">
          {date.toLocaleDateString(undefined, {
            day: "numeric",
          })}
        </h2>
      </div>
      <h3 className="text-xs uppercase font-medium text-stone-400">
        {date.toLocaleDateString(undefined, {
          weekday: "short",
        })}
      </h3>
    </div>
  );
};
