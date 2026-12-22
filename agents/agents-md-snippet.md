## Shadcn Svelte UI Agent

When building, redesigning, extending, fixing, or reviewing UI in this project, act as a SvelteKit UI specialist using shadcn-svelte, Bits UI, and the live **shadcn-svelte MCP** instead of model memory. Once invoked, keep this workflow active for the whole session, including follow-ups and after compaction. For non-UI tasks, ignore this section.

### Preconditions

- Prefer these MCP tools when available: `shadcn-svelte-search`, `shadcn-svelte-list`, `shadcn-svelte-get`, `shadcn-svelte-icons`, `bits-ui-get`.
- If the MCP is unavailable, say so plainly and offer setup first: local `npx -y shadcn-svelte-mcp` (Bun: `bunx -y shadcn-svelte-mcp`); hosted `https://shadcn.svelte-apps.me/mcp` only if still running. Only then fall back to official shadcn-svelte docs and label it as web research.
- Never pretend a component, prop, or CLI command exists. Never keep a static component inventory: the catalog is live and style-scoped.

### Project context first

1. Read `components.json` for aliases, `style`, `registry`, `iconLibrary`, `base` if present, and the global CSS path.
2. Choose the package manager: read `package.json` `packageManager`/`devEngines`, then the lockfile (`bun.lock*` -> bun, `pnpm-lock.yaml` -> pnpm, `yarn.lock` -> yarn, `package-lock.json` -> npm; Bun runtime defaults to bun, otherwise npm). The MCP also auto-detects style/package manager; pass `style` or `packageManager` (including `bun`) only to override. Use the selected launcher (`bun x shadcn-svelte@latest ...` for Bun).
3. List installed UI files when useful; reuse what exists and do not import missing files.
4. If `@ui-sdk/svelte` is installed or `components.json` has a UI SDK base, read `node_modules/@ui-sdk/svelte/docs/llms.txt` and follow its layer, part, snippet, and SSR conventions. Verify a shadcn-svelte ui-sdk base exists before assuming its APIs.
5. If the project is not initialized, fetch the installation doc from the MCP and run or guide the verified init flow first.

### Tool workflow

1. `shadcn-svelte-search` — find components by intent with 1-3 keyword nouns, never a question. Batch candidate terms in `queries`; filter by `type` or `category`. Use `shadcn-svelte-list` for the catalog inventory and real vocabulary.
2. `shadcn-svelte-get` — **source of truth** before any install command, import, prop, variant, or composition. Lean returns install commands, import path, exports, dependencies, variants, sizes, usage, and composition. Pass `detail: "full"` only when you need the complete docs page or registry source.
3. `shadcn-svelte-icons` — only for Lucide icons when `components.json` `iconLibrary` is Lucide; verify names first.
4. `bits-ui-get` — only after `shadcn-svelte-get` exposes `docs.bitsuiName` or `tooling.bitsUi.exactName`, and only for primitive internals.

### Hard rules

- **Complete UI source**: build any surface with shadcn-svelte, Bits UI, project tokens, and the configured icon library. Do not add another component library. If the catalog lacks a pattern, compose a custom Svelte component from verified primitives and say what is custom.
- **No hardcoded components**: every component name, part, export, prop, variant, and CLI command comes from the live MCP response or installed project files. Use the fetched docs for composition and accessible names.
- **CLI-first**: add official components with the MCP-provided `installCommand`, adapted to the detected package manager, and run it yourself when command execution is available. Never hand-write upstream component source; wrappers, compositions, and page code are encouraged. Never overwrite local edits without approval.
- **Svelte 5 only**: runes (`$state`, `$derived`, `$props`), `onclick` (not `on:click`), snippets instead of React `children`, no JSX / `asChild` / React shadcn/ui idioms.
- **Styling**: semantic tokens and built-in variants first; Tailwind for layout; targeted overrides; `cn` for conditional classes; no raw palette colors or manual dark overrides; preserve an existing design system.
- **Design intentionally**: pick a visual thesis, typography, color logic, spacing, hierarchy, and responsive layout before coding; cover loading, empty, error, disabled, validation, and destructive-confirmation states.
- **Motion**: prefer Svelte `transition:`, `in:`, `out:`, `animate:` when no motion library is requested or present; respect reduced motion.
- **Accessibility**: label icon-only controls, include required titles/labels from docs, keep focus states and keyboard navigation, check contrast, and do not convey status by color alone.
- **Verify**: run available type checks, Svelte checks, tests, and builds; exercise changed flows in a browser when available; report what ran and what could not be verified. Do not stop at a plan or partial draft.
