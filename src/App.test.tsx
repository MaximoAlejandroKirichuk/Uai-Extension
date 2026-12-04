import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const { useSelectorMock, restoringMock } = vi.hoisted(() => ({
  useSelectorMock: vi.fn(),
  restoringMock: vi.fn(() => false),
}));

vi.mock("react-redux", () => ({
  useSelector: (selector: unknown) => useSelectorMock(selector),
}));

// The session restore talks to Firebase Auth and has its own test; here the
// session state is always already known.
vi.mock("./hooks/useSessionRestore", () => ({
  useSessionRestore: () => ({ restoring: restoringMock() }),
}));

vi.mock("./presentation/screens/Home", () => ({
  Home: () => <div>Home route</div>,
}));

vi.mock("./presentation/screens/Login", () => ({
  Login: () => <div>Login route</div>,
}));

vi.mock("./presentation/screens/EventDetail", () => ({
  EventDetail: () => <div>Event detail route</div>,
}));

describe("App routing", () => {
  afterEach(() => {
    cleanup();
    useSelectorMock.mockReset();
  });

  it("allows an anonymous mapped Redux user to reach Home", () => {
    useSelectorMock.mockReturnValue({
      value: {
        user: {
        emailUser: "",
        token: "guest-token",
        localId: "guest-uid",
        readonly: true,
        canWrite: false,
        isAnonymous: true,
      },
      },
    });

    render(
      <MemoryRouter initialEntries={["/Home"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Home route")).toBeInTheDocument();
    expect(screen.queryByText("Login route")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users from Home to Login", () => {
    useSelectorMock.mockReturnValue({ value: { user: null } });

    render(
      <MemoryRouter initialEntries={["/Home"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Login route")).toBeInTheDocument();
    expect(screen.queryByText("Home route")).not.toBeInTheDocument();
  });

  it("renders the guarded event detail route for authenticated users", () => {
    useSelectorMock.mockReturnValue({
      value: {
        user: {
          emailUser: "staff@uai.edu.ar",
          token: "token",
          localId: "uid",
          readonly: false,
          canWrite: true,
        },
      },
    });

    render(
      <MemoryRouter initialEntries={["/Home/eventos/66f000000000000000000002"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Event detail route")).toBeInTheDocument();
    expect(screen.queryByText("Login route")).not.toBeInTheDocument();
  });

  it("preserves the legacy guarded event detail route for authenticated users", () => {
    useSelectorMock.mockReturnValue({
      value: {
        user: {
          emailUser: "staff@uai.edu.ar",
          token: "token",
          localId: "uid",
          readonly: false,
          canWrite: true,
        },
      },
    });

    render(
      <MemoryRouter initialEntries={["/Home/events/66f000000000000000000002"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Event detail route")).toBeInTheDocument();
    expect(screen.queryByText("Login route")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users from event detail to Login", () => {
    useSelectorMock.mockReturnValue({ value: { user: null } });

    render(
      <MemoryRouter initialEntries={["/Home/events/66f000000000000000000002"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Login route")).toBeInTheDocument();
    expect(screen.queryByText("Event detail route")).not.toBeInTheDocument();
  });

  it("renders the guarded module route so a module can be opened directly", () => {
    useSelectorMock.mockReturnValue({
      value: {
        user: {
          emailUser: "staff@uai.edu.ar",
          token: "token",
          localId: "uid",
          readonly: false,
          canWrite: true,
        },
      },
    });

    render(
      <MemoryRouter initialEntries={["/Home/financiamiento-colectivo"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Home route")).toBeInTheDocument();
    expect(screen.queryByText("Event detail route")).not.toBeInTheDocument();
  });

  it("keeps the event detail route ahead of the module route", () => {
    useSelectorMock.mockReturnValue({
      value: {
        user: {
          emailUser: "staff@uai.edu.ar",
          token: "token",
          localId: "uid",
          readonly: false,
          canWrite: true,
        },
      },
    });

    render(
      <MemoryRouter initialEntries={["/Home/eventos/66f000000000000000000002"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Event detail route")).toBeInTheDocument();
    expect(screen.queryByText("Home route")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users from a module route to Login", () => {
    useSelectorMock.mockReturnValue({ value: { user: null } });

    render(
      <MemoryRouter initialEntries={["/Home/universidades"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText("Login route")).toBeInTheDocument();
    expect(screen.queryByText("Home route")).not.toBeInTheDocument();
  });

  it("waits for the Firebase session before guarding a module route", () => {
    restoringMock.mockReturnValueOnce(true);
    useSelectorMock.mockReturnValue({ value: { user: null } });

    render(
      <MemoryRouter initialEntries={["/Home/universidades"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole("status")).toHaveTextContent(/restaurando la sesión/i);
    expect(screen.queryByText("Login route")).not.toBeInTheDocument();
  });
});
