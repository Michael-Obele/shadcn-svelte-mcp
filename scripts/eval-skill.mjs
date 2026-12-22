#!/usr/bin/env node
/**
 * Skill eval harness for shadcn-sveltekit-design.
 *
 * --check (default): static validation of SKILL.md, references and evals.json.
 * --list: print eval names.
 * --live: run eval prompts through a headless `opencode run` in a temporary
 *         workspace with the local skill and local MCP server configured.
 *
 * Live runs are agent-driven and non-deterministic; static checks are the CI
 * gate and live runs produce transcripts for inspection/grading.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const args = process.argv.slice(2);
const skillDir = path.resolve(
  readArg("--skill") ?? path.join(repoRoot, "skills", "shadcn-sveltekit-design"),
);
const timeoutArg = readArg("--timeout");
const timeout = timeoutArg === undefined ? 600000 : Number(timeoutArg);
const flags = {
  check: args.includes("--check") || !args.includes("--live"),
  list: args.includes("--list"),
  live: args.includes("--live"),
  only: readArg("--only"),
  agent: readArg("--agent"),
  model: readArg("--model"),
  out: readArg("--out"),
  timeout,
};

function readArg(name) {
  const index = args.indexOf(name);
  if (index < 0) return undefined;
  return args[index + 1];
}

const flagsExtra = {
  keep: args.includes("--keep"),
};

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}

function splitFrontmatter(raw) {
  const text = raw.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  if (lines[0]?.trim() !== "---") return { frontmatter: null, body: text };
  const close = lines.findIndex((line, i) => i > 0 && line.trim() === "---");
  if (close === -1) return { frontmatter: null, body: text };
  return {
    frontmatter: lines.slice(1, close).join("\n"),
    body: lines.slice(close + 1).join("\n"),
  };
}

function staticChecks() {
  const failures = [];
  const skillFile = path.join(skillDir, "SKILL.md");
  const evalsFile = path.join(skillDir, "evals", "evals.json");
  const refs = [
    "references/mcp-workflow.md",
    "references/ui-rules.md",
    "references/ui-sdk.md",
  ];

  for (const file of ["SKILL.md", ...refs, "evals/evals.json"]) {
    if (!fs.existsSync(path.join(skillDir, file))) {
      failures.push(`missing file: ${file}`);
    }
  }
  if (failures.length > 0) return failures;

  const skillRaw = fs.readFileSync(skillFile, "utf-8");
  const { frontmatter, body } = splitFrontmatter(skillRaw);
  if (!frontmatter) failures.push("SKILL.md has no YAML frontmatter");

  const name = frontmatter?.match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const description = frontmatter
    ?.match(/^description:\s*(.+)$/m)?.[1]
    ?.trim();
  if (!name) failures.push("SKILL.md frontmatter is missing name");
  if (!description) failures.push("SKILL.md frontmatter is missing description");
  if (description && description.length > 1024) {
    failures.push(`description is ${description.length} chars (max 1024)`);
  }
  if (name && name !== path.basename(skillDir)) {
    failures.push(`skill name "${name}" does not match folder`);
  }
  if (description && /(^|[^\\]):\s/.test(description)) {
    failures.push("description contains an unescaped colon followed by space");
  }

  const required = [
    ["session persistence", /stays active for the entire session|session contract|whole session/i],
    ["live catalog discovery", /shadcn-svelte-search[\s\S]{0,400}shadcn-svelte-get|shadcn-svelte-get[\s\S]{0,400}shadcn-svelte-search/i],
    ["no hardcoded inventory", /static inventory|never carries a static|from memory or from this skill|discover every component live/i],
    ["complete surface scope", /complete surface|complete app|whole surface/i],
    ["UI SDK reference", /references\/ui-sdk\.md/],
    ["MCP unavailable fallback", /shadcn-svelte-mcp|MCP (is )?unavailable/i],
  ];
  for (const [label, pattern] of required) {
    if (!pattern.test(body)) failures.push(`SKILL.md missing required concept: ${label}`);
  }

  // Linked local references must exist.
  for (const match of body.matchAll(/`(references\/[^`]+)`/g)) {
    const rel = match[1];
    if (!fs.existsSync(path.join(skillDir, rel))) {
      failures.push(`SKILL.md links missing reference: ${rel}`);
    }
  }

  // The skill must not contain a hardcoded component inventory.
  const slugs = [
    "button",
    "dialog",
    "card",
    "select",
    "input",
    "table",
    "tabs",
    "sidebar",
    "sonner",
    "dropdown-menu",
    "popover",
    "textarea",
    "checkbox",
    "badge",
    "avatar",
  ];
  for (const slug of slugs) {
    if (new RegExp(`\`${slug}\``).test(body)) {
      failures.push(`SKILL.md appears to hardcode component name \`${slug}\``);
    }
  }

  const refTexts = Object.fromEntries(
    refs.map((rel) => [rel, fs.readFileSync(path.join(skillDir, rel), "utf-8")]),
  );
  if (!/shadcn-svelte-get/.test(refTexts["references/mcp-workflow.md"])) {
    failures.push("mcp-workflow reference does not mention shadcn-svelte-get");
  }
  if (!/@ui-sdk\/svelte/.test(refTexts["references/ui-sdk.md"])) {
    failures.push("ui-sdk reference does not cover @ui-sdk/svelte");
  }
  if (!/ui-sdk\.dev/.test(refTexts["references/ui-sdk.md"])) {
    failures.push("ui-sdk reference has no source links");
  }

  const evals = readJson(evalsFile);
  if (evals.skill_name !== path.basename(skillDir)) {
    failures.push("evals.json skill_name does not match skill folder");
  }
  if (!Array.isArray(evals.evals) || evals.evals.length < 8) {
    failures.push("evals.json should contain at least 8 eval cases");
  }
  const ids = new Set();
  for (const item of evals.evals ?? []) {
    if (!Number.isInteger(item.id)) failures.push(`eval id is not an integer: ${JSON.stringify(item.id)}`);
    if (ids.has(item.id)) failures.push(`duplicate eval id: ${item.id}`);
    ids.add(item.id);
    if (!item.name) failures.push(`eval ${item.id} has no name`);
    if (!item.prompt || item.prompt.length < 40) failures.push(`eval ${item.id} has a thin prompt`);
    if (!item.expected_output) failures.push(`eval ${item.id} has no expected_output`);
    if (!Array.isArray(item.expectations) || item.expectations.length < 3) {
      failures.push(`eval ${item.id} needs at least 3 expectations`);
    }
  }

  return failures;
}

function printEvals() {
  const evals = readJson(path.join(skillDir, "evals", "evals.json"));
  for (const item of evals.evals) {
    console.log(`${item.id}\t${item.name}`);
  }
}

function extractToolCalls(stdout) {
  const direct = new Set();
  const mcp = new Set();
  let cost = 0;
  let tokens = 0;
  for (const line of stdout.split("\n")) {
    if (!line.trim().startsWith("{")) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    const part = event.part;
    if (event.type === "step-finish" || event.type === "step_finish") {
      cost += part?.cost ?? 0;
      tokens +=
        (part?.tokens?.input ?? 0) +
        (part?.tokens?.output ?? 0) +
        (part?.tokens?.reasoning ?? 0);
      continue;
    }
    if (part?.type !== "tool" || !part?.tool) continue;
    direct.add(part.tool);
    if (typeof part.state?.input?.code === "string") {
      for (const match of part.state.input.code.matchAll(
        /tools\["shadcn-svelte"\]\["([a-z0-9-]+)"\]/g,
      )) {
        mcp.add(match[1]);
      }
    }
  }
  return { direct: [...direct], mcp: [...mcp], cost, tokens };
}

/** Runs a headless agent with a hard timeout and process-group cleanup. */
function runAgent(bin, cliArgs, { cwd, env, timeout: timeoutMs }) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(bin, cliArgs, {
        cwd,
        env,
        detached: process.platform !== "win32",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (error) {
      resolve({
        stdout: "",
        stderr: "",
        status: null,
        signal: null,
        timedOut: false,
        error: error instanceof Error ? error.message : String(error),
        elapsedMs: 0,
      });
      return;
    }

    const started = Date.now();
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let settled = false;
    let spawnError;
    let killTimer;

    const killTree = (signal) => {
      try {
        if (process.platform !== "win32" && child.pid) {
          process.kill(-child.pid, signal);
        } else {
          child.kill(signal);
        }
      } catch {
        // Process already exited.
      }
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killTree("SIGTERM");
      killTimer = setTimeout(() => killTree("SIGKILL"), 2000);
      killTimer.unref?.();
    }, timeoutMs);

    const finish = (status, signal) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (killTimer) clearTimeout(killTimer);
      resolve({
        stdout,
        stderr,
        status,
        signal,
        timedOut,
        error: spawnError,
        elapsedMs: Date.now() - started,
      });
    };

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", (error) => {
      spawnError = error instanceof Error ? error.message : String(error);
      finish(null, null);
    });
    child.on("close", (code, signal) => finish(code, signal));
  });
}

