import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InternalPortalShell } from "./InternalPortalShell";

vi.mock("./SessionSummary", () => ({
  SessionSummary: () => <div>Resumen de sesión</div>,
}));

afterEach(cleanup);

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
});
