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
  "secrets": ["COUNTER_DATABASE_URL"]
})
```

`COUNTER_DATABASE_URL` defaults to `:memory:`; point it at a directory path to
persist across restarts.