function prepareWorkspace(item) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `shadcn-eval-${item.id}-`));
  const installedSkill = path.join(root, ".agents", "skills", path.basename(skillDir));
  fs.cpSync(skillDir, installedSkill, { recursive: true });

  for (const fixture of item.fixtures ?? []) {
    const target = path.join(root, fixture.path);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, fixture.content);
  }

  // Project-local OpenCode config pins the MCP to this checkout so style-aware
  // params and project detection are exercised against current code.
  const config = {
    $schema: "https://opencode.ai/config.json",
    mcp: {
      "shadcn-svelte": {
        type: "local",
        command: ["bun", "run", path.join(repoRoot, "src", "stdio.ts")],
        cwd: root,
        enabled: true,
      },
    },
  };
  fs.writeFileSync(path.join(root, "opencode.json"), JSON.stringify(config, null, 2));
  return root;
}

async function runLive() {
  const evals = readJson(path.join(skillDir, "evals", "evals.json")).evals;
  const selected = evals.filter((item) => {
    if (item.skipLive && !flags.only) return false;
    if (!flags.only) return true;
    return String(item.id) === flags.only || item.name === flags.only;
  });
  if (selected.length === 0) {
    console.error(`No eval matched --only ${flags.only}`);
    process.exit(1);
  }

  const outDir = path.resolve(
    flags.out ?? path.join(repoRoot, ".skill-eval-runs", new Date().toISOString().replace(/[:.]/g, "-")),
  );
  fs.mkdirSync(outDir, { recursive: true });

  const summary = [];
  let harnessFailed = false;
  for (const item of selected) {
    const root = prepareWorkspace(item);
    const evalDir = path.join(outDir, `eval-${item.id}`);
    fs.mkdirSync(evalDir, { recursive: true });
    const prompt = [
      `Use the installed shadcn-sveltekit-design skill for this task.`,
      ``,
      item.prompt,
    ].join("\n");
    const cliArgs = ["run", "--format", "json", "--archived", "--auto"];
    if (flags.agent) cliArgs.push("--agent", flags.agent);
    if (flags.model) cliArgs.push("--model", flags.model);
    cliArgs.push(prompt);
    const env = { ...process.env };
    delete env.OPENCODE_CONFIG;
    // A project fixture may pin another Bun version via package.json's
    // packageManager. Without this, Bun can try to download that version when
    // the local MCP is launched inside the fixture and the eval appears to
    // time out before the agent ever starts.
    env.BUN_DISABLE_PACKAGE_MANAGER_VERSION ??= "1";
    const result = await runAgent(
      process.env.EVAL_OPENCODE_BIN || "opencode",
      cliArgs,
      {
        cwd: root,
        env,
        timeout: flags.timeout,
      },
    );
    const stdout = result.stdout ?? "";
    const stderr = result.stderr ?? "";
    const transcript = [stdout, stderr].filter(Boolean).join("\n");
    const calls = extractToolCalls(stdout);
    if (result.error) harnessFailed = true;
    fs.writeFileSync(path.join(evalDir, "transcript.jsonl"), stdout);
    fs.writeFileSync(path.join(evalDir, "transcript.md"), transcript);
    fs.writeFileSync(
      path.join(evalDir, "eval.json"),
      JSON.stringify(
        {
          ...item,
          run: {
            workspace: flagsExtra.keep ? root : undefined,
            elapsedMs: result.elapsedMs,
            status: result.status,
            signal: result.signal,
            timedOut: result.timedOut,
            error: result.error,
            toolCalls: calls,
          },
        },
        null,
        2,
      ),
    );
    fs.writeFileSync(
      path.join(evalDir, "status.txt"),
      result.error
        ? `error: ${result.error}`
        : result.timedOut
          ? "timed-out"
          : String(result.status ?? "null"),
    );
    summary.push({
      id: item.id,
      name: item.name,
      status: result.status,
      timedOut: result.timedOut,
      error: result.error,
      elapsedMs: result.elapsedMs,
      directTools: calls.direct,
      mcpTools: calls.mcp,
      tokens: calls.tokens,
      cost: calls.cost,
      transcript: path.relative(repoRoot, path.join(evalDir, "transcript.jsonl")),
    });
    console.log(
      `eval-${item.id} ${item.name}: ${result.error ? `error=${result.error}` : result.timedOut ? "timed-out" : `exit=${result.status}`} ${Math.round(result.elapsedMs / 1000)}s tokens=${calls.tokens} mcp=${calls.mcp.join(",") || "none"} tools=${calls.direct.join(",") || "none"}`,
    );
    if (!flagsExtra.keep) fs.rmSync(root, { recursive: true, force: true });
  }
  fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(summary, null, 2));
  console.log(`Summary: ${path.join(outDir, "summary.json")}`);
  if (harnessFailed) process.exitCode = 1;
}

if (flags.list) {
  printEvals();
  process.exit(0);
}

if (!Number.isFinite(flags.timeout) || flags.timeout <= 0) {
  console.error("--timeout must be a positive number of milliseconds");
  process.exit(1);
}

if (flags.check) {
  const failures = staticChecks();
  if (failures.length > 0) {
    console.error("Skill eval static checks failed:");
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }
  const evals = readJson(path.join(skillDir, "evals", "evals.json"));
  console.log(
    `Skill static checks passed: ${evals.evals.length} evals, SKILL.md + 3 references valid.`,
  );
  process.exit(0);
}

if (flags.live) {
  await runLive();
}
