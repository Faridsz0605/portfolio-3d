// Runs knowledge/evals.yaml through the whole pipeline.
//   pnpm kb:eval                               mock model: routing, retrieval, blocking
//   LLM_PROVIDER=openrouter LLM_KEY=... pnpm kb:eval
//                                              real model: also answer content
//   Bedrock needs no key: LLM_PROVIDER=bedrock uses the AWS CLI's credentials.
//   Cloudflare also needs LLM_ACCOUNT_ID=...
//   --print shows every answer: the checks cannot tell a wrong sentence, you can.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

import { evaluate, summary } from "./evals.js";
import { localHandler, privateKnowledge, publicChunks } from "./local-agent.js";

const dir = process.argv.find((a) => a.startsWith("--dir="))?.slice(6);
const own = privateKnowledge(dir);
const real = Boolean(process.env.LLM_PROVIDER);
const logs = [];
const replies = []; // what Bedrock wrote, before the checks
const handler = localHandler({
  knowledge: { ...own, chunks: [...own.chunks, ...publicChunks()] },
  limits: { perIpPerDay: 1e6, totalPerDay: 1e6 },
  log: (entry) => logs.push(entry),
  onReply: (text) => replies.push(text),
});

const cases = parse(readFileSync(join(own.dir, "evals.yaml"), "utf8"));
const results = [];
for (const test of cases) {
  logs.length = 0;
  replies.length = 0;
  const result = await evaluate(handler, test, { real });
  results.push(result);
  if (process.argv.includes("--print")) console.log(`${test.id} [${result.status}] ${result.answer}`);
  if (!result.ok) console.log(`FAIL ${test.id}: ${result.problems.join("; ")} ${logs.map((l) => l.rejected ?? l.failed).filter(Boolean).join(",")}`);
  if (!result.ok && real) for (const text of replies) console.log(`     model wrote: ${text}`);
  // Free tiers allow only a few requests a minute.
  if (real) await new Promise((r) => setTimeout(r, Number(process.env.LLM_PAUSE_MS ?? 7000)));
}
const report = summary(results);
console.log(report.text);
process.exit(report.pass ? 0 : 1);
