#!/usr/bin/env node
// Fails loudly when the toolchain is outside what this repository builds with.
//
// Why: a TypeScript major that Next.js 14 does not understand (7.x) crashes the
// production build worker with an unhelpful message ("The "id" argument must be
// of type string"), and a second, different TypeScript resolved by one
// workspace can produce confusing type errors. This check turns both into a
// one-line explanation before the build starts.
//
//   node scripts/check-toolchain.mjs            # check this repository
//   node scripts/check-toolchain.mjs <rootDir>  # check another tree (used by the test)
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] ?? join(here, ".."));
const problems = [];

const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor < 20) problems.push(`Node ${process.versions.node} is too old. This repository needs Node 20 or newer (22 is used for local builds).`);

// Next.js 14.2 and typescript-eslint both support TypeScript 5.x only.
const SUPPORTED = "5.x (>=5.0.0 <6.0.0)";
const workspaces = [];
for (const dir of ["apps", "packages"]) {
  const base = join(root, dir);
  if (!existsSync(base)) continue;
  for (const name of readdirSync(base)) if (existsSync(join(base, name, "package.json"))) workspaces.push(join(base, name));
}

const versions = new Map();
for (const workspace of workspaces) {
  let version;
  try {
    version = JSON.parse(readFileSync(createRequire(join(workspace, "package.json")).resolve("typescript/package.json"), "utf8")).version;
  } catch {
    continue; // this workspace does not use TypeScript, or dependencies are not installed yet
  }
  versions.set(workspace.slice(root.length + 1), version);
}

if (versions.size === 0) {
  problems.push("TypeScript could not be resolved from any workspace. Run `pnpm install` first.");
}
for (const [workspace, version] of versions) {
  const major = Number(version.split(".")[0]);
  if (major !== 5) problems.push(`${workspace} resolves TypeScript ${version}; supported is ${SUPPORTED}. Next.js 14 cannot build with it. Fix the range in package.json or the pnpm override.`);
}
if (new Set(versions.values()).size > 1) {
  problems.push(`Workspaces resolve different TypeScript versions: ${[...versions].map(([w, v]) => `${w}=${v}`).join(", ")}. Use one version (see "pnpm.overrides" in the root package.json).`);
}

if (problems.length > 0) {
  console.error("Toolchain check failed:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log(`Toolchain check passed (Node ${process.versions.node}, TypeScript ${[...new Set(versions.values())].join(", ")}).`);
