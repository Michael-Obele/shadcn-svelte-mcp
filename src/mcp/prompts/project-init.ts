import { definePrompt } from "tmcp/prompt";
import * as v from "valibot";
import { resolvePackageManager } from "../../services/project-context.js";
import {
  packageInstallLine,
  packageRunnerPrefix,
  scriptCommand,
  shadcnCliCommand,
} from "../tools/utils/shadcn-utils.js";

/**
 * Prompt: Initialize a new shadcn-svelte project from scratch
 */
export const projectInitPrompt = definePrompt(
  {
    name: "project-init",
    title: "Initialize New Project",
    description:
      "Guide to initialize a new shadcn-svelte project from scratch with the current CLI and selected package manager",
    schema: v.object({
      projectType: v.optional(
        v.pipe(
          v.picklist(["sveltekit", "vite", "astro"]),
          v.description("Type of project (sveltekit, vite, astro)"),
        ),
        "sveltekit",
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
  async ({ projectType = "sveltekit", packageManager }) => {
    const pm = await resolvePackageManager(packageManager);
    const runner = packageRunnerPrefix(pm);
    const init = shadcnCliCommand("init", pm);
    const dev = scriptCommand("dev", pm);

    const createStep =
      projectType === "sveltekit"
        ? `\`\`\`bash
${runner} sv create my-app --add tailwindcss
cd my-app
\`\`\`

Answer the Svelte CLI prompts for TypeScript and any optional tooling.`
        : projectType === "vite"
          ? `Start from an existing Svelte + Vite project (or create one with the Svelte CLI). Add Tailwind CSS with:

\`\`\`bash
${runner} sv add tailwindcss
\`\`\`

Add the \`$lib\` path alias in \`tsconfig.json\`, \`tsconfig.app.json\`, and \`vite.config.ts\` as shown in the current Vite installation doc.`
          : `Create the Astro project and add Svelte plus Tailwind:

\`\`\`bash
${
  pm === "npm"
    ? "npm create astro@latest my-app"
    : pm === "yarn"
      ? "yarn create astro my-app"
      : pm === "pnpm"
        ? "pnpm create astro@latest my-app"
        : "bun create astro@latest my-app"
}
cd my-app
${runner} astro add svelte
${runner} astro add tailwind
\`\`\`

Import the generated global CSS in your Astro page and configure the \`$lib\` alias in \`tsconfig.json\` as shown in the current Astro installation doc.`;

    const cssHint =
      projectType === "astro"
        ? "src/styles/global.css"
        : projectType === "vite"
          ? "your global CSS file (for example src/app.css)"
          : "src/routes/layout.css";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I want to start a new ${projectType} project with shadcn-svelte using ${pm}. Please provide a complete setup guide.`,
          },
        },
        {
          role: "assistant",
          content: {
            type: "text",
            text: `I'll help you initialize a ${projectType} project with shadcn-svelte using ${pm}. Fetch the live guides with \`shadcn-svelte-get\` (\`type: "doc"\`, names \`installation/${projectType}\`, \`theming\`, and \`cli\`) and follow them if they differ from the summary below.

## 1. Create the project

${createStep}

## 2. Initialize shadcn-svelte

Run the init command in the project root:

\`\`\`bash
${init}
\`\`\`

The CLI asks for the style/preset, base color, global CSS path (typically \`${cssHint}\`), and import aliases (\`$lib\`, \`$lib/components\`, \`$lib/components/ui\`, \`$lib/utils\`, \`$lib/hooks\`). Use a preset string from the shadcn-svelte design builder when you have one.

## 3. Verify the setup

Read the generated \`components.json\` and global CSS file. Then discover and install a first component with the live MCP:

1. Call \`shadcn-svelte-search\` or \`shadcn-svelte-list\` to find a verified component.
2. Call \`shadcn-svelte-get\` and run its \`installCommand\`.
3. Import it using the returned \`importPath\` and Svelte 5 usage snippet.

## 4. Start the app

\`\`\`bash
${dev}
\`\`\`

Dependencies for any install step use the project's ${pm} workflow (for example ${packageInstallLine("@lucide/svelte", pm)}). Do not add a second component library; use the live shadcn-svelte catalog and project tokens.`,
          },
        },
      ],
    };
  },
);
