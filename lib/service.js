import { queryArkUsage } from "./cli.js";
import { normalizeUsage } from "./normalize.js";

export const DEFAULT_TTL_MS = 30_000;

/**
 * Keeps the last successful Coding Plan snapshot in memory. Polling requests
 * reuse it for TTL_MS; a manual refresh or an expired snapshot runs the Ark
 * CLI again. Concurrent callers share one in-flight CLI invocation.
 */
export class ArkUsageService {
    constructor(options = {}) {
        this.query = options.query ?? queryArkUsage;
        this.now = options.now ?? (() => Date.now());
        this.ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
        this.latest = null;
        this.fetchedAt = 0;
        this.inFlight = null;
        this.phase = "init";
    }

    async snapshot(options = {}) {
        const force = options.force === true;
        if (!force && this.latest && this.now() - this.fetchedAt < this.ttlMs) {
            return { ...this.latest, phase: "ready", cached: true };
        }
        return this.refresh(force ? "manual" : "poll");
    }

    refresh(reason = "manual") {
        if (this.inFlight)
            return this.inFlight;
        this.inFlight = (async () => {
            try {
                const payload = await this.query();
                const normalized = normalizeUsage(payload);
                const at = this.now();
                this.fetchedAt = at;
                this.latest = { fetchedAt: at, error: null, stale: false, reason, ...normalized };
                this.phase = "ready";
                return { ...this.latest, phase: "ready", cached: false };
            }
            catch (error) {
                this.phase = "ready";
                const message = error instanceof Error ? error.message : String(error);
                if (this.latest) {
                    return { ...this.latest, error: message, stale: true, reason, phase: "ready", cached: false };
                }
                return { fetchedAt: null, error: message, stale: false, reason, periods: [], phase: "ready", cached: false };
            }
            finally {
                this.inFlight = null;
            }
        })();
        return this.inFlight;
    }
}
