export const number = (value, suffix = '') => value !== null && value !== undefined && Number.isFinite(Number(value)) ? `${Math.round(Number(value)).toLocaleString('vi-VN')}${suffix}` : 'Chưa có';
export function date(value) {
  const parsed = value ? new Date(value) : null;
  return parsed && Number.isFinite(parsed.getTime()) ? parsed.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Chưa có ngày';
}
export function weekRange(offset = 0, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 + offset * 7);
  const end = new Date(start); end.setDate(end.getDate() + 6);
  const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { from: localDate(start), to: localDate(end) };
}
export function scoreRange(forecast) {
  const range = forecast?.scoreRange;
  return Number.isFinite(range?.min) && Number.isFinite(range?.max) && range.min <= range.max
    ? `${number(range.min)} – ${number(range.max)}` : 'Chưa đủ dữ liệu';
}
