#!/usr/bin/env node

import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceSkillRoot = join(repositoryRoot, "skills", "arashi");
const argumentIndex = process.argv.indexOf("--skill-root");
const suppliedRoot = argumentIndex >= 0 ? process.argv[argumentIndex + 1] : undefined;
if (argumentIndex >= 0 && !suppliedRoot) throw new Error("--skill-root requires a path");

const inspectionPolicy = [
  "Omit `--t3-cli` and `--t3-base-dir` for local inspection",
  "Repeat the original nondefault overrides only with `--t3-reconcile`",
];

const requirements = new Map([
  [
    "references/commands/create.md",
    [
      "aw create feature/example --t3 \"Implement the accepted task\"",
      "aw create feature/example --t3 --prompt-file task.md",
      "stable official T3 0.1.15 or later, orchestration protocol 2",
      "matching installed CLI/server versions",
      "Reconcile older native receipts manually",
      "Check newer stable releases against these interfaces",
      "t3 auth session issue",
      "defaults.t3",
      "--t3-model gpt-6.1-sol --t3-effort medium",
      "approval-required",
      "auto-accept-edits",
      "full-access",
      "null thread worktree path",
      "UI mode is `none`",
      "objective, accepted constraints and decisions",
      "original conversation remains attached to its original checkout",
      ...inspectionPolicy,
      "aw doctor --t3-handoffs",
      "--t3-reconcile",
      "--t3-open",
      "navigation.reveal",
      "Standalone create",
      "desktop or mobile client",
      "--conflict REUSE_EXISTING",
      "indeterminate receipt blocks blind duplication",
      "Preserve the original receipt for every same-intent retry",
      "do not claim Windows, Linux, or mobile end-to-end validation",
    ],
  ],
  [
    "references/commands/switch-and-launch.md",
    [...inspectionPolicy, "--t3-open", "--t3-handoffs", "--t3-reconcile", "navigation.reveal"],
  ],
  [
    "references/workflows.md",
    [
      "aw create feature/skill-integration --t3 --prompt-file task.md",
      "exact created parent checkout",
      "opens no host UI",
      "safe-retry versus reconciliation",
    ],
  ],
]);

function validate(root, label) {
  for (const [relativePath, expected] of requirements) {
    const content = readFileSync(join(root, relativePath), "utf8");
    assert.ok(!/npm install[^\n]*@bvdm|t3code config (?:set|show)/u.test(content), `${label}/${relativePath} must not restore bridge setup or preferences`);
    for (const text of expected) {
      assert.ok(content.includes(text), `${label}/${relativePath} is missing ${JSON.stringify(text)}`);
    }
  }
  const router = readFileSync(join(root, "SKILL.md"), "utf8");
  assert.ok(router.includes("references/commands/create.md"), `${label}/SKILL.md must route create tasks`);
  assert.ok(router.length < 7000, `${label}/SKILL.md must remain a compact router`);
}

if (suppliedRoot) {
  validate(resolve(suppliedRoot), "package");
  console.log("T3 handoff guidance self-test passed for packaged skill");
} else {
  validate(sourceSkillRoot, "source");
  const packageRoot = mkdtempSync(join(tmpdir(), "arashi-t3-guidance-"));
  try {
    const packaged = join(packageRoot, "arashi");
    cpSync(sourceSkillRoot, packaged, { recursive: true });
    validate(packaged, "package");
  } finally {
    rmSync(packageRoot, { force: true, recursive: true });
  }
  console.log("T3 handoff guidance self-test passed for source and packaged skill");
}
