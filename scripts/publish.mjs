import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(".");
const dist = resolve("dist");

if (!existsSync(dist)) {
  throw new Error("dist/ is missing. Run vite build first.");
}

const keep = new Set([
  ".git",
  ".gitignore",
  "app",
  "dist",
  "images",
  "looks",
  "node_modules",
  "public",
  "scripts",
  "v1",
  "offline",
  "pop",
  "editorial",
  "shared",
  "inspo-assets",
  "package.json",
  "package-lock.json",
  "vite.config.js",
  "README.md",
  "PUBLISH.txt",
  ".nojekyll",
  "404.html",
]);

for (const name of readdirSync(root)) {
  if (keep.has(name)) continue;
  if (name.endsWith(".html") || name === "assets") {
    rmSync(resolve(root, name), { recursive: true, force: true });
  }
}

if (existsSync(resolve(root, "assets"))) {
  rmSync(resolve(root, "assets"), { recursive: true, force: true });
}

for (const name of readdirSync(dist)) {
  cpSync(resolve(dist, name), resolve(root, name), { recursive: true });
}

mkdirSync(resolve(root, "assets"), { recursive: true });
console.log("Published Vite build to repository root for GitHub Pages.");
