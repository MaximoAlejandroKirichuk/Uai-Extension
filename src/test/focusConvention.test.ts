import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The app has one way of drawing focus:
 *
 *   focus-visible:outline-2 focus-visible:outline-offset-2
 *   focus-visible:outline-[var(--color-focus)]
 *
 * Two shapes used to compete with it and both are kept out here.
 *
 * `focus:ring-<n> ring-<colour>/15` painted a translucent halo that measured
 * 1.23:1 against the surface behind it -- visible on the design mock, not on a
 * screen -- and `focus:` without `-visible` also fired on a mouse click, which
 * left a ring behind on every button that had been pressed.
 *
 * `outline-none` is the subtler one: Tailwind compiles it to
 * `--tw-outline-style: none`, and `outline-2` reads that same variable, so an
 * element carrying both ends up with `outline-style: none` even while it is
 * focused. The focus outline is written, and nothing is drawn.
 */
const SOURCE_ROOT = join(process.cwd(), "src");

const collectSources = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectSources(path);
    }

    return entry.isFile() && path.endsWith(".tsx") ? [path] : [];
  });

const offenders = (pattern: RegExp) =>
  collectSources(SOURCE_ROOT)
    .filter((path) => pattern.test(readFileSync(path, "utf8")))
    .map((path) => path.slice(SOURCE_ROOT.length + 1).split("\\").join("/"));

describe("focus convention", () => {
  it("draws no translucent focus ring", () => {
    expect(offenders(/focus:ring-/)).toEqual([]);
  });

  it("answers the pointer with no focus outline of its own", () => {
    expect(offenders(/\bfocus:outline-none\b/)).toEqual([]);
  });

  it("never turns the outline off on an element that then asks for one", () => {
    expect(offenders(/(^|["'\s])outline-none(["'\s]|$)/m)).toEqual([]);
  });
});
