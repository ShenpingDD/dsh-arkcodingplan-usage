import test from "node:test";
import assert from "node:assert/strict";
import { apply } from "../lib/index.js";

const originalArkCliBin = process.env.ARKCLI_BIN;
process.env.ARKCLI_BIN = "/usr/bin/false";

test.after(() => {
    if (originalArkCliBin === undefined)
        delete process.env.ARKCLI_BIN;
    else
        process.env.ARKCLI_BIN = originalArkCliBin;
});

function activate() {
    const routes = new Map();
    const effects = [];
    const server = {
        register(route) {
            routes.set(route.path, route);
            return () => {
                routes.delete(route.path);
            };
        },
    };
    const ctx = {
        inject(deps, callback) {
            callback({
                get(name) {
                    return name === "webServer" ? server : undefined;
                },
                effect(execute) {
                    effects.push(execute());
                },
            });
        },
    };
    const disposePlugin = apply(ctx);
    return {
        routes,
        stop() {
            disposePlugin?.();
            for (const dispose of effects.splice(0).reverse())
                dispose();
        },
    };
}

function call(route, method) {
    return new Promise((resolve, reject) => {
        const headers = {};
        let body = "";
        const res = {
            statusCode: 0,
            setHeader(name, value) {
                headers[name] = value;
            },
            end(chunk) {
                body += chunk ?? "";
                resolve({ status: this.statusCode, headers, body });
            },
        };
        try {
            route.handler({ method }, res);
        }
        catch (error) {
            reject(error);
        }
    });
}

test("status and refresh routes require auth and use JSON/no-store responses", async () => {
    const activation = activate();
    try {
        const status = activation.routes.get("/arkcodingplan-usage/api/status");
        const refresh = activation.routes.get("/arkcodingplan-usage/api/refresh");
        assert.equal(status.auth, "required");
        assert.equal(refresh.auth, "required");
        assert.equal(status.kind, "exact");

        const statusResponse = await call(status, "GET");
        assert.equal(statusResponse.status, 200);
        assert.match(statusResponse.headers["Content-Type"], /^application\/json/);
        assert.equal(statusResponse.headers["Cache-Control"], "no-store");
        const snapshot = JSON.parse(statusResponse.body);
        assert.ok(["startup", "poll"].includes(snapshot.reason));
        assert.ok(Array.isArray(snapshot.periods));

        const refreshResponse = await call(refresh, "POST");
        assert.equal(refreshResponse.status, 200);
        assert.equal(JSON.parse(refreshResponse.body).reason, "manual");
    }
    finally {
        activation.stop();
    }
});

test("only GET is accepted on status and only POST is accepted on refresh", async () => {
    const activation = activate();
    try {
        const status = activation.routes.get("/arkcodingplan-usage/api/status");
        const refresh = activation.routes.get("/arkcodingplan-usage/api/refresh");
        for (const [route, method] of [
            [status, "POST"],
            [status, "DELETE"],
            [refresh, "GET"],
            [refresh, "PUT"],
        ]) {
            const response = await call(route, method);
            assert.equal(response.status, 405);
            assert.deepEqual(JSON.parse(response.body), { error: "method not allowed" });
        }
    }
    finally {
        activation.stop();
    }
});
