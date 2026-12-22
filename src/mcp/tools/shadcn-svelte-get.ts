import { defineTool } from "tmcp/tool";
import { tool } from "tmcp/utils";
import * as v from "valibot";
import {
  fetchComponentDocs,
  fetchGeneralDocs,
  type FetchResult,
} from "../../services/doc-fetcher.js";
import {
  resolvePackageManager,
  resolveProjectContext,
} from "../../services/project-context.js";
import { findRegistryEntry } from "../../services/component-discovery.js";
import {
  fetchRegistryItem,
  fetchRegistryItemData,
  registryDependenciesOf,
  registryExports,
  registryImportPath,
  extractComposition,
  extractVariantAxes,
  extractExamples,
  extractVariants,
  extractSizes,
  extractSummary,
  sanitizeContent,
  getInstallCommand,
  getImportPath,
  getFirstCodeBlock,
  extractBitsUiName,
  toJson,
  shadcnComponentUrl,
  registryBlockUrl,
  type RegistryItem,
  DISCOVER_STEPS,
  SVELTE_RULES,
  BLOCK_CHART_RULES,
} from "./utils/shadcn-utils.js";

/**
 * Response interface for structured JSON output.
 * Lean responses carry metadata + one usage snippet; `detail: "full"` adds
 * the complete docs page or registry source files.
 */
interface ToolResponse {
  success: boolean;
  name?: string;
  type?: "component" | "block" | "chart" | "doc" | "theme" | "unknown";
  description?: string;
  tooling?: {
    primary: "shadcn-svelte-get";
    bitsUi?: {
      available: boolean;
      exactName?: string;
      onlyFor?: string;
      reason?: string;
    };
  };
  installCommand?: {
    packageManagers: {
      npm: string;
      yarn: string;
      pnpm: string;
      bun: string;
    };
    cliOptions: Record<string, string>;
  };
  importPath?: string;
  exports?: string[];
  dependencies?: string[];
  registryDependencies?: string[];
  files?: string[];
  docs?: {
    main?: string;
    primitive?: string;
    bitsuiName?: string;
  };
  usage?: {
    summary?: string;
    code?: string;
  };
  variants?: string[];
  /** Prop values for the component's `size` axis, when it declares one. */
  sizes?: string[];
  composition?: string;
  contextRules?: string[];
  rawContent?: string;
  error?: string;
  suggestion?: string;
  nextSteps?: string[];
  // Metadata for non-component docs
  metadata?: {
    url?: string;
    title?: string;
    [key: string]: any;
  };
}

