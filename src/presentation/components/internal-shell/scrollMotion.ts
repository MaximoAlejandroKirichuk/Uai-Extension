/**
 * Scrolling that the internal shell drives on its own, rather than as a
 * reaction to a gesture of the reader: moving the content area to the top when
 * a module is opened, and bringing the active chip of the strip into view.
 *
 * Both respect `prefers-reduced-motion`, so the reader who asked the system for
 * less movement gets the same jump without the travel.
 */

const prefersReducedMotion = () => {
  // jsdom has no `matchMedia`, and neither does a server render.
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

/**
 * `scrollIntoView` with the behaviour the reader asked for. The call is
 * optional because jsdom does not implement it, so a component that scrolls
 * stays testable without a stub.
 */
export const scrollIntoViewWithMotionPreference = (
  element: Element | null | undefined,
  options: Omit<ScrollIntoViewOptions, "behavior">
) => {
  element?.scrollIntoView?.({
    ...options,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
};
