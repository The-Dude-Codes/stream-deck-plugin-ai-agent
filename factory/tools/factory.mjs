#!/usr/bin/env node
// Small helper for factory runs. No packages needed.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [command, id, ...rest] = process.argv.slice(2);
const usage = "Usage: factory.mjs new|check-plan|approve|check-approval|drift|status <run-id> [gate|--ui]";
const fail = (message) => { console.error(message); process.exit(1); };
const git = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();

if (!command || !id) fail(usage);
if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) fail("Use lowercase letters, numbers and dashes for the run ID.");
const dir = path.join(root, "factory", "runs", id);
const file = (name) => path.join(dir, name);
const read = (name) => (existsSync(file(name)) ? readFileSync(file(name), "utf8") : "");
const json = (name) => {
  if (!existsSync(file(name))) fail(`Missing ${name} in factory/runs/${id}.`);
  try { return JSON.parse(read(name)); } catch (error) { return fail(`${name} is not valid JSON: ${error.message}`); }
};
if (command !== "new" && !existsSync(dir)) fail(`No run called ${id}.`);

const gateFiles = (gate) => {
  const design = json("run.json").ui ? ["design.md"] : [];
  const files = {
    design: ["spec.md", ...design],
    plan: ["spec.md", ...design, "plan.md", "plan.json"],
    release: ["verify.md", "test.md", "release.md"]
  }[gate];
  return files ?? fail("The gate must be design, plan or release.");
};
// The Outcome section of release.md is filled in after approval, so it isn't part of what was approved.
const approvedText = (name) => (name === "release.md" ? read(name).split(/^## Outcome\b/m)[0] : read(name));
const hash = (name) => createHash("sha256").update(approvedText(name)).digest("hex");
const approvals = () => (existsSync(file("approvals.json")) ? json("approvals.json") : {});
const isFolder = (entry) => entry.endsWith("/");
const covers = (entry, target) => entry === target || (isFolder(entry) && target.startsWith(entry));
const overlap = (a, b) => covers(a, b) || covers(b, a);

function checkPlan() {
  const { tasks, maxParallel = 2 } = json("plan.json");
  if (!Array.isArray(tasks) || tasks.length === 0) return { errors: ["plan.json has no tasks."], waves: [] };
  const errors = [];
  const byId = new Map(tasks.map((task) => [task.id, task]));
  if (byId.size !== tasks.length) errors.push("Two tasks have the same ID.");
  if (!Number.isInteger(maxParallel) || maxParallel < 1) errors.push("maxParallel must be a whole number, 1 or more.");
  const wanted = [...read("spec.md").matchAll(/^###\s+(R\d+)\b/gm)].map((match) => match[1]);
  if (wanted.length === 0) errors.push("spec.md has no requirements written as '### R1: title'.");
  for (const task of tasks) {
    for (const key of ["requirements", "files", "dependsOn", "doneWhen"]) {
      if (!Array.isArray(task[key])) { errors.push(`${task.id}: ${key} must be a list.`); task[key] = []; }
    }
    if (!task.title) errors.push(`${task.id}: needs a title.`);
    if (task.files.length === 0) errors.push(`${task.id}: list the files it may change.`);
    if (!task.doneWhen.some(Boolean)) errors.push(`${task.id}: say how to tell it is done.`);
    for (const entry of task.files) {
      if (/[*?[\]]/.test(entry) || entry.startsWith("/") || entry.startsWith("./") || entry.split("/").includes("..")) {
        errors.push(`${task.id}: write "${entry}" as a path from the repo root, or a folder ending in "/".`);
      }
    }
    for (const need of task.dependsOn) if (!byId.has(need)) errors.push(`${task.id}: depends on ${need}, which doesn't exist.`);
    for (const req of task.requirements) if (!wanted.includes(req)) errors.push(`${task.id}: ${req} isn't in the spec.`);
  }
  for (const req of wanted) {
    if (!tasks.some((task) => task.requirements.includes(req))) errors.push(`${req} has no task.`);
  }

  const reach = (from, seen = new Set()) => {
    for (const next of byId.get(from)?.dependsOn ?? []) if (!seen.has(next)) { seen.add(next); reach(next, seen); }
    return seen;
  };
  const before = new Map(tasks.map((task) => [task.id, reach(task.id)]));
  const loops = tasks.filter((task) => before.get(task.id).has(task.id)).map((task) => task.id);
  if (loops.length > 0) errors.push(`These tasks depend on each other in a loop: ${loops.join(", ")}.`);
  tasks.forEach((a, index) => {
    for (const b of tasks.slice(index + 1)) {
      if (before.get(a.id).has(b.id) || before.get(b.id).has(a.id)) continue;
      const shared = a.files.filter((left) => b.files.some((right) => overlap(left, right)));
      if (shared.length > 0) errors.push(`${a.id} and ${b.id} could run together but share ${shared.join(", ")}. Order or combine them.`);
    }
  });

  const waves = [];
  if (errors.length === 0) {
    const done = new Set();
    while (done.size < tasks.length) {
      const wave = tasks.filter((task) => !done.has(task.id) && task.dependsOn.every((need) => done.has(need))).slice(0, maxParallel);
      waves.push(wave);
      wave.forEach((task) => done.add(task.id));
    }
  }
  return { errors, waves };
}

function approvalProblem(gate) {
  const files = gateFiles(gate);
  const approval = approvals()[gate];
  if (!approval) return `Gate ${gate} is not approved.`;
  const changed = files.filter((name) => approval.files[name] !== hash(name));
  if (changed.length > 0) return `Changed since approval: ${changed.join(", ")}. Ask for approval again.`;
  if (gate === "release") {
    const code = git("diff", "--name-only", approval.commit, "--", ".", `:(exclude)factory/runs/${id}`);
    if (code) return `Code changed since approval:\n${code}`;
  }
  return "";
}

if (command === "new") {
  if (existsSync(dir)) fail(`factory/runs/${id} already exists.`);
  const ui = rest.includes("--ui");
  const baseCommit = git("rev-parse", "HEAD");
  mkdirSync(file("tasks"), { recursive: true });
  for (const name of ["spec.md", ...(ui ? ["design.md"] : []), "plan.md", "plan.json", "verify.md", "test.md", "release.md"]) {
    copyFileSync(path.join(root, "factory", "templates", name), file(name));
  }
  writeFileSync(file("run.json"), `${JSON.stringify({ id, ui, baseCommit }, null, 2)}\n`);
  writeFileSync(file("decisions.md"), "# Decisions\n\n| Date | Decision | Why | Rejected | Decided by |\n|---|---|---|---|---|\n");
  writeFileSync(file("learnings.md"), "# Learnings from this run\n\n| Stage | What happened | Likely cause |\n|---|---|---|\n");
  console.log(`Created factory/runs/${id}. Next: write spec.md.`);
} else if (command === "check-plan") {
  const { errors, waves } = checkPlan();
  if (errors.length > 0) fail(`The plan needs fixing:\n- ${errors.join("\n- ")}`);
  console.log("The plan is consistent. Build order:");
  waves.forEach((wave, index) => console.log(`  Wave ${index + 1}: ${wave.map((task) => `${task.id} ${task.title}`).join(" | ")}`));
} else if (command === "approve") {
  const gate = rest[0];
  const files = gateFiles(gate);
  const missing = files.filter((name) => !existsSync(file(name)));
  if (missing.length > 0) fail(`Missing: ${missing.join(", ")}.`);
  if (gate === "plan") {
    const { errors } = checkPlan();
    if (errors.length > 0) fail(`The plan needs fixing:\n- ${errors.join("\n- ")}`);
    if (json("run.json").ui && approvalProblem("design")) fail(`${approvalProblem("design")} Approve the design first.`);
  }
  if (gate === "release") {
    if (approvalProblem("plan")) fail(approvalProblem("plan"));
    for (const name of ["verify.md", "test.md"]) {
      if (!/^Verdict: PASS\s*$/m.test(read(name))) fail(`${name} doesn't say "Verdict: PASS".`);
    }
    if (git("status", "--porcelain")) fail("Commit everything before approving a release.");
  }
  if (!process.stdin.isTTY) fail("Approval has to be typed by a person in a terminal.");
  console.log(`Gate: ${gate}\nFiles: ${files.join(", ")}`);
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question(`Type "${id}" to approve: `);
  prompt.close();
  if (answer.trim() !== id) fail("Not approved.");
  let by = "unknown";
  try { by = git("config", "user.name"); } catch { /* no name set */ }
  const all = approvals();
  all[gate] = { by, at: new Date().toISOString(), commit: git("rev-parse", "HEAD"), files: Object.fromEntries(files.map((name) => [name, hash(name)])) };
  writeFileSync(file("approvals.json"), `${JSON.stringify(all, null, 2)}\n`);
  console.log("Approved. Commit approvals.json so workers can see it.");
} else if (command === "check-approval") {
  const problem = approvalProblem(rest[0]);
  if (problem) fail(problem);
  console.log(`Gate ${rest[0]} is approved and nothing has changed since.`);
} else if (command === "drift") {
  const { tasks } = json("plan.json");
  const { baseCommit } = json("run.json");
  const list = (text) => text.split("\n").filter(Boolean);
  const changed = list(git("-c", "core.quotePath=false", "diff", "--name-only", "--no-renames", `${baseCommit}...HEAD`))
    .filter((name) => !name.startsWith(`factory/runs/${id}/`));
  const planned = tasks.flatMap((task) => task.files.map((entry) => ({ task: task.id, entry })));
  const extra = changed.filter((name) => !planned.some(({ entry }) => covers(entry, name)));
  const untouched = planned.filter(({ entry }) => !changed.some((name) => covers(entry, name)));
  const reports = readdirSync(file("tasks")).filter((name) => name.endsWith(".md")).map((name) => name.slice(0, -3));
  const noReport = tasks.map((task) => task.id).filter((task) => !reports.includes(task));
  const added = reports.filter((name) => !tasks.some((task) => task.id === name));
  const show = (title, items) => console.log(`\n${title}: ${items.length}${items.map((item) => `\n- ${item}`).join("")}`);
  console.log(`Drift for ${id}: ${changed.length} files changed since ${baseCommit.slice(0, 8)}`);
  show("Changed but not planned", extra);
  show("Planned but not changed", untouched.map(({ task, entry }) => `${entry} (${task})`));
  show("Tasks without a report", noReport);
  show("Tasks added after planning", added);
} else if (command === "status") {
  const verdict = (name) => read(name).match(/^Verdict: (\w+)/m)?.[1] ?? "not started";
  const { ui } = json("run.json");
  for (const gate of [...(ui ? ["design"] : []), "plan", "release"]) console.log(`Gate ${gate}: ${approvalProblem(gate) || "approved"}`);
  console.log(`Task reports: ${readdirSync(file("tasks")).filter((name) => name.endsWith(".md")).length} of ${json("plan.json").tasks.length}`);
  console.log(`Verify: ${verdict("verify.md")}\nTest: ${verdict("test.md")}\nRetro: ${existsSync(file("retro.md")) ? "written" : "not started"}`);
} else fail(usage);
