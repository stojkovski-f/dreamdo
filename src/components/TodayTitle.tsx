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
    <h1 className="">
      <span className="text-xl text-zinc-600 dark:text-zinc-300">
        {dateAndMonth} | 
      </span> 
      <span className="text-sm text-zinc-400 dark:text-zinc-500"> {year}</span>
      <div className="text-4xl font-semibold tracking-tight text-foreground">
        {weekday}
      </div>
      
    </h1>
  );
}
