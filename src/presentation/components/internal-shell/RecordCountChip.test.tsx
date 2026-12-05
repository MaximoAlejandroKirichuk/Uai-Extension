import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RecordCountChip } from "./RecordCountChip";

afterEach(cleanup);

describe("RecordCountChip", () => {
  it("reports the total when nothing is filtered out", () => {
    render(<RecordCountChip total={7} visible={7} />);

    expect(screen.getByText("7 registros")).toBeInTheDocument();
  });

  it("reports the visible count over the total while a filter is active", () => {
    render(<RecordCountChip total={7} visible={2} />);

    expect(screen.getByText("2 de 7 registros")).toBeInTheDocument();
  });

  it("falls back to the total for the modules that list everything", () => {
    render(<RecordCountChip total={4} />);

    expect(screen.getByText("4 registros")).toBeInTheDocument();
  });

  it("uses the singular noun for a single record", () => {
    render(<RecordCountChip total={1} visible={1} />);

    expect(screen.getByText("1 registro")).toBeInTheDocument();
  });

  it("agrees with the total when the filter leaves a single record", () => {
    render(<RecordCountChip total={5} visible={1} />);

    expect(screen.getByText("1 de 5 registros")).toBeInTheDocument();
  });

  it("takes the noun each module uses for its records", () => {
    render(<RecordCountChip total={3} noun={["evento", "eventos"]} />);

    expect(screen.getByText("3 eventos")).toBeInTheDocument();
  });

  it("announces the count so a search result is not visual only", () => {
    render(<RecordCountChip total={9} visible={3} />);

    expect(screen.getByRole("status")).toHaveTextContent("3 de 9 registros");
  });
});
