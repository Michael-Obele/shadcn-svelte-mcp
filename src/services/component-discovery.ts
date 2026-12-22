/**
 * Registry discovery service.
 *
 * Fetches the live style-scoped shadcn-svelte registry index, which is the
 * single source of truth for UI components, blocks, charts, hooks and libs.
 * Component/docs descriptions and categories are supplied by the catalog in
 * `catalog.ts`.
 */

import { getFromCache, saveToCache } from "./cache-manager.js";
import { fetchJson } from "./http.js";
import {
  registryIndexUrl,
  resolveProjectContext,
  styleRegistryUrl,
  DEFAULT_REGISTRY,
  DEFAULT_STYLE,
} from "./project-context.js";

export type RegistryItemKind = "ui" | "block" | "chart" | "utility";

export interface ComponentInfo {
  name: string;
  category: string;
  relativeUrl?: string;
}

export interface RegistryEntry extends ComponentInfo {
  kind: RegistryItemKind;
  registryType: string;
}

export interface RegistryDiscovery {
  ui: ComponentInfo[];
  blocks: ComponentInfo[];
  charts: ComponentInfo[];
  utilities: ComponentInfo[];
}

interface RegistryIndexItem {
  name: string;
  type: string;
  relativeUrl?: string;
}

interface DiscoveryOptions {
  style?: string;
  registry?: string;
}

const inFlight = new Map<string, Promise<RegistryDiscovery>>();

async function fetchIndex(options: DiscoveryOptions = {}): Promise<RegistryIndexItem[]> {
  const context = await resolveProjectContext(options);
  const style = context.style || DEFAULT_STYLE;
  const registry = context.registry || DEFAULT_REGISTRY;
  const urls = [registryIndexUrl(registry, style)];

  // Legacy registries without style-scoped paths still serve /index.json.
  const legacyUrl = `${registry.replace(/\/+$/, "")}/index.json`;
  if (!urls.includes(legacyUrl)) urls.push(legacyUrl);

  let lastError: unknown;
  for (const url of urls) {
    try {
      return await fetchJson<RegistryIndexItem[]>(url);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError ?? new Error("Registry index unavailable");
}

function classify(
  items: RegistryIndexItem[],
): RegistryDiscovery {
  const ui: ComponentInfo[] = [];
  const blocks: ComponentInfo[] = [];
  const charts: ComponentInfo[] = [];
  const utilities: ComponentInfo[] = [];

  for (const item of items) {
    if (!item?.name) continue;
    const relativeUrl = item.relativeUrl;
    if (item.type === "registry:ui") {
      ui.push({ name: item.name, category: "component", relativeUrl });
    } else if (item.type === "registry:block") {
      if (item.name.startsWith("chart-")) {
        charts.push({ name: item.name, category: "chart", relativeUrl });
      } else {
        blocks.push({ name: item.name, category: "block", relativeUrl });
      }
    } else if (
      item.type === "registry:lib" ||
      item.type === "registry:hook"
    ) {
      utilities.push({ name: item.name, category: "utility", relativeUrl });
    }
  }

  ui.sort((a, b) => a.name.localeCompare(b.name));
  blocks.sort((a, b) => a.name.localeCompare(b.name));
  charts.sort((a, b) => a.name.localeCompare(b.name));
  utilities.sort((a, b) => a.name.localeCompare(b.name));
  return { ui, blocks, charts, utilities };
}

/**
 * Discovers registry items from the live style-scoped registry index.
 * Cached per style/registry URL and de-duplicated across concurrent calls.
 */
export async function discoverRegistry(
  options: DiscoveryOptions = {},
): Promise<RegistryDiscovery> {
  const context = await resolveProjectContext(options);
  const style = context.style || DEFAULT_STYLE;
  const registry = context.registry || DEFAULT_REGISTRY;
  const cacheKey = `registry-index:${styleRegistryUrl(registry, style)}`;
  const cached = await getFromCache<RegistryDiscovery>(cacheKey);
  if (cached) return cached;

  const existing = inFlight.get(cacheKey);
  if (existing) return existing;

  const pending = (async () => {
    const empty: RegistryDiscovery = {
      ui: [],
      blocks: [],
      charts: [],
      utilities: [],
    };
    try {
      const items = await fetchIndex({ style, registry });
      const result = classify(items);
      await saveToCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error("[Discovery] Registry index fetch failed:", error);
      return empty;
    }
  })();

  inFlight.set(cacheKey, pending);
  try {
    return await pending;
  } finally {
    inFlight.delete(cacheKey);
  }
}

/** Finds a registry entry by name across every registry item kind. */
export async function findRegistryEntry(
  name: string,
  options: DiscoveryOptions = {},
): Promise<{ entry: RegistryEntry; kind: RegistryItemKind } | undefined> {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return undefined;
  const registry = await discoverRegistry(options);
  const groups: Array<[RegistryItemKind, ComponentInfo[]]> = [
    ["ui", registry.ui],
    ["chart", registry.charts],
    ["block", registry.blocks],
    ["utility", registry.utilities],
  ];
  for (const [kind, entries] of groups) {
    const match = entries.find((item) => item.name.toLowerCase() === normalized);
    if (match) {
      return {
        entry: {
          ...match,
          kind,
          registryType:
            kind === "ui"
              ? "registry:ui"
              : kind === "block" || kind === "chart"
                ? "registry:block"
                : "registry:lib",
        },
        kind,
      };
    }
  }
  return undefined;
}
