/**
 * Change-aware documentation and schema ERD synchronization script.
 *
 * @remarks
 * Computes a deterministic SHA-256 fingerprint of watched source, schema,
 * and configuration files so TypeDoc and ERD generators only run when inputs change.
 * Skips static HTML UI generation when running in Vercel CI (`process.env.VERCEL`).
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 12:59
 * - **Updated at:** 29/12/2026 13:03
 * - **Version:** 1.0.1
 *
 * @module
 */

import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const CACHE_FILE = path.join(process.cwd(), ".next/cache/docs-hash.json");

const WATCH_PATHS = [
  "src",
  "scripts",
  "typedoc.json",
  "next.config.ts",
  "prisma.config.ts",
];

const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  "generated",
  "migrations",
]);

/**
 * Computes a deterministic SHA-256 hash across all watched project files.
 *
 * @remarks
 * Recursively traverses target directories in sorted order while skipping build
 * and dependency folders. Incorporates normalized relative file paths so file
 * renames or moves also invalidate the cached hash consistently across OSes.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 12:59
 * - **Updated at:** 29/12/2026 13:03
 * - **Version:** 1.0.1
 *
 * @param targets - Relative file or directory paths from the project root to hash.
 * @returns A hexadecimal SHA-256 digest representing the current file tree state.
 */
function computeHash(targets: string[]): string {
  const hash = crypto.createHash("sha256");

  /**
   * Traverses a single file or directory node and updates the active hash stream.
   *
   * @remarks
   * Filters strictly to TypeScript, Prisma, JSON, and SQL files to avoid noisy
   * cache invalidation from unrelated assets.
   *
   * - **Author:** Mark Randall
   * - **Created at:** 29/12/2026 12:59
   * - **Updated at:** 29/12/2026 13:03
   * - **Version:** 1.0.1
   *
   * @param currentPath - Absolute filesystem path being inspected.
   */
  function walk(currentPath: string): void {
    if (!fs.existsSync(currentPath)) return;

    const stat = fs.statSync(currentPath);

    if (stat.isDirectory()) {
      const folderName = path.basename(currentPath);
      if (IGNORED_DIRS.has(folderName)) return;

      for (const entry of fs.readdirSync(currentPath).sort()) {
        walk(path.join(currentPath, entry));
      }
      return;
    }

    if (/\.(ts|tsx|prisma|json|sql)$/.test(currentPath)) {
      hash.update(path.relative(process.cwd(), currentPath).replace(/\\/g, "/"));
      hash.update(fs.readFileSync(currentPath));
    }
  }

  for (const target of targets) {
    walk(path.join(process.cwd(), target));
  }

  return hash.digest("hex");
}

/**
 * Reads the previously saved SHA-256 source hash from the local cache file.
 *
 * @remarks
 * Safely catches missing or malformed JSON cache files and returns `null` so
 * initial builds always generate fresh documentation.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 12:59
 * - **Updated at:** 29/12/2026 13:03
 * - **Version:** 1.0.1
 *
 * @returns The stored hexadecimal hash string, or `null` if no valid cache exists.
 */
function getSavedHash(): string | null {
  try {
    const raw = fs.readFileSync(CACHE_FILE, "utf8");
    const parsed = JSON.parse(raw) as { hash?: string };
    return parsed.hash ?? null;
  } catch {
    return null;
  }
}

/**
 * Persists the latest SHA-256 source hash to the local Next.js cache folder.
 *
 * @remarks
 * Creates `.next/cache` recursively if it does not already exist.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 12:59
 * - **Updated at:** 29/12/2026 13:03
 * - **Version:** 1.0.1
 *
 * @param hash - The hexadecimal SHA-256 digest to persist.
 */
function saveHash(hash: string): void {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify({ hash }, null, 2));
}

/**
 * Runs the documentation and ERD sync workflow when source changes are detected.
 *
 * @remarks
 * Compares the live source hash against `.next/cache/docs-hash.json` and verifies
 * that `content/docs` and `content/schema-erd.md` exist before skipping execution.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 12:59
 * - **Updated at:** 29/12/2026 13:03
 * - **Version:** 1.0.1
 */
export function main(): void {
  const currentHash = computeHash(WATCH_PATHS);
  const previousHash = getSavedHash();

  const outputsExist =
    fs.existsSync("content/docs") && fs.existsSync("content/schema-erd.md");

  if (currentHash === previousHash && outputsExist) {
    console.log("Docs & ERD up to date — skipping generation.");
    return;
  }

  console.log("Changes detected — updating docs & ERD...");

  execSync("npm run docs ", { stdio: "inherit" });

  if (!process.env.VERCEL) {
    execSync("npm run docs:ui && npm run schema:erd", { stdio: "inherit" });
  }

  saveHash(currentHash);
  console.log("Docs & ERD sync complete.");
}

main();
