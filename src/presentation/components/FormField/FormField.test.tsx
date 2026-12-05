import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { FormField, RequiredFieldsLegend } from "./FormField";

afterEach(cleanup);

describe("FormField", () => {
  it("associates the visible label with the control", async () => {
    const user = userEvent.setup();

    render(
      <FormField label="Nombre de la universidad" required>
        {(field) => <input {...field} name="nombre" />}
      </FormField>,
    );

    const input = screen.getByLabelText("Nombre de la universidad");

    expect(input).toBeRequired();

    await user.click(screen.getByText(/nombre de la universidad/i));

    expect(input).toHaveFocus();
  });

  it("keeps the required mark out of the accessible name", () => {
    render(
      <FormField label="Sitio web" required>
        {(field) => <input {...field} name="sitioWeb" />}
      </FormField>,
    );

    expect(screen.getByLabelText("Sitio web")).toBeInTheDocument();
  });

  it("describes the control with the hint", () => {
    render(
      <FormField label="Sitio web" hint="Incluí https:// al principio.">
        {(field) => <input {...field} name="sitioWeb" />}
      </FormField>,
    );

    expect(screen.getByLabelText("Sitio web")).toHaveAccessibleDescription(
      "Incluí https:// al principio.",
    );
  });

  it("leaves optional controls without the required flag", () => {
    render(
      <FormField label="Contacto">
        {(field) => <input {...field} name="contacto" />}
      </FormField>,
    );

    expect(screen.getByLabelText("Contacto")).not.toBeRequired();
  });

  it("explains the required mark once", () => {
    render(<RequiredFieldsLegend />);

    expect(screen.getByText(/obligatorio/i)).toBeInTheDocument();
  });

  it("flags the control and describes it with the validation message", () => {
    render(
      <FormField label="Sitio web" required error="Ingresá una URL válida.">
        {(field) => <input {...field} name="sitioWeb" />}
      </FormField>,
    );

    const input = screen.getByLabelText("Sitio web");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Ingresá una URL válida.");
  });

  it("describes the control with the hint and the error at the same time", () => {
    render(
      <FormField label="Sitio web" hint="Incluí https:// al principio." error="Falta el sitio.">
        {(field) => <input {...field} name="sitioWeb" />}
      </FormField>,
    );

    expect(screen.getByLabelText("Sitio web")).toHaveAccessibleDescription(
      "Incluí https:// al principio. Falta el sitio.",
    );
  });

  it("leaves valid controls without the invalid flag", () => {
    render(
      <FormField label="Contacto">
        {(field) => <input {...field} name="contacto" />}
      </FormField>,
    );

    expect(screen.getByLabelText("Contacto")).not.toHaveAttribute("aria-invalid");
  });
});
