import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionSummary } from "./SessionSummary";

const { useAppSelectorMock } = vi.hoisted(() => ({
  useAppSelectorMock: vi.fn(),
}));

const signOutSessionMock = vi.fn();
let signOutState = { pending: false, error: null as string | null };

vi.mock("../../../hooks/hooks", () => ({
  useAppSelector: (selector: unknown) => useAppSelectorMock(selector),
}));

vi.mock("../../../hooks/useSignOut", () => ({
  useSignOut: () => ({
    signOutSession: signOutSessionMock,
    pending: signOutState.pending,
    error: signOutState.error,
  }),
}));

describe("SessionSummary", () => {
  beforeEach(() => {
    signOutSessionMock.mockReset();
    signOutState = { pending: false, error: null };
    useAppSelectorMock.mockReturnValue({
      emailUser: "staff@uai.edu.ar",
      token: "token",
      localId: "uid",
      readonly: false,
      canWrite: true,
      isAnonymous: false,
    });
  });

  afterEach(cleanup);

  it("names the account the portal is open with", () => {
    render(<SessionSummary />);

    expect(screen.getByText("staff@uai.edu.ar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cerrar sesión/i })).toBeInTheDocument();
  });

  it("names anonymous sessions as guests instead of showing an empty account", () => {
    useAppSelectorMock.mockReturnValue({
      emailUser: "",
      token: "guest-token",
      localId: "guest-uid",
      readonly: true,
      canWrite: false,
      isAnonymous: true,
    });

    render(<SessionSummary />);

    expect(screen.getByText("Invitado")).toBeInTheDocument();
  });

  it("signs the session out when the action is used", async () => {
    const user = userEvent.setup();
    render(<SessionSummary />);

    await user.click(screen.getByRole("button", { name: /cerrar sesión/i }));

    expect(signOutSessionMock).toHaveBeenCalledTimes(1);
  });

  it("blocks the action while the sign out is pending", () => {
    signOutState = { pending: true, error: null };

    render(<SessionSummary />);

    expect(screen.getByRole("button", { name: /cerrando sesión/i })).toBeDisabled();
  });

  it("announces a failed sign out", () => {
    signOutState = { pending: false, error: "No pudimos cerrar la sesión." };

    render(<SessionSummary />);

    expect(screen.getByRole("alert")).toHaveTextContent(/no pudimos cerrar la sesión/i);
  });

  it("renders nothing without a session", () => {
    useAppSelectorMock.mockReturnValue(null);

    const { container } = render(<SessionSummary />);

    expect(container).toBeEmptyDOMElement();
  });
});
