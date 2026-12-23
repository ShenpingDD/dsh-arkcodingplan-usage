# Changelog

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
