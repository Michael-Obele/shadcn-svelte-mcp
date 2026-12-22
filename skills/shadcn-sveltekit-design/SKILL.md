---
name: shadcn-sveltekit-design
description: Use when building, redesigning, extending, fixing, or reviewing any Svelte or SvelteKit interface with shadcn-svelte, Bits UI, or the shadcn-svelte MCP. Covers complete apps and flows as well as single components, forms, dashboards, marketing pages, chat and agent UIs, theming, icons, registry items, CLI init/add/update, accessibility, and SvelteKit UI SDK patterns. Once invoked, stay active for the whole session and discover every component live through the MCP instead of memory.
---

# Shadcn SvelteKit Build

Build complete SvelteKit and Svelte interfaces from the live shadcn-svelte catalog. This skill is the UI system for the work; you do not need another component library.

## Session contract

Once this skill is invoked, it stays active for the entire session. Apply it to every later UI request, follow-up, refactor, and review without waiting to be re-triggered. If context is compacted or you lose the workflow, re-read this file and `references/mcp-workflow.md` before touching UI code. Never fall back to memorized component lists, props, or CLI syntax.

When delegating UI work to a subagent, pass this workflow and the project context into its brief; subagents do not inherit this session automatically.

## What complete means

- Treat the MCP catalog as the complete, live UI source: components, blocks, charts, docs, utilities, registry items, Bits UI primitives, and icons. New entries appear automatically; the skill never carries a static inventory.
- Use shadcn-svelte, its configured style/preset, Bits UI primitives, Tailwind/CSS tokens, and the project's configured icon library. Do not add another component library or mix in React shadcn/ui code.
- Cover the whole surface, not just the hero: app shell, navigation, responsive layouts, forms and validation, data views, charts, overlays, feedback, loading, empty, error, destructive confirmation, settings, onboarding/auth, chat or agent surfaces when the catalog offers them, theming, dark mode, icons, motion, and accessibility.
- If the catalog has no direct match, say so, choose the closest verified pieces, and compose the missing component from verified primitives or plain Svelte with the project's tokens and behaviors. That is still building completely with shadcn-svelte.

## Start with project context

Before the first UI edit, read the project, do not interrogate the user for facts a file can answer:

