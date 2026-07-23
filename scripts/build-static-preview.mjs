import { access, cp, mkdir, readFile, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const source = path.join(root, "static-preview");
const output = path.join(root, "dist");
const requiredPages = [
  "index.html",
  "login/index.html",
  "dashboard/index.html",
  "profile/index.html",
  "settings/index.html",
  "reports/index.html",
];
const requiredAssets = [
  "favicon.ico",
  "assets/css/style.css",
  "assets/css/components/typography-accessibility.css",
  "assets/css/pages/dashboard-command-center.css",
  "assets/js/auth/session.js",
  "assets/js/auth/guard.js",
  "assets/js/auth/guest-guard.js",
  "assets/js/auth/login.js",
  "assets/js/core/app-shell.js",
  "assets/js/core/theme-boot.js",
  "assets/js/data/module-registry.js",
  "assets/js/pages/dashboard-data.js",
  "assets/js/pages/dashboard-command-center.js",
  "assets/vendor/bootstrap/bootstrap.min.css",
  "assets/vendor/phosphor/regular/style.css",
  "assets/vendor/phosphor/fill/style.css",
  "assets/vendor/poppins/poppins.css",
];

const insideRoot = (target) => {
  const relative = path.relative(root, target);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative);
};

if (!insideRoot(source) || !insideRoot(output) || path.basename(output) !== "dist") {
  throw new Error("Refusing to build outside the repository or to a non-dist target.");
}

await access(source);
for (const relative of [...requiredPages, ...requiredAssets]) {
  const target = path.join(source, relative);
  if (!(await stat(target)).isFile()) throw new Error(`Required static file is missing: ${relative}`);
}

const sourceFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(target));
    else if (entry.isFile()) files.push(target);
  }
  return files;
};

const allSourceFiles = await sourceFiles(source);
const sourceFileSet = new Set(allSourceFiles.map((file) => path.normalize(file)));
const assertAsset = (fromFile, reference) => {
  if (!reference || /^(?:data:|https?:|#)/i.test(reference)) return;
  const clean = reference.split(/[?#]/, 1)[0];
  const target = clean.startsWith("/assets/")
    ? path.join(source, clean.slice(1))
    : path.resolve(path.dirname(fromFile), clean);
  if (!sourceFileSet.has(path.normalize(target))) {
    throw new Error(`Missing referenced asset ${reference} in ${path.relative(source, fromFile).replaceAll("\\", "/")}`);
  }
};

for (const file of allSourceFiles) {
  const relative = path.relative(source, file).replaceAll("\\", "/");
  if (!/\.(?:css|html|js|json|svg)$/i.test(relative)) continue;
  const content = await readFile(file, "utf8");
  if (relative.endsWith(".html") && /<\?(?:php|=)|@(?:extends|section|include|yield|stack|push)\b/.test(content)) {
    throw new Error(`Laravel or PHP syntax remains in ${relative}`);
  }
  if (/localhost(?::\d+)?/i.test(content)) throw new Error(`Localhost reference remains in ${relative}`);
  if (relative.endsWith(".html") && /fetch\s*\([^)]*\.html/i.test(content)) {
    throw new Error(`Runtime HTML include detected in ${relative}`);
  }
  if (relative.endsWith(".html")) {
    for (const match of content.matchAll(/(?:href|src)=["'](\/assets\/[^"']+)["']/g)) assertAsset(file, match[1]);
  }
  if (relative.endsWith(".css")) {
    for (const match of content.matchAll(/(?:@import\s+)?url\(\s*["']?([^"')]+)["']?\s*\)/g)) assertAsset(file, match[1]);
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });

console.log(`Static preview built successfully: ${path.relative(root, output)} (${requiredPages.length} pages validated).`);
