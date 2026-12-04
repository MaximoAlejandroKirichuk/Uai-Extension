import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ButtonAdd } from "./ButtonAdd";

vi.mock("../../../firebase/realtimeRepository", () => ({
  createRealtimeRecord: vi.fn().mockResolvedValue(undefined),
}));

afterEach(cleanup);

const openForm = async () => {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Agregar universidad" }));
  return user;
};

describe("ButtonAdd", () => {
  it("names the floating button after the record it creates", () => {
    render(<ButtonAdd />);

    const fab = screen.getByRole("button", { name: "Agregar universidad" });

    expect(fab).toHaveAttribute("type", "button");
  });

  it("draws the floating button as an icon instead of a text glyph", () => {
    render(<ButtonAdd />);

    const fab = screen.getByRole("button", { name: "Agregar universidad" });

    expect(fab.querySelector("svg")).toBeInTheDocument();
    expect(fab).toHaveTextContent("");
  });

  it("hides the floating button for read-only sessions", () => {
    render(<ButtonAdd canWrite={false} />);

    expect(screen.queryByRole("button", { name: "Agregar universidad" })).not.toBeInTheDocument();
  });

  it("labels every field of the form", async () => {
    render(<ButtonAdd />);
    await openForm();

    expect(screen.getByLabelText("Nombre de la universidad")).toBeRequired();
    expect(screen.getByLabelText("Descripción")).toBeRequired();
    expect(screen.getByLabelText("Contacto")).not.toBeRequired();
    expect(screen.getByLabelText("LinkedIn")).toBeInTheDocument();
    expect(screen.getByLabelText("Instagram")).toBeInTheDocument();
    expect(screen.getByLabelText("X (Twitter)")).toBeInTheDocument();
  });

  it("explains the required mark once", async () => {
    render(<ButtonAdd />);
    await openForm();

    expect(screen.getAllByText(/obligatorio/i)).toHaveLength(1);
  });

  it("uses url inputs for the social links", async () => {
    render(<ButtonAdd />);
    await openForm();

    const linkedin = screen.getByLabelText("LinkedIn");

    expect(linkedin).toHaveAttribute("type", "url");
    expect(linkedin).toHaveAttribute("inputmode", "url");
    expect(linkedin).toHaveAttribute("autocomplete", "url");
  });

  it("types into a field through its label", async () => {
    render(<ButtonAdd />);
    const user = await openForm();

    await user.type(screen.getByLabelText("Nombre de la universidad"), "UAI");

    expect(screen.getByLabelText("Nombre de la universidad")).toHaveValue("UAI");
  });
});
