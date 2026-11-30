const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** "2026-11-27" → { month: "11", day: "27", year: "2026", weekday: "금" } */
export function dateParts(value) {
  if (!value) return null;
  const [year, month, day] = value.slice(0, 10).split('-');
  const weekday = WEEKDAYS[new Date(Number(year), Number(month) - 1, Number(day)).getDay()];
  return { year, month, day, weekday };
}

export function formatDate(value) {
  const parts = dateParts(value);
  return parts ? `${parts.year}.${parts.month}.${parts.day} (${parts.weekday})` : '날짜 미정';
}

export function formatSize(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes)) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
