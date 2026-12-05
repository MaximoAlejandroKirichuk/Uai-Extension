import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DirectoryApiError, getDirectoryFichas } from "./directorioApi";

const fetchMock = vi.fn();

const setApiUrl = (value?: string) => {
  vi.stubEnv("VITE_API_URL", value);
};

const okJson = (body: unknown) =>
  Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve(body),
  } as Response);

describe("directorioApi", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    setApiUrl("http://localhost:3000/api/");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("requests the category without auth headers when the base URL includes /api", async () => {
    fetchMock.mockResolvedValue(okJson([]));

    await expect(getDirectoryFichas("incubadoras")).resolves.toEqual([]);

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3000/api/directorio/incubadoras", {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty("Authorization");
  });

  it("requests the category when the base URL is the backend root", async () => {
    setApiUrl("http://localhost:3000");
    fetchMock.mockResolvedValue(okJson([]));

    await getDirectoryFichas("capitalVentures");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:3000/api/directorio/capitalVentures");
  });

  it("splits the Firebase id out of the record, keeping every other field", async () => {
    fetchMock.mockResolvedValue(
      okJson([
        {
          _id: "--OtM1v768d2Nj_Dwg1LM",
          nombre: "ACDICAR",
          categoria: "incubadoras",
          redes: { linkedin: "https://example.com" },
        },
      ])
    );

    await expect(getDirectoryFichas("incubadoras")).resolves.toEqual([
      {
        id: "--OtM1v768d2Nj_Dwg1LM",
        datos: {
          nombre: "ACDICAR",
          categoria: "incubadoras",
          redes: { linkedin: "https://example.com" },
        },
      },
    ]);
  });

  it("encodes the category in the path", async () => {
    fetchMock.mockResolvedValue(okJson([]));

    await getDirectoryFichas("categoria invalida");

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:3000/api/directorio/categoria%20invalida"
    );
  });

  it("maps an unknown category to a 404 error", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 } as Response);

    await expect(getDirectoryFichas("inexistente")).rejects.toMatchObject({ status: 404 });
  });

  it("maps non-OK responses to a DirectoryApiError", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 } as Response);

    await expect(getDirectoryFichas("incubadoras")).rejects.toBeInstanceOf(DirectoryApiError);
  });

  it("fails before calling fetch when VITE_API_URL is missing", async () => {
    setApiUrl(undefined);

    await expect(getDirectoryFichas("incubadoras")).rejects.toThrow(/VITE_API_URL/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
