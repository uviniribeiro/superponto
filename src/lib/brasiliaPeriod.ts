export const BRASILIA_TIME_ZONE = 'America/Sao_Paulo';
const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: BRASILIA_TIME_ZONE });

function startOfDay(day: string) {
  // Às 02:00 UTC o dia já começou no horário de verão. Caso contrário,
  // começa às 03:00 UTC, inclusive quando os relógios saltavam de 23:59 para 01:00.
  const start = new Date(`${day}T02:00:00Z`);
  if (calendar.format(start) !== day) start.setUTCHours(3);
  return start.toISOString();
}

/** Datas civis inclusivas (AAAA-MM-DD) para uma consulta de instantes [início, fim). */
export function brasiliaPeriod(from: string, to: string) {
  const tomorrow = new Date(`${to}T00:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return { startIso: startOfDay(from), endExclusiveIso: startOfDay(tomorrow.toISOString().slice(0, 10)) };
}
