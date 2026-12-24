import test from "node:test";
import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildArkUsageInvocation, queryArkUsage } from "../lib/cli.js";

test("ARKCLI_BIN is authoritative and builds the fixed usage command", () => {
    const env = { ARKCLI_BIN: "/opt/tools/arkcli" };
    const invocation = buildArkUsageInvocation(env, "/usr/bin/node");
    assert.deepEqual(invocation, {
        command: "/opt/tools/arkcli",
        args: ["usage", "plan", "--product", "coding-plan", "--format", "json"],
        display: "/opt/tools/arkcli",
    });
});

test("a Windows .cmd Ark CLI is launched through ComSpec", () => {
    const env = {
        ARKCLI_BIN: "C:\\Tools\\arkcli.cmd",
        ComSpec: "C:\\Windows\\System32\\cmd.exe",
    };
    const invocation = buildArkUsageInvocation(env, "C:\\Program Files\\nodejs\\node.exe");
    assert.equal(invocation.command, env.ComSpec);
    assert.deepEqual(invocation.args.slice(0, 3), ["/d", "/s", "/c"]);
    assert.match(invocation.args[3], /arkcli\.cmd.*usage.*plan.*coding-plan.*json/);
    assert.equal(invocation.display, env.ARKCLI_BIN);
});

const isPosix = process.platform !== "win32";
let script;
let tempDir;

test.before(() => {
    if (!isPosix)
        return;
    tempDir = mkdtempSync(join(tmpdir(), "dsh-arkcodingplan-usage-"));
    script = join(tempDir, "fake-arkcli");
    writeFileSync(script, [
        `#!${process.execPath}`,
        "const mode = process.env.ARKCLI_FAKE_MODE;",
        "if (mode === 'json-error') {",
        "    console.log(JSON.stringify({ ok: false, error: { message: 'not logged in' } }));",
        "} else if (mode === 'success') {",
        "    console.log('talking to the control plane');",
        "    console.log(JSON.stringify({ ok: true, items: [{ product: 'coding-plan' }] }));",
        "} else if (mode === 'stderr') {",
        "    console.error('boom from the CLI');",
        "    process.exit(2);",
        "} else {",
        "    console.log('this is not JSON');",
        "}",
        "",
    ].join("\n"));
    chmodSync(script, 0o755);
});

test.after(() => {
    if (tempDir)
        rmSync(tempDir, { recursive: true, force: true });
});

function fakeEnv(mode) {
    return { ...process.env, ARKCLI_BIN: script, ARKCLI_FAKE_MODE: mode };
}

test("queryArkUsage surfaces an Ark CLI JSON error message", { skip: !isPosix && "POSIX shell script fixture" }, async () => {
    await assert.rejects(queryArkUsage({ env: fakeEnv("json-error") }), /not logged in/);
});

test("queryArkUsage parses JSON after leading log lines", { skip: !isPosix && "POSIX shell script fixture" }, async () => {
    const payload = await queryArkUsage({ env: fakeEnv("success") });
    assert.equal(payload.ok, true);
    assert.equal(payload.items[0].product, "coding-plan");
});

test("queryArkUsage surfaces stderr when the CLI exits non-zero", { skip: !isPosix && "POSIX shell script fixture" }, async () => {
    await assert.rejects(queryArkUsage({ env: fakeEnv("stderr") }), /boom from the CLI/);
});

test("queryArkUsage rejects output that contains no JSON", { skip: !isPosix && "POSIX shell script fixture" }, async () => {
    await assert.rejects(queryArkUsage({ env: fakeEnv("garbage") }), /无法解析/);
});
