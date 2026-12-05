import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModuleNav, type ModuleNavItem } from "./ModuleNav";

afterEach(() => {
  cleanup();
  // jsdom ships no `scrollIntoView`, so a test that installs one has to take
  // it away again: left behind, it would answer for every later suite.
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
});

const MODULES: ModuleNavItem[] = [
  { slug: "modulo-a", label: "Módulo A" },
  { slug: "modulo-b", label: "Módulo B" },
  { slug: "modulo-c", label: "Módulo C" },
];

const renderNav = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ModuleNav modules={MODULES} basePath="/Home" />
    </MemoryRouter>
  );

describe("ModuleNav", () => {
  it("renders every module as an addressable link", () => {
    renderNav("/Home/modulo-a");

    expect(screen.getByRole("navigation", { name: /módulos internos/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(MODULES.length);
    expect(screen.getByRole("link", { name: /módulo b/i })).toHaveAttribute(
      "href",
      "/Home/modulo-b"
    );
  });

  it("marks only the module of the current route as current", () => {
    renderNav("/Home/modulo-b");

    expect(screen.getByRole("link", { name: /módulo b/i })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByRole("link", { name: /módulo a/i })).not.toHaveAttribute("aria-current");
  });

  it("marks the current module with more than its colour", () => {
    renderNav("/Home/modulo-a");

    const current = screen.getByRole("link", { name: /módulo a/i });
    const other = screen.getByRole("link", { name: /módulo b/i });

    // A heavier label and a leading dot, so the open module still reads as the
    // open one without telling the brand fill from the muted text.
    expect(current.className).toContain("font-semibold");
    expect(other.className).toContain("font-medium");
    expect(other.className).not.toContain("font-semibold");
    expect(current.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    expect(other.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("does not let the dot reach the accessible name of the chip", () => {
    renderNav("/Home/modulo-a");

    expect(screen.getByRole("link", { name: "Módulo A" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("drops the repeated module eyebrow", () => {
    renderNav("/Home/modulo-a");

    expect(screen.queryByText(/^Módulo$/)).not.toBeInTheDocument();
  });

  it("is a touch strip on small viewports and a side column from lg", () => {
    const { container } = renderNav("/Home/modulo-a");
    const list = container.querySelector("ul");

    expect(list?.className).toContain("overflow-x-auto");
    expect(list?.className).toContain("lg:flex-col");
    expect(list?.className).toContain("lg:overflow-visible");
  });

  it("snaps the strip chip by chip and releases the snapping in the side column", () => {
    const { container } = renderNav("/Home/modulo-a");

    expect(container.querySelector("ul")?.className).toContain("snap-x");
    expect(container.querySelector("ul")?.className).toContain("lg:snap-none");

    const items = Array.from(container.querySelectorAll("li"));
    expect(items).toHaveLength(MODULES.length);
    items.forEach((item) => expect(item.className).toContain("snap-start"));
  });

  it("paints the current module with the brand color", () => {
    renderNav("/Home/modulo-a");

    expect(screen.getByRole("link", { name: /módulo a/i }).className).toContain(
      "bg-[var(--color-brand)]"
    );
  });

  it("brings the chip of the open module into the strip without scrolling the page", () => {
    const scrollIntoView = vi.fn();
    // jsdom implements no scrolling at all, so the strip reports what it asked
    // for instead of where it ended up.
    Element.prototype.scrollIntoView = scrollIntoView;

    renderNav("/Home/modulo-c");

    expect(scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ inline: "center", block: "nearest" })
    );
  });
});
