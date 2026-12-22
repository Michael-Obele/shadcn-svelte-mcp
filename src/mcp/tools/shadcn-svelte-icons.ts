import { defineTool } from "tmcp/tool";
import { tool } from "tmcp/utils";
import * as v from "valibot";
import { getFromCache, saveToCache } from "../../services/cache-manager.js";
import { fetchWithTimeout } from "../../services/http.js";
import { resolvePackageManager } from "../../services/project-context.js";
import {
  codeBlock,
  normalizeName as normalizeIconName,
  packageInstallLine,
  pascalCase,
} from "./utils/shadcn-utils.js";

function tokenVariants(token: string): string[] {
  // Light plural tolerance: "messages" also matches "message".
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) {
    return [token, token.slice(0, -1)];
  }
  return [token];
}

/**
 * Resolves a query string to an exact icon-name lookup, or returns
 * undefined to fall through to fuzzy scored search.
 *
 * - Comma-separated input is always treated as an explicit name list
 *   (e.g. 'truck, package').
 * - Otherwise the whole query is normalized first, so 'message circle'
 *   resolves to the exact icon 'message-circle'.
 * - Space-separated tokens are only treated as an exact lookup when
 *   EVERY token is a real icon name; otherwise fuzzy search runs so
 *   partial words like 'message circle chat' match across names + tags.
 */
function resolveNamesFromQuery(
  query: string,
  iconNameSet: Set<string>,
): string[] | undefined {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return undefined;

  if (trimmedQuery.includes(",")) {
    const parts = trimmedQuery
      .split(",")
      .map((name) => normalizeIconName(name))
      .filter((name) => name.length > 0);
    return parts.length > 0 ? parts : undefined;
  }

  const normalizedFull = normalizeIconName(trimmedQuery);
  if (normalizedFull && iconNameSet.has(normalizedFull)) {
    return [normalizedFull];
  }

  const tokens = tokenizeQuery(trimmedQuery);
  if (tokens.length > 1 && tokens.every((token) => iconNameSet.has(token))) {
    return tokens;
  }

  return undefined;
}

function tokenizeQuery(query: string): string[] {
  return query
    .split(/[\s,]+/)
    .map((part) => normalizeIconName(part))
    .filter((part) => part.length > 0);
}

function scoreIconMatch(
  iconName: string,
  query: string,
  tags: string[],
): number {
  const normalizedQuery = normalizeIconName(query);
  const queryTokens = tokenizeQuery(query);
  const nameLower = iconName.toLowerCase();
  let score = 0;

  if (normalizedQuery && nameLower === normalizedQuery) {
    score += 100;
  }

  if (normalizedQuery && nameLower.startsWith(normalizedQuery)) {
    score += 40;
  }

  if (normalizedQuery && nameLower.includes(normalizedQuery)) {
    score += 20;
  }

  // Multi-word queries reward icons matching MANY tokens (coverage), so
  // 'message circle chat' ranks 'message-circle' above plain 'circle'.
  let matchedTokens = 0;

  for (const token of queryTokens) {
    let tokenMatched = false;
    const variants = tokenVariants(token);

    for (const variant of variants) {
      // Singular fallbacks score slightly lower than the literal token.
      const weight = variant === token ? 1 : 0.8;
      if (nameLower === variant) {
        score += 90 * weight;
        tokenMatched = true;
        break;
      } else if (nameLower.startsWith(variant)) {
        score += 35 * weight;
        tokenMatched = true;
        break;
      } else if (variant.length > 2 && nameLower.includes(variant)) {
        score += 15 * weight;
        tokenMatched = true;
        break;
      }
    }

    for (const tag of tags) {
      const tagLower = tag.toLowerCase();
      for (const variant of variants) {
        const weight = variant === token ? 1 : 0.8;
        if (tagLower === variant) {
          score += 25 * weight;
          tokenMatched = true;
          break;
        } else if (
          variant.length > 2 &&
          tagLower.length > 2 &&
          (tagLower.includes(variant) ||
            (variant.length >= 4 &&
              tagLower.length >= 4 &&
              variant.includes(tagLower)))
        ) {
          score += 8 * weight;
          tokenMatched = true;
          break;
        }
      }
    }

    if (tokenMatched) {
      matchedTokens += 1;
    }
  }

  if (queryTokens.length > 1 && matchedTokens > 0) {
    score += matchedTokens * 30;
    if (matchedTokens === queryTokens.length) {
      score += 50;
    }
  }

  return score;
}

/**
 * Loads the Lucide tags asset (one entry per icon, with search tags).
 *
 * The tags file carries every icon key plus its tags, so the icon-nodes file
 * (another ~900 KB) is only a fallback when tags are unavailable.
 */
