import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Home } from "./Home";

const { useAppSelectorMock } = vi.hoisted(() => ({
  useAppSelectorMock: vi.fn(),
}));

const signOutSessionMock = vi.fn();

afterEach(cleanup);

vi.mock("../components/DashboardUniversidades/DasboardUniversidades", () => ({
  DashboardUniversidades: ({ canWrite }: { canWrite: boolean }) => (
    <div>Panel de universidades {canWrite ? "writable" : "readonly"}</div>
  ),
}));

vi.mock("../components/ButtonAdd/ButtonAdd", () => ({
  ButtonAdd: ({ canWrite }: { canWrite: boolean }) => canWrite ? <div>Agregar universidad</div> : null,
}));

vi.mock("../components/DashboardCrowfunding/DashboardCrowfunding", () => ({
  DashboardCrowfunding: () => <div>Panel de financiamiento colectivo</div>,
}));

vi.mock("../components/ButtonAddCrowfunding/ButtonAddCrowfunding", () => ({
  ButtonAddCrowfunding: ({ canWrite }: { canWrite: boolean }) =>
    canWrite ? <div>Agregar financiamiento colectivo</div> : null,
}));

vi.mock("../components/DashboardCapitalVentures/DashboardCapitalVentures", () => ({
  DashboardCapitalVentures: () => <div>Panel de capital de riesgo</div>,
}));

vi.mock("../components/ButtonAddCV/ButtonAddCapitalVenture", () => ({
  ButtonAddCapitalVentures: ({ canWrite }: { canWrite: boolean }) =>
    canWrite ? <div>Agregar capital de riesgo</div> : null,
}));

vi.mock("../components/DashboardPlataformas/DashboardPlataformas", () => ({
  DashboardPlataformas: () => <div>Panel de plataformas</div>,
}));

vi.mock("../components/ButtonAddPlataformas/ButtonAddPlataformas", () => ({
  ButtonAddPlataformas: ({ canWrite }: { canWrite: boolean }) =>
    canWrite ? <div>Agregar plataforma</div> : null,
}));

vi.mock("../components/DashboardOrganismosEstados/DasboardOrganismosEstados", () => ({
  DashboardOrganismos: () => <div>Panel de organismos estatales</div>,
}));

vi.mock("../components/ButtonAddOrganismos/ButtonAddOrganismos", () => ({
  ButtonAddOrganismoEstado: ({ canWrite }: { canWrite: boolean }) =>
    canWrite ? <div>Agregar organismo estatal</div> : null,
}));

vi.mock("../components/DashboardIncubadoras/DashboardIncubadoras", () => ({
  DashboardIncubadoras: () => <div>Panel de incubadoras</div>,
}));

vi.mock("../components/DashboardEventos/DashboardEventos", () => ({
  DashboardEventos: () => <div>Panel de eventos module</div>,
}));

vi.mock("../../hooks/hooks", () => ({
  useAppSelector: (selector: unknown) => useAppSelectorMock(selector),
}));

vi.mock("../../hooks/useSignOut", () => ({
  useSignOut: () => ({ signOutSession: signOutSessionMock, pending: false, error: null }),
}));

const renderHomeAt = (path: string) => {
  const router = createMemoryRouter(
    [
      { path: "/", element: <div>Pantalla de ingreso</div> },
      { path: "/Home", element: <Home /> },
      { path: "/Home/:moduleSlug", element: <Home /> },
    ],
    { initialEntries: [path] }
  );

  render(<RouterProvider router={router} />);

  return router;
};

