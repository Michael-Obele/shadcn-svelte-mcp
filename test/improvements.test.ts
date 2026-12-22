#!/usr/bin/env bun
/**
 * Tests for the MCP leanness/speed helpers added alongside the style-scoped
 * registry: project detection, style registry URL resolution, cached search
 * index reuse, composition extraction, and the skill static spec.
 *
 * Network-free and fixture-based so CI stays fast.
 */

import { expect, test } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import {
  inferPackageManager,
  parseProjectConfig,
  parseProjectManifest,
  registryIndexUrl,
  styleRegistryItemUrl,
  styleRegistryUrl,
} from "../src/services/project-context.js";
import {
  getIndexForFilter,
  buildIndex,
} from "../src/services/catalog-search.js";
import {
  buildInstallLine,
  extractComposition,
  packageRunnerPrefix,
  registryExports,
  scriptCommand,
  shadcnCliCommand,
  type RegistryItem,
} from "../src/mcp/tools/utils/shadcn-utils.js";
import type { CatalogItem } from "../src/services/catalog.js";

test("style registry URL matches the CLI's style-scoped layout", () => {
  expect(styleRegistryUrl("https://shadcn-svelte.com/registry", "nova")).toBe(
    "https://shadcn-svelte.com/registry/styles/nova",
  );
  expect(
    registryIndexUrl("https://shadcn-svelte.com/registry/", "lyra"),
  ).toBe("https://shadcn-svelte.com/registry/styles/lyra/index.json");
  // Already style-scoped and legacy TW3 registries are left alone.
  expect(
    styleRegistryUrl(
      "https://shadcn-svelte.com/registry/styles/vega",
      "nova",
    ),
  ).toBe("https://shadcn-svelte.com/registry/styles/vega");
  expect(
    styleRegistryUrl("https://tw3.shadcn-svelte.com/registry/new-york", "nova"),
  ).toBe("https://tw3.shadcn-svelte.com/registry/new-york");
});

test("registry item URLs resolve relative paths and absolute URLs", () => {
  expect(
    styleRegistryItemUrl(
      "https://shadcn-svelte.com/registry",
      "nova",
      "attachment.json",
    ),
  ).toBe("https://shadcn-svelte.com/registry/styles/nova/attachment.json");
  expect(
    styleRegistryItemUrl(
      "https://shadcn-svelte.com/registry",
      "nova",
      "https://example.test/item.json",
    ),
  ).toBe("https://example.test/item.json");
});

test("components.json parsing keeps only known fields and aliases", () => {
  const config = parseProjectConfig({
    style: "lyra",
    registry: "https://example.test/registry",
    base: "ui-sdk",
    iconLibrary: "tabler",
    aliases: { ui: "$lib/ui", components: "$lib/components", bogus: "x" },
    tailwind: { css: "src/app.css" },
  });
  expect(config).toEqual({
    style: "lyra",
    registry: "https://example.test/registry",
    base: "ui-sdk",
    iconLibrary: "tabler",
    aliases: { ui: "$lib/ui", components: "$lib/components" },
  });
  expect(parseProjectConfig(null)).toEqual({});
});

test("package manager detection prefers explicit package.json, then Bun, then other lockfiles", () => {
  expect(inferPackageManager(["bun.lock", "package-lock.json"])).toBe("bun");
  expect(inferPackageManager(["pnpm-lock.yaml"])).toBe("pnpm");
  expect(inferPackageManager(["yarn.lock"])).toBe("yarn");
  expect(inferPackageManager(["package-lock.json"])).toBe("npm");
  expect(inferPackageManager([])).toBeUndefined();
  // An explicit declaration wins over a stale lockfile.
  expect(inferPackageManager(["package-lock.json"], { packageManager: "bun" })).toBe("bun");
  expect(
    inferPackageManager(["bun.lock"], { packageManager: "pnpm" }),
  ).toBe("pnpm");
});

test("package.json packageManager and devEngines fields are parsed for Bun and friends", () => {
  expect(parseProjectManifest({ packageManager: "bun@1.3.0" })).toEqual({
    packageManager: "bun",
  });
  expect(
    parseProjectManifest({
      packageManager: "pnpm@10.0.0+sha512.abc",
    }),
  ).toEqual({ packageManager: "pnpm" });
  expect(
    parseProjectManifest({
      devEngines: { packageManager: { name: "yarn" } },
    }),
  ).toEqual({ packageManager: "yarn" });
  expect(parseProjectManifest({ packageManager: "cargo@1" })).toEqual({});
  expect(parseProjectManifest(null)).toEqual({});
});

