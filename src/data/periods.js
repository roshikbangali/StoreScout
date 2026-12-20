export const periods = ['Day', 'Week', 'Month'];

// Use local calendar boundaries, including days with daylight saving changes.
export function visitRanges(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const monday = day - ((date.getDay() + 6) % 7);
  const midnight = d => new Date(year, month, d).getTime();
  return {
    Day: { start: midnight(day), end: midnight(day + 1) },
    Week: { start: midnight(monday), end: midnight(monday + 7) },
    Month: { start: midnight(1), end: new Date(year, month + 1, 1).getTime() },
  };
}
