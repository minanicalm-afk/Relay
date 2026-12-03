import type { ChartPoint, DashboardCharts, DayShare, FlowPoint } from "@/lib/dashboard";

function compact(value: number) {
  if (value >= 1_000_000) return `${trim(value / 1_000_000)}M`;
  if (value >= 1_000) return `${trim(value / 1_000)}K`;
  return String(value);
}

function trim(value: number) {
  return value >= 10 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, "");
}

function axisMax(value: number) {
  if (value <= 10) return 10;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = value / power;
  const nice = step <= 1 ? 1 : step <= 2 ? 2 : step <= 5 ? 5 : 10;
  return nice * power;
}

function MetricCard({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  return (
    <section className="rounded-2xl border border-forest-100 bg-white px-5 py-5 shadow-sm">
      <h2 className="text-lg font-bold text-forest-950">{title}</h2>
      <div className={`mt-5 grid gap-4 ${items.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
        {items.map((item) => (
          <div key={item.label} className="min-w-0">
            <p className="truncate text-xs text-forest-900/55">{item.label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-forest-950 sm:text-3xl">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function LineChart({ title, points, money = false }: { title: string; points: ChartPoint[]; money?: boolean }) {
  const width = 360;
  const height = 168;
  const left = 42;
  const right = 8;
  const top = 16;
  const bottom = 28;
  const max = axisMax(Math.max(...points.map((point) => point.value)));
  const ticks = [max, max / 2, 0];
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const coords = points.map((point, index) => {
    const x = left + (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
    const y = top + (1 - point.value / max) * plotHeight;
    return { x, y };
  });
  const path = coords.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const summary = points.map((point) => `${point.label} ${money ? `KSh ${compact(point.value)}` : point.value}`).join(", ");

  return (
    <section className="rounded-2xl border border-forest-100 bg-white px-3 py-4 shadow-sm sm:px-4">
      <h2 className="px-2 text-sm font-semibold text-forest-950">{title}</h2>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-2 h-44 w-full" role="img" aria-label={`${title}. ${summary}`}>
        {ticks.map((tick) => {
          const y = top + (1 - tick / max) * plotHeight;
          return (
            <g key={tick}>
              <line x1={left} x2={width - right} y1={y} y2={y} stroke="#E7EEE9" strokeWidth="1" />
              <text x={left - 8} y={y + 3} textAnchor="end" fill="#7C8F84" fontSize="10">
                {money ? compact(tick) : String(Math.round(tick))}
              </text>
            </g>
          );
        })}
        <path d={path} fill="none" stroke="#157047" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((point, index) => (
          <text key={point.label} x={coords[index].x} y={height - 8} textAnchor="middle" fill="#7C8F84" fontSize="10">
            {point.label}
          </text>
        ))}
      </svg>
    </section>
  );
}

function DayDonut({ days }: { days: DayShare[] }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const total = days.reduce((sum, day) => sum + day.count, 0);
  let offset = 0;
  const slices = days.filter((day) => day.count > 0);

  return (
    <section className="rounded-2xl border border-forest-100 bg-white px-5 py-5 shadow-sm">
      <h2 className="text-lg font-bold text-forest-950">Busiest days</h2>
      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
        <svg viewBox="0 0 140 140" className="h-44 w-44 shrink-0" role="img" aria-label="Share of submissions by weekday over the last 30 days">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#E7EEE9" strokeWidth="18" />
          {slices.map((day) => {
            const length = (day.share / 100) * circumference;
            const dash = `${length} ${circumference - length}`;
            const sliceOffset = offset;
            offset += length;
            return (
              <circle
                key={day.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={day.color}
                strokeWidth="18"
                strokeDasharray={dash}
                strokeDashoffset={-sliceOffset}
                transform="rotate(-90 70 70)"
              />
            );
          })}
        </svg>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-1">
          {days.map((day) => (
            <li key={day.label} className="flex items-center gap-2 text-forest-900/80">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: day.color }} />
              <span className="w-12 font-medium text-forest-950">{total ? day.share.toFixed(1) : "0"}%</span>
              <span>{day.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FlowChart({ points }: { points: FlowPoint[] }) {
  const width = 520;
  const height = 210;
  const left = 32;
  const right = 12;
  const top = 16;
  const bottom = 36;
  const max = axisMax(Math.max(...points.flatMap((point) => [point.opened, point.completed])));
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const group = plotWidth / points.length;
  const summary = points.map((point) => `${point.label}: ${point.opened} opened, ${point.completed} completed`).join("; ");

  return (
    <section className="rounded-2xl border border-forest-100 bg-white px-4 py-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-forest-950">Opened and completed</h2>
        <div className="flex items-center gap-4 text-xs text-forest-900/70">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-forest-800" /> Opened</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-forest-300" /> Completed</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 h-52 w-full" role="img" aria-label={`Submissions opened and completed over the last 7 days. ${summary}`}>
        {[max, max / 2, 0].map((tick) => {
          const y = top + (1 - tick / max) * plotHeight;
          return (
            <g key={tick}>
              <line x1={left} x2={width - right} y1={y} y2={y} stroke="#E7EEE9" strokeWidth="1" />
              <text x={left - 8} y={y + 3} textAnchor="end" fill="#7C8F84" fontSize="10">
                {Math.round(tick)}
              </text>
            </g>
          );
        })}
        {points.map((point, index) => {
          const x = left + index * group;
          const openedHeight = (point.opened / max) * plotHeight;
          const completedHeight = (point.completed / max) * plotHeight;
          const base = top + plotHeight;
          return (
            <g key={point.label}>
              <rect x={x + group / 2 - 14} y={base - openedHeight} width="12" height={openedHeight} rx="2" fill="#0F4731" />
              <rect x={x + group / 2 + 2} y={base - completedHeight} width="12" height={completedHeight} rx="2" fill="#71C59A" />
              <text x={x + group / 2} y={height - 14} textAnchor="middle" fill="#7C8F84" fontSize="10">
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}

export function DashboardCharts({ data }: { data: DashboardCharts }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <MetricCard
          title="Key metrics — last 30 days"
          items={[
            { label: "Submissions", value: compact(data.submissions) },
            { label: "Devices received", value: compact(data.devices) },
            { label: "Completed", value: compact(data.completed) },
          ]}
        />
        <MetricCard
          title="Activity — last 30 days"
          items={[
            { label: "Pickups", value: compact(data.pickups) },
            { label: "Donations", value: compact(data.donations) },
            { label: "Buyback", value: compact(data.buybacks) },
            { label: "Partnerships", value: compact(data.partnerships) },
          ]}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <LineChart title="Submissions" points={data.submissionSeries} />
        <LineChart title="Devices received" points={data.deviceSeries} />
        <LineChart title="Offer value" points={data.offerSeries} money />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <DayDonut days={data.days} />
        <FlowChart points={data.flow} />
      </div>
    </div>
  );
}