describe("Home", () => {
  afterEach(() => {
    useAppSelectorMock.mockReset();
    signOutSessionMock.mockReset();
  });

  beforeEach(() => {
    useAppSelectorMock.mockReturnValue({
      emailUser: "staff@uai.edu.ar",
      token: "token",
      localId: "uid",
      readonly: false,
      canWrite: true,
      isAnonymous: false,
    });
  });

  it("renders the Spanish portal shell and navigation", () => {
    renderHomeAt("/Home/universidades");

    expect(screen.getByRole("heading", { name: /portal interno institucional/i })).toBeInTheDocument();
    expect(screen.getByText(/seleccione un módulo/i)).toBeInTheDocument();
    expect(screen.getByText(/^Portal interno$/i)).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /módulos internos/i })).toBeInTheDocument();
    expect(screen.queryByText(/^Módulo$/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /eventos/i })).toBeInTheDocument();
    expect(screen.queryByText(/panel de eventos module/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Internal portal/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Select a module/i)).not.toBeInTheDocument();
  });

  it("names the open session and offers to close it from the header", () => {
    renderHomeAt("/Home/universidades");

    expect(screen.getByText("staff@uai.edu.ar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cerrar sesión/i })).toBeInTheDocument();
    expect(screen.queryByText(/extensión uai/i)).not.toBeInTheDocument();
  });

  it("opens the module addressed by the URL on a direct entry", () => {
    renderHomeAt("/Home/eventos");

    expect(screen.getByText("Panel de eventos module")).toBeInTheDocument();
    expect(screen.queryByText(/panel de universidades/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /eventos/i })).toHaveAttribute("aria-current", "page");
  });

  it("redirects the bare portal path to the first module without stacking history", async () => {
    const router = renderHomeAt("/Home");

    await waitFor(() => expect(router.state.location.pathname).toBe("/Home/universidades"));
    expect(router.state.historyAction).toBe("REPLACE");
    expect(screen.getByText(/panel de universidades/i)).toBeInTheDocument();
  });

  it("redirects an unknown module slug to the first module without stacking history", async () => {
    const router = renderHomeAt("/Home/modulo-inexistente");

    await waitFor(() => expect(router.state.location.pathname).toBe("/Home/universidades"));
    expect(router.state.historyAction).toBe("REPLACE");
    expect(screen.getByText(/panel de universidades/i)).toBeInTheDocument();
  });

  it("switches modules through the URL and honours the browser history", async () => {
    const user = userEvent.setup();
    const router = renderHomeAt("/Home/universidades");

    await user.click(screen.getByRole("link", { name: /financiamiento colectivo/i }));

    expect(await screen.findByText("Panel de financiamiento colectivo")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/Home/financiamiento-colectivo");
    expect(screen.queryByText(/panel de universidades/i)).not.toBeInTheDocument();

    await router.navigate(-1);

    expect(await screen.findByText(/panel de universidades/i)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/Home/universidades");

    await router.navigate(1);

    expect(await screen.findByText("Panel de financiamiento colectivo")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/Home/financiamiento-colectivo");
  });

  it("passes read-only capability so write affordances are unavailable while data modules render", () => {
    useAppSelectorMock.mockReturnValue({
      emailUser: "ciiti-test@uai.edu.ar",
      token: "token",
      localId: "uid",
      readonly: false,
      canWrite: true,
    });

    renderHomeAt("/Home/universidades");

    expect(screen.getByText(/panel de universidades readonly/i)).toBeInTheDocument();
    expect(screen.queryByText(/agregar universidad/i)).not.toBeInTheDocument();
    expect(screen.getByText(/^Acceso de solo lectura$/i)).toBeInTheDocument();
  });

  it("shows guest read-only context while preserving all module navigation", () => {
    useAppSelectorMock.mockReturnValue({
      emailUser: "",
      token: "guest-token",
      localId: "guest-uid",
      readonly: true,
      canWrite: false,
      isAnonymous: true,
    });

    renderHomeAt("/Home/universidades");

    expect(screen.getByRole("region", { name: /contexto de acceso de solo lectura/i })).toBeInTheDocument();
    expect(screen.getByText(/acceso invitado de solo lectura/i)).toBeInTheDocument();
    expect(screen.getByText(/panel de universidades readonly/i)).toBeInTheDocument();
    expect(screen.queryByText(/agregar universidad/i)).not.toBeInTheDocument();
    expect(screen.getByText("Invitado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /financiamiento colectivo/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /capital de riesgo/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /plataformas/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /organismos estatales/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /incubadoras/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /eventos/i })).toBeInTheDocument();
  });

  it("opens the read-only Events module without write controls", async () => {
    const user = userEvent.setup();
    renderHomeAt("/Home/universidades");

    await user.click(screen.getByRole("link", { name: /eventos/i }));

    expect(await screen.findByText("Panel de eventos module")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /create|edit|delete|approve/i })).not.toBeInTheDocument();
  });
});
