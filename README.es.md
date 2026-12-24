# dsh-cert-mcp

**Un punto de enlace MCP de solo lectura que entrega a un agente las calificaciones de certificación de plugins de DeepSeek Harness, fechas de instantánea y evidencia en cinco dimensiones.**

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-cert-mcp?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-cert-mcp) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-cert-mcp/smoke.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-cert-mcp/actions/workflows/smoke.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-cert-mcp?metric=downloads&lang=zh)](https://dshfind.com/zh/plugins/PerryLink/dsh-cert-mcp?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-cert-mcp)

> Estado de mantenimiento: congelado desde 2026-10-31 como integración de referencia; la instantánea integrada y los puntos de enlace de solo lectura siguen disponibles.

## Descripción general

`dsh-cert-mcp` es un servidor MCP y paquete de plugin DSH sin dependencias y de solo lectura que expone el registro `dsh-plugin-attestation` mediante tres herramientas (`get_certification`, `list_certified`, `certification_spec`). Incluye una instantánea integrada, se comunica por JSON-RPC stdio delimitado por saltos de línea, no escribe archivos, no ejecuta código de terceros y no requiere credenciales.

## Inicio rápido

1. Instálalo como paquete de perfil DSH o ejecútalo directamente como servidor MCP stdio:

```sh
dsh plugin --profile web add dsh-cert-mcp
```

2. Regístralo en cualquier cliente MCP stdio (o añádelo con [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)):

```sh
npx dsh-cert-mcp
```

3. Verifica `initialize` por stdio:

```sh
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | node src/index.js
```

## Capacidades principales

- **Tres herramientas idempotentes de solo lectura**: anotadas con `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true` y `openWorldHint: false`.
- **Dos superficies, un mismo núcleo**: tanto el servidor stdio independiente (`src/index.js`) como el paquete DSH (`src/plugin.js`) invocan el mismo motor `handleRequest` sin lanzarse entre sí.
- **Instantánea integrada con actualización suave**: reutiliza la instantánea en caché dentro de una ventana de 5 minutos y recurre limpiamente a `data/attestations.json` incluido si no hay red o tras un tiempo límite de 10 segundos.

## Cómo funciona

![dsh-cert-mcp architecture sharing handleRequest and embedded snapshot](docs/assets/dsh-cert-mcp-flow-v5-light.svg)

Las solicitudes provenientes de JSON-RPC stdio o de Cordis `ctx.tools` (`inject = ['tools']`) pasan por `handleRequest` y `loadRegistry` para devolver registros estructurados de atestación desde la instantánea integrada o actualizada.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| :--- | :--- | :--- |
| `get_certification` | Herramienta de solo lectura | Consulta `owner` / `repo` (sin distinción de mayúsculas) para obtener calificación, fecha de instantánea, evidencia en cinco dimensiones y banderas de veto |
| `list_certified` | Herramienta de solo lectura | Devuelve todas las entradas del registro, recuento, versión de especificación y notas de cobertura |
| `certification_spec` | Herramienta de solo lectura | Devuelve la especificación completa v1 (dimensiones A–E, escala de calificaciones y reglas de evidencia) |
| `dsh-cert-mcp` | CLI / MCP stdio | Binario independiente del servidor JSON-RPC stdio delimitado por saltos de línea |

## Configuración

Consulta [docs/configuration.md](docs/configuration.md) para fragmentos de clientes MCP. Este paquete no declara claves de configuración de plugin, no requiere credenciales y no realiza peticiones de red al cargar.

## Límites de seguridad, permisos y limitaciones conocidas

- **Estrictamente de solo lectura y sin credenciales**: no escribe archivos, no ejecuta plugins inspeccionados y no requiere tokens de API.
- **Límite de interpretación**: la ausencia de una entrada no implica que un plugin sea inseguro (el registro es voluntario), y una calificación A es un registro de evidencia, no una garantía de seguridad.
- **Dependencia estricta de `tools`**: los perfiles sin `tools` dejan la fila del paquete en `PENDING` de forma visible en lugar de omitir herramientas en silencio.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Cero dependencias de ejecución · Última verificación en `dsh-v0.4.0-alpha.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **10,514** (2026-09-19 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-09-19:2026-12-21/dsh-cert-mcp); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Registra `npx dsh-cert-mcp` en Claude Code, Claude Desktop o `dsh-mcp-panel` para permitir que los agentes inspeccionen instantáneas de certificación antes de instalar plugins.

## FAQ

- **¿Instalar el paquete DSH lanza un servidor stdio separado?** No; el paquete registra las tres herramientas directamente en `ctx.tools`.
- **¿Funciona sin conexión?** Sí; cualquier error de red o tiempo límite de 10 segundos recurre a `data/attestations.json` incluido.
- **¿Sigue siendo utilizable mientras está congelado?** Sí; las versiones existentes y las instantáneas integradas siguen funcionando.

## Ecosistema e interoperabilidad

`dsh-cert-mcp` forma parte de la familia de plugins PerryLink DSH y se combina con `dsh-mcp-panel` y `dsh-clinic`. Consulta [docs/family.md](docs/family.md) para el catálogo completo de 99 plugins.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licencia: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-cert-mcp) · [Gitee](https://gitee.com/perrylink/dsh-cert-mcp) · [npm](https://www.npmjs.com/package/dsh-cert-mcp)
<!-- /automd:footer -->
