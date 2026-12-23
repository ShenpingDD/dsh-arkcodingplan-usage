const PERIOD_LABELS = {
    session: "5h",
    weekly: "week",
    monthly: "month",
};

function clampPercent(value) {
    return Math.max(0, Math.min(100, value));
}

/**
 * Convert the `arkcli usage plan --product coding-plan --format json` payload
 * into the snapshot the Web UI renders. Ark CLI reports Coding Plan usage as
 * `periods[].percent` (used percentage, 0..100+), so remaining is 100 - percent.
 */
export function normalizeUsage(payload) {
    if (!payload || typeof payload !== "object" || !Array.isArray(payload.items)) {
        throw new Error("Ark CLI 返回的数据缺少 items");
    }
    const item = payload.items.find((candidate) => candidate && candidate.product === "coding-plan")
        ?? payload.items[0];
    if (!item)
        throw new Error("Ark CLI 未返回任何套餐");
    if (item.subscribed === false)
        throw new Error("当前账号未订阅 Coding Plan");
    const periods = (Array.isArray(item.periods) ? item.periods : []).map((period) => {
        const used = typeof period.percent === "number" && Number.isFinite(period.percent)
            ? Math.max(0, period.percent)
            : null;
        const remaining = used === null ? null : clampPercent(100 - used);
        return {
            label: period.label,
            key: PERIOD_LABELS[period.label] ?? period.label,
            usedPercent: used,
            remainingPercent: remaining,
            resetAt: typeof period.reset_at === "string" ? period.reset_at : null,
        };
    });
    if (periods.length === 0)
        throw new Error("Ark CLI 未返回 Coding Plan 的额度窗口");
    const viewer = payload.viewer && typeof payload.viewer === "object" ? payload.viewer : {};
    return {
        product: item.product ?? "coding-plan",
        edition: typeof item.edition === "string" ? item.edition : null,
        profile: typeof viewer.profile === "string" ? viewer.profile : null,
        region: typeof viewer.region === "string" ? viewer.region : null,
        updatedAt: typeof item.updated_at === "number" ? item.updated_at * 1000 : null,
        periods,
    };
}