test("command builders render Bun as a first-class package manager", () => {
  expect(packageRunnerPrefix("bun")).toBe("bun x");
  expect(packageRunnerPrefix("npm")).toBe("npx");
  expect(shadcnCliCommand("init", "bun")).toBe(
    "bun x shadcn-svelte@latest init",
  );
  expect(buildInstallLine("dialog", "bun")).toBe(
    "bun x shadcn-svelte@latest add dialog",
  );
  expect(buildInstallLine("dialog", "npm")).toBe(
    "npx shadcn-svelte@latest add dialog",
  );
  expect(scriptCommand("dev", "bun")).toBe("bun run dev");
  expect(scriptCommand("dev", "pnpm")).toBe("pnpm dev");
});

test("search index reuse returns the same object for the same catalog/filter", () => {
  const items: CatalogItem[] = [
    {
      name: "one",
      title: "One",
      type: "component",
      category: "Cat",
      description: "First item.",
      url: "https://example.test/one",
      keywords: ["one"],
    },
    {
      name: "two",
      title: "Two",
      type: "component",
      category: "Cat",
      description: "Second item.",
      url: "https://example.test/two",
      keywords: ["two"],
    },
  ];
  const a = getIndexForFilter(items, "component|", (item) => item.type === "component");
  const b = getIndexForFilter(items, "component|", (item) => item.type === "component");
  expect(a).toBe(b);
  expect(a).not.toBe(buildIndex(items));
});

test("composition is extracted only when the docs publish a Composition section", () => {
  const docs = `# Demo

## [Usage](#usage)

\`\`\`svelte
<Demo />
\`\`\`

## [Composition](#composition)

Use the following composition:

\`\`\`text
Demo.Root
  Demo.Content
\`\`\`

## [Features](#features)

- Works.
`;
  const composition = extractComposition(docs);
  expect(composition).toContain("Demo.Root");
  expect(composition).toContain("Demo.Content");
  expect(composition).not.toContain("## [Features]");
  expect(extractComposition("# Plain\n\nNo composition here.")).toBeUndefined();
});

test("new registry components metadata is parsed from live-shaped payloads", () => {
  const attachment = {
    name: "attachment",
    type: "registry:ui",
    devDependencies: ["tailwind-variants@^3.3.0"],
    files: [
      {
        target: "attachment/index.ts",
        content:
          'export { Root, Content, Media, Group, Title, Description, Actions, Action, Trigger } from "./attachment.svelte";\n',
      },
    ],
  } as unknown as RegistryItem;
  expect(registryExports(attachment)).toContain("Root");
  expect(registryExports(attachment)).toContain("Trigger");
});

test("skill spec and eval set are present and complete", () => {
  const skillDir = path.join(
    import.meta.dir,
    "..",
    "skills",
    "shadcn-sveltekit-design",
  );
  for (const rel of [
    "SKILL.md",
    "references/mcp-workflow.md",
    "references/ui-rules.md",
    "references/ui-sdk.md",
    "evals/evals.json",
  ]) {
    expect(existsSync(path.join(skillDir, rel))).toBe(true);
  }
  const skill = readFileSync(path.join(skillDir, "SKILL.md"), "utf-8");
  expect(skill).toContain("stays active for the entire session");
  expect(skill).toContain("shadcn-svelte-search");
  expect(skill).toContain("shadcn-svelte-get");
  expect(skill).toContain("references/ui-sdk.md");
  expect(skill).not.toMatch(/`button`/);
  const evals = JSON.parse(
    readFileSync(path.join(skillDir, "evals", "evals.json"), "utf-8"),
  );
  expect(evals.evals.length).toBeGreaterThanOrEqual(8);
  for (const item of evals.evals) {
    expect(item.expectations.length).toBeGreaterThanOrEqual(3);
  }
  expect(
    evals.evals.find((item: { name?: string }) => item.name === "bun-package-manager-smoke"),
  ).toBeTruthy();
});
