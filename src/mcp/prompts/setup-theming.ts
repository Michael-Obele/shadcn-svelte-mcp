import { definePrompt } from "tmcp/prompt";
import * as v from "valibot";

/**
 * Prompt: Setup custom theming for shadcn-svelte
 */
export const setupThemingPrompt = definePrompt(
  {
    name: "setup-theming",
    title: "Setup Custom Theming",
    description:
      "Guide to set up custom theming and semantic CSS tokens for shadcn-svelte",
    schema: v.object({
      themeType: v.optional(
        v.pipe(
          v.picklist(["basic", "advanced", "custom-colors"]),
          v.description("Type of theming setup (basic, advanced, custom-colors)"),
        ),
        "basic",
      ),
    }),
  },
  async ({ themeType = "basic" }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `I want to set up custom theming for shadcn-svelte. Please provide a guide for ${themeType} theming setup.`,
        },
      },
      {
        role: "assistant",
        content: {
          type: "text",
          text: `I'll help you set up ${themeType} theming for shadcn-svelte. Fetch the live guide with \`shadcn-svelte-get({ name: "theming", type: "doc" })\` and follow it if details differ.

## How theming works

shadcn-svelte uses semantic CSS variables (tokens) in your global CSS file, mapped into Tailwind utilities with \`@theme inline\`. Examples: \`background\`/\`foreground\`, \`primary\`/\`primary-foreground\`, \`muted\`/\`muted-foreground\`, \`destructive\`, \`border\`, \`input\`, \`ring\`, chart tokens, and sidebar tokens. Override those tokens instead of rewriting component classes. Dark mode overrides the same tokens under a \`.dark\` selector.

${
  themeType === "basic"
    ? `## Basic theme setup

1. Read \`components.json\` to find the global CSS file (for SvelteKit usually \`src/routes/layout.css\`).
2. Keep the project's preset/style. Adjust semantic tokens under \`:root\` and \`.dark\` using OKLCH values, and expose any new tokens in \`@theme inline\`:

\`\`\`css
:root {
  --radius: 0.625rem;
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
}
.dark {
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
}
@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --radius-lg: var(--radius);
}
\`\`\``
    : themeType === "advanced"
      ? `## Advanced theme setup

Use a preset from \`https://shadcn-svelte.com/create\` (or apply one with the CLI) and make theme switching explicit:

- Keep semantic tokens in the global CSS file, with matching \`:root\` and \`.dark\` values.
- Use the project's dark-mode approach (for example \`mode-watcher\` with a \`.dark\` class) and verify hydration/SSR.
- Derive radius tokens from \`--radius\` in \`@theme inline\` so one variable controls the scale.
- Apply presets with the CLI's \`apply\` command; fetch the live \`cli\` doc for exact flags.`
      : `## Custom colors

Define brand tokens as semantic pairs instead of raw palette classes:

\`\`\`css
:root {
  --brand: oklch(0.62 0.2 145);
  --brand-foreground: oklch(0.98 0.02 145);
}
.dark {
  --brand: oklch(0.7 0.17 145);
  --brand-foreground: oklch(0.2 0.03 145);
}
@theme inline {
  --color-brand: var(--brand);
  --color-brand-foreground: var(--brand-foreground);
}
\`\`\`

Then use \`bg-brand\` / \`text-brand-foreground\` and check contrast in both themes.`
}

## Apply and verify

Components consume these tokens automatically through Tailwind utilities. For custom tokens, add both the variable and its \`--color-*\` mapping, run the project's check/build, and verify light/dark contrast and focus rings in the UI. Inspect installed components through \`shadcn-svelte-get\` before overriding their variants or styles.`,
        },
      },
    ],
  }),
);
