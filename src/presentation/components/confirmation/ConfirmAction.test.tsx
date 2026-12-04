import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmAction } from "./ConfirmAction";

afterEach(cleanup);

const ConfirmHarness = ({ pending = false }: { pending?: boolean }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Eliminar
      </button>
      <ConfirmAction
        open={open}
        title="Eliminar universidad"
        description="¿Desea continuar?"
        pending={pending}
        onConfirm={vi.fn()}
        onCancel={() => setOpen(false)}
      />
    </>
  );
};

describe("ConfirmAction", () => {
  it("renders Spanish labels and triggers cancel/confirm callbacks", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmAction
        open
        title="Eliminar universidad"
        description="¿Desea continuar?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByRole("dialog", { name: /eliminar universidad/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancelar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /confirmar/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /cancelar/i }));
    await user.click(screen.getByRole("button", { name: /confirmar/i }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("moves the initial focus to the cancel button", async () => {
    const user = userEvent.setup();
    render(<ConfirmHarness />);

    await user.click(screen.getByRole("button", { name: /^eliminar$/i }));

    expect(screen.getByRole("button", { name: /cancelar/i })).toHaveFocus();
  });

  it("closes with Escape and returns the focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<ConfirmHarness />);

    const trigger = screen.getByRole("button", { name: /^eliminar$/i });
    await user.click(trigger);

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("locks the background scroll while the confirmation is open", async () => {
    const user = userEvent.setup();
    render(<ConfirmHarness />);

    await user.click(screen.getByRole("button", { name: /^eliminar$/i }));

    expect(document.body.style.overflow).toBe("hidden");
    expect(document.body).toHaveClass("has-open-dialog");

    await user.keyboard("{Escape}");

    expect(document.body.style.overflow).not.toBe("hidden");
    expect(document.body).not.toHaveClass("has-open-dialog");
  });

  it("ignores Escape while the confirmation is pending", async () => {
    const user = userEvent.setup();
    render(<ConfirmHarness pending />);

    await user.click(screen.getByRole("button", { name: /^eliminar$/i }));
    await user.keyboard("{Escape}");

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("keeps the focus inside the confirmation when tabbing past the last control", async () => {
    const user = userEvent.setup();
    render(<ConfirmHarness />);

    await user.click(screen.getByRole("button", { name: /^eliminar$/i }));

    const cancelButton = screen.getByRole("button", { name: /cancelar/i });
    const confirmButton = screen.getByRole("button", { name: /confirmar/i });

    confirmButton.focus();
    await user.tab();

    expect(cancelButton).toHaveFocus();

    await user.tab({ shift: true });

    expect(confirmButton).toHaveFocus();
  });
});
