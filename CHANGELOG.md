# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.9.4] - 2026-12-02

### Fixed

- Google `5h`/`session`, `1w`/`weekly`, peak severity, and notifications now
  always use Antigravity's Gemini Models group. Claude/GPT quota remains visible
  in the popup but no longer replaces Gemini indicator values when it is more
  heavily consumed.

## [1.9.3] - 2026-11-30

### Fixed

- Antigravity's literal `5h` and `weekly` window identifiers are now mapped to
  the indicator's session and weekly sources. Previously the two buckets could
  be selected by utilization order and appear swapped in rings and bars.

## [1.9.2] - 2026-11-26

### Fixed

- Antigravity quota now comes first from its running local language server,
  using the current hub descriptor and CSRF token. This avoids sending a stale
  legacy Gemini OAuth token to the new backend and receiving HTTP 401.
- Stale `hub_*.json` descriptors are skipped automatically, and proto3's
  omitted zero `remainingFraction` is correctly displayed as exhausted quota.

## [1.9.1] - 2026-11-26

### Changed

- Google personal, free, AI Pro, and Ultra support now follows Google's June
  2026 migration from Gemini CLI to Antigravity CLI. Authentication prefers
  Antigravity's system-keyring token and quota queries prefer the new grouped
  quota-summary endpoint.
- Legacy Gemini CLI credentials and quota calls remain as compatibility
  fallbacks for Code Assist Standard and Enterprise users.

### Fixed

- Five-hour and weekly Antigravity quota buckets are selected by their actual
  window duration instead of assuming that Pro and Flash are the two windows.

## [1.9.0] - 2026-11-26

### Added

- Google Gemini CLI / Code Assist provider using Google's quota service. It
  displays per-model request quota, reset times, and AI credits when returned.
- Google credentials may come from `GEMINI_OAUTH_ACCESS_TOKEN` or Gemini CLI's
  `~/.gemini/oauth_creds.json`; the Code Assist project can be configured or
  discovered automatically.

### Documentation

- Clarified that Google AI Studio exposes usage in its dashboard but has no
  public API-key cash-balance endpoint. The extension therefore labels Code
  Assist credits as AI credits, not currency.

## [1.8.1] - 2026-09-11

### Added

- OpenCode settings now distinguish the Go subscription from the Zen
  pay-as-you-go product.

### Changed

- OpenCode Go usage is fetched directly from the official authenticated
  `GET /zen/go/v1/usage` JSON endpoint instead of preferring TokScale.
- DeepSeek's optional OpenCode source uses the same official Go endpoint.

### Fixed

- OpenCode API errors now include the server-provided reason, and stale or
  incompatible cache data no longer prevents a live query after switching
  providers.
- Selecting OpenCode Zen no longer presents Go quota as Zen usage. The UI
  explains that Zen currently has no API-key balance endpoint.

## [1.2.1] - 2026-07-17

### Added

- Kimi joins as the sixth supported vendor, with its own preferences page,
  weekly and 5-hour rolling-window usage, and an API-key setting (disabled by
  default).
- The Anthropic popup now shows model-scoped weekly windows (for example a
  Fable weekly cap) as their own usage rows, each with a bar, pace marker, and
  reset countdown. Accounts without scoped limits look exactly as before.
- Popup usage bars fill the portion that overshoots the pace marker in the pace
  colour, so a glance shows when usage is running ahead of the expected pace.

### Changed

- A model-scoped weekly window nearing or hitting its cap now escalates the
  panel colour and can trigger the usage notification, instead of only the
  overall weekly limit counting.

### Fixed

- Anthropic usage requests now send the Claude Code User-Agent and
  Content-Type, avoiding the 429 rate-limit responses the endpoint returned
  without them.
- Popup usage bars now size their fill from the allocated width, fixing bars
  that rendered far shorter than the real percentage (for example 23% showing
  as roughly 6% of the track).

## [1.2.0] - 2026-06-10

### Changed

- Vendor brand logos in the panel label, the multi-vendor popup, and the
  preferences window are replaced with a generic mark and bold text badges
  (CLD/GPT/ZAI/OPR/DSK). Providers are still identified by name. This satisfies
  the extensions.gnome.org review policy on bundling trademarked logos.
- Credential and cache files on the polling path are now read asynchronously, so
  refreshing usage no longer blocks the GNOME Shell main loop.

### Fixed

- The "show pace marker" preference now takes effect: it draws a thin marker at
  the fraction of the usage window that has elapsed. Previously the toggle did
  nothing.
- The panel and popup mark now ships as a symbolic icon and recolors with the
  theme, so it is no longer invisible in dark mode.

## [1.1.0] - 2026-06-08

### Added

- Desktop notification when a vendor's peak usage crosses a configurable
  threshold (default 90%). Opt-out, enabled by default, with an enable toggle
  and threshold control in preferences.
- The threshold notification plays the standard system notification sound
  alongside the desktop banner.

### Changed

- Notifications are now debounced per vendor: a banner fires only when the peak
  percentage changes and at least 30 minutes have passed since the last alert
  for that vendor, so a steady usage level no longer re-pings every poll. A
  fresh usage window still re-arms alerting immediately.
- An expanded vendor section in the popup now blends with the popup background
  instead of showing the default inset fill and shadow.

## [1.0.1] - 2026-06-07

### Added

- Vendor brand logos in the panel label, the multi-vendor popup, and the
  preferences window.

## [1.0.0] - 2026-06-07

### Added

- Top-panel indicator showing AI plan usage for five vendors: Anthropic,
  OpenAI, Z.AI/GLM, OpenRouter, and DeepSeek.
- Per-vendor usage fetch with OAuth token refresh and on-disk caching, falling
  back to stale cache on network failure.
- Scroll-to-cycle on the panel button to switch the active vendor among the
  enabled ones.
- Collapsible multi-vendor popup with a per-vendor boxed-list section and a
  "Refresh all" action.
- Preferences window for credentials, enabled vendors, primary vendor, refresh
  interval, bar format, and severity colors.
- Internationalization (gettext) with pt_BR, es, fr, and de catalogs.
