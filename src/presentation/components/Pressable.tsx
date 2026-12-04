/**
 * Visible focus treatment shared by every interactive element of the sign-in
 * surface, so the outline always comes from the brand focus token.
 */
export const FOCUS_RING =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

type Variant = "primary" | "secondary";

interface Props {
    label: string;
    onClick?: () => void;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    /** `primary` carries the brand fill; `secondary` stays quiet beside it. */
    variant?: Variant;
    /** Id of the text that explains the action, announced on focus. */
    describedBy?: string;
}

const BASE_CLASS = `inline-flex w-full min-h-11 items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

const VARIANT_CLASS: Record<Variant, string> = {
    primary:
        "bg-[var(--color-brand)] text-[color:var(--color-brand-contrast)] hover:opacity-90",
    secondary:
        "border border-[color:var(--color-border)] bg-[var(--color-surface-elevated)] text-[color:var(--color-text)] hover:bg-[var(--color-surface-muted)]",
};

export const Pressable = ({
    label,
    onClick,
    type = "button",
    disabled = false,
    variant = "primary",
    describedBy,
}: Props) => {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            aria-describedby={describedBy}
            className={`${BASE_CLASS} ${VARIANT_CLASS[variant]}`}
        >
            {label}
        </button>
    )
}
