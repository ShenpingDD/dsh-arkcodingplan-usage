import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join } from "node:path";

const RUN_JS = ["node_modules", "@volcengine", "ark-cli", "scripts", "run.js"];
const CMD_CANDIDATES = ["arkcli.cmd", "arkcli.bat", "arkcli.exe", "arkcli"];

function candidateRoots(env, execPath) {
    const roots = [dirname(execPath)];
    if (env.APPDATA)
        roots.push(join(env.APPDATA, "npm"));
    if (env.npm_config_prefix)
        roots.push(env.npm_config_prefix);
    if (env.NPM_CONFIG_PREFIX)
        roots.push(env.NPM_CONFIG_PREFIX);
    // Apps launched from the macOS desktop often inherit a minimal PATH that
    // does not include the npm global bin directories.
    if (process.platform === "darwin") {
        roots.push("/opt/homebrew/bin", "/usr/local/bin", join(homedir(), ".npm-global", "bin"), join(homedir(), ".local", "bin"));
    }
    const pathValue = env.PATH ?? env.Path ?? "";
    for (const entry of pathValue.split(delimiter)) {
        if (entry)
            roots.push(entry);
    }
    return [...new Set(roots)];
}

/**
 * Locate the Ark CLI installed by npm. The npm global prefix on this machine is
 * the same directory as the node binary that runs DSH, so the package entry
 * under that directory is checked first. An explicit ARKCLI_BIN wins.
 */
export function resolveArkCli(env = process.env, execPath = process.execPath) {
    if (env.ARKCLI_BIN) {
        const explicit = env.ARKCLI_BIN;
        if (/\.(cmd|bat)$/i.test(explicit))
            return { kind: "cmd", path: explicit };
        return { kind: "bin", path: explicit };
    }
    const roots = candidateRoots(env, execPath);
    for (const root of roots) {
        const runJs = join(root, ...RUN_JS);
        if (existsSync(runJs))
            return { kind: "node-script", runJs, root };
    }
    for (const root of roots) {
        for (const name of CMD_CANDIDATES) {
            const candidate = join(root, name);
            if (!existsSync(candidate))
                continue;
            if (/\.(cmd|bat)$/i.test(name))
                return { kind: "cmd", path: candidate };
            return { kind: "bin", path: candidate };
        }
    }
    return undefined;
}

export function buildArkUsageInvocation(env = process.env, execPath = process.execPath) {
    const resolved = resolveArkCli(env, execPath);
    if (!resolved)
        throw new Error("未找到 Ark CLI（arkcli）。请运行 npm install -g @volcengine/ark-cli@latest 安装。");
    const cliArgs = ["usage", "plan", "--product", "coding-plan", "--format", "json"];
    if (resolved.kind === "node-script") {
        return {
            command: execPath,
            args: [resolved.runJs, ...cliArgs],
            display: resolved.runJs,
        };
    }
    if (resolved.kind === "cmd") {
        const shell = env.ComSpec || env.COMSPEC || "cmd.exe";
        const line = `""${resolved.path}" ${cliArgs.join(" ")}"`;
        return {
            command: shell,
            args: ["/d", "/s", "/c", line],
            display: resolved.path,
        };
    }
    return { command: resolved.path, args: cliArgs, display: resolved.path };
}

function parseJson(text) {
    const trimmed = String(text ?? "").trim();
    if (!trimmed)
        return undefined;
    try {
        return JSON.parse(trimmed);
    }
    catch {
        const first = trimmed.indexOf("{");
        const last = trimmed.lastIndexOf("}");
        if (first >= 0 && last > first) {
            try {
                return JSON.parse(trimmed.slice(first, last + 1));
            }
            catch {
                return undefined;
            }
        }
        return undefined;
    }
}

function cliErrorText(error, stderr, stdout) {
    const fromStderr = String(stderr ?? "").trim();
    if (fromStderr)
        return fromStderr.split(/\r?\n/).slice(-6).join(" ");
    const fromStdout = String(stdout ?? "").trim();
    if (fromStdout)
        return fromStdout.slice(0, 400);
    return error instanceof Error ? error.message : String(error);
}

/**
 * Run `arkcli usage plan --product coding-plan --format json` and return the
 * parsed payload. Ark CLI prints a JSON error document with `ok: false` when
 * the user is not logged in; that message is surfaced as an Error.
 */
export function queryArkUsage(options = {}) {
    const env = options.env ?? process.env;
    const execPath = options.execPath ?? process.execPath;
    const timeoutMs = options.timeoutMs ?? 20_000;
    const invocation = buildArkUsageInvocation(env, execPath);
    return new Promise((resolve, reject) => {
        execFile(invocation.command, invocation.args, {
            env,
            timeout: timeoutMs,
            windowsHide: true,
            maxBuffer: 4 * 1024 * 1024,
        }, (error, stdout, stderr) => {
            const parsed = parseJson(stdout) ?? parseJson(stderr);
            if (parsed && parsed.ok === false) {
                const message = parsed.error && typeof parsed.error.message === "string"
                    ? parsed.error.message
                    : "arkcli usage plan failed";
                reject(new Error(message));
                return;
            }
            if (error) {
                reject(new Error(cliErrorText(error, stderr, stdout)));
                return;
            }
            if (parsed === undefined) {
                reject(new Error("arkcli usage plan 返回了无法解析的输出"));
                return;
            }
            resolve(parsed);
        });
    });
}
