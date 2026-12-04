import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FOCUS_RING, Pressable } from "./Pressable";

describe("Pressable", () => {
  afterEach(cleanup);

  it("renders a primary brand action by default", () => {
    render(<Pressable label="Ingresar" type="submit" />);

    const button = screen.getByRole("button", { name: "Ingresar" });

    expect(button).toHaveAttribute("type", "submit");
    expect(button.className).toContain("bg-[var(--color-brand)]");
    expect(button.className).toContain("text-[color:var(--color-brand-contrast)]");
  });

  it("keeps the touch size and the visible focus ring", () => {
    render(<Pressable label="Ingresar" />);

    const button = screen.getByRole("button", { name: "Ingresar" });

    expect(button.className).toContain("min-h-11");
    FOCUS_RING.split(" ").forEach((focusClass) => {
      expect(button.className).toContain(focusClass);
    });
  });

  it("keeps the secondary variant quiet beside the primary one", () => {
    render(<Pressable label="Continuar como invitado" variant="secondary" />);

    const button = screen.getByRole("button", { name: "Continuar como invitado" });

    expect(button.className).not.toContain("bg-[var(--color-brand)]");
    expect(button.className).toContain("border-[color:var(--color-border)]");
    expect(button).toHaveAttribute("type", "button");
  });

  it("wires the describing text and blocks the click while disabled", () => {
    const onClick = vi.fn();

    render(
      <>
        <p id="pressable-note">El acceso de invitado es de solo lectura.</p>
        <Pressable label="Continuar" onClick={onClick} describedBy="pressable-note" disabled />
      </>,
    );

    const button = screen.getByRole("button", { name: "Continuar" });

    expect(button).toHaveAttribute("aria-describedby", "pressable-note");
    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  it("calls back when it is operable", () => {
    const onClick = vi.fn();

    render(<Pressable label="Continuar" onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
