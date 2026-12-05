import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollIntoViewWithMotionPreference } from "./scrollMotion";

const stubMatchMedia = (matches: boolean) => {
  const matchMedia = vi.fn().mockReturnValue({ matches });
  Object.defineProperty(window, "matchMedia", {
    value: matchMedia,
    configurable: true,
    writable: true,
  });

  return matchMedia;
};

afterEach(() => {
  // jsdom ships no `matchMedia`: give the absence back so the next test sees
  // the same environment this one started from.
  delete (window as { matchMedia?: unknown }).matchMedia;
  vi.restoreAllMocks();
});

describe("scrollIntoViewWithMotionPreference", () => {
  it("travels when nothing asked for less movement", () => {
    const matchMedia = stubMatchMedia(false);
    const scrollIntoView = vi.fn();

    scrollIntoViewWithMotionPreference({ scrollIntoView } as unknown as Element, {
      block: "start",
    });

    expect(matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "smooth" });
  });

  it("jumps instead of travelling when the reader asked for reduced motion", () => {
    stubMatchMedia(true);
    const scrollIntoView = vi.fn();

    scrollIntoViewWithMotionPreference({ scrollIntoView } as unknown as Element, {
      inline: "center",
      block: "nearest",
    });

    expect(scrollIntoView).toHaveBeenCalledWith({
      inline: "center",
      block: "nearest",
      behavior: "auto",
    });
  });

  it("still scrolls where the preference cannot be read", () => {
    const scrollIntoView = vi.fn();

    scrollIntoViewWithMotionPreference({ scrollIntoView } as unknown as Element, {
      block: "start",
    });

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "smooth" });
  });

  it("does nothing when there is no element, or no scrolling to do", () => {
    expect(() => scrollIntoViewWithMotionPreference(null, { block: "start" })).not.toThrow();
    expect(() =>
      scrollIntoViewWithMotionPreference({} as unknown as Element, { block: "start" })
    ).not.toThrow();
  });
});
