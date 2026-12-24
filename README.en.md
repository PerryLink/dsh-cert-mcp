# dsh-cert-mcp

**A read-only MCP endpoint that hands DeepSeek Harness plugin certification grades, snapshot dates, and five-dimension evidence to an agent.**

[简体中文](README.md) · [English](README.en.md) · [Quick Start](#quick-start) · [Configuration](#configuration) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-cert-mcp?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-cert-mcp) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-cert-mcp/smoke.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-cert-mcp/actions/workflows/smoke.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-cert-mcp?metric=downloads&lang=zh)](https://dshfind.com/zh/plugins/PerryLink/dsh-cert-mcp?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-cert-mcp)

> Maintenance status: frozen since 2026-10-31 as a reference integration; the embedded snapshot and read-only endpoints remain available.

## Overview

`dsh-cert-mcp` is a zero-dependency, read-only MCP server and DSH plugin bundle exposing the `dsh-plugin-attestation` registry through three tools (`get_certification`, `list_certified`, `certification_spec`). It ships an embedded snapshot, communicates over newline-delimited JSON-RPC stdio, writes no files, executes no third-party code, and requires no credentials.

## Quick Start

1. Install as a DSH profile bundle or run directly as a stdio MCP server:

```sh
dsh plugin --profile web add dsh-cert-mcp
```

2. Register with any stdio MCP client (or add via [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)):

```sh
npx dsh-cert-mcp
```

3. Verify `initialize` over stdio:

```sh
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | node src/index.js
```

## Core Capabilities

- **Three idempotent read-only tools**: Annotated with `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.
- **Two surfaces, one core**: Both the standalone stdio server (`src/index.js`) and the DSH bundle (`src/plugin.js`) call the same `handleRequest` engine without spawning each other.
- **Embedded snapshot with gentle refresh**: Reuses the cached snapshot within a 5-minute window and falls back cleanly to bundled `data/attestations.json` on offline or 10-second timeout conditions.

## How It Works

![dsh-cert-mcp architecture sharing handleRequest and embedded snapshot](docs/assets/dsh-cert-mcp-flow-v5-light.svg)

Requests from either stdio JSON-RPC or Cordis `ctx.tools` (`inject = ['tools']`) pass through `handleRequest` and `loadRegistry` to serve structured attestation records from the embedded or refreshed snapshot.

## Commands, Tools & UI

| Entry | Kind | Description |
| :--- | :--- | :--- |
| `get_certification` | Read-only tool | Look up `owner` / `repo` (case-insensitive) for grade, snapshot date, five-dimension evidence, and veto flags |
| `list_certified` | Read-only tool | Return all registry entries, count, spec version, and coverage notes |
| `certification_spec` | Read-only tool | Return full specification v1 (dimensions A–E, grading scale, and evidence rules) |
| `dsh-cert-mcp` | CLI / MCP stdio | Standalone newline-delimited JSON-RPC stdio server binary |

## Configuration

See [docs/configuration.md](docs/configuration.md) for MCP client snippets. This package declares no plugin-level configuration keys, requires no credentials, and makes no network requests at load time.

## Security Boundaries, Permissions & Known Limitations

- **Strictly read-only & credential-free**: Writes no files, executes no inspected plugins, and needs no API tokens.
- **Interpretation boundary**: Missing entries do not imply a plugin is unsafe (the registry is opt-in), and an A grade is an evidence record rather than a security guarantee.
- **Hard `tools` dependency**: Profiles without `tools` leave the bundle row `PENDING` visibly instead of silently dropping tools.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Zero runtime dependencies · Last verified on `dsh-v0.4.0-alpha.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **10,514** (2026-09-19 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-09-19:2026-12-21/dsh-cert-mcp); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Register `npx dsh-cert-mcp` in Claude Code, Claude Desktop, or `dsh-mcp-panel` to let agents inspect certification snapshots prior to plugin installation.

## FAQ

- **Does installing the DSH bundle spawn a separate stdio server?** No; the bundle registers the three tools directly on `ctx.tools`.
- **Does it work offline?** Yes; any fetch error or 10-second timeout falls back to bundled `data/attestations.json`.
- **Is it still usable while frozen?** Yes; existing versions and embedded snapshots remain functional.

## Ecosystem & Interoperability

`dsh-cert-mcp` is part of the PerryLink DSH plugin family and pairs with `dsh-mcp-panel` and `dsh-clinic`. See [docs/family.md](docs/family.md) for the full 99-plugin catalog.

## Development & License

```sh
pnpm install
pnpm run check
```

License: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-cert-mcp) · [Gitee](https://gitee.com/perrylink/dsh-cert-mcp) · [npm](https://www.npmjs.com/package/dsh-cert-mcp)
<!-- /automd:footer -->
