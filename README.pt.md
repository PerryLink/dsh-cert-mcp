# dsh-cert-mcp

**Um endpoint MCP somente leitura que entrega ao agente as notas de certificação de plugins do DeepSeek Harness, datas de snapshot e evidências em cinco dimensões.**

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-cert-mcp?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-cert-mcp) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-cert-mcp/smoke.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-cert-mcp/actions/workflows/smoke.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-cert-mcp?metric=downloads&lang=zh)](https://dshfind.com/zh/plugins/PerryLink/dsh-cert-mcp?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-cert-mcp)

> Status de manutenção: congelado desde 2026-10-31 como integração de referência; o snapshot embutido e os endpoints somente leitura continuam disponíveis.

## Visão geral

`dsh-cert-mcp` é um servidor MCP e pacote de plugin DSH sem dependências e somente leitura que expõe o registro `dsh-plugin-attestation` por meio de três ferramentas (`get_certification`, `list_certified`, `certification_spec`). Traz um snapshot embutido, comunica-se via JSON-RPC stdio delimitado por quebras de linha, não grava arquivos, não executa código de terceiros e não requer credenciais.

## Início rápido

1. Instale como pacote de perfil DSH ou execute diretamente como servidor MCP stdio:

```sh
dsh plugin --profile web add dsh-cert-mcp
```

2. Registre em qualquer cliente MCP stdio (ou adicione via [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)):

```sh
npx dsh-cert-mcp
```

3. Verifique `initialize` via stdio:

```sh
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | node src/index.js
```

## Principais recursos

- **Três ferramentas idempotentes somente leitura**: anotadas com `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true` e `openWorldHint: false`.
- **Duas superfícies, um núcleo**: tanto o servidor stdio independente (`src/index.js`) quanto o pacote DSH (`src/plugin.js`) chamam o mesmo motor `handleRequest` sem iniciar um ao outro.
- **Snapshot embutido com atualização suave**: reutiliza o snapshot em cache por 5 minutos e recorre limpo ao `data/attestations.json` embutido em modo offline ou timeout de 10 segundos.

## Como funciona

![dsh-cert-mcp architecture sharing handleRequest and embedded snapshot](docs/assets/dsh-cert-mcp-flow-v5-light.svg)

Requisições de JSON-RPC stdio ou de Cordis `ctx.tools` (`inject = ['tools']`) passam por `handleRequest` e `loadRegistry` para servir registros estruturados de atestação a partir do snapshot embutido ou atualizado.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| :--- | :--- | :--- |
| `get_certification` | Ferramenta somente leitura | Consulta `owner` / `repo` (sem distinção de maiúsculas) para obter nota, data do snapshot, evidências em cinco dimensões e sinalizadores de veto |
| `list_certified` | Ferramenta somente leitura | Retorna todas as entradas do registro, contagem, versão da especificação e notas de cobertura |
| `certification_spec` | Ferramenta somente leitura | Retorna a especificação completa v1 (dimensões A–E, escala de notas e regras de evidência) |
| `dsh-cert-mcp` | CLI / MCP stdio | Binário independente de servidor JSON-RPC stdio delimitado por quebras de linha |

## Configuração

Consulte [docs/configuration.md](docs/configuration.md) para trechos de clientes MCP. Este pacote não declara chaves de configuração de plugin, não exige credenciais e não faz requisições de rede ao carregar.

## Limites de segurança, permissões e limitações conhecidas

- **Estritamente somente leitura e sem credenciais**: não grava arquivos, não executa plugins inspecionados e não exige tokens de API.
- **Limite de interpretação**: entradas ausentes não significam que um plugin seja inseguro (o registro é opcional), e nota A é um registro de evidências, não uma garantia de segurança.
- **Dependência rígida de `tools`**: perfis sem `tools` mantêm a linha do pacote em `PENDING` de forma visível em vez de descartar ferramentas silenciosamente.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Zero dependências de execução · Última verificação em `dsh-v0.4.0-alpha.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **10,514** (2026-09-19 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-09-19:2026-12-21/dsh-cert-mcp); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Registre `npx dsh-cert-mcp` no Claude Code, Claude Desktop ou `dsh-mcp-panel` para permitir que agentes inspecionem snapshots de certificação antes de instalar plugins.

## FAQ

- **Instalar o pacote DSH inicia um servidor stdio separado?** Não; o pacote registra as três ferramentas diretamente em `ctx.tools`.
- **Funciona offline?** Sim; qualquer erro de rede ou timeout de 10 segundos recorre ao `data/attestations.json` embutido.
- **Ainda pode ser usado enquanto congelado?** Sim; versões existentes e snapshots embutidos continuam funcionais.

## Ecossistema e interoperabilidade

`dsh-cert-mcp` faz parte da família de plugins PerryLink DSH e combina com `dsh-mcp-panel` e `dsh-clinic`. Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licença: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-cert-mcp) · [Gitee](https://gitee.com/perrylink/dsh-cert-mcp) · [npm](https://www.npmjs.com/package/dsh-cert-mcp)
<!-- /automd:footer -->
