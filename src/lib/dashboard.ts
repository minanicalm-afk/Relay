export type DatedSubmission = {
  createdAt: Date;
  type: string;
  status: string;
  completedAt: Date | null;
};

export type DatedDevice = {
  createdAt: Date;
  offerAmount: number | null;
};

export type ChartPoint = { label: string; value: number };
export type DayShare = { label: string; count: number; share: number; color: string };
export type FlowPoint = { label: string; opened: number; completed: number };

export type DashboardCharts = {
  submissions: number;
  devices: number;
  completed: number;
  pickups: number;
  donations: number;
  buybacks: number;
  partnerships: number;
  submissionSeries: ChartPoint[];
  deviceSeries: ChartPoint[];
  offerSeries: ChartPoint[];
  days: DayShare[];
  flow: FlowPoint[];
};

const DAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

const DAY_COLORS = ["#0C3A29", "#115A3B", "#157047", "#218C5C", "#42A978", "#84CC16", "#BEF264"];

function nairobiParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: get("weekday"),
    monthShort: new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Nairobi", month: "short" }).format(date),
  };
}

function monthKey(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function recentMonths(count: number) {
  const today = nairobiParts(new Date());
  return Array.from({ length: count }, (_, index) => {
    const cursor = new Date(Date.UTC(today.year, today.month - 1 - (count - 1 - index), 15));
    const year = cursor.getUTCFullYear();
    const month = cursor.getUTCMonth() + 1;
    const label = cursor.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    return { key: monthKey(year, month), label };
  });
}

function recentDays(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const cursor = new Date(Date.now() - (count - 1 - index) * 24 * 60 * 60 * 1000);
    const parts = nairobiParts(cursor);
    return {
      key: `${monthKey(parts.year, parts.month)}-${String(parts.day).padStart(2, "0")}`,
      label: `${parts.monthShort} ${parts.day}`,
    };
  });
}

function inLastDays(date: Date, days: number) {
  return date.getTime() >= Date.now() - days * 24 * 60 * 60 * 1000;
}

export function buildDashboard(submissions: DatedSubmission[], devices: DatedDevice[]): DashboardCharts {
  const recentSubmissions = submissions.filter((item) => inLastDays(item.createdAt, 30));
  const recentDevices = devices.filter((item) => inLastDays(item.createdAt, 30));
  const months = recentMonths(9);
  const monthIndex = new Map(months.map((month, index) => [month.key, index]));
  const submissionSeries = months.map((month) => ({ label: month.label, value: 0 }));
  const deviceSeries = months.map((month) => ({ label: month.label, value: 0 }));
  const offerSeries = months.map((month) => ({ label: month.label, value: 0 }));

  for (const item of submissions) {
    const parts = nairobiParts(item.createdAt);
    const index = monthIndex.get(monthKey(parts.year, parts.month));
    if (index !== undefined) submissionSeries[index].value += 1;
  }
  for (const item of devices) {
    const parts = nairobiParts(item.createdAt);
    const index = monthIndex.get(monthKey(parts.year, parts.month));
    if (index === undefined) continue;
    deviceSeries[index].value += 1;
    offerSeries[index].value += item.offerAmount ?? 0;
  }

  const dayCounts = new Map<string, number>(DAY_ORDER.map((day) => [day, 0]));
  for (const item of recentSubmissions) {
    const weekday = nairobiParts(item.createdAt).weekday;
    dayCounts.set(weekday, (dayCounts.get(weekday) ?? 0) + 1);
  }
  const dayTotal = recentSubmissions.length;
  const days = DAY_ORDER.map((label, index) => {
    const count = dayCounts.get(label) ?? 0;
    return {
      label,
      count,
      share: dayTotal ? (count / dayTotal) * 100 : 0,
      color: DAY_COLORS[index],
    };
  });

  const flowDays = recentDays(7);
  const flowIndex = new Map(flowDays.map((day, index) => [day.key, index]));
  const flow = flowDays.map((day) => ({ label: day.label, opened: 0, completed: 0 }));
  for (const item of submissions) {
    const created = nairobiParts(item.createdAt);
    const openedIndex = flowIndex.get(`${monthKey(created.year, created.month)}-${String(created.day).padStart(2, "0")}`);
    if (openedIndex !== undefined) flow[openedIndex].opened += 1;
    if (!item.completedAt) continue;
    const completed = nairobiParts(item.completedAt);
    const completedIndex = flowIndex.get(`${monthKey(completed.year, completed.month)}-${String(completed.day).padStart(2, "0")}`);
    if (completedIndex !== undefined) flow[completedIndex].completed += 1;
  }

  return {
    submissions: recentSubmissions.length,
    devices: recentDevices.length,
    completed: recentSubmissions.filter((item) => item.status === "COMPLETED").length,
    pickups: recentSubmissions.filter((item) => item.type === "PICKUP").length,
    donations: recentSubmissions.filter((item) => item.type === "DONATION").length,
    buybacks: recentSubmissions.filter((item) => item.type === "SELL").length,
    partnerships: recentSubmissions.filter((item) => item.type === "PARTNERSHIP").length,
    submissionSeries,
    deviceSeries,
    offerSeries,
    days,
    flow,
  };
}
