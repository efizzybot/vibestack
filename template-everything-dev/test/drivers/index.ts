import { PGlite } from "@electric-sql/pglite";
import { Effect, Layer } from "effect";
import { effectDriver } from "vibestack/testing";
import type { Options } from "../../gen/index.conformance.ts";
import type { Counter, Event } from "../../gen/index.ts";
import * as machine from "../../gen/index.ts";
import { CounterMachine, CounterService } from "../../src/service.ts";

const refused = () => Effect.succeed("refused" as const);

const CounterTest = Layer.effect(
  CounterService,
  Effect.gen(function* () {
    const db = yield* Effect.acquireRelease(
      Effect.sync(() => new PGlite(":memory:")),
      (db) => Effect.promise(() => db.close().catch(() => undefined)),
    );
    yield* Effect.promise(() =>
      db.exec("CREATE TABLE IF NOT EXISTS counter (key TEXT PRIMARY KEY, state JSONB)"),
    );
    return new CounterMachine(db);
  }),
);

export const driver = effectDriver<Event, Counter | null, CounterService, unknown>(CounterTest, {
  reset: () =>
    Effect.gen(function* () {
      const counter = yield* CounterService;
      return yield* counter.resetStorage;
    }),
  dispatch: (_key, event) =>
    Effect.gen(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch(event).pipe(Effect.map(() => "accepted" as const));
    }).pipe(Effect.catch(() => refused())),
  receive: (_key, raw) =>
    Effect.gen(function* () {
      const event = machine.parseEvent(raw);
      if (event === undefined) return yield* refused();
      const counter = yield* CounterService;
      return yield* counter.dispatch(event).pipe(Effect.map(() => "accepted" as const));
    }).pipe(Effect.catch(() => refused())),
  observe: (_key) =>
    Effect.gen(function* () {
      const counter = yield* CounterService;
      return yield* counter.status.pipe(Effect.map(({ count }) => ({ count }) as Counter));
    }),
});

export const options: Options<Counter | null> = { keys: ["counter"], view: (c) => c };
