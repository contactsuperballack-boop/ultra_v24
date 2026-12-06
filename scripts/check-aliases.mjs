#!/usr/bin/env node
// Static check that every "@/..." import in apps/web resolves to a real file
// through the tsconfig "paths" mapping, the same mapping Next.js reads on its
// own. It cannot prove the bundler resolves aliases, but it separates "this
// import is wrong" from "the bundler is not applying the alias", which is the
// question that cost the most time in the Windows build audit.
//
//   node scripts/check-aliases.mjs            # check apps/web
//   node scripts/check-aliases.mjs <webDir>   # check another tree (used by the test)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(process.argv[2] ?? join(here, "..", "apps", "web"));
const tsconfig = JSON.parse(readFileSync(join(web, "tsconfig.json"), "utf8"));
const paths = tsconfig.compilerOptions?.paths ?? {};
const baseDir = resolve(web, tsconfig.compilerOptions?.baseUrl ?? ".");

const problems = [];
if (!paths["@/*"]) problems.push('apps/web/tsconfig.json has no "@/*" path mapping.');

const nextConfig = join(web, "next.config.js");
if (existsSync(nextConfig) && /resolve\s*\.\s*alias|webpack\s*[(:]/.test(readFileSync(nextConfig, "utf8").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, ""))) {
  problems.push("next.config.js defines a webpack alias. Next.js applies tsconfig paths itself; a second, hand-written alias is how the Windows audit ended up with a truncated '/trpc' resolution. Remove it.");
}

const EXT = [".ts", ".tsx", ".js", ".jsx", ".json", ".mjs"];
function resolves(target) {
  const candidates = [target, ...EXT.map((e) => target + e), ...EXT.map((e) => join(target, "index" + e))];
  return candidates.some((c) => existsSync(c) && statSync(c).isFile());
}
function targetsFor(spec) {
  return Object.entries(paths).flatMap(([pattern, mapped]) => {
    const prefix = pattern.replace(/\*$/, "");
    if (!spec.startsWith(prefix)) return [];
    const rest = spec.slice(prefix.length);
    return mapped.map((m) => resolve(baseDir, m.replace(/\*$/, "") + rest));
  });
}

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".d.ts")) files.push(full);
  }
})(web);

const SPEC = /(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+)["'](@\/[^"']+)["']/g;
let checked = 0;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(SPEC)) {
    checked += 1;
    const targets = targetsFor(match[1]);
    if (!targets.some(resolves)) problems.push(`${file.slice(web.length + 1)}: cannot resolve "${match[1]}"`);
  }
}

if (problems.length > 0) {
  console.error("Alias check failed:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log(`Alias check passed (${checked} "@/" imports across ${files.length} files all resolve).`);
