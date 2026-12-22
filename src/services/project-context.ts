/**
 * Project context detection.
 *
 * shadcn-svelte serves registries per style:
 *   <registry>/styles/<style>/index.json
 *
 * When the MCP runs locally (stdio) it can read the user's `components.json`
 * and lockfile, so callers get the right style, registry and package manager
 * without repeating them on every tool call. Hosted HTTP runs fall back to the
 * CLI defaults (style `nova`, official registry, npm).
 */

export type PackageManager = "npm" | "yarn" | "pnpm" | "bun";

export const DEFAULT_STYLE = "nova";
export const DEFAULT_REGISTRY = "https://shadcn-svelte.com/registry";

export interface ProjectConfig {
  style?: string;
  registry?: string;
  base?: string;
  iconLibrary?: string;
  aliases?: {
    ui?: string;
    components?: string;
    lib?: string;
    utils?: string;
    hooks?: string;
  };
}

export interface ProjectContext {
  style: string;
  registry: string;
  packageManager?: PackageManager;
  config?: ProjectConfig;
}

export interface ProjectManifest {
  packageManager?: PackageManager;
}

const PACKAGE_MANAGERS = ["npm", "yarn", "pnpm", "bun"] as const;

function asPackageManager(value: unknown): PackageManager | undefined {
  if (typeof value !== "string") return undefined;
  const name = value.trim().toLowerCase().split("@")[0];
  return (PACKAGE_MANAGERS as readonly string[]).includes(name)
    ? (name as PackageManager)
    : undefined;
}

/**
 * Reads the `packageManager` field (and pnpm's `devEngines.packageManager`)
 * from a parsed package.json. Explicit project declarations win over lockfiles.
 */
export function parseProjectManifest(raw: unknown): ProjectManifest {
  if (!raw || typeof raw !== "object") return {};
  const value = raw as Record<string, unknown>;
  const direct = asPackageManager(value.packageManager);
  if (direct) return { packageManager: direct };

  const devEngines = value.devEngines as
    | { packageManager?: { name?: unknown } }
    | undefined;
  const devEngine = asPackageManager(devEngines?.packageManager?.name);
  return devEngine ? { packageManager: devEngine } : {};
}

/** Reads the fields the MCP cares about from a parsed `components.json`. */
export function parseProjectConfig(raw: unknown): ProjectConfig {
  if (!raw || typeof raw !== "object") return {};
  const value = raw as Record<string, unknown>;
  const config: ProjectConfig = {};

  if (typeof value.style === "string" && value.style.trim()) {
    config.style = value.style.trim();
  }
  if (typeof value.registry === "string" && value.registry.trim()) {
    config.registry = value.registry.trim();
  }
  if (typeof value.base === "string" && value.base.trim()) {
    config.base = value.base.trim();
  }
  if (
    typeof value.iconLibrary === "string" &&
    value.iconLibrary.trim()
  ) {
    config.iconLibrary = value.iconLibrary.trim();
  }
  if (value.aliases && typeof value.aliases === "object") {
    const aliases = value.aliases as Record<string, unknown>;
    const parsed: NonNullable<ProjectConfig["aliases"]> = {};
    for (const key of ["ui", "components", "lib", "utils", "hooks"] as const) {
      if (typeof aliases[key] === "string" && aliases[key]) {
        parsed[key] = aliases[key] as string;
      }
    }
    if (Object.keys(parsed).length > 0) config.aliases = parsed;
  }

  return config;
}

/**
 * Resolves the style-scoped registry root.
 *
 * Mirrors the shadcn-svelte CLI: legacy TW3 registries are already scoped to a
 * style, and a registry URL that already ends in `/styles/<style>` is left
 * untouched so callers can pass a fully resolved URL.
 */
export function styleRegistryUrl(
  registry: string = DEFAULT_REGISTRY,
  style: string = DEFAULT_STYLE,
): string {
  const clean = registry.replace(/\/+$/, "");
  if (clean.startsWith("https://tw3.shadcn-svelte.com")) return clean;
  if (/\/styles\/[^/]+$/.test(clean)) return clean;
  return `${clean}/styles/${encodeURIComponent(style || DEFAULT_STYLE)}`;
}

/** Style-scoped registry index URL. */
export function registryIndexUrl(
  registry: string = DEFAULT_REGISTRY,
  style: string = DEFAULT_STYLE,
): string {
  return `${styleRegistryUrl(registry, style)}/index.json`;
}

