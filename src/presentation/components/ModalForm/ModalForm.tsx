import { useEffect, useId, useRef, type FormEvent, type ReactNode } from "react";
import type { TimedMessage } from "../../../hooks/useTimedMessage";
import { useDialog } from "../../../hooks/useDialog";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

const DIALOG_BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";

const SECONDARY_BUTTON = `${DIALOG_BUTTON} border border-[color:var(--color-border)] text-[color:var(--color-text)] hover:bg-[var(--color-surface-muted)] ${FOCUS_RING}`;

const PRIMARY_BUTTON = `${DIALOG_BUTTON} bg-[var(--color-brand)] text-[color:var(--color-brand-contrast)] hover:brightness-95 ${FOCUS_RING}`;

const FEEDBACK_TONE = {
  success: "border-[color:var(--color-brand)] text-[color:var(--color-brand)]",
  error: "border-[color:var(--color-danger)] text-[color:var(--color-danger)]",
} as const;

const CloseIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
  >
    <path d="M5 5 15 15M15 5 5 15" />
  </svg>
);

interface ModalFormProps {
  title: string;
  isOpen: boolean;
  message: TimedMessage | null;
  pending?: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  cancelLabel?: string;
}

export const ModalForm = ({
  title,
  isOpen,
  message,
  pending = false,
  onClose,
  onSubmit,
  children,
  submitLabel = "Guardar",
  pendingLabel = "Guardando...",
  cancelLabel = "Cancelar",
}: ModalFormProps) => {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const { containerRef } = useDialog({
    open: isOpen,
    onDismiss: onClose,
    dismissible: !pending,
    initialFocus: bodyRef,
  });

  useEffect(() => {
    const form = formRef.current;

    if (!isOpen || !form) {
      return;
    }

    let handled = false;

    // The browser fires `invalid` in document order, so the first event of the
    // batch belongs to the first invalid control of the form.
    const handleInvalid = (event: Event) => {
      if (handled) {
        return;
      }

      handled = true;
      queueMicrotask(() => {
        handled = false;
      });

      const control = event.target as HTMLElement | null;

      control?.scrollIntoView?.({ block: "center" });
      control?.focus?.();
    };

    form.addEventListener("invalid", handleInvalid, true);

    return () => form.removeEventListener("invalid", handleInvalid, true);
  }, [isOpen]);

  const handleClose = () => {
    if (!pending) {
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-[1.75rem] border border-[color:var(--color-border)] bg-[var(--color-surface-elevated)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[color:var(--color-border)] px-6 py-4">
          <h2
            id={titleId}
            className="text-xl font-semibold tracking-tight break-words text-[color:var(--color-text)]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            disabled={pending}
            aria-label="Cerrar"
            className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-transparent text-[color:var(--color-text-muted)] transition hover:border-[color:var(--color-border)] hover:bg-[var(--color-surface-muted)] hover:text-[color:var(--color-text)] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
          >
            <CloseIcon />
          </button>
        </header>

        <form ref={formRef} className="flex min-h-0 flex-1 flex-col" onSubmit={onSubmit}>
          <div
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-6 py-5"
            ref={bodyRef}
          >
            {children}
          </div>

          {/* The feedback lives next to the actions instead of at the top of the
              scrolling body: it stays visible wherever the form is scrolled and
              announcing a result never reflows the fields the user just filled. */}
          <footer className="flex shrink-0 flex-col gap-3 border-t border-[color:var(--color-border)] px-6 py-4">
            {message && (
              <p
                role={message.type === "error" ? "alert" : "status"}
                className={`rounded-2xl border bg-[var(--color-surface)] px-4 py-3 text-sm leading-5 break-words ${FEEDBACK_TONE[message.type]}`}
              >
                {message.text}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={handleClose} disabled={pending} className={SECONDARY_BUTTON}>
                {cancelLabel}
              </button>
              <button type="submit" className={PRIMARY_BUTTON} disabled={pending}>
                {pending ? pendingLabel : submitLabel}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
};
