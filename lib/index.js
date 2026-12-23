import { ArkUsageService } from "./service.js";

export const name = "dsh-arkcodingplan-usage";
export const inject = [];

const STATUS_PATH = "/arkcodingplan-usage/api/status";
const REFRESH_PATH = "/arkcodingplan-usage/api/refresh";

export function apply(ctx) {
    const service = new ArkUsageService();
    // Resolve a first snapshot in the background so the Web UI does not wait
    // for the first Ark CLI invocation after a page load.
    void service.refresh("startup");

    if (typeof ctx.inject !== "function") {
        console.warn("[dsh-arkcodingplan-usage] ctx.inject unavailable; Web UI disabled");
        return undefined;
    }
    ctx.inject(["webServer"], (httpCtx) => {
        const webServer = httpCtx.get("webServer");
        if (!webServer) {
            console.warn("[dsh-arkcodingplan-usage] webServer unavailable; Web UI disabled");
            return;
        }
        // Both routes require an authenticated DSH browser session.
        webServer.register({
            kind: "exact",
            path: STATUS_PATH,
            auth: "required",
            handler: (req, res) => {
                void handleStatus(req, res, service, false);
            },
        });
        webServer.register({
            kind: "exact",
            path: REFRESH_PATH,
            auth: "required",
            handler: (req, res) => {
                void handleStatus(req, res, service, true);
            },
        });
        console.log("[dsh-arkcodingplan-usage] Ark Coding Plan usage indicator available on the Web UI");
    });
    return () => {
        service.latest = null;
    };
}

async function handleStatus(req, res, service, force) {
    const method = String(req.method ?? "GET").toUpperCase();
    if (force && method !== "POST" && method !== "GET") {
        sendJson(res, 405, { error: "method not allowed" });
        return;
    }
    try {
        const snapshot = await service.snapshot({ force });
        sendJson(res, 200, snapshot);
    }
    catch (error) {
        sendJson(res, 500, {
            fetchedAt: null,
            error: error instanceof Error ? error.message : String(error),
            periods: [],
        });
    }
}

function sendJson(res, status, body) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
}
