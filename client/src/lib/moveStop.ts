import type { Activity, DayPlan } from "@/types";

export function moveStop(
  days: DayPlan[],
  source: DayPlan,
  current: Activity,
  target: number,
) {
  if (
    !days[target] ||
    days[target] === source ||
    !days.includes(source) ||
    !source.activities.includes(current)
  )
    return days;
  return days.map((d, i) => {
    if (d === source)
      return { ...d, activities: d.activities.filter((a) => a !== current) };
    if (i !== target) return d;
    const activities = [...d.activities];
    // Preserve manual ordering. Only insert by time for an ordered 24-hour schedule.
    const ordered =
      [current, ...activities].every((a) =>
        /^([01]\d|2[0-3]):[0-5]\d$/.test(a.time),
      ) && activities.every((a, j) => !j || activities[j - 1].time <= a.time);
    const index = ordered
      ? activities.findIndex((a) => a.time > current.time)
      : -1;
    activities.splice(index < 0 ? activities.length : index, 0, current);
    return { ...d, activities };
  });
}
