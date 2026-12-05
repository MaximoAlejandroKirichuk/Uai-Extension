export type DirectorySource = "firebase" | "api";

/**
 * Which backend the directory lists read from.
 *
 * Defaults to `firebase`. The API already serves the directory for reading, but
 * the create and delete flows still write to the Realtime Database, so a
 * session pointed at `api` does not see what it writes: the two stores hold the
 * same records and nothing syncs them. The flag is here to exercise the API
 * path before the write routes exist, not to run the portal split across both.
 */
export const resolveDirectorySource = (): DirectorySource =>
  import.meta.env.VITE_DIRECTORY_SOURCE === "api" ? "api" : "firebase";
