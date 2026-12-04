import type { ReactNode } from "react";
import { SessionSummary } from "./SessionSummary";

interface InternalPortalShellProps {
  title: string;
  description: string;
  /**
   * Module navigation. It is a side column from `lg` and a horizontal strip
   * below it, so the shell never pushes the content under the fold.
   */
  navigation?: ReactNode;
  children: ReactNode;
}

/**
 * Chrome of the internal portal: an identity band with the open session and a
 * content area with the navigation beside it.
 *
 * The band and the navigation are flat on purpose. Every nested card the
 * modules render already carries its own border, radius and shadow, so adding
 * one here would stack a third surface before the first record is reached.
 */
export const InternalPortalShell = ({
  title,
  description,
  navigation,
  children,
}: InternalPortalShellProps) => {
  return (
    <div className="min-h-viewport bg-[var(--color-surface)] text-[color:var(--color-text)]">
      <header className="border-b border-[color:var(--color-border)] bg-[var(--color-surface-elevated)]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-[color:var(--color-brand)]">
              Portal interno
            </p>
            <h1 className="text-lg font-semibold tracking-tight text-[color:var(--color-text)] sm:text-xl">
              {title}
            </h1>
            <p className="max-w-2xl text-sm leading-5 text-[color:var(--color-text-muted)]">
              {description}
            </p>
          </div>

          <SessionSummary />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:gap-8 lg:px-8 lg:py-6">
        {navigation ? (
          <div className="lg:w-60 lg:shrink-0 lg:self-start lg:sticky lg:top-6">
            {navigation}
          </div>
        ) : null}

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
};
