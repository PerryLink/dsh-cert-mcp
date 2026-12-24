# Changelog

## [0.2.17] - 2026-11-22

### Changed

- Sync server.json version with the package version.

## [0.2.13] - 2026-11-05

### Changed

- **Host 0.2.2 line support.** devDependencies move from 0.2.1-rc.2 to 0.2.2-rc.1, cordis to 4.1.0 / include 1.1.0 / loader 1.1.0, and schemastery to ~3.19.0 so a single copy resolves against `@deepseek-ai/dsh-llm` 0.2.2. `engines.dsh` appends `>=0.2.2-0 <0.3.0` (append-only) and `engines.node` becomes `^22.19.0 || >=24.9.0`.

### Fixed

- Add `@deepseek-ai/dsh-package-manifest`: `@deepseek-ai/dsh-llm` 0.2.2's published types import it but its manifest does not declare it.

## [0.2.10] - 2026-10-21

### Fixed

- The published README named the wrong host version. It said `dsh-v0.2.1-alpha.1` and listed a six-clause
  `engines.dsh` alternation; the package pins `0.2.1-rc.2` and declares one range, `>=0.2.1-0 <0.3.0`.
  Every language carried the same stale table. Verified rather than re-worded: `tsc -p tsconfig.check.json`
  exits 0 and the 5-test suite passes against the installed 0.2.1-rc.2 host packages.
- `docs/` is in `files`, so `docs/assets/dsh-cert-mcp-flow.svg` - which every README embeds by relative path -
  is actually in the tarball. On 0.2.9 it was a broken image on the npm page.
- Removed "official" from the sentence about the DeepSeek Harness repository: that is a claim about a third
  party, not something this repository can verify.

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.27] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.26] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.25] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.24] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.2.23] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.22] - 2026-12-15

### Changed

- Certification registry snapshot 2026-12-15 (auto-review 0.15.13, Scorecard 5.0), five-language README sync (version, examples, snapshot dates, notes), and regenerated hero/flow assets.
- Current version and initialize example moved to 0.2.22; server.json version synced for the MCP Registry.

## [0.2.21] - 2026-12-15

### Fixed

- Certification registry snapshot 2026-12-14 (score 5.0), README/hero/flow sync, and audit fixes; peer ranges and docs aligned.

### Fixed

- Docs: the five READMEs now state the current version (`0.2.20`) and the initialize example reply shows `serverInfo.version` 0.2.20 instead of the stale 0.2.15; the Chinese and English version lines said 0.2.16 and the Spanish, Portuguese and Hindi READMEs carried no version line at all.

## [0.2.20] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.19] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.18] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.16] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.15] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.14] - 2026-11-18

### Fixed

- `release.yml` could never publish to the MCP Registry on a manual dispatch. `publish` carried
  `if: startsWith(github.ref, 'refs/tags/v')`, and a dispatch run's ref is `refs/heads/main`, so `publish`
  was skipped - and `mcp-registry` needs it. The run still reported **success**. Observed 2026-10-20:
  two dispatches, both green, both skipping the only job that publishes.
- The registry publish no longer shares a job with the GitHub Release. On 2026-10-18 npm accepted 0.2.9 at
  08:29:33Z, `Create GitHub Release` failed, and because a failed `needs` skips its dependants,
  `mcp-registry` was skipped: red on the Release step, grey on the registry, and the two surfaces diverged
  for a week.
- `scripts/check-registry-drift.mjs`: the daily cron now passes `--require-published`, so a registry that
  has lost the entry reports drift instead of `in sync`; and an unknown flag is an error rather than being
  silently ignored.

### Added

- `registry-drift.yml` — a daily three-way comparison of package.json, server.json, npm and the registry.
  A post-publish assertion cannot catch this class of failure, because in this class nothing publishes.
- `scripts/check-registry-drift.mjs`, dependency-free, usable from any package directory.

### Changed

- README: the compatibility table now states what `package.json` actually declares. It named
  `0.2.1-alpha.1` and a six-clause `engines.dsh` alternation; the package pins `0.2.1-rc.2` and declares a
  single range, `>=0.2.1-0 <0.3.0`. Both halves of the sentence were re-verified against the installed host
  packages: `typecheck` exits 0 and the 5-test suite passes.
- `docs/` is now in `files`, so the diagram the README embeds is actually in the tarball.

## [0.2.9] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the test run; `screenshots.json` is an object array and `capture.json` records the command.

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
