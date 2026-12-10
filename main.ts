// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
// The entry is the posts themselves: up to 4 of your own posts on X, each quoting or
// replying directly to a different one of make.fun's newest posts, handed in as POSTS.json.
// This program only copies POSTS.json from the repository root to the output directory
// and exits 0. Nothing it writes is scored: the house reads POSTS.json from the repo
// and the posts' counts from X. Deterministic: same input bytes, same output bytes.
//
// Local run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(BOT_DIR, "POSTS.json");
const target = join(OUTPUT_DIR, "POSTS.json");

if (!existsSync(source)) {
  console.error(`POSTS.json not found in ${BOT_DIR}`);
  process.exit(1);
}

// Fail loudly on malformed JSON so a bad list never ships silently.
const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must be {"posts": [...]}');
  process.exit(1);
}

// Mirror the house's own list rules: 1-4 posts, each a plain post URL.
// (An empty list is the pre-posting placeholder; it runs but is never submitted.)
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length > 4) {
  console.error(`POSTS.json names ${posts.length} posts; the house takes at most 4`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`POSTS.json holds a bad post address: ${String(post)}`);
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, target);
console.log(`copied ${source} -> ${target}`);