async function loadIconData(): Promise<{
  allIcons: string[];
  tagsData: Record<string, string[]>;
}> {
  const tagsUrl = "https://unpkg.com/lucide-static@latest/tags.json";
  try {
    const tags = await loadIconAsset<Record<string, string[]>>(
      tagsUrl,
      "tags data",
    );
    if (tags) {
      const allIcons = Object.keys(tags);
      if (allIcons.length > 0) {
        return { allIcons, tagsData: tags };
      }
    }
  } catch (error) {
    console.warn("[Icons] Tags asset failed, falling back to icon nodes:", error);
  }

  const iconsUrl = "https://unpkg.com/lucide-static@latest/icon-nodes.json";
  const iconData =
    (await loadIconAsset<Record<string, unknown>>(iconsUrl, "icon data")) ??
    {};
  return { allIcons: Object.keys(iconData), tagsData: {} };
}

/** Loads a JSON asset: cache first (memory/KV/disk), then the CDN. */
async function loadIconAsset<T extends object>(
  url: string,
  label: string,
  required = true,
): Promise<T | null> {
  const cached = await getFromCache<T>(url);
  if (cached && Object.keys(cached).length > 0) return cached;

  console.log(`[Icons] Fetching ${label} from CDN...`);
  const response = await fetchWithTimeout(url);
  if (!response.ok) {
    if (required) {
      throw new Error(`Failed to fetch ${label}: ${response.status}`);
    }
    return null;
  }
  const data = (await response.json()) as T;
  await saveToCache(url, data);
  return data;
}

interface IconsRenderData {
  query?: string;
  requestedNames: string[];
  allIconsCount: number;
  totalCount: number;
  icons: string[];
  hasMore: boolean;
  limit: number;
  tags: Record<string, string[]>;
  importLimit: number;
  packageManager?: "npm" | "yarn" | "pnpm" | "bun";
  missingIcons: string[];
}

/** Renders the icons response: matches, usage examples, recommendation. */
function renderIconsMarkdown(data: IconsRenderData): string {
  const {
    query,
    requestedNames,
    allIconsCount,
    totalCount,
    icons,
    hasMore,
    limit,
    tags,
    importLimit,
    packageManager,
    missingIcons,
  } = data;

  let iconList = `# Lucide Icons${query ? ` (search: "${query}")` : ""}\n\n`;
  iconList += `Found **${totalCount}** icon${totalCount !== 1 ? "s" : ""}`;
  iconList += ` (showing ${icons.length})${hasMore ? ` — showing first ${limit}` : ""}\n\n`;

  if (icons.length === 0) {
    // Build friendly message depending on query/names provided
    if (requestedNames.length > 0) {
      iconList += `No icons found for names: ${requestedNames.join(", ")}.\n\n`;
    } else if (query) {
      iconList += `No icons found matching "${query}".\n\n`;
    } else {
      iconList += `No icons found.\n\n`;
    }
    iconList += `**Tips:**\n`;
    iconList += `- Try different keywords (e.g., "arrow", "user", "file")\n`;
    iconList += `- Use singular form (e.g., "star" instead of "stars")\n`;
    iconList += `- Be more generic (e.g., "shape" instead of "triangle")\n`;
  } else {
    iconList += `## Icons\n\n`;
    for (const iconName of icons) {
      const iconTags = tags[iconName];
      iconList += `- **${iconName}**`;
      if (iconTags && iconTags.length > 0) {
        const displayTags = iconTags.slice(0, 5);
        iconList += ` (${displayTags.join(", ")})`;
        if (iconTags.length > 5) {
          iconList += ` +${iconTags.length - 5} more`;
        }
      }
      iconList += `\n`;
    }

    if (hasMore) {
      iconList += `\n_...and ${totalCount - limit} more. Refine your search or increase the limit._\n`;
    }

    iconList += `\n\n## Usage\n\n`;
    iconList += `${codeBlock(
      "bash",
      `# Install @lucide/svelte (only if not already installed)\n${packageInstallLine(
        "@lucide/svelte",
        packageManager,
      )}`,
    )}\n\n`;

    // Show individual examples for each icon (up to importLimit)
    const exampleIcons = icons.slice(0, importLimit);
    for (const iconName of exampleIcons) {
      const pascalName = pascalCase(iconName);
      iconList += `${codeBlock(
        "svelte",
        `<script>\n  import { ${pascalName} } from '@lucide/svelte';\n</script>\n\n<${pascalName} />`,
      )}\n\n`;
    }

    if (icons.length > importLimit) {
      const remaining = icons.length - importLimit;
      iconList += `*...and ${remaining} more icon${remaining !== 1 ? "s" : ""}. Increase \`importLimit\` to see more examples.*\n\n`;
    }
  }

  iconList += `\n**Total icons available:** ${allIconsCount}\n`;
  iconList += `**Search tips:** Try keywords like "arrow", "user", "file", "check", "heart", "star", etc.\n`;

  if (missingIcons.length) {
    iconList += `\n**Missing icons:** ${missingIcons.join(", ")}\n`;
  }

  // Heuristic & recommendation: if many matches, recommend the best candidate
  if (query && icons.length > 1) {
    let recommendedIcon: string | null = null;
    let recommendedReason = "";
    let bestScore = -1;
    for (const ic of icons) {
      const sc = scoreIconMatch(ic, query || "", tags[ic] || []);
      if (sc > bestScore) {
        bestScore = sc;
        recommendedIcon = ic;
      }
    }
    if (recommendedIcon && bestScore > 0) {
      // determine simple reason label
      if (query && query.toLowerCase() === recommendedIcon.toLowerCase())
        recommendedReason = "exact match";
      else if (
        query &&
        recommendedIcon.toLowerCase().startsWith(query.toLowerCase())
      )
        recommendedReason = "name starts with query";
      else recommendedReason = "highest relevance based on tags and name";
      iconList += `\n**Recommended icon:** **${recommendedIcon}** (${recommendedReason}).\n`;
      iconList += `If you only need one icon, pass it via \`names\` or set \`limit: 1\`.\n`;
    }
  }

  return iconList;
}

