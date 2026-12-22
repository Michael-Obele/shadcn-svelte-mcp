import { definePrompt } from "tmcp/prompt";
import * as v from "valibot";
import { resolvePackageManager } from "../../services/project-context.js";
import { shadcnCliCommand } from "../tools/utils/shadcn-utils.js";

/**
 * Prompt: Comprehensive guide for using shadcn-svelte CLI commands
 */
export const cliUsagePrompt = definePrompt(
  {
    name: "cli-usage",
    title: "CLI Usage Guide",
    description:
      "Comprehensive guide for using shadcn-svelte CLI commands with the selected package manager",
    schema: v.object({
      command: v.optional(
        v.pipe(
          v.string(),
          v.description(
            "Specific CLI command to learn about (init, add, apply, registry build)",
          ),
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
  async ({ command, packageManager }) => {
    const pm = await resolvePackageManager(packageManager);
    const init = shadcnCliCommand("init", pm);
    const add = shadcnCliCommand("add [components...]", pm);
    const apply = shadcnCliCommand("apply <preset>", pm);
    const build = shadcnCliCommand("registry build [registry.json]", pm);

    const commandDetail = command
      ? `\n## Requested command: \`${command}\`\n\nFetch the live CLI guide with \`shadcn-svelte-get({ name: "cli", type: "doc" })\` for the exact current flags before answering. Use the ${pm} launcher below.\n`
      : "";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I need help with shadcn-svelte CLI commands${command ? `, specifically the "${command}" command` : ""}. Please provide usage guidance for ${pm}.`,
          },
        },
        {
          role: "assistant",
          content: {
            type: "text",
            text: `I'll help you with shadcn-svelte CLI usage using ${pm}.${commandDetail}

## Package runner for ${pm}

Always use the project's runner prefix: \`${shadcnCliCommand("<command>", pm)}\` pattern. For ${pm}, the launcher is \`${shadcnCliCommand("", pm).trim()}\`.

## Commands

### \`init\`
Initialize shadcn-svelte, install dependencies, add the \`cn\` util, and create theme CSS variables and \`components.json\`:
\`\`\`bash
${init}
\`\`\`
Useful options include \`--preset <preset>\`, \`--cwd <path>\`, \`--base-color <name>\`, \`--css <path>\`, and the alias flags (\`--components-alias\`, \`--lib-alias\`, \`--utils-alias\`, \`--hooks-alias\`, \`--ui-alias\`). Fetch the live \`cli\` doc for the full current option list.

### \`add\`
Install components or registry items, their dependencies, and package dependencies:
\`\`\`bash
${add}
\`\`\`
Options include \`-y, --yes\`, \`-o, --overwrite\`, \`-a, --all\`, \`--no-deps-install\`, and \`--skip-preflight\`. Discover names with \`shadcn-svelte-search\` / \`shadcn-svelte-list\` and read the exact command from \`shadcn-svelte-get\`.

### \`apply\`
Apply a preset to an existing project (optionally only \`theme\` or \`font\`):
\`\`\`bash
${apply}
${shadcnCliCommand("apply <preset> --only theme", pm)}
\`\`\`

### \`registry build\`
Generate registry JSON files from \`registry.json\` (default output \`./static/r\`):
\`\`\`bash
${build}
\`\`\`

## Package manager examples

\`\`\`bash
# npm
npx shadcn-svelte@latest add [component]

# yarn
yarn dlx shadcn-svelte@latest add [component]

# pnpm
pnpm dlx shadcn-svelte@latest add [component]

# bun
bun x shadcn-svelte@latest add [component]
\`\`\`

Use ${pm} for this project (${shadcnCliCommand("add [component]", pm)}). If the user asks for another package manager, pass \`packageManager\` explicitly.

## Project configuration

\`components.json\` controls the registry style, aliases, \`iconLibrary\`, global CSS path, and registry URL. Read it before running commands; the CLI and MCP use the style-scoped registry automatically.`,
          },
        },
      ],
    };
  },
);
