# dsh-cert-mcp

**一个只读 MCP 端点：把 DSH 插件的认证等级、快照日期与五维证据交给 agent。**

[简体中文](README.md) · [English](README.en.md) · [安装](#快速上手) · [配置](#配置) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-cert-mcp?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-cert-mcp) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-cert-mcp/smoke.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-cert-mcp/actions/workflows/smoke.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-cert-mcp?metric=downloads&lang=zh)](https://dshfind.com/zh/plugins/PerryLink/dsh-cert-mcp?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-cert-mcp)

> 维护状态：本仓库已于 2026-10-31 起进入冻结状态（参考集成），保留只读快照与既有兼容入口。

## 简介

`dsh-cert-mcp` 是面向 DeepSeek Harness 与任意 stdio MCP 客户端的零依赖只读服务器：通过 `get_certification`、`list_certified` 与 `certification_spec` 三件只读工具暴露 `dsh-plugin-attestation` 注册表的等级、快照日期与五维证据，内置离线快照，无需凭据、不写文件也不执行外部代码。

## 快速上手

1. 作为 DSH 插件安装，或直接以 stdio MCP 服务器运行：

```sh
dsh plugin --profile web add dsh-cert-mcp
```

2. 在任意支持 stdio 的 MCP 客户端注册（或在 DSH 中通过 [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel) 接入）：

```sh
npx dsh-cert-mcp
```

3. 通过 stdio 验证 `initialize` 与 `tools/list`：

```sh
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | node src/index.js
```

## 核心能力

- **三件幂等只读工具**：全部声明 MCP 只读注解（`readOnlyHint: true`、`destructiveHint: false`、`idempotentHint: true`、`openWorldHint: false`）。
- **双入口共享内核**：独立 stdio 进程（`src/index.js`）与 DSH bundle 插件（`src/plugin.js`）复用同一份 `handleRequest` 核心，互不隐式拉起对方。
- **内嵌快照 + 温和刷新**：每次调用在 5 分钟窗口内直接复用内存快照；超时（10 秒）或离线时自动回退随包内嵌的 `data/attestations.json`。

## 工作原理

![dsh-cert-mcp 双入口共享 handleRequest 与内嵌快照的数据流图](docs/assets/dsh-cert-mcp-flow-v5-light.svg)

无论是 MCP stdio 进程还是 DSH Cordis 插件（`inject = ['tools']`），请求均进入 `handleRequest`，经 `loadRegistry` 读取内嵌或刷新后的注册表快照并返回结构化认证记录。

## 命令、工具与界面

| 入口 | 类型 | 说明 |
| :--- | :--- | :--- |
| `get_certification` | 只读工具 | 按 `owner` 与 `repo`（大小写不敏感）返回认证等级、快照日期、五维证据与否决信息 |
| `list_certified` | 只读工具 | 返回注册表条目清单、总数、规范版本与覆盖度说明 |
| `certification_spec` | 只读工具 | 返回规范 v1 全文（A–E 五维定义、等级刻度与证据纪律） |
| `dsh-cert-mcp` | CLI / MCP stdio | 独立换行分隔 JSON-RPC stdio 服务端入口 |

## 配置

完整接入说明见 [docs/configuration.md](docs/configuration.md)。本包不声明插件级配置键、无需 API 密钥，加载期不联网。

## 安全边界、权限与已知限制

- **纯只读零凭据**：不写本地文件、不执行被查插件代码、不需要任何密钥。
- **语义边界**：查不到记录不代表插件“不合格”（注册表为自愿加入子集），A 级也不构成安全背书。
- **硬依赖 `tools`**：若 DSH profile 未提供 `tools` 服务，Cordis 会将该行保持在 `PENDING` 状态而不会静默丢工具。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · 零运行时依赖 · 最近核验 `dsh-v0.4.0-alpha.1`（2026-12-24）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**10,514**（2026-09-19 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-09-19:2026-12-21/dsh-cert-mcp)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 在 Claude Code / Claude Desktop 或 `dsh-mcp-panel` 中将 `npx dsh-cert-mcp` 配置为只读 MCP 服务器，即可在安装前自动查询插件认证档案。

## FAQ

- **装成 DSH bundle 后还会额外起一个 stdio 子进程吗？** 不会，bundle 半边直接把三件工具注册到 `ctx.tools`，不启动独立进程。
- **离线环境下能用吗？** 可以，联网失败或超时（10 秒）时自动回退至包内 `data/attestations.json`。
- **仓库冻结后还能安装使用吗？** 可以，既有版本与只读快照保持可用。

## 生态与互操作

`dsh-cert-mcp` 属于 PerryLink DSH 插件家族，可配合 `dsh-mcp-panel` 与 `dsh-clinic` 在安装前查询认证快照；全家族 99 款插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

许可证：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-cert-mcp) · [Gitee](https://gitee.com/perrylink/dsh-cert-mcp) · [npm](https://www.npmjs.com/package/dsh-cert-mcp)
<!-- /automd:footer -->
