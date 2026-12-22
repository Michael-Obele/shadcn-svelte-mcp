# MCP Workflow

Use the MCP to ground every component, block, chart, icon, and low-level API choice. The catalog is live and style-scoped; this file describes how to use it, not what components exist.

## Session persistence

This workflow stays active for the whole session once the skill is loaded. Re-apply it on every follow-up UI request. If the conversation is compacted, re-read the skill and this file instead of reconstructing component names from memory.

## Project detection

The MCP auto-detects local project context when it runs over stdio:

- `components.json` supplies `style`, `registry`, `iconLibrary`, `base` if present, and aliases. Tool calls accept `style` to override it.
- Package manager precedence: tool `packageManager` option, then `SHADCN_SVELTE_PACKAGE_MANAGER` env, then `package.json` `packageManager`/`devEngines` field, then lockfile (`bun.lock*` → bun, `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, `package-lock.json` → npm), then Bun runtime → bun, otherwise npm. Tools and prompts accept `packageManager: "npm" | "yarn" | "pnpm" | "bun"`, so Bun is always selectable even without a lockfile.
- If running the MCP under Bun in a project that pins another Bun version via `packageManager`, set `BUN_DISABLE_PACKAGE_MANAGER_VERSION=1` so Bun does not try to download the pinned version at startup.
- Registry URLs are style-scoped by the CLI: `<registry>/styles/<style>/index.json` and `<registry>/styles/<style>/<item>.json`. The default style is `nova` when there is no `components.json`.
- If a project uses a custom registry in `components.json`, the MCP follows that URL automatically.

Read `components.json` yourself before writing imports or install commands so code uses the real aliases and icon library. The MCP can tell you the correct install command; it does not edit files.

## Tool order

1. **`shadcn-svelte-search`** — start here when the user describes a need without an exact name. Send 1-3 keyword nouns, never a question or sentence. Use several `queries` in one call for multiple surfaces, and `type`/`category` filters when known. Typo tolerance and concept matching are built in.
2. **`shadcn-svelte-list`** — enumerate components, blocks, charts, docs, utilities, or Bits UI primitives, optionally by category. Use this to learn the catalog's real vocabulary when search returns nothing.
3. **`shadcn-svelte-get`** — source of truth before code, imports, props, variants, or install commands. Pass `type: "component"` for any component, block, chart, or registry item and `type: "doc"` for documentation pages. Lean responses return structured metadata plus one usage snippet; pass `detail: "full"` for the complete docs page or registry source files.
4. **`bits-ui-get`** — only after `shadcn-svelte-get` returns `docs.bitsuiName` or `tooling.bitsUi.exactName`, and only when you need lower-level primitive APIs or custom composition. Pass that exact value.
5. **`shadcn-svelte-icons`** — only for Lucide icons in projects whose `iconLibrary` is Lucide. Verify names with `names`/`query` before importing. Never use it for components.

## Response fields to use

A lean `shadcn-svelte-get` response can include:

- `installCommand` — official CLI commands per package manager; run the one matching the project.
- `importPath` and `exports` — read the real barrel exports; prefer the usage snippet's import style from the docs when it differs.
- `dependencies` and `registryDependencies` — packages and registry items the component actually needs.
- `variants` and `sizes` — authoritative axes read from the registry source; do not guess extra values.
- `usage` — a copy-ready primary example.
- `composition` — part hierarchy when the docs publish one.
- `docs` and `tooling` — documentation links and the exact Bits UI primitive name, if any.
- `detail: "full"` adds `rawContent`: full docs for components, or rendered file sources for blocks/charts/registry items.

For blocks and charts, lean responses list installed files and metadata without dumping source code. Install them with the CLI and read the files locally; request `detail: "full"` only when you specifically need the source before installing.

## CLI-first component rule

- If an item exists in the registry, add it with the exact `installCommand` from the MCP instead of hand-writing its source.
- Use the selected package manager. Documented command shapes are `bun x shadcn-svelte@latest add <item>` for Bun and the matching npm/pnpm/yarn launchers; treat MCP output as authoritative over memory. Request `packageManager: "bun"` explicitly when the user uses Bun and no lockfile exists.
- Run the verified command yourself when command execution is available; do not hand the step to the user.
- If the project is not initialized, fetch `type: "doc"` for its installation path and run or guide the init flow first.
- Use `update` for refreshing installed items. Do not pass overwrite flags over local edits without explicit approval.
- Writing wrappers, compositions, page code, and custom variants around installed components is expected. Recreating upstream registry source by hand is not.

## Component selection heuristics

- Blocks are best for large, opinionated sections; components are better for reusable primitives or controlled composition.
- Charts should be verified as charts, not guessed from generic names.
- Bits UI is the behavior layer for shadcn-svelte; use the wrapper in app code and descend only for internals.
- Compose from the parts and group wrappers shown in the fetched docs. Do not assemble a component's pieces from a different library or from React shadcn/ui examples.
- If a pattern is missing from the catalog, check whether a composition of verified parts covers it. If not, build a custom Svelte component using the same tokens, accessibility patterns, and Svelte 5 conventions, and tell the user what was custom.

## Anti-hallucination rules

- If the MCP cannot find an item, say so and offer the closest verified alternative or a custom composition.
- Never answer CLI syntax, props, variants, or import paths from memory. Fetch first.
- Never assume a component exists because it exists in shadcn/ui React or an older shadcn-svelte release. The live catalog decides.
- Distinguish what the MCP returned from what you assumed or verified in the local project.

## MCP unavailable

1. Say so plainly; do not improvise commands or APIs from memory.
2. Offer setup first: local stdio `npx -y shadcn-svelte-mcp` (Bun: `bunx -y shadcn-svelte-mcp`), or the hosted endpoint `https://shadcn.svelte-apps.me/mcp` if it is still running; self-host with the repo's HTTP entry if needed.
3. Only then fall back to official shadcn-svelte documentation (`https://www.shadcn-svelte.com/docs`, which serves `.md` endpoints and `llms.txt`) and Bits UI docs for primitives.
4. Label anything fetched outside the MCP as web research and re-verify against the MCP when reconnected.

## Reporting back

Briefly mention what was verified and any gap:

- "I verified the search and get results for these blocks before composing the page."
- "The catalog had no direct match, so I composed this from verified primitives and left it as a local component."
