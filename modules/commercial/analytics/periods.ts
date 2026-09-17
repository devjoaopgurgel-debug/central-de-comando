export type AnalyticsPeriod = {
  endDate: string;
  label: string;
  startDate: string;
};

function formatDate(parts: Record<string, string>) {
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function operationalDate(
  now = new Date(),
  timeZone = "America/Fortaleza",
) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(now);
  return formatDate(
    Object.fromEntries(
      parts
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, part.value]),
    ),
  );
}

function shiftDays(date: string, amount: number) {
  const [year, month, day] = date.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const value = new Date(Date.UTC(year, month - 1, day + amount));
  return value.toISOString().slice(0, 10);
}

export function periodPresets(today = operationalDate()): AnalyticsPeriod[] {
  const [year, month] = today.split("-").map(Number) as [number, number];
  const currentMonthStart = `${year}-${String(month).padStart(2, "0")}-01`;
  const previousMonthEnd = shiftDays(currentMonthStart, -1);
  const previousMonthStart = `${previousMonthEnd.slice(0, 8)}01`;

  return [
    { endDate: today, label: "Hoje", startDate: today },
    {
      endDate: today,
      label: "Últimos 7 dias",
      startDate: shiftDays(today, -6),
    },
    {
      endDate: today,
      label: "Mês atual",
      startDate: currentMonthStart,
    },
    {
      endDate: previousMonthEnd,
      label: "Mês anterior",
      startDate: previousMonthStart,
    },
  ];
}
