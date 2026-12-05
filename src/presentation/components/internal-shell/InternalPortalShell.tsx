import { useEffect, useRef, type ReactNode } from "react";
import { SessionSummary } from "./SessionSummary";
import { scrollIntoViewWithMotionPreference } from "./scrollMotion";

interface InternalPortalShellProps {
  title: string;
  description: string;
  /**
   * Module navigation. It is a side column from `lg` and a horizontal strip
   * below it, so the shell never pushes the content under the fold.
   */
  navigation?: ReactNode;
  /**
   * Identifies what the content area is showing, usually the slug of the open
   * module. When it changes the shell brings the content back to the top: on a
   * phone the records of the previous module have usually been scrolled
   * through, and the next module would otherwise open halfway down its list.
   * Left out, the content area is never scrolled on its own.
   */
  contentKey?: string;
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
  contentKey,
  children,
}: InternalPortalShellProps) => {
  const mainRef = useRef<HTMLElement>(null);
  // Seeded with the first value, so the shell does not scroll the page on the
  // first paint: a reader who opened a deep link should land where the link
  // points, not be moved past the header.
  const shownKey = useRef(contentKey);

  useEffect(() => {
    if (shownKey.current === contentKey) {
      return;
    }

    shownKey.current = contentKey;
    scrollIntoViewWithMotionPreference(mainRef.current, { block: "start" });
  }, [contentKey]);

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
            {/* Three lines of standing explanation on a 375px screen push the
                first record under the fold, and they say the same thing on
                every module. The title and the strip carry the orientation on a
                phone; the sentence returns as soon as there is room for it. */}
            <p className="hidden max-w-2xl text-sm leading-5 text-[color:var(--color-text-muted)] sm:block">
              {description}
            </p>
          </div>

          <SessionSummary />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:gap-8 lg:px-8 lg:py-6">
        {navigation ? (
          // Sticky at both ends, for the same reason: the way between modules
          // stays reachable without scrolling back up. The band is full-bleed
          // and painted with the page surface so the titles of the records
          // cannot be read through it, and it sits under the dialogs (`z-50`)
          // and the floating add button (`z-40`).
          <div className="sticky top-0 z-30 -mx-4 bg-[var(--color-surface)] px-4 py-2 sm:-mx-6 sm:px-6 lg:top-6 lg:mx-0 lg:w-60 lg:shrink-0 lg:self-start lg:px-0 lg:py-0">
            {navigation}
          </div>
        ) : null}

        {/* The sticky band covers the first ~60px of the viewport on a phone,
            so anything scrolled to the top of the page has to stop below it. */}
        <main ref={mainRef} className="min-w-0 flex-1 scroll-mt-20 lg:scroll-mt-6">
          {children}
        </main>
      </div>
    </div>
  );
};
