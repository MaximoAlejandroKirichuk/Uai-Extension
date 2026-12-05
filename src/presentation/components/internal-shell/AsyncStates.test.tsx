import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EmptyState, ErrorState, LoadingState } from "./AsyncStates";

afterEach(cleanup);

describe("AsyncStates", () => {
  it("LoadingState renders Spanish loading copy", () => {
    render(<LoadingState />);
    expect(screen.getByRole("heading", { name: /cargando contenido/i })).toBeInTheDocument();
    expect(screen.getByText(/espere mientras se prepara la vista actual/i)).toBeInTheDocument();
  });

  it("EmptyState renders Spanish title and description", () => {
    render(<EmptyState title="Sin registros" description="No hay nada para mostrar." />);
    expect(screen.getByRole("heading", { name: /sin registros/i })).toBeInTheDocument();
    expect(screen.getByText(/no hay nada para mostrar/i)).toBeInTheDocument();
  });

  it("EmptyState draws an icon instead of a text glyph", () => {
    const { container } = render(
      <EmptyState title="Sin registros" description="No hay nada para mostrar." />
    );

    const icon = container.querySelector("svg");

    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByText("•")).not.toBeInTheDocument();
  });

  it("ErrorState renders Spanish error copy without a stack trace", () => {
    render(<ErrorState title="Error de conexión" description="Intente más tarde." />);
    expect(screen.getByRole("heading", { name: /error de conexión/i })).toBeInTheDocument();
    expect(screen.getByText(/intente más tarde/i)).toBeInTheDocument();
    expect(screen.queryByText(/stack trace/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/at /i)).not.toBeInTheDocument();
  });

  it("only turns the spinner for a reader who did not ask for less movement", () => {
    const { container } = render(<LoadingState />);

    const spinner = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(spinner.className).toContain("motion-safe:animate-spin");
    // The arc on the muted ring still reads as "in flight" standing still.
    expect(spinner.className).toContain("border-t-[color:var(--color-brand)]");
  });
});
