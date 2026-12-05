const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const DATE_NOT_AVAILABLE = "Fecha no disponible";

/**
 * Parses an API date value.
 *
 * `new Date("2026-12-10")` is read as UTC midnight, so in Argentina (UTC-3)
 * that calendar day printed as the day before. A value without a time is a
 * calendar day, not an instant, so it is built from its parts in local time.
 * Values that carry a time are instants and are left to the platform parser.
 */
export const parseApiDate = (value: string) => {
  const match = DATE_ONLY_PATTERN.exec(value.trim());

  if (!match) {
    return new Date(value);
  }

  const [, year, month, day] = match;

  return new Date(Number(year), Number(month) - 1, Number(day));
};

/** Single date formatter for the event screens. */
export const formatApiDate = (value: string | null | undefined) => {
  if (!value) {
    return DATE_NOT_AVAILABLE;
  }

  const parsed = parseApiDate(value);

  if (Number.isNaN(parsed.getTime())) {
    return DATE_NOT_AVAILABLE;
  }

  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(parsed);
};
