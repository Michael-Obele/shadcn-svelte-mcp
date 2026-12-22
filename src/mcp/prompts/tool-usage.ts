import { definePrompt } from "tmcp/prompt";
import * as v from "valibot";

/**
 * Prompt: Which shadcn-svelte MCP tool to use, and when.
 *
 * Centralizes the cross-tool routing guidance so individual tool
 * descriptions can stay short (they are always in context, while this
 * prompt is only fetched on demand via prompts/get).
 */
export const toolUsagePrompt = definePrompt(
  {
    name: "tool-usage",
    title: "Tool Usage Guide",
    description:
      "Which shadcn-svelte MCP tool to use for a given task, including the get -> bits-ui-get chaining flow",
    schema: v.object({}),
  },
  async () => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: "Explain how to choose between the shadcn-svelte MCP tools and the order in which they should be used.",
        },
      },
      {
        role: "assistant",
        content: {
          type: "text",
          text: `Here is the complete tool-routing guide for this MCP server.

## Tool hierarchy

1. **shadcn-svelte-get** — PRIMARY. Use FIRST for any named shadcn-svelte item:
   components, blocks, charts, or documentation sections. Returns structured JSON
   with install command, import path, exports, dependencies, variants, sizes,
   usage, and composition. Lean by default; pass \`detail: "full"\` when you need
   the complete docs page or registry source files.
2. **shadcn-svelte-search** — Discovery by intent or keyword. Use when you are
   not sure of the exact name, or to find components to install. It understands
   concepts (e.g. "dark mode theme toggle button"), not just names, and it is
   typo-tolerant. Send 1-3 keyword nouns, not a question. Pass several
   \`queries\` to search for multiple things in one call, and use \`category\` to
   narrow results. Returns links, categories, install commands, the exact get
   call for each match, plus suggestions when nothing matches. Run
   \`shadcn-svelte-list\` to discover the available categories.
3. **shadcn-svelte-list** — Enumerate the live catalog: components, blocks,
   charts, docs, utilities, or Bits UI primitives discovered from the site.
4. **shadcn-svelte-icons** — ONLY for Lucide icons used with \`@lucide/svelte\`.
   Check \`components.json\` \`iconLibrary\` first: do not use it for a project
   configured with another icon library, and never for component information.
   Accepts comma- or space-separated icon names (e.g. 'truck, package') or tag
   searches. Returns only real icons.
5. **bits-ui-get** — SECONDARY. Bits UI primitive internals ONLY. Use it ONLY after
   shadcn-svelte-get returns \`docs.bitsuiName\` or \`tooling.bitsUi.exactName\`, and
   ONLY when you need the underlying headless primitive API rather than the standard
   shadcn-svelte wrapper. Accepts canonical Bits UI names, PascalCase names,
   component URLs, or some shadcn component names.

## Project context

- Registry style is style-scoped in the CLI (\`/registry/styles/<style>\`). The
  MCP auto-detects \`components.json\` (style, registry, iconLibrary, aliases) and
  the package manager (package.json \`packageManager\`/devEngines, lockfile, or
  Bun runtime when none); pass \`style\` or \`packageManager\` to override. Bun is a
  first-class choice in every tool/prompt that takes \`packageManager\`.
- The catalog is live: never rely on a memorized component list. Discover with
  search/list and read exact APIs with get.

## Chaining flow (most common pattern)

1. Call **shadcn-svelte-get** with the shadcn-svelte component name.
2. If the response includes \`tooling.bitsUi.exactName\` (or \`docs.bitsuiName\`),
   that exact value is what you may pass to **bits-ui-get** — and only if you need
   lower-level primitive behavior.
3. For standard app code, always use the shadcn-svelte wrapper returned by
   **shadcn-svelte-get**; do not reach for bits-ui-get.

## Hard rules

- This server is for **SVELTE only**. Never use React-specific props like
  \`asChild\` or React patterns.
- shadcn-svelte component names can differ from Bits UI primitive names — always
  resolve through shadcn-svelte-get before using bits-ui-get.
- When a tool reports "not found", fall back to shadcn-svelte-list to see what
  actually exists, then retry with the correct name.`,
        },
      },
    ],
  }),
);
