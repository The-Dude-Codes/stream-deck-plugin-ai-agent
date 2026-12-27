// Builds an English copy of the plugin without changing the original source.
//   node scripts/build-english.mjs                   translate, build and package
//   node scripts/build-english.mjs --translate-only  translate and check only
// The build stops if the original gains Japanese text that i18n/en.json lacks.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist", "english-src");
const plugin = "com.atsu.claude-code-status.sdPlugin";
const text = JSON.parse(readFileSync(path.join(root, "i18n", "en.json"), "utf8"));
const japanese = /[\u3040-\u30ff\u4e00-\u9fff]/;
const problems = [];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const name of ["src", plugin, "package.json", "tsconfig.json", "rollup.config.mjs"]) {
  cpSync(path.join(root, name), path.join(out, name), { recursive: true });
}

function filesIn(dir, extension) {
  return readdirSync(dir, { recursive: true })
    .filter((name) => name.endsWith(extension))
    .map((name) => path.join(dir, name));
}

function translate(files, pairs) {
  const used = new Set();
  for (const file of files) {
    let content = readFileSync(file, "utf8");
    for (const [from, to] of pairs) {
      if (!content.includes(from)) continue;
      used.add(from);
      content = content.replaceAll(from, () => to);
    }
    writeFileSync(file, content);
  }
  for (const [from] of pairs) {
    if (!used.has(from)) problems.push(`No longer in the original, update or remove it in i18n/en.json: ${from}`);
  }
}

function findLeftovers(files, isAllowed) {
  for (const file of files) {
    readFileSync(file, "utf8").split("\n").forEach((line, index) => {
      if (japanese.test(line) && !isAllowed(line.trim())) {
        problems.push(`Untranslated: ${path.relative(out, file)}:${index + 1}: ${line.trim()}`);
      }
    });
  }
}

const source = filesIn(path.join(out, "src"), ".ts");
translate(source, text.source);
findLeftovers(source, (line) =>
  /^(\/\/|\/\*|\*)/.test(line) || text.allowedSourceLines.some((start) => line.startsWith(start)));

const images = filesIn(path.join(out, plugin, "imgs"), ".svg");
translate(images, text.images);
findLeftovers(images, () => false);

const manifestPath = path.join(out, plugin, "manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.Description = text.manifest.description;
for (const action of manifest.Actions) {
  const translated = text.manifest.actions[action.UUID];
  if (translated) [action.Name, action.Tooltip] = translated;
}
// A higher last number lets Stream Deck treat each build as an update.
const build = Number(process.env.GITHUB_RUN_NUMBER) || 1;
manifest.Version = [...manifest.Version.split(".").slice(0, 3), build].join(".");
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
findLeftovers([manifestPath], () => false);

if (problems.length > 0) {
  console.error(`The English text needs attention:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`Translated ${source.length} source files, ${images.length} images and ${manifest.Actions.length} actions.`);
if (process.argv.includes("--translate-only")) process.exit(0);

const modules = path.join(root, "node_modules");
if (!existsSync(modules)) {
  console.error("Run `npm ci` first.");
  process.exit(1);
}
symlinkSync(modules, path.join(out, "node_modules"), "dir");

function run(tool, ...args) {
  const result = spawnSync(path.join(modules, ".bin", tool), args, { cwd: out, stdio: "inherit" });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run("tsc", "--noEmit", "-p", "tsconfig.json");
run("rollup", "-c");
run("streamdeck", "validate", plugin);
run("streamdeck", "pack", plugin, "--output", path.join(root, "dist"), "--force");