// PRIMARY TOOL - Tool for getting detailed information about components or documentation
export const shadcnSvelteGetTool = defineTool(
  {
    name: "shadcn-svelte-get",
    description:
      "PRIMARY tool for shadcn-svelte. Get any component, block, chart, or doc by name. Returns installCommand, importPath, exports, dependencies, variants, sizes, usage, and (when present) composition. Lean by default; pass detail:\"full\" for the complete docs page or registry source files. The registry style auto-detects from components.json (nova default). Svelte only, not React. If the response includes tooling.bitsUi.exactName, that is the only value to pass to bits-ui-get.",
    schema: v.object({
      name: v.pipe(
        v.string(),
        v.description("Name of the component or documentation section"),
      ),
      type: v.pipe(
        v.picklist(["component", "doc"]),
        v.description(
          "Type: 'component' for UI components/blocks/charts/registry items, 'doc' for documentation",
        ),
      ),
      packageManager: v.optional(
        v.pipe(
          v.picklist(["npm", "yarn", "pnpm", "bun"]),
          v.description(
            "Preferred package manager for rendered install snippets (npm, yarn, pnpm, or bun). Auto-detects from package.json packageManager, lockfile, or Bun runtime when omitted.",
          ),
        ),
      ),
      style: v.optional(
        v.pipe(
          v.string(),
          v.description(
            "Registry style (e.g. nova, vega, lyra). Defaults to components.json style, then nova.",
          ),
        ),
      ),
      detail: v.optional(
        v.pipe(
          v.picklist(["lean", "full"]),
          v.description(
            "lean (default) returns structured metadata and one usage snippet; full adds rawContent (complete docs page or registry file sources).",
          ),
        ),
        "lean",
      ),
    }),
  },
  async ({ name, type, packageManager, style, detail = "lean" }) => {
    const respond = (response: ToolResponse) => tool.text(toJson(response));
    const options = { style };
    const pm = await resolvePackageManager(packageManager);
    const context = await resolveProjectContext(options);

    /** Shared metadata for any registry-sourced item. */
    const registryFields = (
      itemName: string,
      item: RegistryItem | undefined,
      entryKind?: "ui" | "block" | "chart" | "utility",
    ): ToolResponse => {
      const isChart =
        entryKind === "chart" ||
        (item?.type === "registry:block" &&
          itemName.startsWith("chart-"));
      const isBlock =
        entryKind === "block" ||
        isChart ||
        item?.type === "registry:block";
      const responseType = isChart ? "chart" : isBlock ? "block" : "component";
      const exports = registryExports(item);
      const files = (item?.files ?? [])
        .map((file) => file.target || file.path)
        .filter((file): file is string => Boolean(file));

      return {
        success: true,
        name: itemName,
        type: responseType,
        description:
          item?.description ||
          (responseType === "component"
            ? `UI component (registry source): ${itemName}`
            : `Block/Chart component: ${itemName}`),
        installCommand: getInstallCommand(itemName),
        importPath: registryImportPath(item, itemName),
        ...(exports.length > 0 ? { exports } : {}),
        dependencies: registryDependenciesOf(item),
        ...(item?.registryDependencies?.length
          ? { registryDependencies: item.registryDependencies }
          : {}),
        ...(files.length > 0 ? { files } : {}),
        docs: {
          main:
            responseType === "component"
              ? shadcnComponentUrl(itemName)
              : registryBlockUrl(itemName),
        },
        contextRules:
          responseType === "component" ? SVELTE_RULES : BLOCK_CHART_RULES,
      };
    };

    /** Builds the success envelope for a registry-sourced item. */
    const registryResponse = async (
      itemName: string,
      item: RegistryItem | undefined,
      entryKind?: "ui" | "block" | "chart" | "utility",
    ): Promise<ToolResponse> => {
      const response = registryFields(itemName, item, entryKind);
      if (detail === "full") {
        const full = await fetchRegistryItem(itemName, pm, options);
        if (full.code) response.rawContent = full.code;
      }
      return response;
    };

    try {
      if (type === "component") {
        const entry = await findRegistryEntry(name, {
          style: context.style,
          registry: context.registry,
        });

        // Blocks and charts live only in the registry; skip the docs fetch.
        if (entry?.kind === "block" || entry?.kind === "chart") {
          const item = await fetchRegistryItemData(name, options);
          if (item) {
            return respond(
              await registryResponse(name, item, entry.kind),
            );
          }
          return respond({
            success: false,
            error: `Block/Chart "${name}" not found in the ${context.style} registry`,
            suggestion: `The block/chart name "${name}" may not exist. Use shadcn-svelte-list to discover available blocks and charts.`,
            nextSteps: [
              `1. Use shadcn-svelte-list with type "blocks" or "charts" to see all available blocks and charts`,
              `2. Check the correct spelling - block/chart names are case-sensitive`,
              `3. Visit https://shadcn-svelte.com/blocks to browse all available blocks`,
            ],
          });
        }

        // Regular component (or an unknown name): docs and registry in parallel.
        const [result, registryItem] = await Promise.all([
          fetchComponentDocs(name, { useCache: true }),
          fetchRegistryItemData(name, options),
        ]);

        if (!result.success || !result.content) {
          // Registry-only items (e.g. form) have no docs page but exist in the registry.
          if (registryItem) {
            return respond(
              await registryResponse(name, registryItem, entry?.kind),
            );
          }

          return respond({
            success: false,
            error: result.error || `Component "${name}" not found`,
            suggestion: `The component name "${name}" may not exist in shadcn-svelte. Available components can be discovered.`,
            nextSteps: DISCOVER_STEPS,
          });
        }

        const rawContent = sanitizeContent(result.content);
        const title = result.metadata?.title || name;
        const summary = extractSummary(rawContent);
        const examples = extractExamples(rawContent);

        // The registry is the source of truth for what actually gets installed.
        // Without it every structured field below would be a guess, and guesses
        // here are worse than absent: a wrong import or dependency list makes
        // the agent write code that does not build.
        const registryDeps = registryDependenciesOf(registryItem);
        const axes = extractVariantAxes(registryItem);
        const exports = registryExports(registryItem);

        // The registry config wins outright when present: it is the code that
        // ships, and the docs drift from it (button's docs demonstrate
        // `size="xs"`, which the registry never defines). Docs are only a
        // fallback for components with no registry entry.
        const docVariants = extractVariants(rawContent, title).map(
          (v) => v.name,
        );
        const docSizes = extractSizes(rawContent, title);
        const variants = axes.variants ?? docVariants;
        const sizes = axes.sizes ?? docSizes;

        // Prefer the "Usage" section as the canonical snippet: it is the
        // smallest thing that compiles. Falling back to every example in the
        // page (the old behaviour) duplicated rawContent wholesale.
        const usageSection = examples.find(
          (e) => e.title.toLowerCase() === "usage",
        );
        const primaryCode =
          usageSection?.code ??
          examples[0]?.code ??
          getFirstCodeBlock(rawContent);

        const bitsUiName = extractBitsUiName(result.bitsUiUrl);

        const response: ToolResponse = {
          success: true,
          name: result.metadata?.title || name,
          type: "component",
          description: summary || `Displays a ${name} component.`,
          tooling: {
            primary: "shadcn-svelte-get",
            bitsUi: bitsUiName
              ? {
                  available: true,
                  exactName: bitsUiName,
                  onlyFor: `Only use bits-ui-get if you need lower-level primitive internals for \"${bitsUiName}\". For normal shadcn-svelte wrapper usage, stay with shadcn-svelte-get.`,
                }
              : {
                  available: false,
                  reason:
                    "No underlying Bits UI primitive was exposed for this component response, so bits-ui-get is not needed.",
                },
          },
          installCommand: getInstallCommand(name),
          importPath:
            registryImportPath(registryItem, name) ?? getImportPath(name),
          ...(exports.length > 0 ? { exports } : {}),
          // Only report what the registry states. `bits-ui` is not assumed:
          // several components (button, card) are plain elements and do not
          // depend on a primitive package at all.
          dependencies: registryDeps,
          ...(registryItem?.registryDependencies?.length
            ? { registryDependencies: registryItem.registryDependencies }
            : {}),
          docs: {
            main: shadcnComponentUrl(name),
            primitive: result.bitsUiUrl,
            bitsuiName: bitsUiName,
          },
          usage: {
            summary: summary || `How to use the ${title} component.`,
            code: primaryCode,
          },
          variants: variants.length > 0 ? variants : undefined,
          sizes: sizes.length > 0 ? sizes : undefined,
          composition: extractComposition(rawContent),
          contextRules: [
            ...SVELTE_RULES,
            bitsUiName
              ? `Use this shadcn-svelte wrapper for standard app code. Only call bits-ui-get when you specifically need the lower-level \"${bitsUiName}\" primitive internals.`
              : "If no docs.bitsuiName is present, do not switch to bits-ui-get.",
          ],
          ...(detail === "full" ? { rawContent } : {}),
        };
        return respond(response);
      } else if (type === "doc") {
        let result: FetchResult | null = null;

        // Try path directly if it has a slash
        if (name.includes("/")) {
          result = await fetchGeneralDocs(`/docs/${name}`, { useCache: true });
          if (!result.success)
            result = await fetchGeneralDocs(`/${name}`, { useCache: true });
        }

        // Try standard roots
        if (!result || !result.success) {
          const searchPaths = name
            ? [
                `/docs/${name}`,
                `/docs/installation/${name}`,
                `/docs/cli/${name}`,
                `/${name}`,
              ]
            : [`/docs`];
          for (const path of searchPaths) {
            result = await fetchGeneralDocs(path, { useCache: true });
            if (result.success) break;
          }
        }

        if (!result || !result.success || !result.content) {
          return respond({
            success: false,
            error: result?.error || `Documentation "${name}" not found`,
          });
        }

        const content = sanitizeContent(result.content);
        return respond({
          success: true,
          name: result.metadata?.title || name,
          type: "doc",
          description: extractSummary(content),
          docs: {
            main: result.metadata?.url,
          },
          usage: {
            summary: extractSummary(content) || "Primary usage snippet.",
            code: getFirstCodeBlock(content),
          },
          rawContent: content,
          metadata: result.metadata,
        });
      }

      throw new Error(`Invalid type "${type}"`);
    } catch (error) {
      return respond({
        success: false,
        error: `Error retrieving ${type} "${name}": ${error instanceof Error ? error.message : error}`,
      });
    }
  },
);
