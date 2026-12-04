import { App, Plugin } from "everything-dev/descriptor";

/**
 * Authored app descriptor. The published config is canonicalized to JSON
 * from this file; dev-only overrides live in bos.dev.ts (never published).
 * Set account/domain/extends to your own runtime before publishing.
 */
export default App({
  name: "my-vibestack-app",
  account: "dev.everything.near",
  domain: "localhost",
  extends: "bos://dev.everything.near/everything.dev",
  release: "2.0.0-rc.46",
  plugins: {
    counter: Plugin("counter").path("plugins/counter", {
      secrets: ["COUNTER_DATABASE_URL"],
      ui: { name: "counter-ui", path: "plugins/counter/ui" },
    }),
  },
});
