# shadcn-svelte-mcp

[![latest release](https://img.shields.io/github/v/tag/Michael-Obele/shadcn-svelte-mcp?sort=semver)](https://github.com/Michael-Obele/shadcn-svelte-mcp/releases)
[![npm version](https://img.shields.io/npm/v/shadcn-svelte-mcp)](https://www.npmjs.com/package/shadcn-svelte-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[![Install MCP Server](https://cursor.com/deeplink/mcp-install-light.svg)](https://cursor.com/en-US/install-mcp?name=shadcn-svelte&config=eyJ0eXBlIjoiaHR0cCIsInVybCI6Imh0dHBzOi8vc2hhZGNuLnN2ZWx0ZS1hcHBzLm1lL21jcCJ9)

> [!IMPORTANT]
> **The hosted server goes down in a few days.** I pay for
> `https://shadcn.svelte-apps.me/mcp` out of pocket and I'm turning it off soon.
> **Switch to the npm package:** `npx -y shadcn-svelte-mcp`. It runs the same
> server on your machine, so the shutdown doesn't affect you.
> Want an HTTP endpoint instead? Deploy it yourself to Fly.io or Render.
> [❤️ Sponsor @Michael-Obele](https://github.com/sponsors/Michael-Obele) if you want to chip in. Thank you!

Real-time shadcn-svelte docs for AI editors, via [tmcp](https://tmcp.io). Scrapes shadcn-svelte.com and bits-ui.com live — no stale docs.

**npm (recommended):** `npx -y shadcn-svelte-mcp` · Hosted (shutting down soon): `https://shadcn.svelte-apps.me/mcp` · Local dev: `bun run src/stdio.ts`

## What you get

- Live shadcn-svelte + [Bits UI](https://bits-ui.com) docs (no stale bundles)
- 5 tools: list, get, search, icons, Bits UI API
- 5 guided prompts: install a component, set up theming, CLI usage, project init, and which tool to use when
- Style-scoped registry support: reads `components.json` (style, registry, aliases, icon library) automatically in local runs, so new style-specific components and exact install commands work out of the box. Package manager selects from `package.json` `packageManager`/`devEngines`, lockfile, Bun runtime fallback, or explicit `packageManager` option (including Bun)
- Lean responses by default: `shadcn-svelte-get` returns install commands, import paths, exports, dependencies, variants, sizes, usage, and composition; pass `detail: "full"` for full docs or registry source
- Intent-aware search (concept queries, categories, multi-query) with typo tolerance + install snippets per package manager, plus a cached search index for fast repeats
- 2,200+ Lucide icons with import snippets from a single compact tags asset
- 3-day compact cache (memory + disk) for fast repeats, with parallel source fetching and in-flight deduplication
- Optional: a complete [design + build skill](#skill) and [per-editor agents](#agent) on top of the server

## Connect (30 seconds)

**npm (recommended):** runs on your machine; this is the setup to use once the hosted server is off.

```json
{
  "mcpServers": {
    "shadcn-svelte": { "command": "npx", "args": ["-y", "shadcn-svelte-mcp"] }
  }
}
```

CLI (stdio):

```bash
claude mcp add shadcn-svelte -- npx -y shadcn-svelte-mcp
codex mcp add shadcn-svelte -- npx -y shadcn-svelte-mcp
```

Needs Node >= 20.9. Bun users: swap `npx` for `bunx` (or `bun x`).

**Bun note:** if you run the MCP with `bun` inside a project whose `package.json` pins a different Bun version via `packageManager`, set `BUN_DISABLE_PACKAGE_MANAGER_VERSION=1` in the MCP environment or use the Node launcher (`npx -y shadcn-svelte-mcp`). Otherwise Bun may try to download the pinned version at startup.

**Hosted (shutting down in a few days):** `https://shadcn.svelte-apps.me/mcp` still works for now, but I'm turning it off soon. If your config points here, switch to npm above.

VS Code: `MCP: Add Server` → paste the URL. Cursor / Windsurf: add an `http` server with the same URL. Zed: use `npx -y mcp-remote https://shadcn.svelte-apps.me/mcp`. Verify: `MCP: List Servers`.

```json
{
  "mcpServers": {
    "shadcn-svelte": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://shadcn.svelte-apps.me/mcp"]
    }
  }
}
```

CLIs:

```bash
claude mcp add --transport http shadcn-svelte https://shadcn.svelte-apps.me/mcp
codex mcp add shadcn-svelte --url https://shadcn.svelte-apps.me/mcp
```

<details>
<summary>Editor-specific notes</summary>

- Cursor: Settings → MCP → add a stdio server running `npx -y shadcn-svelte-mcp`.
- Windsurf: `~/.codeium/windsurf/mcp_config.json` → `mcpServers`, restart.
- Zed: Settings → Agent → add command `npx -y shadcn-svelte-mcp`.
- Gemini CLI: `~/.gemini/settings.json` → `command` / `args` with `npx -y shadcn-svelte-mcp`.

</details>

## Tools

| Tool                   | Use for                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `shadcn-svelte-get`    | Details + install snippet for a known component / block / chart / doc (`packageManager`, `style`, `detail` lean or full) |
| `shadcn-svelte-search` | Intent/keyword or multi-query search (`queries`, `category`, `type`, `style`) when you don't know the exact name |
| `shadcn-svelte-list`   | Full live inventory of components, blocks, charts, docs, utilities (`style` optional)                    |
| `shadcn-svelte-icons`  | Lucide icons (`names`, `query`, `importLimit`); check `components.json` `iconLibrary` first              |
| `bits-ui-get`          | Low-level Bits UI API (props, events, data attributes)                                                   |

Start with `get`, fall back to `search`, use `bits-ui-get` only for primitive internals. The server auto-detects `components.json` style/registry and the package manager (`package.json` `packageManager`/`devEngines`, lockfile, or Bun runtime fallback; explicit option includes Bun) in local runs; pass `style` or `packageManager` only to override.

Try: "Install a component", "List all components", "Find a conversational UI component", "Find a dark mode theme toggle", "Icons for settings", "Bits UI dialog API".

## Skill

Complete SvelteKit/Svelte build skill at `skills/shadcn-sveltekit-design/SKILL.md`. Once invoked it stays active for the whole session and builds any surface with the live catalog: the skill carries no hardcoded component list, so discovery, exact APIs, install commands, and composition come from the MCP. It includes UI rules, UI SDK guidance for SvelteKit (`@ui-sdk/svelte` and the upstream shadcn-svelte UI SDK base), and evals.

```bash
npx skills add Michael-Obele/shadcn-svelte-mcp --skill shadcn-sveltekit-design
```

The skill lands in `.agents/skills/`, which Zed, Claude Code, OpenCode, and other skills-capable tools all read.

Skill evals live at `skills/shadcn-sveltekit-design/evals/evals.json`:

```bash
bun run eval:skill       # static validation of skill, references, and eval set (CI-safe)
bun run eval:skill:live  # optional headless agent runs against the local MCP
```

> [!WARNING]
> **Zed users:** use the `npx skills add` command above, not Zed's built-in `agent: create skill from url`. That command imports a single `SKILL.md` from a GitHub URL — it does not fetch the skill's `references/` folder, so the reference files this skill links to will be missing and the skill will run degraded. To use Zed's URL import anyway, follow it with the [agent snippet](#agent) in your `AGENTS.md`.

## Agent

A ready-made **Shadcn Svelte agent** ships in [`agents/`](agents/) — the same MCP-grounded workflow as the skill, packaged per editor with the correct frontmatter for each format. Full matrix: [`agents/README.md`](agents/README.md).

```bash
BASE=https://raw.githubusercontent.com/Michael-Obele/shadcn-svelte-mcp/main/agents

# VS Code (Copilot custom agent — appears in the chat agent picker)
mkdir -p .github/agents
curl -fsSL "$BASE/vscode-shadcn-svelte.agent.md" -o .github/agents/shadcn-svelte.agent.md

# Claude Code (VS Code also reads .claude/agents/)
mkdir -p .claude/agents
curl -fsSL "$BASE/claude-shadcn-svelte.md" -o .claude/agents/shadcn-svelte.md

# Cursor
mkdir -p .cursor/rules
curl -fsSL "$BASE/cursor-shadcn-svelte.mdc" -o .cursor/rules/shadcn-svelte.mdc

# Windsurf / Devin
mkdir -p .windsurf/rules
curl -fsSL "$BASE/windsurf-shadcn-svelte.md" -o .windsurf/rules/shadcn-svelte.md

# OpenCode
mkdir -p .opencode/agents
curl -fsSL "$BASE/opencode-shadcn-svelte.md" -o .opencode/agents/shadcn-svelte.md

# Zed / Codex / Gemini CLI — append the snippet instead
curl -fsSL "$BASE/agents-md-snippet.md" >> AGENTS.md   # Zed + AGENTS.md readers
curl -fsSL "$BASE/agents-md-snippet.md" >> GEMINI.md   # Gemini CLI
```

| Editor                                          | Install to                                           | Source file                     |
| ----------------------------------------------- | ---------------------------------------------------- | ------------------------------- |
| VS Code (Copilot)                               | `.github/agents/` or your profile's `agents/` folder | `vscode-shadcn-svelte.agent.md` |
| Claude Code                                     | `.claude/agents/` or `~/.claude/agents/`             | `claude-shadcn-svelte.md`       |
| Cursor                                          | `.cursor/rules/`                                     | `cursor-shadcn-svelte.mdc`      |
| Windsurf / Devin                                | `.windsurf/rules/` or `.devin/rules/`                | `windsurf-shadcn-svelte.md`     |
| OpenCode                                        | `.opencode/agents/` or `~/.config/opencode/agents/`  | `opencode-shadcn-svelte.md`     |
| Zed                                             | project `AGENTS.md` or `~/.config/zed/AGENTS.md`     | `agents-md-snippet.md`          |
| Codex, Amp, Gemini CLI, other AGENTS.md readers | `AGENTS.md` / `GEMINI.md`                            | `agents-md-snippet.md`          |

Notes:

- Keep the MCP server named `shadcn-svelte` (as in [Connect](#connect-30-seconds)) so the agent's `shadcn-svelte/*` tool bindings resolve.
- Without the MCP, the agent says so and falls back to official shadcn-svelte docs instead of guessing.

## Verify

```bash
claude mcp list
codex mcp list
curl -I https://shadcn.svelte-apps.me/health
```

## Local development

```bash
bun install
bun run dev # http://localhost:3000/mcp, health at /health
bun run check # type check
bun run eval:skill # skill static spec + eval set validation
bun test
```

Stdio for local clients: `bun run src/stdio.ts`. Layout: `src/index.ts` (HTTP), `src/stdio.ts`, `src/mcp/tools/`, `src/mcp/prompts/`, `src/services/`.

The MCP resolves the registry style and package manager from the current project when it runs locally (`components.json` + lockfile), falling back to `nova` and npm defaults for hosted runs. Registry URLs use the CLI's style-scoped layout: `/registry/styles/<style>/index.json` and `/registry/styles/<style>/<item>.json`.

## Contributing

MIT — see [LICENSE](LICENSE). Please read [Contributing](CONTRIBUTING.md) + [Code of Conduct](CODE_OF_CONDUCT.md).

Contact: support@svelte-apps.me · Maintainer: Michael Obele
