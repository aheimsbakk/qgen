---
topic: "OpenCode config keys and the agent permissions list"
importance: medium
category: decision
tags: [opencode-config, agents, permissions, rules, documentation]
created: 2026-11-29T15:00:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

`opencode.json` uses the current key set from `https://opencode.ai/config.json`:
`update` with `disable` / `notify` / `auto`, `snapshots`, and MCP servers under
`mcp.servers` where a stopped server carries `disabled: true`. The older
`autoupdate`, `snapshot`, top-level MCP entries, and `tools` are marked
deprecated in that schema.

Agent files in `.opencode/agents/` carry a `permissions` list instead of the old
`tools` map. Each entry names an `action`, a `resource`, and an `effect` of
`allow` or `deny`. The action names changed too: `task` is now `subagent` and
`bash` is now `shell`. A deny-all baseline with one allow entry is written as
`{action: "*", resource: "*", effect: "deny"}` first, then the allow.

Rule 28 in `.opencode/RULES.md` separates the documents: `README.md` carries
what the product does and how to use it, `CONTRIBUTING.md` carries setup, build,
test, script, and contribution notes. Rule 24 now points script documentation at
`CONTRIBUTING.md`. This repository has no `CONTRIBUTING.md` yet, so its
`README.md` still holds the development sections that rule 28 assigns elsewhere.
