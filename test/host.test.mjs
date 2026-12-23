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

function makeServer(routes) {
    return {
        register(route) {
            if (routes.has(route.path))
                throw new Error(`webserver: duplicate ${route.kind} route "${route.path}"`);
            routes.set(route.path, route);
            return () => {
                routes.delete(route.path);
            };
        },
    };
}

function activate(webServer) {
    const effects = [];
    const ctx = {
        inject(deps, callback) {
            assert.deepEqual(deps, ["webServer"]);
            callback({
                get(name) {
                    return name === "webServer" ? webServer : undefined;
                },
                effect(execute) {
                    effects.push(execute());
                },
            });
        },
    };
    const disposePlugin = apply(ctx);
    return {
        stop() {
            disposePlugin?.();
            for (const dispose of effects.splice(0).reverse())
                dispose();
        },
    };
}

test("apply removes both routes when its activation is disposed", () => {
    const routes = new Map();
    const server = makeServer(routes);
    const activation = activate(server);
    assert.deepEqual([...routes.keys()].sort(), [
        "/arkcodingplan-usage/api/refresh",
        "/arkcodingplan-usage/api/status",
    ]);
    activation.stop();
    assert.equal(routes.size, 0);
});

test("a later activation can register the routes after the first was disposed", () => {
    const routes = new Map();
    const server = makeServer(routes);
    const first = activate(server);
    first.stop();
    const second = activate(server);
    assert.equal(routes.size, 2);
    second.stop();
    assert.equal(routes.size, 0);
});
