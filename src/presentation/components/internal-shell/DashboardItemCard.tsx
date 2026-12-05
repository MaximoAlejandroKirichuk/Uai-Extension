import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

/**
 * Height the body may take before the card offers to expand. Twelve rem is
 * about eight lines at this leading: enough for a lead paragraph and a couple
 * of fields, short enough that no record sets the height of its whole row.
 */
const COLLAPSED_BODY_CLASS = "max-h-48 overflow-hidden";

interface CardBodyState {
  /** Whether the surrounding card is currently expanded. */
  expanded: boolean;
  /** Tells the card that the clamp is hiding part of the description. */
  reportClipped: (clipped: boolean) => void;
}

const CardBodyContext = createContext<CardBodyState>({
  expanded: false,
  reportClipped: () => {},
});

/**
 * Lead paragraph of a card.
 *
 * Clamped to three lines while the card is collapsed and shown in full once it
 * is expanded, so a fifteen-line description reads as a summary first. Each
 * card decides where its description goes, which keeps the badge or the field
 * that belongs above it in place.
 *
 * The clamp hides the overflow inside this paragraph, where the card cannot
 * see it: the body around it ends up shorter than the height it is allowed, so
 * measuring the body alone would report that everything fits and would leave
 * the clamped text with no way to be read. The paragraph reports its own
 * overflow instead.
 */
export const CardDescription = ({ children }: { children: ReactNode }) => {
  const { expanded, reportClipped } = useContext(CardBodyContext);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const paragraph = paragraphRef.current;

    // An expanded paragraph is its own full height, so it would always report
    // that it fits. Keep the last reading taken while it was clamped.
    if (!paragraph || expanded) {
      return;
    }

    const measure = () =>
      reportClipped(paragraph.scrollHeight > paragraph.clientHeight + 1);

    measure();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(measure);
    observer.observe(paragraph);

    return () => observer.disconnect();
  }, [expanded, reportClipped]);

  return (
    <p ref={paragraphRef} className={expanded ? undefined : "line-clamp-3"}>
      {children}
    </p>
  );
};

interface DashboardItemCardProps {
  title: string;
  deleteLabel: string;
  onDelete: () => void;
  children: ReactNode;
  canDelete?: boolean;
  footer?: ReactNode;
}

export const DashboardItemCard = ({
  title,
  deleteLabel,
  onDelete,
  children,
  canDelete = true,
  footer,
}: DashboardItemCardProps) => {
  const bodyId = useId();
  const clipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [bodyClipped, setBodyClipped] = useState(false);
  const [descriptionClipped, setDescriptionClipped] = useState(false);

  // Either the body as a whole runs past the height it is allowed, or the
  // clamp inside the description is holding lines back. Both hide text, and
  // both are undone by the same control.
  const isClipped = bodyClipped || descriptionClipped;

  const reportClipped = useCallback(
    (clipped: boolean) => setDescriptionClipped(clipped),
    []
  );

  const bodyState = useMemo<CardBodyState>(
    () => ({ expanded, reportClipped }),
    [expanded, reportClipped]
  );

  useLayoutEffect(() => {
    const clip = clipRef.current;
    const content = contentRef.current;

    // An expanded body is its own full height, so measuring it would always
    // report that it fits and would drop the control that collapses it again.
    // Keep the last reading taken while it was collapsed.
    if (!clip || !content || expanded) {
      return;
    }

    const measure = () => setBodyClipped(content.offsetHeight > clip.clientHeight + 1);

    measure();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    // The content keeps its natural height inside the clipped box, so its own
    // resizes are what tell us whether anything is still hidden.
    const observer = new ResizeObserver(measure);
    observer.observe(content);

    return () => observer.disconnect();
  }, [expanded]);

  return (
    <article className="flex h-full min-w-0 flex-col rounded-[1.5rem] [overflow-wrap:anywhere] border border-[color:var(--color-border)] bg-white p-5 shadow-sm transition hover:shadow-md motion-safe:hover:-translate-y-0.5">
      <div className="mb-3 flex items-start justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-[color:var(--color-text)]">
          {title}
        </h2>
        {canDelete ? <DeleteIconButton label={deleteLabel} onClick={onDelete} /> : null}
      </div>

      <CardBodyContext.Provider value={bodyState}>
        <div className="relative">
          <div id={bodyId} ref={clipRef} className={expanded ? undefined : COLLAPSED_BODY_CLASS}>
            <div
              ref={contentRef}
              className="space-y-3 text-sm leading-6 text-[color:var(--color-text-muted)]"
            >
              {children}
            </div>
          </div>

          {bodyClipped && !expanded ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent"
            />
          ) : null}
        </div>
      </CardBodyContext.Provider>

      {isClipped ? (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          aria-controls={bodyId}
          aria-label={`${expanded ? "Ver menos" : "Ver más"} de ${title}`}
          className={`mt-3 inline-flex min-h-11 w-fit items-center rounded-full px-3 text-sm font-semibold text-[color:var(--color-brand)] transition hover:bg-[var(--color-surface-muted)] ${FOCUS_RING}`}
        >
          {expanded ? "Ver menos" : "Ver más"}
        </button>
      ) : null}

      {/* Twelve pixels between two 44px targets, so a thumb landing between
          two links hits the gap rather than the wrong one. */}
      {footer ? <div className="mt-auto flex flex-wrap gap-3 pt-4">{footer}</div> : null}
    </article>
  );
};

/**
 * Drawn here rather than taken from an emoji font: a glyph renders as a
 * different picture on every operating system, and the institutional tone
 * cannot depend on which one the reader is using. `currentColor` keeps the
 * icon in step with the button, which inverts its colours on hover.
 */
const TrashIcon = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-5 w-5"
  >
    <path d="M4 7h16" />
    <path d="M10 4h4a1 1 0 0 1 1 1v2H9V5a1 1 0 0 1 1-1Z" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
    <path d="M10 11v6M14 11v6" />
  </svg>
);

interface DeleteIconButtonProps {
  label: string;
  onClick: () => void;
}

export const DeleteIconButton = ({ label, onClick }: DeleteIconButtonProps) => {
  const descriptionId = useId();

  return (
    <span className="group relative inline-flex shrink-0">
      <button
        type="button"
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-danger)]/30 bg-[color:var(--color-danger)]/10 text-[color:var(--color-danger)] shadow-sm transition duration-200 hover:bg-[var(--color-danger)] hover:text-white hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-105 ${FOCUS_RING}`}
        onClick={onClick}
        aria-label={label}
        aria-describedby={descriptionId}
      >
        <TrashIcon />
      </button>
      {/* `group-focus-within` also answered a tap: the button keeps the focus
          after the confirmation dialog hands it back, so on a phone the
          warning stayed on screen over the next card until something else was
          touched. Asking for `:focus-visible` instead shows it to the keyboard,
          which is who it was for, and to nobody else. */}
      <span
        id={descriptionId}
        role="tooltip"
        className="pointer-events-none absolute right-0 top-12 z-10 w-48 rounded-2xl border border-[color:var(--color-danger)]/20 bg-[var(--color-danger)] px-3 py-2 text-xs font-semibold leading-5 text-white opacity-0 shadow-lg transition duration-200 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100"
      >
        Borra para siempre este registro.
      </span>
    </span>
  );
};
