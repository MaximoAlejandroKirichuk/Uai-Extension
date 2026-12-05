import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardDescription, DashboardItemCard, DeleteIconButton } from "./DashboardItemCard";

// jsdom lays nothing out, so the card can never measure its own body. These
// stubs stand in for the one comparison it makes: the natural height of the
// content against the height the collapsed box allows.
const heightProperties = ["offsetHeight", "clientHeight", "scrollHeight"] as const;
const originalHeights = new Map(
  heightProperties.map((property) => [
    property,
    Object.getOwnPropertyDescriptor(HTMLElement.prototype, property),
  ])
);

const stubHeights = ({
  content,
  box,
  scroll = 0,
}: {
  content: number;
  box: number;
  /** Natural height of a clamped paragraph, which reports its own overflow. */
  scroll?: number;
}) => {
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    value: content,
  });
  Object.defineProperty(HTMLElement.prototype, "clientHeight", {
    configurable: true,
    value: box,
  });
  Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
    configurable: true,
    value: scroll,
  });
};

afterEach(() => {
  cleanup();

  for (const property of heightProperties) {
    const original = originalHeights.get(property);

    if (original) {
      Object.defineProperty(HTMLElement.prototype, property, original);
    } else {
      delete (HTMLElement.prototype as unknown as Record<string, unknown>)[property];
    }
  }
});

const renderCard = (children = <p>Existing data</p>) =>
  render(
    <DashboardItemCard title="Registro verboso" deleteLabel="Eliminar registro" onDelete={vi.fn()}>
      {children}
    </DashboardItemCard>
  );

describe("DeleteIconButton", () => {
  it("shows a permanent-delete warning and keeps the delete label accessible", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<DeleteIconButton label="Eliminar registro" onClick={onClick} />);

    const button = screen.getByRole("button", { name: /eliminar registro/i });

    expect(screen.getByRole("tooltip")).toHaveTextContent(
      /borra para siempre este registro/i,
    );

    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows the warning to the keyboard, and not to a finger that already left", () => {
    render(<DeleteIconButton label="Eliminar registro" onClick={vi.fn()} />);

    const tooltip = screen.getByRole("tooltip");
    // The button keeps the focus after a confirmation dialog hands it back, so
    // plain focus-within left the warning on screen after a tap on a phone.
    expect(tooltip.className).toContain("group-has-[:focus-visible]:opacity-100");
    expect(tooltip.className).not.toContain("group-focus-within");
  });

  it("keeps the delete button at the smallest size a thumb can hit", () => {
    render(<DeleteIconButton label="Eliminar registro" onClick={vi.fn()} />);

    const button = screen.getByRole("button", { name: "Eliminar registro" });
    expect(button.className).toContain("h-11");
    expect(button.className).toContain("w-11");
  });

  it("draws the delete icon instead of an emoji glyph", () => {
    render(<DeleteIconButton label="Eliminar registro" onClick={vi.fn()} />);

    const button = screen.getByRole("button", { name: /eliminar registro/i });
    const icon = button.querySelector("svg");

    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toHaveAttribute("stroke", "currentColor");
    expect(button).toHaveTextContent("");
  });

  it("hides the delete affordance when deletion is not allowed", () => {
    render(
      <DashboardItemCard
        title="Readonly item"
        deleteLabel="Eliminar registro"
        onDelete={vi.fn()}
        canDelete={false}
      >
        <p>Existing data</p>
      </DashboardItemCard>
    );

    expect(screen.getByText("Readonly item")).toBeInTheDocument();
    expect(screen.getByText("Existing data")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar registro/i })).not.toBeInTheDocument();
  });
});

describe("DashboardItemCard footer", () => {
  it("keeps the footer links a thumb-width apart", () => {
    render(
      <DashboardItemCard
        title="Registro"
        deleteLabel="Eliminar registro"
        onDelete={vi.fn()}
        footer={<a href="https://example.org">Sitio web</a>}
      >
        <p>Existing data</p>
      </DashboardItemCard>
    );

    const footer = screen.getByRole("link", { name: "Sitio web" }).parentElement as HTMLElement;
    expect(footer.className).toContain("gap-3");
    expect(footer.className).not.toContain("gap-2");
  });
});

describe("DashboardItemCard body height", () => {
  it("caps the body and offers to expand it when the content does not fit", async () => {
    const user = userEvent.setup();
    stubHeights({ content: 640, box: 192 });

    renderCard();

    const toggle = screen.getByRole("button", { name: /ver más/i });
    const body = document.getElementById(toggle.getAttribute("aria-controls") ?? "");

    expect(body).toHaveClass("max-h-48", "overflow-hidden");
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);

    const expandedToggle = screen.getByRole("button", { name: /ver menos/i });

    expect(expandedToggle).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(expandedToggle.getAttribute("aria-controls") ?? "")).not
      .toHaveClass("max-h-48");
  });

  it("names the record it expands, so the controls are told apart", () => {
    stubHeights({ content: 640, box: 192 });

    renderCard();

    expect(
      screen.getByRole("button", { name: "Ver más de Registro verboso" })
    ).toBeInTheDocument();
  });

  it("leaves a card whose content already fits without the control", () => {
    stubHeights({ content: 120, box: 120 });

    renderCard();

    expect(screen.queryByRole("button", { name: /ver más/i })).not.toBeInTheDocument();
    expect(screen.getByText("Existing data")).toBeInTheDocument();
  });

  it("clamps the description while collapsed and releases it once expanded", async () => {
    const user = userEvent.setup();
    stubHeights({ content: 640, box: 192 });

    renderCard(<CardDescription>Una descripción de quince líneas</CardDescription>);

    const description = screen.getByText("Una descripción de quince líneas");

    expect(description).toHaveClass("line-clamp-3");

    await user.click(screen.getByRole("button", { name: /ver más/i }));

    expect(screen.getByText("Una descripción de quince líneas")).not.toHaveClass("line-clamp-3");
  });

  it("offers to expand when only the description clamp is hiding text", async () => {
    const user = userEvent.setup();

    // The clamp hides the overflow inside the paragraph, so the body around it
    // fits the height it is allowed. Measuring the body alone reported that
    // nothing was hidden and left the clamped lines unreachable.
    stubHeights({ content: 120, box: 120, scroll: 420 });

    renderCard(<CardDescription>Una descripción de quince líneas</CardDescription>);

    const toggle = screen.getByRole("button", { name: /ver más/i });

    await user.click(toggle);

    expect(screen.getByText("Una descripción de quince líneas")).not.toHaveClass(
      "line-clamp-3"
    );
  });

  it("keeps the clipped text in the document, so it stays searchable and copyable", () => {
    stubHeights({ content: 640, box: 192 });

    renderCard(<CardDescription>Texto recortado</CardDescription>);

    expect(screen.getByText("Texto recortado")).toBeInTheDocument();
  });
});
