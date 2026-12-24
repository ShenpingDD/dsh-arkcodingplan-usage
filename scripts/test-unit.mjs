import { spawnSync } from "node:child_process";

const result = spawnSync(process.execPath, ["--test", "--test-concurrency=1"], {
    stdio: "inherit",
    env: { ...process.env, DSH_ARKCODING_LIVE_TESTS: "0" },
});

process.exit(result.status ?? 1);
