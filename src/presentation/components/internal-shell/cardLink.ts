/**
 * Shared look and hit area of the links a record card carries: the site, the
 * social accounts and the links written into the body of a record.
 *
 * They used to be bare text, 20px tall and as narrow as their label -- "X" was
 * ten pixels wide -- sitting eight pixels from the next one. Laying them out as
 * boxes gives each one a target a finger can land on without having to aim
 * between two of them, while the type stays the same size it was.
 */
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

export const CARD_LINK_CLASS = [
  // 44px in both directions, so a one-letter label is as reachable as a word.
  "inline-flex min-h-11 min-w-11 items-center justify-center px-2",
  "text-sm font-medium text-[color:var(--color-brand)]",
  "underline decoration-[color:var(--color-border)] underline-offset-4",
  "transition hover:opacity-80",
  FOCUS_RING,
].join(" ");
