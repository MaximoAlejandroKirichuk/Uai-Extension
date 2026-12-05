import { resolveApiBaseUrl } from "./baseUrl";

export class DirectoryApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "DirectoryApiError";
  }
}

/**
 * One directory record as the API serves it.
 *
 * The MongoDB import preserved the Firebase keys, so `_id` carries the same id
 * the Realtime Database records had. `categoria` is added by the backend. Every
 * other field belongs to the category's own ficha, so the shape stays open here
 * and each dashboard reads it through its own entity.
 */
export interface DirectoryApiRecord {
  _id: string;
  [field: string]: unknown;
}

/**
 * A record split the way the Realtime Database served it: the id apart from the
 * values, so both sources feed the same mapping in `useDirectoryList`.
 */
export interface DirectoryFicha {
  id: string;
  datos: Record<string, unknown>;
}

const readJson = async <T>(path: string): Promise<T> => {
  const baseUrl = resolveApiBaseUrl();

  if (!baseUrl) {
    throw new DirectoryApiError("VITE_API_URL is not configured.");
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (response.status === 404) {
    throw new DirectoryApiError("Directory category not found.", 404);
  }

  if (!response.ok) {
    throw new DirectoryApiError("Directory API request failed.", response.status);
  }

  return response.json() as Promise<T>;
};

const splitId = ({ _id, ...datos }: DirectoryApiRecord): DirectoryFicha => ({
  id: _id,
  datos,
});

/**
 * Lists one category of the directory. The category names are the same ones the
 * Realtime Database used as paths, so the call sites pass the value unchanged.
 */
export const getDirectoryFichas = async (categoria: string): Promise<DirectoryFicha[]> => {
  const records = await readJson<DirectoryApiRecord[]>(
    `/api/directorio/${encodeURIComponent(categoria)}`
  );

  return records.map(splitId);
};
