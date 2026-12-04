# my-vibestack-app

An everything-dev plugin whose business core is a vibestack spec: stories and
rules in `spec/index.md`, a generated, simulated and proved machine in `gen/`,
and the plugin (`src/`) doing what a model cannot — storage, the typed API
surface, composition.

## Commands

```
pnpm gen        regenerate gen/ from the spec (never edit gen/)
pnpm check      prove the spec, typecheck, run tests and conformance drivers
pnpm test       the plugin's own behavior suite
pnpm build      build the plugin bundle (every-plugin)
pnpm studio     read and edit the spec in Vibestack Studio
```

The spec is the contract: change a rule in `spec/index.md`, run `pnpm check`,
and the lockfile records what moved for review (`pnpm accept` with sign-off).
The plugin's routes dispatch through the generated machine
(`enabled` guard → `step` transition), so the API can only do what the rules
allow; refusals become typed `BAD_REQUEST` errors. Persisted state rehydrates
through `parseState`, which refuses invariant-breaking state.

## Composing into an everything-dev runtime

The built plugin composes into an everything-dev runtime like any plugin:

```json
"counter": Plugin("counter").path("plugins/counter", {
  "secrets": ["COUNTER_DATABASE_URL"],
  "ui": { "name": "counter-ui", "path": "plugins/counter/ui" }
})
```

`COUNTER_DATABASE_URL` defaults to `:memory:`; point it at a directory path to
persist across restarts.

## The UI

`ui/` is the plugin's authored UI surface — a route rendering the counter over
the typed API client (`context.apiClient.counter`), styled with semantic
tokens. Two things happen at adoption, when the plugin composes into an
everything-dev runtime:

- Add the UI dependencies to the plugin workspace (react, react-dom,
  `@tanstack/react-query`, `@tanstack/react-router`, tailwind). Keep them out
  of the pre-adoption manifest: vibestack emits a React face into `gen/` when
  a project declares react, and this target's shell is server-authoritative.
- The everything-dev toolchain generates the Federation stubs (`ui/*.gen.*`)
  and mounts the route with the sidebar entry its `nav` declares — `bos dev` /
  `bos build`, no manual wiring.


