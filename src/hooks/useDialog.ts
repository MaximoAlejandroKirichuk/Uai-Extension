import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const OPEN_DIALOG_CLASS = "has-open-dialog";

let openDialogCount = 0;
let previousBodyOverflow = "";
let previousRootOverflow = "";

const lockBackground = () => {
  if (openDialogCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add(OPEN_DIALOG_CLASS);
  }

  openDialogCount += 1;
};

const releaseBackground = () => {
  openDialogCount = Math.max(0, openDialogCount - 1);

  if (openDialogCount === 0) {
    document.body.style.overflow = previousBodyOverflow;
    document.documentElement.style.overflow = previousRootOverflow;
    document.body.classList.remove(OPEN_DIALOG_CLASS);
  }
};

const getFocusableItems = (container: HTMLElement | null) => {
  if (!container) {
    return [];
  }

  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (item) => !item.hasAttribute("hidden") && item.getAttribute("aria-hidden") !== "true",
  );
};

const resolveInitialFocus = (
  container: HTMLElement | null,
  initialFocus?: RefObject<HTMLElement | null>,
) => {
  const requested = initialFocus?.current;

  if (requested) {
    return requested.matches(FOCUSABLE_SELECTOR) ? requested : getFocusableItems(requested)[0] ?? null;
  }

  return getFocusableItems(container)[0] ?? null;
};

interface UseDialogOptions {
  /** Whether the dialog is rendered. */
  open: boolean;
  /** Called when the user asks to close the dialog (Escape key). */
  onDismiss: () => void;
  /** When false, Escape is swallowed instead of closing the dialog. */
  dismissible?: boolean;
  /** Element to focus on open, or a container whose first focusable child gets the focus. */
  initialFocus?: RefObject<HTMLElement | null>;
}

/**
 * Modal dialog behaviour for the markup-based dialogs of the app: Escape to
 * dismiss, background scroll lock, initial focus, focus trap and focus
 * restoration to the element that opened the dialog.
 */
export const useDialog = ({ open, onDismiss, dismissible = true, initialFocus }: UseDialogOptions) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dismissibleRef = useRef(dismissible);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissibleRef.current = dismissible;
    onDismissRef.current = onDismiss;
  }, [dismissible, onDismiss]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const container = containerRef.current;
    const trigger = document.activeElement as HTMLElement | null;

    lockBackground();
    resolveInitialFocus(container, initialFocus)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();

        if (dismissibleRef.current) {
          onDismissRef.current();
        }

        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const items = getFocusableItems(container);

      if (items.length === 0) {
        event.preventDefault();
        container?.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!container || !active || !container.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      releaseBackground();

      if (trigger && typeof trigger.focus === "function" && document.contains(trigger)) {
        trigger.focus();
      }
    };
  }, [open, initialFocus]);

  return { containerRef };
};
