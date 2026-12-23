import test from "node:test";
import assert from "node:assert/strict";
import { ArkUsageService } from "../lib/service.js";

test("service caches the snapshot and a forced refresh queries the CLI again", async () => {
    const service = new ArkUsageService({ ttlMs: 60_000 });
    const first = await service.snapshot();
    assert.equal(first.error, null);
    assert.equal(first.cached, false);
    assert.deepEqual(first.periods.map((period) => period.key), ["5h", "week", "month"]);

    const second = await service.snapshot();
    assert.equal(second.cached, true);
    assert.equal(second.fetchedAt, first.fetchedAt);

    const forced = await service.snapshot({ force: true });
    assert.equal(forced.cached, false);
    assert.ok(forced.fetchedAt >= first.fetchedAt);
    assert.deepEqual(forced.periods.map((period) => period.key), ["5h", "week", "month"]);
});

test("concurrent snapshot calls share one CLI invocation", async () => {
    const service = new ArkUsageService({ ttlMs: 60_000 });
    const [a, b] = await Promise.all([service.snapshot(), service.snapshot()]);
    assert.equal(a.fetchedAt, b.fetchedAt);
    assert.equal(a.error, null);
});
