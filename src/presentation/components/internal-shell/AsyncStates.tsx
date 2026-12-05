import type { ReactNode } from "react";

interface AsyncStateProps {
  title: string;
  description: string;
  children?: ReactNode;
}

const StateShell = ({ title, description, children }: AsyncStateProps) => {
  return (
    <div className="rounded-[1.75rem] border border-[color:var(--color-border)] bg-[var(--color-surface-elevated)] px-6 py-10 shadow-sm">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        {children}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[color:var(--color-text)]">{title}</h3>
          <p className="text-sm leading-6 text-[color:var(--color-text-muted)]">{description}</p>
        </div>
      </div>
    </div>
  );
};

/** An empty tray: the list exists and holds nothing, which is not an error. */
const EmptyIcon = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
  >
    <path d="M4 13h3l1.5 2.5h7L17 13h3" />
    <path d="M4 13 6.5 5.5A1 1 0 0 1 7.45 5h9.1a1 1 0 0 1 .95.68L20 13v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4Z" />
  </svg>
);

export const LoadingState = () => {
  return (
    <StateShell
      title="Cargando contenido"
      description="Espere mientras se prepara la vista actual."
    >
      {/* The ring reads as a spinner standing still -- the brand arc on the
          muted circle -- so a reader who asked for less movement still sees
          that something is in flight, without anything turning. */}
      <span
        aria-hidden="true"
        className="h-10 w-10 rounded-full border-4 border-[color:var(--color-border)] border-t-[color:var(--color-brand)] motion-safe:animate-spin"
      />
    </StateShell>
  );
};

export const EmptyState = ({ title, description }: AsyncStateProps) => {
  return (
    <StateShell title={title} description={description}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[color:var(--color-brand)]">
        <EmptyIcon />
      </div>
    </StateShell>
  );
};

export const ErrorState = ({ title, description }: AsyncStateProps) => {
  return (
    <StateShell title={title} description={description}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--color-danger)]/10 text-lg font-semibold text-[color:var(--color-danger)]">
        !
      </div>
    </StateShell>
  );
};
