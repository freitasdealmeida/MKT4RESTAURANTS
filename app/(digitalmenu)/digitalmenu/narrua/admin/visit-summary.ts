import { currentLisbonHourKey } from '../visit-stats';

const WEEKDAY_LABELS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export interface CountRow {
  label: string;
  count: number;
}

export interface VisitSummary {
  total: number;
  today: number;
  yesterday: number;
  lastSevenDays: number;
  firstDay?: string;
  days: CountRow[];
  weekdays: CountRow[];
  hours: CountRow[];
  busiestWeekday?: CountRow;
  busiestHour?: CountRow;
  busiestSlots: CountRow[];
}

function shiftDay(day: string, offset: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function weekdayOf(day: string): number {
  return new Date(`${day}T12:00:00Z`).getUTCDay();
}

export function formatDay(day: string): string {
  const [year, month, dayOfMonth] = day.split('-');
  const weekday = WEEKDAY_LABELS[weekdayOf(day)].slice(0, 3).toLowerCase();
  return `${weekday}, ${dayOfMonth}/${month}/${year}`;
}

function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}h–${String((hour + 1) % 24).padStart(2, '0')}h`;
}

function pickBusiest(rows: CountRow[]): CountRow | undefined {
  return rows.reduce<CountRow | undefined>(
    (best, row) => (row.count > (best?.count ?? 0) ? row : best),
    undefined,
  );
}

export function summarizeVisits(hourly: Record<string, number>, now = new Date()): VisitSummary {
  const today = currentLisbonHourKey(now).slice(0, 10);
  const perDay = new Map<string, number>();
  const perWeekday = new Array<number>(7).fill(0);
  const perHour = new Array<number>(24).fill(0);
  const slots: CountRow[] = [];
  let total = 0;

  for (const [key, count] of Object.entries(hourly)) {
    const day = key.slice(0, 10);
    const hour = Number(key.slice(11, 13));
    total += count;
    perDay.set(day, (perDay.get(day) ?? 0) + count);
    perWeekday[weekdayOf(day)] += count;
    perHour[hour] += count;
    slots.push({ label: `${formatDay(day)}, ${hourLabel(hour)}`, count });
  }

  const recordedDays = [...perDay.keys()].sort();
  const firstDay = recordedDays[0];

  const days: CountRow[] = [];
  if (firstDay) {
    for (let day = today; day >= firstDay && days.length < 60; day = shiftDay(day, -1)) {
      days.push({ label: formatDay(day), count: perDay.get(day) ?? 0 });
    }
  }

  let lastSevenDays = 0;
  for (let offset = 0; offset < 7; offset += 1) {
    lastSevenDays += perDay.get(shiftDay(today, -offset)) ?? 0;
  }

  const weekdays = WEEKDAY_ORDER.map((index) => ({
    label: WEEKDAY_LABELS[index],
    count: perWeekday[index],
  }));

  const activeHours = perHour.flatMap((count, hour) => (count > 0 ? [hour] : []));
  const hours =
    activeHours.length === 0
      ? []
      : perHour
          .slice(activeHours[0], activeHours[activeHours.length - 1] + 1)
          .map((count, index) => ({ label: hourLabel(activeHours[0] + index), count }));

  return {
    total,
    today: perDay.get(today) ?? 0,
    yesterday: perDay.get(shiftDay(today, -1)) ?? 0,
    lastSevenDays,
    firstDay,
    days,
    weekdays,
    hours,
    busiestWeekday: pickBusiest(weekdays),
    busiestHour: pickBusiest(hours),
    busiestSlots: slots.sort((a, b) => b.count - a.count).slice(0, 5),
  };
}
