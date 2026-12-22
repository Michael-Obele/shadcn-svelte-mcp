#!/usr/bin/env bun
/**
 * Tests the live eval harness timeout behavior against a fake agent binary.
 * Network-free: the fake binary just sleeps and must be killed by the harness
 * without hanging the run or misreporting the timeout as a normal exit.
 */

import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const repoRoot = path.join(import.meta.dir, "..");
const script = path.join(repoRoot, "scripts", "eval-skill.mjs");

function makeFakeAgent(command: string): { dir: string; bin: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eval-harness-test-"));
  const bin = path.join(dir, "fake-opencode");
  fs.writeFileSync(bin, command, "utf-8");
  fs.chmodSync(bin, 0o755);
  return { dir, bin };
}

test("a timed-out live eval is killed, recorded as timed-out, and does not hang", () => {
  const { dir, bin } = makeFakeAgent(
    `#!/usr/bin/env node\nsetTimeout(() => {}, 10000);\n`,
  );
  const outDir = path.join(dir, "out");
  const started = Date.now();
  const result = spawnSync(
    "node",
    [
      script,
      "--live",
      "--only",
      "7",
      "--timeout",
      "300",
      "--out",
      outDir,
    ],
    {
      cwd: repoRoot,
      encoding: "utf-8",
      timeout: 15000,
      env: { ...process.env, EVAL_OPENCODE_BIN: bin },
    },
  );
  const elapsed = Date.now() - started;

  expect(result.status).toBe(0);
  expect(elapsed).toBeLessThan(8000);
  const summary = JSON.parse(
    fs.readFileSync(path.join(outDir, "summary.json"), "utf-8"),
  );
  expect(summary[0].timedOut).toBe(true);
  expect(fs.readFileSync(path.join(outDir, "eval-7", "status.txt"), "utf-8")).toBe(
    "timed-out",
  );
  const evalJson = JSON.parse(
    fs.readFileSync(path.join(outDir, "eval-7", "eval.json"), "utf-8"),
  );
  expect(evalJson.run.timedOut).toBe(true);
  // Workspace is cleaned up by default.
  const workspace = evalJson.run.workspace;
  expect(workspace).toBeUndefined();
  fs.rmSync(dir, { recursive: true, force: true });
});

test("invalid timeout is rejected before spawning an agent", () => {
  const result = spawnSync(
    "node",
    [script, "--live", "--only", "7", "--timeout", "abc"],
    { cwd: repoRoot, encoding: "utf-8", timeout: 10000 },
  );
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("--timeout must be a positive number");
});
