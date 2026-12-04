import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModalForm } from "./ModalForm";

const DialogHarness = ({ pending = false }: { pending?: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Abrir formulario
      </button>
      <ModalForm
        title="Guardar registro"
        isOpen={isOpen}
        message={null}
        pending={pending}
        onClose={() => setIsOpen(false)}
        onSubmit={(event) => event.preventDefault()}
      >
        <input aria-label="Nombre" />
        <input aria-label="Contacto" />
      </ModalForm>
    </>
  );
};

describe("ModalForm", () => {
  afterEach(cleanup);

  it("blocks overlay and close actions while pending", () => {
    const onClose = vi.fn();

    const { container } = render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={{ type: "success", text: "Guardado" }}
        pending
        onClose={onClose}
        onSubmit={vi.fn()}
        pendingLabel="Guardando..."
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    expect(screen.getByRole("button", { name: /guardando/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /cerrar/i })).toBeDisabled();

    fireEvent.click(container.firstElementChild as HTMLElement);

    expect(onClose).not.toHaveBeenCalled();
  });

  it("announces the success message with role status", () => {
    render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={{ type: "success", text: "Guardado" }}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Guardado");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("announces the error message with role alert", () => {
    render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={{ type: "error", text: "No se pudo guardar" }}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("allows closing and uses the default submit label when not pending", () => {
    const onClose = vi.fn();

    const { container } = render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={null}
        onClose={onClose}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    expect(screen.getByRole("button", { name: /guardar/i })).toBeInTheDocument();

    fireEvent.click(container.firstElementChild as HTMLElement);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("exposes a modal dialog named after the title", () => {
    render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    const dialog = screen.getByRole("dialog", { name: "Guardar registro" });

    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("moves the initial focus to the first form field", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: /abrir formulario/i }));

    expect(screen.getByLabelText("Nombre")).toHaveFocus();
  });

  it("closes with Escape and returns the focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const trigger = screen.getByRole("button", { name: /abrir formulario/i });
    await user.click(trigger);

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("locks the background scroll while the dialog is open", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: /abrir formulario/i }));

    expect(document.body.style.overflow).toBe("hidden");
    expect(document.body).toHaveClass("has-open-dialog");

    await user.keyboard("{Escape}");

    expect(document.body.style.overflow).not.toBe("hidden");
    expect(document.body).not.toHaveClass("has-open-dialog");
  });

  it("ignores Escape while the form is pending", async () => {
    const user = userEvent.setup();
    render(<DialogHarness pending />);

    await user.click(screen.getByRole("button", { name: /abrir formulario/i }));
    await user.keyboard("{Escape}");

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("keeps the focus inside the dialog when tabbing past the last control", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: /abrir formulario/i }));

    const closeButton = screen.getByRole("button", { name: /cerrar/i });
    const submitButton = screen.getByRole("button", { name: /guardar/i });

    submitButton.focus();
    await user.tab();

    expect(closeButton).toHaveFocus();

    await user.tab({ shift: true });

    expect(submitButton).toHaveFocus();
  });

  it("moves the focus to the first invalid field when the validation fails", () => {
    render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
        <input aria-label="Contacto" required />
        <input aria-label="Región" required />
      </ModalForm>,
    );

    const form = screen.getByRole("button", { name: /guardar/i }).closest("form");

    expect(form).not.toBeNull();
    expect((form as HTMLFormElement).checkValidity()).toBe(false);
    expect(screen.getByLabelText("Contacto")).toHaveFocus();
  });

  it("draws the close affordance as an icon instead of a text glyph", () => {
    render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    const close = screen.getByRole("button", { name: /cerrar/i });

    expect(close.querySelector("svg")).toBeInTheDocument();
    expect(close).toHaveTextContent("");
  });

  it("keeps the feedback out of the scrolling body so the fields do not move", () => {
    render(
      <ModalForm
        title="Guardar registro"
        isOpen
        message={{ type: "success", text: "Guardado" }}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      >
        <input aria-label="Nombre" />
      </ModalForm>,
    );

    const feedback = screen.getByRole("status");

    expect(feedback.closest("footer")).not.toBeNull();
    expect(feedback.compareDocumentPosition(screen.getByLabelText("Nombre"))).toBe(
      Node.DOCUMENT_POSITION_PRECEDING,
    );
  });
});
