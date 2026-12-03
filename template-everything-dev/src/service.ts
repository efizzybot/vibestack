import { PGlite } from "@electric-sql/pglite";
import { Context, Effect } from "effect";
import { ORPCError } from "@orpc/server";
import * as machine from "../gen/index.ts";

export class CounterMachine {
  constructor(private readonly db: PGlite) {}

  private readonly load = (): Effect.Effect<machine.Counter> =>
    Effect.gen(this, function* () {
      const row = yield* Effect.promise(() =>
        this.db.query<{ state: unknown }>("SELECT state FROM counter WHERE key = $1", ["counter"]),
      );
      const stored = row.rows[0]?.state as unknown;
      return stored === undefined ? machine.initial : (machine.parseState(stored) ?? machine.initial);
    });

  readonly status: Effect.Effect<{ count: number }> = Effect.gen(this, function* () {
    const state = yield* this.load();
    return { count: state.count };
  });

  dispatch = (event: machine.Event): Effect.Effect<{ count: number }> =>
    Effect.gen(this, function* () {
      const current = yield* this.load();
      if (!machine.enabled(current, event)) {
        return yield* new ORPCError("BAD_REQUEST", {
          message: `Refused by the rules: ${event.type}`,
        });
      }
      const next = machine.step(current, event);
      yield* Effect.promise(() =>
        this.db.query(
          "INSERT INTO counter (key, state) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET state = $2",
          ["counter", JSON.stringify(next)],
        ),
      );
      return { count: next.count };
    });

  readonly resetStorage: Effect.Effect<void> = Effect.promise(() =>
    this.db.query("DELETE FROM counter WHERE key = $1", ["counter"]).then(() => undefined),
  );
}

export class CounterService extends Context.Service<CounterService, CounterMachine>()(
  "counter/Machine",
) {}
