import test from "node:test";
import assert from "node:assert/strict";
import { normalizeUsage } from "../lib/normalize.js";

const sample = {
    viewer: {
        profile: "coding-plan_cn-beijing_personal",
        region: "cn-beijing",
    },
    items: [
        {
            product: "coding-plan",
            edition: "personal",
            subscribed: true,
            periods: [
                { label: "session", percent: 22.040166499999998, reset_at: "2026-12-21T15:00:47+08:00" },
                { label: "weekly", percent: 2.9386888666666664, reset_at: "2026-12-28T00:00:00+08:00" },
                { label: "monthly", percent: 1.4693444333333332, reset_at: "2027-01-21T23:59:59+08:00" },
            ],
            updated_at: 1797820054,
        },
    ],
};

test("normalizeUsage converts used percent into remaining percent", () => {
    const snapshot = normalizeUsage(sample);
    assert.equal(snapshot.product, "coding-plan");
    assert.equal(snapshot.edition, "personal");
    assert.equal(snapshot.profile, "coding-plan_cn-beijing_personal");
    assert.equal(snapshot.updatedAt, 1797820054 * 1000);
    assert.deepEqual(snapshot.periods.map((period) => period.key), ["5h", "week", "month"]);
    const session = snapshot.periods[0];
    assert.equal(session.label, "session");
    assert.ok(Math.abs(session.usedPercent - 22.040166499999998) < 1e-9);
    assert.ok(Math.abs(session.remainingPercent - 77.9598335) < 1e-6);
    assert.equal(session.resetAt, "2026-12-21T15:00:47+08:00");
    const week = snapshot.periods[1];
    assert.ok(Math.abs(week.remainingPercent - 97.06131113333333) < 1e-6);
});

test("normalizeUsage clamps remaining at zero when usage exceeds 100%", () => {
    const payload = {
        items: [{ product: "coding-plan", subscribed: true, periods: [{ label: "session", percent: 130, reset_at: "2026-12-21T15:00:47+08:00" }] }],
    };
    const snapshot = normalizeUsage(payload);
    assert.equal(snapshot.periods[0].usedPercent, 130);
    assert.equal(snapshot.periods[0].remainingPercent, 0);
});

test("normalizeUsage rejects a payload without items", () => {
    assert.throws(() => normalizeUsage({}), /items/);
});

test("normalizeUsage reports an unsubscribed plan", () => {
    const payload = { items: [{ product: "coding-plan", subscribed: false, periods: [] }] };
    assert.throws(() => normalizeUsage(payload), /未订阅 Coding Plan/);
});

test("normalizeUsage rejects a subscribed plan without periods", () => {
    const payload = { items: [{ product: "coding-plan", subscribed: true, periods: [] }] };
    assert.throws(() => normalizeUsage(payload), /额度窗口/);
});
