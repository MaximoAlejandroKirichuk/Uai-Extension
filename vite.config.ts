import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Agent worktrees live under `.claude/worktrees/`, inside the repository.
    // The default ignore list only covers node_modules and dist, so a run from
    // the root collected every worktree's suite as well: the file count moved
    // between runs and failures appeared that belonged to another branch. A
    // positional filter does not help, because `vitest run src` matches the
    // path `.claude/worktrees/<name>/src/...` too.
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.{idea,git,cache,output,temp}/**",
      "**/.claude/**",
    ],
  },
});
