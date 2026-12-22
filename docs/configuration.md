# dsh-cert-mcp 配置参考

`dsh-cert-mcp` 不声明插件级 Schemastery `Config`，无需凭据，加载期不发起网络请求。

## DSH Bundle 挂载

安装 `dsh-cert-mcp` 后，`cordis.patch.yml` 自动插入 `id: cert-mcp` 行，并通过硬依赖 `inject = ['tools']` 将三件只读工具（`get_certification`、`list_certified`、`certification_spec`）注册到宿主工具面。

## MCP Stdio 客户端配置

```json
{
  "mcpServers": {
    "dsh-cert": {
      "command": "npx",
      "args": ["dsh-cert-mcp"]
    }
  }
}
```
