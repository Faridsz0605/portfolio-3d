// Validates knowledge/ and uploads it to the private bucket as one object.
//   pnpm kb:push --dry-run   check only
//   pnpm kb:push             needs `approved: true` in voice.md and every fact
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { loadKnowledge } from "./kb.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const dryRun = process.argv.includes("--dry-run");
const run = (command, args) => execFileSync(command, args, { cwd: root, encoding: "utf8" }).trim();
const stop = (message) => {
  console.error(message);
  process.exit(1);
};

if (run("git", ["ls-files", "knowledge"])) stop("git is tracking files in knowledge/. Remove them from git first.");

const { chunks, voice, guardrails, errors, unapproved } = loadKnowledge(join(root, "knowledge"));
if (errors.length) stop(errors.join("\n"));
console.log(`ok: ${chunks.length / 2} facts, ${guardrails.topics.length} blocked topics, ${guardrails.names.length} blocked names`);
if (unapproved.length) console.log(`not approved yet: ${unapproved.join(", ")}`);
if (dryRun) process.exit(0);
if (unapproved.length) stop("Nothing uploaded. Read each file and set `approved: true` in its frontmatter.");

const bucket =
  process.env.KNOWLEDGE_BUCKET ||
  run("aws", [
    "cloudformation", "describe-stacks", "--region", "us-east-1", "--stack-name", "PortfolioSiteStack",
    "--query", "Stacks[0].Outputs[?OutputKey=='KnowledgeBucketName'].OutputValue", "--output", "text",
  ]);
if (!bucket || bucket === "None") stop("No knowledge bucket: deploy the stack first (docs/agent.md).");

const dir = mkdtempSync(join(tmpdir(), "kb-"));
try {
  const file = join(dir, "knowledge.json");
  writeFileSync(file, JSON.stringify({ chunks, voice, guardrails }));
  run("aws", ["s3", "cp", file, `s3://${bucket}/knowledge.json`, "--region", "us-east-1", "--content-type", "application/json"]);
  console.log(`uploaded to s3://${bucket}/knowledge.json (the agent picks it up within 5 minutes)`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
