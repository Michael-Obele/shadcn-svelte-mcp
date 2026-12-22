import { definePrompt } from "tmcp/prompt";
import * as v from "valibot";
import { resolvePackageManager } from "../../services/project-context.js";
import { buildInstallLine } from "../tools/utils/shadcn-utils.js";

/**
 * Prompt: Install a shadcn-svelte component
 */
export const installComponentPrompt = definePrompt(
  {
    name: "install-component",
    title: "Install shadcn-svelte Component",
    description:
      "Step-by-step guide to install a specific shadcn-svelte component using the live MCP and the project's package manager",
    schema: v.object({
      component: v.pipe(
        v.string(),
        v.description(
          "Name of the component to install (discover with shadcn-svelte-search/list if unsure)",
        ),
      ),
      packageManager: v.optional(
        v.pipe(
          v.picklist(["npm", "yarn", "pnpm", "bun"]),
          v.description(
            "Package manager to use (npm, yarn, pnpm, bun). Auto-detects from package.json, lockfile, or Bun runtime when omitted.",
          ),
        ),
      ),
    }),
  },
  async ({ component, packageManager }) => {
    const pm = await resolvePackageManager(packageManager);
    const install = buildInstallLine(component, pm);

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I want to install the "${component}" component from shadcn-svelte. Please provide a step-by-step guide using the ${pm} package manager.`,
          },
        },
        {
          role: "assistant",
          content: {
            type: "text",
            text: `I'll verify the component through the live shadcn-svelte MCP first, then use the exact install command for ${pm}.

## 1. Verify the component

Call \`shadcn-svelte-get\` with \`{ name: "${component}", type: "component", packageManager: "${pm}" }\`. If the name is uncertain, find it first with \`shadcn-svelte-search\` or \`shadcn-svelte-list\`. Use the returned \`installCommand\`, \`importPath\`, \`exports\`, dependencies, and usage; if the MCP cannot find it, pick the closest verified alternative instead of guessing.

## 2. Install it

\`\`\`bash
${install}
\`\`\`

Run this command yourself when command execution is available, using the project's detected package manager. Do not hand-write the upstream registry source; wrappers, compositions, and page code belong in your app.

## 3. Verify and use

Read the installed files and barrel exports, then import using the exact \`importPath\` and usage pattern from the MCP response with Svelte 5 syntax. Keep the project's \`components.json\` aliases, style, and \`iconLibrary\`; pass \`style\` only to override the detected registry style.

If the component exposes \`tooling.bitsUi.exactName\` and you need behavior internals, call \`bits-ui-get\` with that exact value. For standard app code, keep using the shadcn-svelte wrapper.`,
          },
        },
      ],
    };
  },
);
