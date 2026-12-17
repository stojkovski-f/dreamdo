"use client";

function partsFor(date: Date) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", options).format(date);

  return {
    weekday: format({ weekday: "long" }),
    dateAndMonth: format({ day: "numeric", month: "long" }),
    year: format({ year: "numeric" }),
  };
}

export function TodayTitle() {
  const { weekday, dateAndMonth, year } = partsFor(new Date());

  return (
    <h1 className="text-right md:text-left">
      <span className="text-xs text-zinc-600 md:text-xl dark:text-zinc-300">
        {dateAndMonth} |{" "}
      </span>
      <span className="text-[0.65rem] text-zinc-400 md:text-sm dark:text-zinc-500">
        {year}
      </span>
      <div className="text-xl font-semibold tracking-tight text-foreground md:text-4xl">
        {weekday}
      </div>
    </h1>
  );
}
