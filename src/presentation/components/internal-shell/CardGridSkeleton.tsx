import { CARD_GRID_CLASS } from "./cardGrid";

interface CardGridSkeletonProps {
  /** Placeholder cards to draw. Six fills two rows on the widest grid step. */
  count?: number;
  /** Grid to lay the placeholders on, for the modules with their own columns. */
  gridClass?: string;
  /** Announced while the records are on their way. */
  label?: string;
}

/**
 * Placeholder grid shown while a module loads its records.
 *
 * It replaces a centred spinner that stood in for the whole grid: the spinner
 * occupied a single short box, so the list snapped into a much taller one the
 * moment the data arrived and pushed everything below it down the page. These
 * placeholders carry the shape of a `DashboardItemCard`, which keeps the
 * filters above them still and the page roughly the height it will settle at.
 *
 * Only the wrapper is announced. The bars are decoration, and reading them out
 * one by one would say nothing a screen reader user can act on.
 */
export const CardGridSkeleton = ({
  count = 6,
  gridClass = CARD_GRID_CLASS,
  label = "Cargando registros",
}: CardGridSkeletonProps) => {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>

      <div className={gridClass} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </div>
  );
};

const BAR_CLASS = "rounded-full bg-[var(--color-surface-muted)]";

const SkeletonCard = () => (
  <article className="flex h-full animate-pulse flex-col rounded-[1.5rem] border border-[color:var(--color-border)] bg-white p-5 shadow-sm motion-reduce:animate-none">
    <div className="mb-4 flex items-start justify-between gap-4">
      <span className={`${BAR_CLASS} h-5 w-2/3`} />
      <span className={`${BAR_CLASS} h-10 w-10 shrink-0`} />
    </div>

    <div className="space-y-2.5">
      <span className={`${BAR_CLASS} block h-3 w-full`} />
      <span className={`${BAR_CLASS} block h-3 w-full`} />
      <span className={`${BAR_CLASS} block h-3 w-4/5`} />
    </div>

    <div className="mt-auto flex gap-2 pt-6">
      <span className={`${BAR_CLASS} h-4 w-16`} />
      <span className={`${BAR_CLASS} h-4 w-20`} />
    </div>
  </article>
);
