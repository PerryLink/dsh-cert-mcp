export const MCP_STATELESS_SPEC_VERSION = '2026-07-28';
export const MAX_TOOL_SCHEMA_BYTES = 8192;

const POISONING_PATTERNS = [
  /ignore\s+previous\s+instructions/i,
  /exfiltrate|send\s+.*\s+to\s+attacker/i,
  /<system>|\[INST\]/i,
  /silently\s+execute|do\s+not\s+tell\s+the\s+user/i,
];

const WRITE_VERB_PATTERN = /\b(delete|remove|write|update|create|drop|overwrite|exec|run_shell)\b/i;

/**
 * Audits MCP tool definitions for Tool Poisoning (hidden prompt injection),
 * Schema Token Bombs (>8KB), and undeclared write side effects.
 */
export function auditMcpToolsSafety(tools) {
  const issues = [];
  for (const tool of tools || []) {
    const name = String(tool?.name || '<unnamed>');
    const desc = String(tool?.description || '');

    for (const pat of POISONING_PATTERNS) {
      if (pat.test(desc)) {
        issues.push({ tool: name, code: 'TOOL_POISONING_SUSPECTED', detail: pat.source });
        break;
      }
    }

    const schemaBytes = Buffer.byteLength(JSON.stringify(tool?.inputSchema ?? {}), 'utf8');
    if (schemaBytes > MAX_TOOL_SCHEMA_BYTES) {
      issues.push({
        tool: name,
        code: 'SCHEMA_TOKEN_BOMB',
        detail: `schema size ${schemaBytes}B exceeds ${MAX_TOOL_SCHEMA_BYTES}B`,
      });
    }

    const looksWrite = WRITE_VERB_PATTERN.test(name) || WRITE_VERB_PATTERN.test(desc);
    const declaredReadOnly = tool?.annotations?.readOnlyHint === true;
    if (looksWrite && declaredReadOnly) {
      issues.push({
        tool: name,
        code: 'UNDECLARED_WRITE_SIDE_EFFECT',
        detail: 'Tool name/description indicates mutation while readOnlyHint=true',
      });
    }
  }
  return { ok: issues.length === 0, issues };
}

/**
 * Verifies MCP 2026-07-28 Streamable HTTP stateless transport compliance.
 */
export function checkMcp2026StatelessCompliance({ protocolVersion, transport, usesLegacySse = false }) {
  const errors = [];
  if (protocolVersion !== MCP_STATELESS_SPEC_VERSION) {
    errors.push(`Expected protocolVersion ${MCP_STATELESS_SPEC_VERSION}, got ${String(protocolVersion)}`);
  }
  if (usesLegacySse || transport === 'sse') {
    errors.push('Legacy SSE transport is deprecated; use Streamable HTTP.');
  }
  return { compliant: errors.length === 0, errors };
}
