// SPDX-License-Identifier: MIT
// boost-x-daily-20261213-2000 — copies POSTS.json to the output directory.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
if (!data || !Array.isArray(data.posts)) throw new Error("POSTS.json: posts array required");
if (data.posts.length < 1 || data.posts.length > 4) throw new Error("posts must be 1-4");
const seen = new Set<string>();
for (const p of data.posts) {
  if (typeof p !== "string") throw new Error("post address must be a string");
  if (p.includes("placeholder")) throw new Error("placeholder post address rejected: " + p);
  if (!/^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/.test(p))
    throw new Error("not an x.com/twitter.com status address: " + p);
  if (/\/status\/0+$/.test(p)) throw new Error("placeholder status id rejected: " + p);
  if (seen.has(p)) throw new Error("duplicate post address: " + p);
  seen.add(p);
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`copied ${data.posts.length} post(s)`);
