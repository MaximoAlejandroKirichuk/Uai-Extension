interface RecordCountChipProps {
  /** Every record the module holds, before any filter. */
  total: number;
  /**
   * Records left after the active search or filter. Defaults to `total`, for
   * the modules that list everything they load.
   */
  visible?: number;
  /** Noun for one record and for several, in that order. */
  noun?: readonly [string, string];
}

/**
 * Count chip for the section header.
 *
 * It reports what the grid is actually showing. While a search or a filter is
 * narrowing the list the chip reads "2 de 7 registros" instead of claiming the
 * seven that are loaded but not on screen, and it announces the new count so
 * the result of a search is not visible only to people watching the cards.
 */
export const RecordCountChip = ({
  total,
  visible = total,
  noun = ["registro", "registros"],
}: RecordCountChipProps) => {
  const [singular, plural] = noun;
  const label = total === 1 ? singular : plural;
  const isFiltered = visible !== total;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-full border border-[color:var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[color:var(--color-text-muted)]"
    >
      {isFiltered ? `${visible} de ${total} ${label}` : `${total} ${label}`}
    </div>
  );
};
