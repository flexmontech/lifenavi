// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Only public connection values belong here; private credentials stay server-side.
  vite: {
    define: {
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": "\"sb_publishable_yavnkW0jnRckSR-Udfn8iA_ZmeZS1zi\"",
      "import.meta.env.VITE_SUPABASE_URL": "\"https://c--f0e5bacb-58ec-4ef4-86aa-2f91cb5738ba-prod.lovable.cloud\"",
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
