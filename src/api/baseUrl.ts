/**
 * Reads the backend base URL from the environment and normalizes it.
 *
 * `VITE_API_URL` is configured both with and without the `/api` suffix, so the
 * suffix and any trailing slashes are stripped here and every client appends
 * its own `/api/...` path. Returns `null` when the variable is missing, so each
 * client can fail with its own error type instead of a shared one.
 */
export const resolveApiBaseUrl = (): string | null => {
  const baseUrl = import.meta.env.VITE_API_URL;

  if (!baseUrl) {
    return null;
  }

  return baseUrl.replace(/\/+$/, "").replace(/\/api$/i, "");
};
