import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InternalPortalShell } from "./InternalPortalShell";

vi.mock("./SessionSummary", () => ({
  SessionSummary: () => <div>Resumen de sesión</div>,
}));

afterEach(() => {
  cleanup();
  // jsdom ships no `scrollIntoView`, so a test that installs one has to take
  // it away again: left behind, it would answer for every later suite.
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
});

describe("InternalPortalShell", () => {
  it("renders Spanish shell header and branded accent without a large brand background", () => {
    render(
      <InternalPortalShell
        title="Portal"
        description="Descripción"
        navigation={<nav>Nav</nav>}
      >
        <div>Contenido</div>
      </InternalPortalShell>
    );

    expect(screen.getByRole("heading", { name: /portal/i })).toBeInTheDocument();
    expect(screen.getByText(/descripción/i)).toBeInTheDocument();
    expect(screen.getByText(/^Portal interno$/i)).toBeInTheDocument();
  });

  it("gives the session its header slot instead of a decorative chip", () => {
    render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    expect(screen.getByText(/resumen de sesión/i)).toBeInTheDocument();
    expect(screen.queryByText(/extensión uai/i)).not.toBeInTheDocument();
  });

  it("uses CSS custom property tokens for brand and surface colors", () => {
    const { container } = render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const shell = container.firstChild as HTMLElement;
    expect(shell.className).toContain("bg-[var(--color-surface)]");
    expect(shell.className).toContain("text-[color:var(--color-text)]");
    expect(shell.className).not.toContain("bg-[var(--color-brand)]");
    expect(screen.getByText(/^Portal interno$/i).className).toContain(
      "text-[color:var(--color-brand)]"
    );
  });

  it("keeps the header flat so the module cards are the only stacked surfaces", () => {
    const { container } = render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const header = container.querySelector("header") as HTMLElement;
    expect(header.className).toContain("border-b");
    expect(header.className).not.toContain("rounded");
    expect(header.className).not.toContain("shadow");
  });

  it("places the navigation beside the content from lg", () => {
    const { container } = render(
      <InternalPortalShell
        title="Portal"
        description="Descripción"
        navigation={<nav aria-label="Módulos internos">Nav</nav>}
      >
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const navigationSlot = screen.getByRole("navigation", { name: /módulos internos/i })
      .parentElement as HTMLElement;
    expect(navigationSlot.className).toContain("lg:w-60");
    expect(navigationSlot.className).toContain("lg:shrink-0");

    const body = container.querySelector("main")?.parentElement as HTMLElement;
    expect(body.className).toContain("lg:flex-row");
  });

  it("holds the standing description back until there is room for it", () => {
    render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const paragraph = screen.getByText(/descripción/i);
    expect(paragraph.className).toContain("hidden");
    expect(paragraph.className).toContain("sm:block");
  });

  it("pins the navigation to the top of the viewport under the dialog layer", () => {
    render(
      <InternalPortalShell
        title="Portal"
        description="Descripción"
        navigation={<nav aria-label="Módulos internos">Nav</nav>}
      >
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const navigationSlot = screen.getByRole("navigation", { name: /módulos internos/i })
      .parentElement as HTMLElement;

    expect(navigationSlot.className).toContain("sticky");
    expect(navigationSlot.className).toContain("top-0");
    expect(navigationSlot.className).toContain("lg:top-6");
    // Dialogs are `z-50` and the floating add button is `z-40`: the band has to
    // stay under both, and opaque so no record title shows through it.
    expect(navigationSlot.className).toContain("z-30");
    expect(navigationSlot.className).toContain("bg-[var(--color-surface)]");
  });

  it("keeps the content clear of the pinned band when something scrolls to the top", () => {
    const { container } = render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const main = container.querySelector("main") as HTMLElement;
    expect(main.className).toContain("scroll-mt-20");
    expect(main.className).toContain("lg:scroll-mt-6");
  });

  it("keeps responsive padding classes for mobile and desktop", () => {
    const { container } = render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    const wrapper = container.querySelector("main")?.parentElement as HTMLElement;
    expect(wrapper.className).toContain("sm:px-6");
    expect(wrapper.className).toContain("lg:px-8");
  });

  it("brings the content back to the top when the open module changes", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    const { rerender } = render(
      <InternalPortalShell title="Portal" description="Descripción" contentKey="universidades">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    // The first paint leaves the page where the reader opened it.
    expect(scrollIntoView).not.toHaveBeenCalled();

    rerender(
      <InternalPortalShell title="Portal" description="Descripción" contentKey="eventos">
        <div>Otro contenido</div>
      </InternalPortalShell>
    );

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ block: "start" })
    );
  });

  it("never scrolls the content on its own when no module key is given", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    const { rerender } = render(
      <InternalPortalShell title="Portal" description="Descripción">
        <div>Contenido</div>
      </InternalPortalShell>
    );

    rerender(
      <InternalPortalShell title="Otro portal" description="Descripción">
        <div>Otro contenido</div>
      </InternalPortalShell>
    );

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
