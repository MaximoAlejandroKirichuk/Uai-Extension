const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

const FLOATING_BUTTON = [
  "fixed z-40 inline-flex size-16 items-center justify-center rounded-full",
  "bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))]",
  "bg-[var(--color-brand)] text-[color:var(--color-brand-contrast)] shadow-lg transition hover:brightness-95",
  // While a dialog is open the rest of the page must not be reachable.
  "[body.has-open-dialog_&]:hidden",
  FOCUS_RING,
].join(" ");

const PlusIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-7"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

interface FloatingAddButtonProps {
  /** Accessible name, naming the record the button creates. */
  label: string;
  onClick: () => void;
}

/**
 * Floating action button of the write surfaces. It ships its own bottom spacer
 * because the button is fixed to the viewport: without reserved space it covers
 * the last record of the list once the page is scrolled to the end.
 */
export const FloatingAddButton = ({ label, onClick }: FloatingAddButtonProps) => (
  <>
    <div aria-hidden="true" className="h-[calc(6rem+env(safe-area-inset-bottom))]" />
    <button type="button" onClick={onClick} aria-label={label} className={FLOATING_BUTTON}>
      <PlusIcon />
    </button>
  </>
);
