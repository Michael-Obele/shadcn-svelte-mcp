import { McpServer } from "tmcp";
import { ValibotJsonSchemaAdapter } from "@tmcp/adapter-valibot";
import { shadcnSvelteListTool } from "./tools/shadcn-svelte-list.js";
import { shadcnSvelteGetTool } from "./tools/shadcn-svelte-get.js";
import { shadcnSvelteIconsTool } from "./tools/shadcn-svelte-icons.js";
import { shadcnSvelteSearchTool } from "./tools/shadcn-svelte-search.js";
import { bitsUiGetTool } from "./tools/bits-ui-get.js";
import { installComponentPrompt } from "./prompts/install-component.js";
import { setupThemingPrompt } from "./prompts/setup-theming.js";
import { cliUsagePrompt } from "./prompts/cli-usage.js";
import { projectInitPrompt } from "./prompts/project-init.js";
import { toolUsagePrompt } from "./prompts/tool-usage.js";

export const serverVersion = "1.15.0";

/**
 * The shadcn-svelte MCP server.
 *
 * Registered with the Valibot adapter — all tools/prompts use `valibot` schemas
 * which are converted to JSON Schema at registration time.
 */
export const server = new McpServer(
  {
    name: "Shadcn Svelte Docs",
    version: "1.15.0",
    description:
      "Access shadcn-svelte component documentation, Bits UI API docs, and guides. IMPORTANT: This is for SVELTE components only, NOT React. Do not confuse with shadcn/ui (React version). Bits UI provides the underlying components for shadcn-svelte.",
  },
  {
    adapter: new ValibotJsonSchemaAdapter(),
    capabilities: {
      tools: { listChanged: true },
      prompts: { listChanged: true },
    },
    instructions:
      "Live shadcn-svelte catalog (Svelte only, never React). Route: shadcn-svelte-get FIRST for any named component, block, chart, or doc (lean by default; pass detail:\"full\" for full docs/source; returns installCommand, importPath, exports, dependencies, variants, sizes, usage, composition). shadcn-svelte-search for intent/keyword discovery (1-3 nouns; multiple queries + category supported), shadcn-svelte-list to enumerate, shadcn-svelte-icons only for Lucide icons (check components.json iconLibrary), bits-ui-get only with the exactName/docs.bitsuiName from get. Registry style auto-detects from components.json (nova default); package manager auto-detects from package.json/lockfile/Bun runtime (pass packageManager, including bun, to override). Full routing guide: tool-usage prompt.",
  },
);

server.tools([
  shadcnSvelteListTool,
  shadcnSvelteGetTool,
  shadcnSvelteIconsTool,
  shadcnSvelteSearchTool,
  bitsUiGetTool,
]);

server.prompts([
  installComponentPrompt,
  setupThemingPrompt,
  cliUsagePrompt,
  projectInitPrompt,
  toolUsagePrompt,
]);
