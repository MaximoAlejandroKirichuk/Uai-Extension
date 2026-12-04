import { useId, type ReactNode } from "react";

interface FormFieldRenderProps {
  id: string;
  required: boolean;
  className: string;
  "aria-describedby"?: string;
}

interface FormFieldProps {
  /** Visible label, associated to the control through htmlFor/id. */
  label: string;
  /** Marks the field as required, both visually and for the native validation. */
  required?: boolean;
  /** Optional help text, wired to the control through aria-describedby. */
  hint?: string;
  /** Receives the props the control has to spread to stay accessible. */
  children: (field: FormFieldRenderProps) => ReactNode;
}

/**
 * Labelled form control. The label is always visible and associated to the
 * control, so placeholders stop being the only hint of what a field holds.
 */
export const FormField = ({ label, required = false, hint, children }: FormFieldProps) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="flex flex-col gap-1">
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
        className: "w-full",
        "aria-describedby": hint ? hintId : undefined,
      })}

      {hint && (
        <p id={hintId} className="text-xs text-[color:var(--color-text-muted)]">
          {hint}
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
