import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Universidad } from "../core/entities/universidad.entity";
import {
  fetchUniversidades,
  setError,
  setLoading,
} from "../store/slices/universidades/universidadesSlice";
import { useDirectoryList } from "./useDirectoryList";

const { subscribeToRealtimeList, getDirectoryFichas } = vi.hoisted(() => ({
  subscribeToRealtimeList: vi.fn(),
  getDirectoryFichas: vi.fn(),
}));

const mockDispatch = vi.fn();

vi.mock("./hooks", () => ({
  useAppDispatch: () => mockDispatch,
}));

vi.mock("../firebase/realtimeRepository", () => ({
  subscribeToRealtimeList,
}));

vi.mock("../api/directorioApi", () => ({
  getDirectoryFichas,
}));

const renderUniversidades = (
  overrides: Partial<Parameters<typeof useDirectoryList<Universidad>>[0]> = {}
) =>
  renderHook(() =>
    useDirectoryList<Universidad>({
      path: "universidades",
      action: fetchUniversidades,
      setLoadingAction: setLoading,
      setErrorAction: setError,
      errorMessage: "No se pudieron cargar las universidades.",
      ...overrides,
    })
  );

describe("useDirectoryList", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    mockDispatch.mockClear();
    subscribeToRealtimeList.mockReset();
    getDirectoryFichas.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  describe("with the default source", () => {
    it("sets loading and clears stale errors before subscribing, then dispatches transformed items", async () => {
      const unsubscribe = vi.fn();
      subscribeToRealtimeList.mockReturnValue(unsubscribe);

      const { unmount } = renderUniversidades({
        transformItems: (items) => [...items].reverse(),
      });

      await waitFor(() => expect(subscribeToRealtimeList).toHaveBeenCalled());

      expect(getDirectoryFichas).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenNthCalledWith(1, setLoading(true));
      expect(mockDispatch).toHaveBeenNthCalledWith(2, setError(null));

      const listOptions = subscribeToRealtimeList.mock.calls[0][0] as {
        onData: (items: Universidad[]) => void;
      };

      listOptions.onData([
        { id: "1", nombre: "A", descripcion: "A" },
        { id: "2", nombre: "B", descripcion: "B" },
      ]);

      expect(mockDispatch).toHaveBeenCalledWith(
        fetchUniversidades([
          { id: "2", nombre: "B", descripcion: "B" },
          { id: "1", nombre: "A", descripcion: "A" },
        ])
      );

      unmount();
      expect(unsubscribe).toHaveBeenCalledTimes(1);
    });

    it("dispatches the shared error state when the subscription fails", async () => {
      subscribeToRealtimeList.mockImplementation((options) => options.onError?.(new Error("offline")));

      renderUniversidades();

      await waitFor(() => expect(subscribeToRealtimeList).toHaveBeenCalled());

      expect(mockDispatch).toHaveBeenNthCalledWith(1, setLoading(true));
      expect(mockDispatch).toHaveBeenNthCalledWith(2, setError(null));
      expect(mockDispatch).toHaveBeenCalledWith(setLoading(false));
      expect(mockDispatch).toHaveBeenCalledWith(setError("No se pudieron cargar las universidades."));
    });
  });

  describe("with VITE_DIRECTORY_SOURCE=api", () => {
    beforeEach(() => {
      vi.stubEnv("VITE_DIRECTORY_SOURCE", "api");
    });

    it("requests the category and dispatches the records with their id merged in", async () => {
      getDirectoryFichas.mockResolvedValue([
        { id: "1", datos: { nombre: "A", descripcion: "A" } },
        { id: "2", datos: { nombre: "B", descripcion: "B" } },
      ]);

      renderUniversidades({ transformItems: (items) => [...items].reverse() });

      await waitFor(() =>
        expect(mockDispatch).toHaveBeenCalledWith(
          fetchUniversidades([
            { id: "2", nombre: "B", descripcion: "B" },
            { id: "1", nombre: "A", descripcion: "A" },
          ])
        )
      );

      expect(getDirectoryFichas).toHaveBeenCalledWith("universidades");
      expect(subscribeToRealtimeList).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenNthCalledWith(1, setLoading(true));
      expect(mockDispatch).toHaveBeenNthCalledWith(2, setError(null));
    });

    it("hands the raw values to mapItem when one is given", async () => {
      getDirectoryFichas.mockResolvedValue([
        { id: "1", datos: { nombre: "A", descripcion: "A" } },
      ]);

      renderUniversidades({
        mapItem: (value, id) => {
          const ficha = value as { nombre: string; descripcion: string };

          return { id, nombre: ficha.nombre.toLowerCase(), descripcion: ficha.descripcion };
        },
      });

      await waitFor(() =>
        expect(mockDispatch).toHaveBeenCalledWith(
          fetchUniversidades([{ id: "1", nombre: "a", descripcion: "A" }])
        )
      );
    });

    it("dispatches the shared error state when the request fails", async () => {
      getDirectoryFichas.mockRejectedValue(new Error("500"));

      renderUniversidades();

      await waitFor(() =>
        expect(mockDispatch).toHaveBeenCalledWith(
          setError("No se pudieron cargar las universidades.")
        )
      );

      expect(mockDispatch).toHaveBeenCalledWith(setLoading(false));
    });

    it("drops a response that arrives after the hook unmounted", async () => {
      let resolveFichas: (fichas: unknown[]) => void = () => undefined;
      getDirectoryFichas.mockReturnValue(
        new Promise((resolve) => {
          resolveFichas = resolve as (fichas: unknown[]) => void;
        })
      );

      const { unmount } = renderUniversidades();

      await waitFor(() => expect(getDirectoryFichas).toHaveBeenCalled());
      unmount();
      mockDispatch.mockClear();
      resolveFichas([{ id: "1", datos: { nombre: "A", descripcion: "A" } }]);

      await waitFor(() => expect(getDirectoryFichas).toHaveBeenCalledTimes(1));
      expect(mockDispatch).not.toHaveBeenCalled();
    });
  });
});
