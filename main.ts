import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const raw = readFileSync(source, "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}
for (const post of parsed.posts) {
  if (typeof post !== "string" || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`Not an X post address: ${String(post)}`);
  }
}

const unique = new Set(parsed.posts as string[]);
if (unique.size !== parsed.posts.length) {
  throw new Error("POSTS.json lists the same post twice");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`boost-x: handed in ${parsed.posts.length} post(s)`);