// Tool for searching and browsing Lucide icons
export const shadcnSvelteIconsTool = defineTool(
  {
    name: "shadcn-svelte-icons",
    description:
      "Search real Lucide icons for @lucide/svelte by name or tag. Icons only (not components). Check components.json iconLibrary first: only use this tool when the project uses Lucide. Accepts comma- or space-separated names (e.g. 'truck, package').",
    schema: v.object({
      query: v.optional(
        v.pipe(
          v.string(),
          v.description(
            "Search term to filter icons (searches icon names and tags), or multiple icon names separated by commas or spaces (e.g., 'truck, package, dashboard' or 'truck package dashboard')",
          ),
        ),
      ),
      // `names` allows an agent to request a specific set of icons by name
      names: v.optional(
        v.pipe(
          v.array(v.string()),
          v.description(
            "Specific icon names to return (e.g., ['arrow-left', 'user'])",
          ),
        ),
      ),
      importLimit: v.optional(
        v.pipe(
          v.number(),
          v.description(
            "Maximum number of icon imports to show in the snippet (default: 10). This prevents long import lines but can be increased if needed.",
          ),
        ),
        10,
      ),
      limit: v.optional(
        v.pipe(
          v.number(),
          v.description("Maximum number of icons to return (default: 50)"),
        ),
        50,
      ),
      packageManager: v.optional(
        v.pipe(
          v.picklist(["npm", "yarn", "pnpm", "bun"]),
          v.description(
            "Package manager for install commands (npm, yarn, pnpm, or bun). Auto-detects from package.json packageManager, lockfile, or Bun runtime when omitted.",
          ),
        ),
      ),
    }),
  },
  async (input) => {
    const { query, limit = 50, importLimit = 10, packageManager } = input;
    let { names } = input;

    try {
      const pm = await resolvePackageManager(packageManager);
      const { allIcons, tagsData } = await loadIconData();

      // Resolve multi-name queries against the real icon list. Space-separated
      // words fall through to fuzzy search unless every word (or the dashed
      // whole) is an exact icon name.
      if (query && !names) {
        names = resolveNamesFromQuery(
          query,
          new Set(allIcons.map((name) => name.toLowerCase())),
        );
      }

      // Filter icons if query provided
      let filteredIcons = allIcons;
      if (names && names.length > 0) {
        const normalizedNames = names.map((name) => normalizeIconName(name));
        const nameSet = new Set(normalizedNames);
        filteredIcons = allIcons.filter((iconName) =>
          nameSet.has(iconName.toLowerCase()),
        );
      } else if (query) {
        const scoredIcons = allIcons
          .map((iconName) => {
            const tags = tagsData[iconName] || [];
            return {
              iconName,
              score: scoreIconMatch(iconName, query, tags),
            };
          })
          .filter(({ score }) => score > 0)
          .sort((left, right) => {
            if (right.score !== left.score) {
              return right.score - left.score;
            }

            if (left.iconName.length !== right.iconName.length) {
              return left.iconName.length - right.iconName.length;
            }

            return left.iconName.localeCompare(right.iconName);
          });

        filteredIcons = scoredIcons.map(({ iconName }) => iconName);
      }

      // Apply limit
      const limitedIcons = filteredIcons.slice(0, limit);
      const hasMore = filteredIcons.length > limit;

      // Determine missing names (explicit `names` that don't exist)
      const missingIcons: string[] = [];
      if (names && names.length > 0) {
        for (const nm of names) {
          const normalizedName = normalizeIconName(nm);
          if (!allIcons.some((a) => a.toLowerCase() === normalizedName)) {
            missingIcons.push(nm);
          }
        }
      }

      return tool.text(
        renderIconsMarkdown({
          query,
          requestedNames: names ?? [],
          allIconsCount: allIcons.length,
          totalCount: filteredIcons.length,
          icons: limitedIcons,
          hasMore,
          limit,
          tags: tagsData,
          importLimit,
          packageManager: pm,
          missingIcons,
        }),
      );
    } catch (error) {
      return tool.error(`Error fetching icon data: ${error}`);
    }
  },
);
