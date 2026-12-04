# my-vibestack-app

An everything-dev app whose business core is a vibestack spec: stories and
rules in `spec/counter/index.md`, a generated, simulated and proved machine
in `plugins/counter/gen/`, and the plugin (`plugins/counter/src/`) doing what
a model cannot — storage, the typed API surface, composition. `bos.app.ts`
declares the runtime; `plugins/counter/ui/` renders it.

## Commands

```
pnpm check      prove the spec, typecheck, run tests and conformance drivers
pnpm dev        boot the runtime (host, auth, API, the counter plugin, UI)
                use `pnpm dev -- --ssr` for SSR (builds the plugin's node
                container, which the host's SSR compose waits for)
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

`bos.app.ts` names the base runtime to extend, the platform release pin, the
app's account and domain, and the counter plugin with its UI mount. Set
`account`, `domain` and `extends` to your own runtime before publishing
(the placeholders boot locally fine). Dev secrets live in `.env`
(`BETTER_AUTH_SECRET`, `AUTH_ALLOW_PGLITE_DEFAULT`, `COUNTER_DATABASE_URL`).

## The UI

`plugins/counter/ui/` is the plugin's authored UI surface — a route rendering
the counter over the typed API client (`context.apiClient.counter`), styled
with semantic tokens. Its dependencies (react, react-dom,
`@tanstack/react-query`, tailwind, the shared i18n singletons) are declared
in the plugin manifest — the build resolves shared dependencies from the
resolving workspace and fails loudly when one is missing. The generated
React face that vibestack emits into `gen/` is excluded from the plugin's
tsconfig: this shell is server-authoritative, and the face is never imported.
Boot with `--ssr` so the plugin builds its node container (`dist/ssr`),
which the host's SSR compose waits for.
