import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CardGridSkeleton } from "./CardGridSkeleton";

describe("CardGridSkeleton", () => {
  afterEach(cleanup);

  it("announces that the records are loading", () => {
    render(<CardGridSkeleton />);

    const status = screen.getByRole("status");

    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent(/cargando registros/i);
  });

  it("takes a caller label for the modules that list something else", () => {
    render(<CardGridSkeleton label="Cargando eventos" />);

    expect(screen.getByText(/cargando eventos/i)).toBeInTheDocument();
  });

  it("draws the requested number of placeholder cards", () => {
    const { container } = render(<CardGridSkeleton count={3} />);

    expect(container.querySelectorAll("article")).toHaveLength(3);
  });

  it("hides the placeholders from assistive technology", () => {
    const { container } = render(<CardGridSkeleton count={2} />);

    const grid = container.querySelector("[aria-hidden='true']");

    expect(grid).not.toBeNull();
    expect(grid?.querySelectorAll("article")).toHaveLength(2);
  });

  it("lays the placeholders on the grid the caller asks for", () => {
    const { container } = render(
      <CardGridSkeleton count={1} gridClass="grid grid-cols-1 md:grid-cols-2" />
    );

    expect(container.querySelector(".md\\:grid-cols-2")).not.toBeNull();
  });
});
