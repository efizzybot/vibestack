import { createPluginRuntime } from "every-plugin";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import Plugin from "../src/index.ts";

describe.sequential("Counter plugin", () => {
  const runtime = createPluginRuntime({ registry: { counter: { module: Plugin } } });
  let loaded: Awaited<ReturnType<typeof runtime.usePlugin<"counter">>>;

  beforeAll(async () => {
    loaded = await runtime.usePlugin("counter", {
      secrets: { COUNTER_DATABASE_URL: ":memory:" },
    });
  });

  afterAll(async () => {
    await runtime.shutdown();
  });

  function client() {
    return loaded.createClient();
  }

  it("moves the count through the rules", async () => {
    expect(await client().status()).toEqual({ count: 0 });
    expect(await client().increment()).toEqual({ count: 1 });
    expect(await client().increment()).toEqual({ count: 2 });
    expect(await client().decrement()).toEqual({ count: 1 });
    expect(await client().reset()).toEqual({ count: 0 });
  });

  it("refuses what the rules refuse", async () => {
    await expect(client().decrement()).rejects.toThrow("Refused by the rules: decrement");
    await expect(client().reset()).rejects.toThrow("Refused by the rules: reset");
    expect(await client().increment()).toEqual({ count: 1 });
  });
});
