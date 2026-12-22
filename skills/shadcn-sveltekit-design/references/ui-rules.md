# UI Rules

Use these rules for visual, layout-heavy, or component work. They describe quality standards, not a component inventory; verify exact parts, props, and variants through the MCP.

## Visual direction

- Choose a deliberate aesthetic direction before writing code.
- Avoid generic AI dashboard styling such as bland grids, timid palettes, interchangeable layouts, or purple-on-white defaults.
- Make one strong visual idea easy to describe: editorial, industrial, restrained luxury, playful utility, data-dense control room, and so on.
- Preserve an existing product's tokens, patterns, and component variants when working inside one.

## Typography and color

- Prefer expressive, intentional typography over default system-looking stacks; pair display and body styles with a clear hierarchy.
- Drive hierarchy with scale, weight, spacing, and composition rather than piling on borders and boxes.
- Define a coherent color system through CSS variables and semantic tokens; use semantic colors for surfaces, text, borders, focus, and status instead of raw palette values.
- Build depth with gradients, texture, overlays, or structure where it fits the direction. Keep contrast readable in light and dark themes.

## Styling and variants

- Check the fetched docs and registry variants first; use built-in variants and sizes before adding overrides.
- Use semantic tokens and Tailwind utilities; keep `class` for layout and composition, not for re-skinning component internals.
- Prefer targeted overrides and scoped CSS over careless edits to vendor component source. If a change must be shared, put it in theme tokens or a wrapper.
- Use the project's `cn`/class-merge utility for conditional classes instead of string concatenation ternaries.
- Prefer `gap-*` for spacing between siblings over margin or space-between hacks. Use `size-*` when width and height match, and `truncate` for single-line ellipsis.
- Avoid arbitrary-value sprawl, conflicting utility stacks, manual dark-mode color overrides, and manual z-index battles on overlay primitives that manage their own stacking.
- Use the project's configured style and icon library. Verify icon names with the MCP when using Lucide; follow the configured package for other icon libraries.

## Layout and states

- Start from content hierarchy, then choose the layout.
- Use asymmetry, compression, or generous spacing intentionally; do not fill space with decorative boxes.
- Design mobile and desktop together. Check overflow, long labels, empty data, and dense lists at small widths.
- Design every meaningful state: loading, empty, error, disabled, validating, success, and destructive confirmation. Do not ship only the happy path.
- Use real content shapes and realistic density; avoid lorem ipsum filler and placeholder cards when the user gives real data.

## Svelte 5 and SvelteKit

- Write valid Svelte 5: runes for reactive state/props/derived values, standard DOM event attributes such as `onclick`, and snippets where composition needs them.
- Never introduce React patterns such as JSX, `children` props, `asChild`, or shadcn/ui React guidance.
- Use SvelteKit route and layout conventions; keep reusable UI in shared components and route-specific composition in routes.
- Use the project's existing form/data conventions. Do not add a state management or form library unless the project already uses it or the user asks.
- Respect SSR and hydration: keep browser-only APIs inside effects or event handlers and avoid module-level mutable state shared across requests.

## Motion

- Use a few meaningful transitions or staged reveals rather than noisy micro-interactions everywhere.
- Motion should reinforce hierarchy and orientation. Respect reduced-motion preferences.
- If the user did not request a motion library and the project does not use one, prefer Svelte's built-in `transition:`, `in:`, `out:`, and `animate:` primitives.
- Use `transition:` for enter/exit behavior, `in:` and `out:` when intro and outro should not reverse, and `animate:` for reordering inside keyed each blocks.
- Official docs: `https://svelte.dev/docs/svelte/transition`, `https://svelte.dev/docs/svelte/in-and-out`, `https://svelte.dev/docs/svelte/animate`.

## Accessibility

- Follow the accessibility guidance published in each fetched docs page; components with required title, label, description, or trigger parts must include them.
- Give every icon-only control an accessible label and keep a visible focus state.
- Preserve keyboard navigation: focus order, escape/arrow behavior, focus return after overlays, and reachable triggers.
- Use real interactive elements or the documented child/render composition pattern instead of click handlers on plain containers.
- Check text and focus contrast against the theme, and do not convey status by color alone.
- For asynchronous updates, use appropriate live regions or announcements where the UI depends on them.

## Component strategy

- Use the live MCP catalog first: search, then get, then install with the verified CLI command.
- Read the fetched composition and usage before assembling. Use the exact barrel import/exports the response and docs show.
- Keep component APIs small and readable when writing wrappers or custom components. Export named parts consistently with nearby installed components.
- Build missing pieces from verified primitives or plain Svelte, reusing tokens, spacing, focus styles, and animation patterns. Do not pull in another component library for one gap.
- When shadcn-svelte-get returns a Bits UI primitive name you need to customize, use `bits-ui-get` for internals and keep the shadcn wrapper as the app-level API.

## Quality bar

- The output should feel designed and coherent, not merely assembled.
- Another page should be buildable from the tokens and components you established.
- Run the project's available checks (type check, Svelte check, tests, build) and exercise changed flows in a browser when possible. Report what ran and what could not be verified.
