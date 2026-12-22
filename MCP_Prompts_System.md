# MCP Prompts System

This document describes the comprehensive prompt system for the shadcn-svelte MCP server, designed to ensure intelligent CLI command usage, prevent hallucination, and provide guided workflows.

## 1. Overview

The MCP server implements a sophisticated system that combines user-triggered guided workflows (MCP Prompts) to deliver accurate, context-aware assistance for `shadcn-svelte`.

**Key Goals:**

- **Enforce a Tool-First Approach**: All responses must be verified using MCP tools before providing commands.
- **Prevent Hallucination**: The AI cannot invent components or commands; they must exist in the official documentation.
- **Ensure CLI Intelligence**: The server always fetches current CLI documentation for accurate command suggestions.

## 2. System Architecture

The system is built on several core components that work together to provide intelligent and reliable guidance.

- **MCP Prompts (`src/mcp/prompts/`)**: User-triggered guided workflows for common `shadcn-svelte` tasks, such as installing components or setting up theming. Each prompt is defined with `definePrompt` from `tmcp/prompt` and registered in `src/mcp/server.ts`.
- **MCP Tools (`src/mcp/tools/`)**: Tool-first verification is enforced by the underlying tools (`shadcn-svelte-get`, `shadcn-svelte-list`, `shadcn-svelte-search`), which fetch real-time documentation before any command is suggested.
- **Validation**: Prompts and tools are validated through the `#test-mcp` MCP channel (see CONTRIBUTING.md).

## 3. MCP Prompts (Guided Workflows)

The MCP server exposes five specialized prompts that users can trigger for step-by-step assistance with common tasks.

### 3.1. `install-component`

- **Purpose**: Provides a step-by-step guide to install a specific `shadcn-svelte` component.
- **Arguments**:
  - `component` (required): The name of the component to install.
  - `packageManager` (optional): The package manager to use (npm, yarn, pnpm, bun).
- **Example**: A user triggers the prompt with `component="button"`. The AI responds with a detailed installation guide, including the exact, verified CLI command.

### 3.2. `setup-theming`

- **Purpose**: Guides the user through setting up custom theming and CSS variables.
- **Arguments**:
  - `themeType` (optional): The type of theming setup (e.g., `basic`, `advanced`).
- **Example**: A user triggers the prompt for an `advanced` theming setup. The AI provides a comprehensive guide on using CSS variables and implementing dynamic theme switching.

### 3.3. `cli-usage`

- **Purpose**: Offers a comprehensive guide for using `shadcn-svelte` CLI commands.
- **Arguments**:
  - `command` (optional): A specific CLI command to learn about (e.g., `add`, `init`, `apply`, `registry build`).
  - `packageManager` (optional): The package manager to use (npm, yarn, pnpm, bun).
- **Example**: A user asks for help with the `add` command. The AI provides a detailed guide with examples and troubleshooting tips, fetched from the latest documentation.

### 3.4. `project-init`

- **Purpose**: Guides the user through initializing a new `shadcn-svelte` project from scratch.
- **Arguments**:
  - `projectType` (optional): The type of project (e.g., `sveltekit`, `vite`, `astro`).
  - `packageManager` (optional): The package manager to use (npm, yarn, pnpm, bun).
- **Example**: A user wants to start a `sveltekit` project. The AI provides a complete walkthrough for setting up the project and integrating `shadcn-svelte`.

### 3.5. `tool-usage`

- **Purpose**: Explains which MCP tool to reach for and in what order, including the `shadcn-svelte-get` → `bits-ui-get` chaining flow.
- **Arguments**: none.
- **Why it exists**: tool descriptions are always in context, so they stay short. The full routing rationale is offloaded here and only fetched on demand via `prompts/get`. The server's `instructions` string points at this prompt.
- **Example**: A user asks "why did you call `search` when I asked for a button?". The AI returns the tool hierarchy — `shadcn-svelte-get` first, `search` only for fuzzy discovery, `bits-ui-get` only after `get` exposes a primitive name.

### Technical Implementation

MCP Prompts are defined with a clear structure, including name, description, and arguments. A `getPromptMessages` function generates the contextual, step-by-step guidance for the AI to deliver.

```typescript
// MCP Prompt Specification Example
{
  name: "install-component",
  title: "Install shadcn-svelte Component",
  description: "Step-by-step guide to install a specific shadcn-svelte component",
  arguments: [
    {
      name: "component",
      description: "Name of the component to install",
      required: true
    }
  ]
}
```

## 4. Core Intelligence and Safeguards

The system's reliability is built on a foundation of strict rules and intelligent processes.

### 4.1. Tool-First Verification

Before providing any response involving commands or components, the AI **must** call the appropriate MCP tool to verify the information against the official documentation. It will never rely on internal knowledge.

- `shadcn-svelte-get` returns lean structured metadata by default (`installCommand`, `importPath`, `exports`, `dependencies`, `variants`, `sizes`, `usage`, `composition`); `detail: "full"` adds the complete docs page or registry source.
- Project context (`components.json` style/registry/aliases/iconLibrary; package manager from `package.json` `packageManager`/`devEngines`, lockfile, Bun runtime fallback, or explicit option) is auto-detected in local runs; callers can override `style` or `packageManager` (including `bun`). The `install-component`, `project-init`, and `cli-usage` prompts accept `packageManager` too.

