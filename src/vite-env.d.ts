/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  /** `api` reads the directory from the backend; anything else keeps Firebase. */
  readonly VITE_DIRECTORY_SOURCE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
