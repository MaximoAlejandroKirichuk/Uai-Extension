/**
 * Grid shared by every dashboard that lists records as `DashboardItemCard`s.
 *
 * Kept in one place so the column count cannot drift between modules. The
 * widest step was three columns, which left a 2xl screen with a wide empty
 * gutter, so the grid opens a fourth column there.
 *
 * The event cards are not on this grid: they carry a metadata table and two
 * link rows each, so they need more width per card and keep their own columns.
 */
export const CARD_GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4";