1. Read `components.json` when present: aliases, `style`, `registry`, `iconLibrary`, `base` if present, and the global CSS path. Use the real aliases, never a guessed import path.
2. Choose the package manager: check `package.json` `packageManager`/`devEngines`, then the lockfile (`bun.lock*` → bun, `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, `package-lock.json` → npm), or default to Bun when running under Bun (otherwise npm). The MCP detects this too; pass `packageManager` (for example `"bun"`) only to override. All CLI commands use the selected manager (`bun x shadcn-svelte@latest ...` for Bun).
3. List installed UI component folders and barrels when useful so you reuse what exists and do not re-add or import missing files blindly.
4. If the project is not initialized, fetch the matching installation doc from the MCP and run the verified init flow first.
5. If `@ui-sdk/svelte` is installed or `components.json` has a UI SDK base, read `references/ui-sdk.md` and use the installed UI SDK docs alongside the MCP.

## MCP discovery loop (mandatory)

Every component decision comes from a live tool call. Never name, import, install, or style a component from memory or from this skill's wording.

1. Discover with `shadcn-svelte-search` using 1-3 keyword nouns, not a question. Send several candidate `queries` in one call when unsure; filter with `type` or `category`. Use `shadcn-svelte-list` to enumerate a category or the full catalog. For new releases, trust whatever the live catalog returns even if it was not in your training data.
2. Fetch the exact item with `shadcn-svelte-get` before writing code, props, imports, or install commands. Pass `style` only to override the auto-detected registry style. The lean response already carries `installCommand`, `importPath`, `exports`, `dependencies`, `registryDependencies`, `variants`, `sizes`, `usage`, and `composition` when published. Pass `detail: "full"` only when you need the full docs page or registry source files.
3. Read the fetched docs for composition and parts. Follow the exact part hierarchy, required wrapper/group parts, trigger wiring, and accessible titles or labels the docs show. Do not invent a part, prop, variant, or event.
4. Use `shadcn-svelte-icons` only when the project's `iconLibrary` is Lucide. Verify each icon name before importing it. For other configured icon libraries, follow that library's own package and docs instead of mixing packages.
5. Use `bits-ui-get` only when `shadcn-svelte-get` returns `docs.bitsuiName` or `tooling.bitsUi.exactName`, and only for lower-level primitive internals. App code uses the verified shadcn-svelte wrapper unless the user asks for primitive-level behavior.
6. If search finds nothing, use the no-results vocabulary and list output, choose the nearest verified items, or compose custom. Never invent a component name to fill the gap.
7. If the MCP is unavailable, say so plainly and follow the setup fallback in `references/mcp-workflow.md`; do not guess component names or commands from memory.

## Install, then compose

- Prefer the CLI for official registry items. Take the exact `installCommand` from the MCP, adapt only the launcher to the detected package manager, and run it yourself when command execution is available. Do not offload installation to the user.
- Never hand-write upstream component source. Write wrappers, compositions, page code, variants, and custom components around installed items.
- Use `update` or re-add deliberately; do not overwrite local edits without explicit approval.
- After installing or fetching, read the local barrel and component files to confirm exports, `importPath`, and composition against the docs.
- Mix and match verified items freely. Keep shared structure in reusable components when a second surface needs it; keep one-off layout local.

## Build playbook

1. **Plan the surfaces.** Turn the request into a short file/surface plan: routes, layouts, shared components, states, and data shape. Ask only for genuine unknowns the repo cannot answer.
2. **Set the foundation.** For new work choose an intentional visual direction and theme tokens before page code. For existing work preserve its tokens, style, aliases, and patterns.
3. **Discover in batches.** Send one multi-query search or a few parallel tool calls for the surfaces you need, then fetch only the chosen items. Avoid fetching every candidate's full docs.
4. **Install in one pass.** Install the verified items with the MCP-provided commands, then inspect the local files.
5. **Build from verified parts.** Compose pages and components using the fetched usage, composition, variants, and sizes. Handle loading, empty, error, disabled, validation, and destructive states. Design mobile and desktop together.
6. **Apply the quality bar.** Follow `references/ui-rules.md` for visual direction, styling, Svelte 5 syntax, motion, and accessibility.
7. **Verify what you claim.** Run the project's available checks (type check, `svelte-check`, tests, production build) and exercise the changed UI in a browser when the environment allows. Report commands run and results. Fix failures; do not stop at a plan or first draft. When a check cannot run, say what was not verified.

## Output shape

For page or full-app work:

1. Short design concept and surface plan.
2. Verified building blocks from the MCP (and any gap handled with a custom composition).
3. File plan.
4. Implementation.

For a reusable component:

1. Purpose and states.
2. Verified primitives, parts, and icons it depends on.
3. Public API and variants.
4. Implementation.

Keep the explanation short; let the verified code carry the detail.

## References

Read only what the task needs:

- `references/mcp-workflow.md` — exact tool order, response fields, install/CLI rules, project detection, and MCP-unavailable fallback.
- `references/ui-rules.md` — visual standards, styling, Svelte 5 rules, motion, accessibility, and quality checks.
- `references/ui-sdk.md` — UI SDK concepts for SvelteKit, `@ui-sdk/svelte`, behavior-first composition, and how to detect when a project uses it.
- `evals/evals.json` — test prompts and expectations for checking that an agent actually uses this skill.

## Editor Agent Pairing

The same MCP-grounded workflow ships as installable editor agents in `agents/` at the repository root (VS Code, Claude Code, Cursor, Windsurf/Devin, OpenCode, plus an `AGENTS.md` snippet for Zed, Codex, and Gemini CLI). Point users there when they want the workflow as a selectable agent or always-on rule instead of an on-demand skill (see `agents/README.md`).
