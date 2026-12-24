import test from "node:test";
import assert from "node:assert/strict";
import { ArkUsageService } from "../lib/service.js";

const skipLive = process.env.DSH_ARKCODING_LIVE_TESTS === "0" && "live Ark CLI tests disabled";

test("service caches the snapshot and a forced refresh queries the CLI again", { skip: skipLive }, async () => {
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

test("concurrent snapshot calls share one CLI invocation", { skip: skipLive }, async () => {
    const service = new ArkUsageService({ ttlMs: 60_000 });
    const [a, b] = await Promise.all([service.snapshot(), service.snapshot()]);
    assert.equal(a.fetchedAt, b.fetchedAt);
    assert.equal(a.error, null);
});

test("a synchronously unavailable CLI is retried once it becomes available", async () => {
    let calls = 0;
    const service = new ArkUsageService({
        ttlMs: 60_000,
        now: () => 1_000,
        query: () => {
            calls += 1;
            if (calls === 1) throw new Error("未找到 Ark CLI（arkcli）");
            return Promise.resolve({
                items: [{
                    product: "coding-plan",
                    subscribed: true,
                    periods: [{ label: "session", percent: 10 }],
                }],
            });
        },
    });

    const failed = await service.snapshot();
    assert.equal(failed.error, "未找到 Ark CLI（arkcli）");
    assert.equal(failed.periods.length, 0);

    const recovered = await service.snapshot();
    assert.equal(recovered.error, null);
    assert.equal(recovered.periods[0].remainingPercent, 90);
    assert.equal(calls, 2);
});
