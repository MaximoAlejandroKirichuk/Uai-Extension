import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Login } from "./Login";

const onSubmitMock = vi.fn();
const onInputChangeMock = vi.fn();
const onGuestSignInMock = vi.fn();
let useAuthState = {
  formData: { email: "user@example.com", password: "secret" },
  loading: false,
  error: null as string | null,
  guestLoading: false,
  guestError: null as string | null,
  onSubmit: onSubmitMock,
  onGuestSignIn: onGuestSignInMock,
  onInputChange: onInputChangeMock,
};

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => useAuthState,
}));

describe("Login", () => {
  afterEach(() => {
    cleanup();
    onSubmitMock.mockReset();
    onInputChangeMock.mockReset();
    onGuestSignInMock.mockReset();
    useAuthState = {
      formData: { email: "user@example.com", password: "secret" },
      loading: false,
      error: null,
      guestLoading: false,
      guestError: null,
      onSubmit: onSubmitMock,
      onGuestSignIn: onGuestSignInMock,
      onInputChange: onInputChangeMock,
    };
  });

  it("submits through the form path", () => {
    render(<Login />);

    const submit = screen.getByRole("button", { name: "Ingresar" });
    const form = submit.closest("form");
    expect(submit).toHaveAttribute("type", "submit");
    expect(form).not.toBeNull();

    fireEvent.submit(form as HTMLFormElement);

    expect(onSubmitMock).toHaveBeenCalledTimes(1);
  });

  it("renders the loading and error states from useAuth", () => {
    useAuthState = {
      formData: { email: "user@example.com", password: "secret" },
      loading: true,
      error: "Credenciales incorrectas. Por favor, intentá de nuevo.",
      guestLoading: false,
      guestError: null,
      onSubmit: onSubmitMock,
      onGuestSignIn: onGuestSignInMock,
      onInputChange: onInputChangeMock,
    };

    render(<Login />);

    expect(screen.getByRole("button", { name: "Ingresando..." })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(/credenciales incorrectas/i);
  });

  it("renders an operable guest action outside the credential submit path", () => {
    useAuthState = {
      formData: { email: "", password: "" },
      loading: false,
      error: null,
      guestLoading: false,
      guestError: null,
      onSubmit: onSubmitMock,
      onGuestSignIn: onGuestSignInMock,
      onInputChange: onInputChangeMock,
    };

    render(<Login />);

    const guestButton = screen.getByRole("button", { name: /continuar como invitado/i });
    expect(guestButton).toHaveAttribute("type", "button");

    fireEvent.click(guestButton);

    expect(onGuestSignInMock).toHaveBeenCalledTimes(1);
    expect(onSubmitMock).not.toHaveBeenCalled();
  });

  it("renders guest loading and error states", () => {
    useAuthState = {
      formData: { email: "user@example.com", password: "secret" },
      loading: false,
      error: null,
      guestLoading: true,
      guestError: "No pudimos iniciar el acceso invitado. Por favor, intentá de nuevo.",
      onSubmit: onSubmitMock,
      onGuestSignIn: onGuestSignInMock,
      onInputChange: onInputChangeMock,
    };

    render(<Login />);

    expect(screen.getByRole("button", { name: "Ingresando como invitado..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ingresar" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(/acceso invitado/i);
  });

  it("associates the credential labels and offers autofill", () => {
    render(<Login />);

    const email = screen.getByLabelText("Email");
    const password = screen.getByLabelText("Password");

    expect(email).toHaveAttribute("type", "email");
    expect(email).toHaveAttribute("autocomplete", "email");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveAttribute("autocomplete", "current-password");
  });

  it("keeps the inputs and actions at the minimum touch size", () => {
    render(<Login />);

    expect(screen.getByLabelText("Email").className).toContain("min-h-11");
    expect(screen.getByLabelText("Password").className).toContain("min-h-11");
    expect(screen.getByRole("button", { name: "Ingresar" }).className).toContain("min-h-11");
    expect(
      screen.getByRole("button", { name: /continuar como invitado/i }).className,
    ).toContain("min-h-11");
  });
  it("identifies the product in the heading", () => {
    render(<Login />);

    expect(screen.getByRole("heading", { level: 1, name: "Extensión UAI" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it("dresses the actions with the brand tokens and ranks them", () => {
    render(<Login />);

    const submit = screen.getByRole("button", { name: "Ingresar" });
    const guest = screen.getByRole("button", { name: "Continuar como invitado" });

    expect(submit.className).toContain("bg-[var(--color-brand)]");
    expect(guest.className).not.toContain("bg-[var(--color-brand)]");
    expect(guest.className).toContain("border-[color:var(--color-border)]");
    expect(`${submit.className} ${guest.className}`).not.toContain("indigo");
  });

  it("announces that the guest access is read only", () => {
    render(<Login />);

    const guest = screen.getByRole("button", { name: "Continuar como invitado" });
    const noteId = guest.getAttribute("aria-describedby");

    expect(noteId).toBeTruthy();
    expect(document.getElementById(noteId as string)).toHaveTextContent(/solo lectura/i);
  });

  it("reserves the feedback space so the form never jumps", () => {
    const { container } = render(<Login />);

    const slot = container.querySelector(".min-h-14");

    expect(slot).not.toBeNull();
    expect(slot).toBeEmptyDOMElement();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders both sign-in failures through the same feedback slot", () => {
    useAuthState = {
      ...useAuthState,
      error: "Credenciales incorrectas. Por favor, intentá de nuevo.",
    };

    const { container: credentialRender } = render(<Login />);
    const credentialAlert = screen.getByRole("alert");

    expect(credentialAlert.className).toContain("text-[color:var(--color-danger)]");
    expect(credentialAlert.parentElement).toBe(credentialRender.querySelector(".min-h-14"));

    const credentialClassName = credentialAlert.className;
    cleanup();

    useAuthState = {
      ...useAuthState,
      error: null,
      guestError: "No pudimos iniciar el acceso invitado. Por favor, intentá de nuevo.",
    };

    render(<Login />);
    const guestAlert = screen.getByRole("alert");

    expect(guestAlert).toHaveTextContent(/acceso invitado/i);
    expect(guestAlert.className).toBe(credentialClassName);
  });
});
