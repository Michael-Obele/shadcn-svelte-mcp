# UI SDK for SvelteKit

UI SDK is an agent-first model for building interfaces: behaviors handle keyboard, focus, selection, popups, typeahead, and ARIA, while you compose unstyled parts and style them yourself. This reference maps that idea onto SvelteKit using both the current `@ui-sdk/svelte` package and the shadcn-svelte + Bits UI stack.

Sources checked on 2026-12-22:

- UI SDK overview: <https://ui-sdk.dev/>
- Core concepts: <https://ui-sdk.dev/docs/core>
- Svelte adapter docs and llms.txt: <https://ui-sdk.dev/docs/svelte> and <https://ui-sdk.dev/docs/svelte/llms.txt>
- shadcn/ui UI SDK base announcement/changelog (React first): shadcn CLI v4.24.0 added `ui-sdk` as a base for React; subsequent frameworks are planned.
- shadcn-svelte upstream status: issue <https://github.com/huntabyte/shadcn-svelte/issues/2997>, registry/docs base PRs #2998 and #2999 (draft as of this check). Do not assume the `ui-sdk` base exists in every shadcn-svelte release; verify in the live project or registry.

## What UI SDK means in practice

- **Behaviors over widgets.** Interactions are reusable layers (focus management, roving focus, typeahead, popup opening/dismissal, selection, reorder, resize, viewport, virtualization), not hardcoded component internals.
- **Parts and composition.** Components expose root, trigger, content, item, label, title, and similar parts; you nested them as shown by each component's composition.
- **Semantics and ARIA are managed.** Parts own roles, ids, references, and state attributes. Keep managed attributes intact; supply accessible names where the docs require them.
- **Unstyled by default.** Styling comes from classes, CSS Modules, or state attributes; in a shadcn-svelte project use the project's semantic tokens and Tailwind setup.
- **Agent-testable.** State attributes (`data-slot`, `data-open`, `data-pressed`, and similar), controllers, and documented testing helpers make behavior verifiable by an agent.

## Detecting which path a project uses

Check the project before choosing APIs:

1. `package.json` has `@ui-sdk/svelte` (and `@ui-sdk/core` peer) → follow the UI SDK path below.
2. `components.json` has `base: "ui-sdk"` or the installed shadcn-svelte version exposes a UI SDK base → use the shadcn-svelte CLI output and docs for that base; MCP style/base detection follows the project registry configuration.
3. Otherwise use the default shadcn-svelte + Bits UI path and apply the UI SDK ideas through verified shadcn-svelte wrappers and Bits UI behavior.

Never mix APIs from the UI SDK package and Bits UI primitives on the same component without a deliberate reason. Report which path you used.

## When using `@ui-sdk/svelte`

Read the docs that ship with the installed package before coding:

- `node_modules/@ui-sdk/svelte/docs/llms.txt` is the index.
- Read the page for each component you use, plus `rendering.md` and `core.md` when building custom components from behaviors.
- The package requires Svelte 5.33 or newer; check the installed version.

Key conventions from the Svelte adapter docs:

- Install `@ui-sdk/svelte` and peer `@ui-sdk/core` with the project package manager. No styles and no dependencies beyond the core.
- Import components from their own entry (for example `@ui-sdk/svelte/<component>`); parts are named exports from the same entry.
- Add `@ui-sdk/core/web.css` once and import the cascade layer before Tailwind in the global stylesheet:
  ```css
  @import "@ui-sdk/core/layer.css";
  @import "tailwindcss";
  @import "@ui-sdk/core/web.css" layer(components);
  ```
  In SvelteKit, import the CSS from the root layout's script/global stylesheet, not from a component style block.
- No providers and no portals. Popups render in place and use the browser top layer. Do not add tooltip/direction providers or portal parts.
- Compose with the documented patterns: `render` or `children` snippets on parts, `bind:` for controlled state, and controllers for external triggers. Keep managed roles, ids, ARIA state, and `data-slot` intact; only override names and typing hints where the docs allow.
- Style with state attributes and CSS variables using semantic tokens; the `ui-sdk` cascade layer keeps defaults low priority. Keep `hidden="until-found"` behavior intact.
- Keep per-request shared state in Svelte context rather than module-level `$state`, so SSR requests do not leak state across visitors.
- Under a strict CSP, follow the adapter's `csp-nonce` meta guidance; keep Svelte CSS external when required.
- Use the documented helpers for async option loading, shortcuts, and custom parts/primitive composition instead of rebuilding behavior by hand.

When both UI SDK and shadcn-svelte are present in the same app, scope each component to one path and keep the visual tokens shared.

## When using shadcn-svelte + Bits UI (default)

Apply the same behavior-first discipline without switching libraries:

- Use `shadcn-svelte-search`/`list`/`get` for every component and part. The MCP tells you the wrapper, exports, variants, dependencies, composition, and whether a Bits UI primitive backs it.
- Treat Bits UI as the behavior layer. Keep app code on the verified shadcn-svelte wrapper; use `bits-ui-get` only for internals the wrapper does not expose.
- Follow composition and accessible-name rules from the fetched docs (required wrapper parts, title/description parts for overlays, grouping parts for collections).
- Use state attributes and semantic tokens the installed components already expose rather than inventing parallel state styling.
- For a missing pattern, compose from verified primitives or plain Svelte following the same behavior rules; document what is custom.
- Verify keyboard, focus, overlay, dark-mode, and responsive behavior in a browser when the environment allows.

## Builder checklist

Before finishing a UI SDK-style task, confirm:

- The correct path was detected from the project, not assumed.
- Every component and part used appears in the installed docs or MCP response.
- Managed ARIA attributes and required titles/labels are present.
- No providers or portals were added where the chosen path does not use them.
- CSS layer order and global stylesheet placement match the docs.
- SSR/hydration and CSP constraints are respected.
- The changed flow was checked for keyboard, focus, contrast, and mobile behavior; report anything unverified.
