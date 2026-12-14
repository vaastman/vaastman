function normalizeDate(value: string): string | null {
  const trimmed = value.trim();
  const ymd = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  const dmy = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (!ymd && !dmy) return null;

  const year = Number(ymd?.[1] ?? dmy?.[3]);
  const month = Number(ymd?.[2] ?? dmy?.[2]);
  const day = Number(ymd?.[3] ?? dmy?.[1]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
}

export function isValidDate(value: string): boolean {
  return normalizeDate(value) !== null;
}

export function datesMatch(input: string, stored: string): boolean {
  const normalizedInput = normalizeDate(input);
  return normalizedInput !== null && normalizedInput === normalizeDate(stored);
}
