# Changelog

## [0.1.4] - 2026-12-27

### Changed

- Declare DeepSeek Harness 0.4.0-rc.1 compatibility: widen `engines.dsh` from `>=0.3.0-rc.4 <0.4.0-0` to `>=0.3.0-rc.4 <0.5.0-0`.
- Verified against the 0.4.0-rc.1 desktop app source with no source changes needed: the host `webServer` service is still provided by `@deepseek-ai/dsh-host-webserver`, and `register({ kind: 'exact', path, auth: 'required', handler })` still returns the route disposer (collected through `ctx.effect`). On the client, `modelDirectories.directoryFor(sessionId).store` still exposes `subscribe`/`getSnapshot` with `status`/`current.provider` state, the `conversation.input.right` list slot is still declared with `order`/`id`/`label`/`inject`, and `window.__ModuleLoader__.load({ id, factory })` still accepts a bundle without `meta`.

### Tests

- `npm run test:unit`: 17 offline unit tests pass (4 live Ark CLI tests skipped).
- `npm test`: 21 tests pass, including the 4 live Ark CLI tests. The live Coding Plan test now accepts a `null` reset time, because Ark CLI omits `reset_at` for a window that has no active reset (already normalized to `resetAt: null`).

## [0.1.3] - 2026-12-26

### Changed

- Publish to npm: install with `dsh plugin --profile web add dsh-arkcodingplan-usage`. The quick start now lists the npm install command first and the README carries an npm version badge.

## [0.1.2] - 2026-12-24

### Added

- Show network failures and non-2xx responses in the indicator instead of silently keeping the last state. A transport error can be retried with the refresh button.
- Offline unit test mode: `npm run test:unit` skips the four live Ark CLI tests, and GitHub Actions runs it on Node 20 and 24.
- Unit tests for the HTTP route contract (auth and method rules) and for Ark CLI lookup/invocation behavior (including Windows `.cmd` handling and malformed output).

### Changed

- `GET /arkcodingplan-usage/api/status` only accepts GET, and `POST /arkcodingplan-usage/api/refresh` only accepts POST. Unsupported methods return 405.

### Tests

- 21 tests: 17 offline unit tests and 4 live Ark CLI tests (`npm test`).

## [0.1.1] - 2026-12-23

### Fixed

- Retry after a synchronous Ark CLI failure. If Ark CLI was unavailable when the plugin started, the settled failure promise stayed cached as the in-flight request, so later refreshes kept returning the old error. The next request now runs Ark CLI again.
- Release the host route registrations when the plugin is disposed. Hot reload no longer leaves the old `/arkcodingplan-usage/api/*` routes behind, which made the reloaded plugin fail to register with a duplicate-route error.

### Tests

- Added host lifecycle tests for route disposal and re-registration after a hot reload: 12 tests pass (`npm test`, including the live Ark CLI tests).

## [0.1.0] - 2026-12-23

### Added

- Initial release: a 70×28 quota bar at `conversation.input.right` for `arkcoding` / `arkcli-coding-plan` sessions, with a detail panel for the 5-hour, weekly and monthly windows.
- Host routes `GET /arkcodingplan-usage/api/status` and `POST /arkcodingplan-usage/api/refresh`, a 30-second in-memory cache, concurrent request sharing, and stale-snapshot fallback on read failures.
- 15-second UI polling, manual refresh, reset countdowns, and a color threshold below 50% / 20% remaining.
