export function getYearStartDate(date = new Date()) {
  const getYear = Number(date.toISOString().slice(0, 4)) - 1;
  return `${getYear}-${date.toISOString().slice(5, 10)}`;
}

export function getTodayDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function buildReportParams({ from, to, status }) {
  const params = {};
  if (from) params.from = from;
  if (to) params.to = to;
  if (status) params.status = status;
  return params;
}
