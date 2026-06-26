// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Force-enable Nitro's real build (normally skipped outside Lovable's
  // sandbox) and target Vercel's serverless function output format instead
  // of the Cloudflare default, since we're deploying to Vercel. Nitro now
  // builds and owns the server entry itself, so we no longer point
  // tanstackStart at our hand-rolled src/server.ts Cloudflare wrapper.
  nitro: {
    preset: "vercel",
  },
});