**Process:**

1.  User asks: "How do I add a component?"
2.  AI internally calls `shadcnSvelteGetTool(name: "<verified name>", type: "component")` after discovering the name.
3.  AI uses the **exact** command returned by the tool in its response.

### 4.2. Anti-Hallucination Measures

Strict rules prevent the AI from inventing information:

- If a tool call confirms a component does **not** exist, the AI will inform the user and suggest verified alternatives.
- The AI will **never** invent CLI commands, component names, or properties.
- It corrects users who mention React-specific patterns (like `asChild`) and guides them toward the correct Svelte equivalents.

**Example:**

- **User**: "How do I use the `data-grid` component?"
- **AI**: "Let me check... I couldn't find a `data-grid` component. The available table-related components are `Table` and `DataTable`. Would you like help with one of those?"

### 4.3. CLI Command Intelligence

The system ensures all CLI command suggestions are accurate and up-to-date.

1.  It **always** fetches the latest CLI documentation using `shadcnSvelteGetTool(name: "cli", type: "doc")`.
2.  It verifies a component exists before suggesting the `add` command for it.
3.  It provides correct command variations for different package managers (pnpm, npm, yarn, bun).

**Validation:**

- ✅ **Correct**: `pnpm dlx shadcn-svelte@latest add button` (from official docs)
- ❌ **Wrong**: `npx shadcn-svelte add button` (invented or outdated)

## 5. Implementation for Developers

### 5.1. Prompt Structure

Each prompt is defined with `definePrompt` from `tmcp/prompt` in `src/mcp/prompts/`. A prompt declares its name, title, description, and a valibot schema for its arguments, then returns `{ messages: [...] }` guiding the assistant to verify with tools before answering.

```typescript
import { definePrompt } from "tmcp/prompt";
import * as v from "valibot";
import { resolvePackageManager } from "../../services/project-context.js";
import { buildInstallLine } from "../tools/utils/shadcn-utils.js";

export const installComponentPrompt = definePrompt(
  {
    name: "install-component",
    title: "Install shadcn-svelte Component",
    description:
      "Step-by-step guide to install a specific shadcn-svelte component with proper CLI usage",
    schema: v.object({
      component: v.pipe(
        v.string(),
        v.description("Name of the component to install (verify via the MCP)"),
      ),
      packageManager: v.optional(
        v.pipe(
          v.picklist(["npm", "yarn", "pnpm", "bun"]),
          v.description("Package manager to use"),
        ),
      ),
    }),
  },
  async ({ component, packageManager }) => {
    const pm = await resolvePackageManager(packageManager);
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I want to install the "${component}" component from shadcn-svelte using ${pm}.`,
          },
        },
        {
          role: "assistant",
          content: {
            type: "text",
            text: `Verify with shadcn-svelte-get, then run: ${buildInstallLine(component, pm)}`,
          },
        },
      ],
    };
  },
);
```

### 5.2. Tool Usage Patterns

- **Component Verification**: Always wrap component-related advice in a tool call to `shadcnSvelteGetTool` to confirm existence first.
- **CLI Documentation**: Fetch `shadcnSvelteGetTool(name: "cli", type: "doc")` for any questions related to the command-line interface.

### 5.3. Error Handling

- **Component Not Found**: If a tool call fails to find a component, use `shadcnSvelteListTool` to fetch and suggest available alternatives.
- **Tool Failures**: Communicate any tool errors clearly to the user and suggest a retry or an alternative approach.

## 6. Testing and Validation

A combination of automated and manual testing ensures the system's integrity.

- **MCP Channel Validation**: Trigger each prompt and tool via the `#test-mcp` MCP channel. Verify CLI doc access, component verification, non-existent component rejection, and command accuracy.
- **Manual Checklist**: For each prompt scenario, manually verify that the AI calls tools first, uses exact commands, and rejects non-existent components.

## 7. Usage Examples

### Adding a Component

- **User**: "Add a button component."
- **AI**: "Great! Let's add a button. [Tool call to verify 'button'] Perfect! Use this exact command: `pnpm dlx shadcn-svelte@latest add button`."

### Non-Existent Component Query

- **User**: "How do I use the `data-grid` component?"
- **AI**: "Let me check if that component exists... [Tool call fails] I couldn't find a 'data-grid' component. Here are the available table components: `Table`, `DataTable`. Would you like help with one of these instead?"

## 8. Future Enhancements

- Advanced error recovery patterns.
- Additional specialized MCP prompts for tasks like migration or debugging.

## 9. Contributing

When modifying the prompt system:

1.  Update the prompt definitions in `src/mcp/prompts/`.
2.  Register any new prompt in `src/mcp/server.ts`.
3.  Validate the prompts via the `#test-mcp` MCP channel.
4.  Run `bun run check` before committing.

## 10. Related Files

- `src/mcp/server.ts` - Prompt and tool registration
- `src/mcp/prompts/` - Prompt definitions (`cli-usage.ts`, `install-component.ts`, `project-init.ts`, `setup-theming.ts`, `tool-usage.ts`)
- `src/mcp/tools/` - Tool implementations
- `MCP_ARCHITECTURE.md`
