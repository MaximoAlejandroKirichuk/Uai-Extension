import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSignOut } from "./useSignOut";

const dispatchMock = vi.fn();
const navigateMock = vi.fn();
const signOutMock = vi.fn();

vi.mock("firebase/auth", () => ({
  signOut: (...args: unknown[]) => signOutMock(...args),
}));

vi.mock("../firebase/firebaseConfig", () => ({
  auth: { key: "mock-auth" },
}));

vi.mock("./hooks", () => ({
  useAppDispatch: () => dispatchMock,
}));

vi.mock("react-router-dom", () => ({
  useNavigate: () => navigateMock,
}));

const Harness = () => {
  const { signOutSession, pending, error } = useSignOut();

  return (
    <>
      <button type="button" onClick={signOutSession} disabled={pending}>
        {pending ? "Cerrando sesión…" : "Cerrar sesión"}
      </button>
      {error ? <p role="alert">{error}</p> : null}
    </>
  );
};

describe("useSignOut", () => {
  beforeEach(() => {
    dispatchMock.mockReset();
    navigateMock.mockReset();
    signOutMock.mockReset();
    signOutMock.mockResolvedValue(undefined);
  });

  afterEach(cleanup);

  it("closes the Firebase session, clears the user and returns to the login route", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: /cerrar sesión/i }));

    expect(signOutMock).toHaveBeenCalledWith({ key: "mock-auth" });
    await waitFor(() =>
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: "userSlice/clearUser" })
      )
    );
    expect(navigateMock).toHaveBeenCalledWith("/", { replace: true });
  });

  it("keeps the session when Firebase rejects and surfaces a readable error", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    signOutMock.mockRejectedValue(new Error("network"));
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: /cerrar sesión/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/no pudimos cerrar la sesión/i);
    expect(dispatchMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