/** Resolves a registry item URL against the style-scoped registry root. */
export function styleRegistryItemUrl(
  registry: string,
  style: string,
  relativeUrlOrName: string,
): string {
  if (/^https?:\/\//i.test(relativeUrlOrName)) return relativeUrlOrName;
  const base = styleRegistryUrl(registry, style);
  const suffix = relativeUrlOrName.replace(/^\/+/, "");
  return `${base}/${suffix.endsWith(".json") ? suffix : `${suffix}.json`}`;
}

/**
 * Infers the package manager from an explicit package.json declaration or
 * lockfile. Explicit `packageManager` wins over lockfiles.
 */
export function inferPackageManager(
  files: string[],
  manifest: ProjectManifest = {},
): PackageManager | undefined {
  if (manifest.packageManager) return manifest.packageManager;
  const names = new Set(files);
  if (names.has("bun.lock") || names.has("bun.lockb")) return "bun";
  if (names.has("pnpm-lock.yaml")) return "pnpm";
  if (names.has("yarn.lock")) return "yarn";
  if (names.has("package-lock.json")) return "npm";
  return undefined;
}

function envStyle(): string | undefined {
  try {
    return process.env.SHADCN_SVELTE_STYLE?.trim() || undefined;
  } catch {
    return undefined;
  }
}

function envRegistry(): string | undefined {
  try {
    return process.env.SHADCN_SVELTE_REGISTRY?.trim() || undefined;
  } catch {
    return undefined;
  }
}

function envPackageManager(): PackageManager | undefined {
  try {
    return asPackageManager(process.env.SHADCN_SVELTE_PACKAGE_MANAGER);
  } catch {
    return undefined;
  }
}

function isBunRuntime(): boolean {
  try {
    return Boolean((process.versions as Record<string, string | undefined>)?.bun);
  } catch {
    return false;
  }
}

const cachedContexts = new Map<string, Promise<ProjectContext>>();

async function readProjectContext(cwd: string): Promise<ProjectContext> {
  let config: ProjectConfig = {};
  let packageManager: PackageManager | undefined;

  try {
    // Dynamic import keeps the module loadable on non-fs runtimes.
    const [fs, path] = await Promise.all([
      import("node:fs/promises"),
      import("node:path"),
    ]);

    const [componentsRaw, packageRaw, entries] = await Promise.all([
      fs
        .readFile(path.join(cwd, "components.json"), "utf-8")
        .catch(() => undefined),
      fs.readFile(path.join(cwd, "package.json"), "utf-8").catch(() => undefined),
      fs.readdir(cwd).catch(() => [] as string[]),
    ]);

    if (componentsRaw) {
      try {
        config = parseProjectConfig(JSON.parse(componentsRaw));
      } catch {
        // Malformed components.json; defaults apply.
      }
    }

    let manifest: ProjectManifest = {};
    if (packageRaw) {
      try {
        manifest = parseProjectManifest(JSON.parse(packageRaw));
      } catch {
        // Malformed package.json; fall back to lockfile detection.
      }
    }

    packageManager = inferPackageManager(entries, manifest);
  } catch {
    // Non-Node runtime; defaults apply.
  }

  return {
    style: config.style || DEFAULT_STYLE,
    registry: config.registry || DEFAULT_REGISTRY,
    packageManager,
    config,
  };
}

/** Returns cached project context for the current working directory. */
export async function getProjectContext(): Promise<ProjectContext> {
  let cwd = "";
  try {
    cwd = process.cwd();
  } catch {
    // Non-Node runtime; use a shared empty key.
  }
  let pending = cachedContexts.get(cwd);
  if (!pending) {
    pending = readProjectContext(cwd);
    cachedContexts.set(cwd, pending);
  }
  return pending;
}

/** Resolves context with env and per-call overrides taking precedence. */
export async function resolveProjectContext(
  overrides: { style?: string; registry?: string } = {},
): Promise<ProjectContext> {
  const base = await getProjectContext();
  return {
    ...base,
    style:
      overrides.style?.trim() || envStyle() || base.style || DEFAULT_STYLE,
    registry:
      overrides.registry?.trim() ||
      envRegistry() ||
      base.registry ||
      DEFAULT_REGISTRY,
  };
}

/**
 * Package manager for rendered install commands.
 *
 * Precedence: explicit tool option → environment override → package.json
 * `packageManager`/`devEngines` → lockfile → Bun runtime → npm.
 */
export async function resolvePackageManager(
  explicit?: PackageManager,
): Promise<PackageManager> {
  if (explicit) return explicit;
  const env = envPackageManager();
  if (env) return env;
  const context = await getProjectContext();
  if (context.packageManager) return context.packageManager;
  if (isBunRuntime()) return "bun";
  return "npm";
}
