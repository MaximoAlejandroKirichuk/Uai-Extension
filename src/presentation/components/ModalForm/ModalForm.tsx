import { useEffect, useId, useRef, type FormEvent, type ReactNode } from "react";
import type { TimedMessage } from "../../../hooks/useTimedMessage";
import { useDialog } from "../../../hooks/useDialog";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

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
    <div className="modal-overlay" onClick={handleClose}>
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="modal"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            disabled={pending}
            aria-label="Cerrar"
            className={`modal-close ${FOCUS_RING}`}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <form ref={formRef} className="modal-form" onSubmit={onSubmit}>
          <div className="modal-body" ref={bodyRef}>
            {message && (
              <div
                className={`feedback-message ${message.type}`}
                role={message.type === "error" ? "alert" : "status"}
              >
                {message.text}
              </div>
            )}

            {children}
          </div>

          <footer className="modal-footer">
            <button
              type="button"
              onClick={handleClose}
              disabled={pending}
              className={`modal-cancel ${FOCUS_RING}`}
            >
              {cancelLabel}
            </button>
            <button type="submit" className={`modal-submit ${FOCUS_RING}`} disabled={pending}>
              {pending ? pendingLabel : submitLabel}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};
