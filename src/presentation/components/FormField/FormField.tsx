import { useId, type ReactNode } from "react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

/**
 * Shared look of every control of the form surfaces: same radius scale, border
 * and focus treatment as the dialogs and cards of the app.
 */
const CONTROL = [
  "w-full rounded-2xl border border-[color:var(--color-input-border)]",
  "bg-[var(--color-surface-elevated)] px-3 py-2.5",
  // 16px on a phone keeps iOS Safari from zooming in when a control takes the
  // focus; the smaller size returns once there is room for it, which is the
  // same pair the search and filter controls of the dashboards use.
  "text-base sm:text-sm text-[color:var(--color-text)] placeholder:text-[color:var(--color-text-muted)]",
  "transition",
  // Invalid is only shown once the user has interacted with the control, so a
  // required field does not look broken while the form is still untouched.
  "aria-invalid:border-[color:var(--color-danger)] user-invalid:border-[color:var(--color-danger)]",
  FOCUS_RING,
].join(" ");

interface FormFieldRenderProps {
  id: string;
  required: boolean;
  className: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

interface FormFieldProps {
  /** Visible label, associated to the control through htmlFor/id. */
  label: string;
  /** Marks the field as required, both visually and for the native validation. */
  required?: boolean;
  /** Optional help text, wired to the control through aria-describedby. */
  hint?: string;
  /** Validation message, wired to the control and flagged with aria-invalid. */
  error?: string;
  /** Receives the props the control has to spread to stay accessible. */
  children: (field: FormFieldRenderProps) => ReactNode;
}

/**
 * Labelled form control. The label is always visible and associated to the
 * control, so placeholders stop being the only hint of what a field holds.
 */
export const FormField = ({ label, required = false, hint, error, children }: FormFieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-1.5 [&_textarea]:min-h-24 [&_textarea]:resize-y">
      <div className="flex items-baseline gap-1">
        <label htmlFor={id} className="text-sm font-medium text-[color:var(--color-text)]">
          {label}
        </label>
        {required && (
          <span aria-hidden="true" className="text-sm text-[color:var(--color-danger)]">
            *
          </span>
        )}
      </div>

      {children({
        id,
        required,
        className: CONTROL,
        "aria-describedby": describedBy || undefined,
        "aria-invalid": error ? true : undefined,
      })}

      {hint && (
        <p id={hintId} className="text-xs text-[color:var(--color-text-muted)]">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="text-xs font-medium text-[color:var(--color-danger)]">
          {error}
        </p>
      )}
    </div>
  );
};

/** Explains the required mark once per form. */
export const RequiredFieldsLegend = () => (
  <p className="text-xs text-[color:var(--color-text-muted)]">
    <span aria-hidden="true" className="text-[color:var(--color-danger)]">
      *
    </span>{" "}
    obligatorio
  </p>
);
