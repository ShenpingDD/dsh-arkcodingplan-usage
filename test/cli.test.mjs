import test from "node:test";
import assert from "node:assert/strict";
import { buildArkUsageInvocation, queryArkUsage, resolveArkCli } from "../lib/cli.js";
import { normalizeUsage } from "../lib/normalize.js";

const skipLive = process.env.DSH_ARKCODING_LIVE_TESTS === "0" && "live Ark CLI tests disabled";

test("resolves the installed Ark CLI", { skip: skipLive }, () => {
    const resolved = resolveArkCli();
    assert.ok(resolved, "Ark CLI should be resolvable from the node installation directory or PATH");
    const invocation = buildArkUsageInvocation();
    assert.ok(invocation.args.includes("usage"));
    assert.ok(invocation.args.includes("coding-plan"));
});

test("arkcli usage plan returns live Coding Plan windows", { skip: skipLive }, async () => {
    const payload = await queryArkUsage();
    assert.equal(Array.isArray(payload.items), true);
    const snapshot = normalizeUsage(payload);
    assert.equal(snapshot.product, "coding-plan");
    assert.deepEqual(snapshot.periods.map((period) => period.key), ["5h", "week", "month"]);
    for (const period of snapshot.periods) {
        assert.equal(typeof period.remainingPercent, "number");
        assert.ok(period.remainingPercent >= 0 && period.remainingPercent <= 100);
        // Ark CLI omits reset_at for a window without an active reset; normalizeUsage returns null then.
        assert.ok(period.resetAt === null || (typeof period.resetAt === "string" && Number.isFinite(Date.parse(period.resetAt))));
    }
});
