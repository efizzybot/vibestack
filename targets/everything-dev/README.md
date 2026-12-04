# my-vibestack-app

An everything-dev app whose business core is a vibestack spec: stories and
rules in `spec/counter/index.md`, a generated, simulated and proved machine
in `plugins/counter/gen/`, and the plugin (`plugins/counter/src/`) doing what
a model cannot — storage, the typed API surface, composition. `bos.app.ts`
declares the runtime; `ui/` inside the plugin renders it.

## Commands

```
pnpm check      prove the spec, typecheck, run tests and conformance drivers
pnpm dev        boot the runtime (host, auth, API, the counter plugin, UI)
pnpm build      build everything the deploy needs (bos build)
pnpm deploy     deploy the app (bos deploy)
pnpm gen        regenerate gen/ from the spec (never edit gen/)
pnpm studio     read and edit the spec in Vibestack Studio
```

The spec is the contract: change a rule in `spec/counter/index.md`, run
`pnpm check`, and the lockfile records what moved for review (`pnpm accept`
with sign-off). The plugin's routes dispatch through the generated machine
(`enabled` guard → `step` transition), so the API can only do what the rules
allow; refusals become typed `BAD_REQUEST` errors. Persisted state rehydrates
through `parseState`, which refuses invariant-breaking state.

## Composition

`bos.app.ts` names the base runtime to extend, the app's account and domain,
and the counter plugin with its UI mount. Set `account`, `domain` and
`extends` to your own runtime before publishing.

## The UI

`plugins/counter/ui/` is the plugin's authored UI surface — a route rendering
the counter over the typed API client (`context.apiClient.counter`), styled
with semantic tokens. Two things happen when the plugin's UI deps are added
to the plugin workspace (react, react-dom, `@tanstack/react-query`,
`@tanstack/react-router`, tailwind — keep them out of the pre-adoption
manifest: vibestack emits a React face into `gen/` when a project declares
react, and this shell is server-authoritative):

- the everything-dev toolchain generates the Federation stubs (`ui/*.gen.*`)
- `bos dev` / `bos build` mount the route with the sidebar entry its `nav`
  declares
