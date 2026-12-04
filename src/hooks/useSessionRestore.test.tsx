import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionRestore } from "./useSessionRestore";

const dispatchMock = vi.fn();
const unsubscribeMock = vi.fn();
let authListener: ((user: unknown) => void | Promise<void>) | null = null;

vi.mock("firebase/auth", () => ({
  onAuthStateChanged: (_auth: unknown, listener: (user: unknown) => void) => {
    authListener = listener;
    return unsubscribeMock;
  },
}));

vi.mock("../firebase/firebaseConfig", () => ({
  auth: { key: "mock-auth" },
}));

vi.mock("./hooks", () => ({
  useAppDispatch: () => dispatchMock,
}));

const Harness = () => {
  const { restoring } = useSessionRestore();

  return <p>{restoring ? "Restaurando" : "Sesión conocida"}</p>;
};

const guestFirebaseUser = {
  uid: "guest-uid",
  email: null,
  isAnonymous: true,
  getIdTokenResult: vi.fn().mockResolvedValue({ token: "guest-token", claims: {} }),
};

describe("useSessionRestore", () => {
  beforeEach(() => {
    dispatchMock.mockReset();
    unsubscribeMock.mockReset();
    authListener = null;
  });

  afterEach(cleanup);

  it("waits for Firebase before reporting the session state", () => {
    render(<Harness />);

    expect(screen.getByText("Restaurando")).toBeInTheDocument();
  });

  it("restores the open Firebase session into the store", async () => {
    render(<Harness />);

    await authListener?.(guestFirebaseUser);

    await waitFor(() =>
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "userSlice/setUser",
          payload: expect.objectContaining({
            localId: "guest-uid",
            isAnonymous: true,
            readonly: true,
            canWrite: false,
          }),
        })
      )
    );
    expect(await screen.findByText("Sesión conocida")).toBeInTheDocument();
  });

  it("clears the store when Firebase reports no session", async () => {
    render(<Harness />);

    await authListener?.(null);

    await waitFor(() =>
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: "userSlice/clearUser" })
      )
    );
    expect(await screen.findByText("Sesión conocida")).toBeInTheDocument();
  });

  it("stops listening when the app unmounts", () => {
    const { unmount } = render(<Harness />);

    unmount();

    expect(unsubscribeMock).toHaveBeenCalled();
  });
});
