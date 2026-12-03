import { ORPCError } from "@orpc/server";
import { PGlite } from "@electric-sql/pglite";
import { Effect, Layer } from "effect";
import { createPlugin } from "every-plugin";
import { z } from "zod";
import { contract } from "./contract";
import { CounterMachine, CounterService } from "./service";

export default createPlugin({
  secrets: z.object({
    COUNTER_DATABASE_URL: z
      .string()
      .default(":memory:")
      .describe("PGlite data directory (or :memory:) holding the counter state."),
  }),

  contract,

  initialize: (config) =>
    Effect.gen(function* () {
      const db = yield* Effect.acquireRelease(
        Effect.sync(() => new PGlite(config.secrets.COUNTER_DATABASE_URL)),
        (db) => Effect.promise(() => db.close().catch(() => undefined)),
      );
      yield* Effect.promise(() =>
        db.exec("CREATE TABLE IF NOT EXISTS counter (key TEXT PRIMARY KEY, state JSONB)"),
      );
      return Layer.succeed(CounterService, new CounterMachine(db));
    }),

  createRouter: (builder) => ({
    status: builder.status.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.status;
    }),

    increment: builder.increment.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch({ type: "increment" });
    }),

    decrement: builder.decrement.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch({ type: "decrement" });
    }),

    reset: builder.reset.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch({ type: "reset" });
    }),
  }),
});
