export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const utc = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000);

/** completed = pages finished; today's target spreads what is left over the days left. */
export function plan(total: number, days: number, start: string, completed: number, today = dayKey()) {
  const remaining = Math.max(0, total - completed);
  const daysLeft = Math.max(1, days - Math.max(0, daysBetween(start, today)));
  return { remaining, daysLeft, target: Math.ceil(remaining / daysLeft), percent: total ? Math.min(1, completed / total) : 0 };
}
