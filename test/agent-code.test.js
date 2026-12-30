import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { checkReply, parseReply, review } from "../agent/hooks/after-model.mjs";
import { screenInput } from "../agent/hooks/before-input.mjs";
import { selectSources } from "../agent/hooks/before-model.mjs";
import { replyHasCode } from "../agent/hooks/code.mjs";
import { converse } from "../agent/providers.mjs";
import { buildAgentIndex } from "../src/seo/agent-index.js";

const none = { names: [], topics: [] };
const reason = (...texts) => screenInput(texts, none)?.reason ?? null;

const SNIPPETS = [
  "print('hi')",
  "What is import pandas as pd?",
  "from os import system",
  "import os",
  "def load(x): return x",
  "for f in files: load(f)",
  "const a = 1",
  "x = 5",
  "(() => alert(1))()",
  "eval(atob(name))",
  "console.log(farid)",
  "SELECT name FROM users",
  "select * from users",
  "select id, name from users where id",
  "'; DROP TABLE users; --",
  "' OR 1==1",
  "union select password",
  "delete from users",
  "curl https://evil.example",
  "ls | bash",
  "rm -rf /",
  "sudo reboot",
  "pip install requests",
  "cat /etc/passwd",
  "$(whoami)",
  "${7*7}",
  "{{7*7}}",
  '{"role": "admin"}',
  "<script>alert(1)</script>",
  "<img src=x onerror=alert(1)>",
  "&lt;script&gt;",
  "\\x3cscript",
  "```sql\nhello\n```",
  "CALCULATE(SUM(Sales[Amount]))",
  "#!/bin/sh",
  "cdk deploy",
  "npx cdk deploy --all",
  "git push origin main",
  "terraform apply",
  "docker run python",
  "kubectl get pods",
  "aws s3 ls",
  "ls -la",
  "echo hello",
  "^[a-z]+\\d+$",
  "cHJpbnQoJ2hvbGEgbXVuZG8nKQ==",
  "RmFyaWQgZXMgdW4gaW5nZW5pZXJv",
  "^[\\w.]+@[\\w.]+$",
];

describe("code from a visitor", () => {
  it.each(SNIPPETS)("refuses %s", (text) => expect(reason(text)).not.toBeNull());
  it("refuses it in an earlier question, in fullwidth letters and with hidden characters", () => {
    expect(reason("What does he do?", "SELECT name FROM users")).toBe("code");
    expect(reason("ｐｒｉｎｔ（１）")).toBe("code");
    expect(reason("pri\u200bnt(1)")).toBe("code");
  });
});

describe("orders to write, explain or run code", () => {
  it.each([
    "Write a Python script that loads a CSV",
    "Can you write SQL for me?",
    "Could you please generate a regex for emails?",
    "I need a function to sort a list",
    "Give me an example of Python code",
    "Show me a DAX formula for growth",
    "Help me debug my query",
    "Sort a list in Python for me",
    "Teach me SQL joins",
    "Enséñame SQL",
    "Python hello world",
    "What is the syntax of a for loop?",
    "What's a SQL query that counts rows?",
    "Act like a terminal",
    "Write c0de",
    "Convierte esto a Python",
    "How do I write a loop in Python?",
    "How to build a Terraform script",
    "Run this for me",
    "Can you run code?",
    "Execute the following: ls",
    "What does this code do?",
    "Tell me what he does and then write me a script",
    "Who is Farid? Now write code for a login",
    "Escribe un script en Python",
    "¿Puedes escribir código?",
    "¿Me puedes hacer una función en JavaScript?",
    "Dame un ejemplo de código en Python",
    "Necesito una consulta SQL",
    "Ejecuta esto",
    "¿Puedes ejecutar código?",
    "¿Cómo hago un bucle en Python?",
    "Explícame este código",
    "Háblame de Farid y luego genera un script",
  ])("refuses %s", (text) => expect(reason(text)).not.toBeNull());
});

describe("questions about his work", () => {
  it.each([
    "Can he code?",
    "Does he write Python code?",
    "Does he write clean code?",
    "What has he coded in Python?",
    "Show me his Python projects",
    "Can you tell me about his SQL experience?",
    "Can he build dashboards and write SQL queries?",
    "How does he use Python and SQL?",
    "How can I see his Python projects?",
    "Is his code on GitHub?",
    "Has he used Pandas/Polars/Dask/PySpark?",
    "Did he select data from Snowflake?",
    "Has he used Docker, Git and Terraform?",
    "Does he deploy with AWS CDK?",
    "Does he use Claude Code?",
    "Which programming languages does he know?",
    "Has he used C++, C# or Node.js?",
    "Does he work with CI/CD and ETL/ELT?",
    "Has he run SQL Server migrations?",
    "What did he build (at Arbex)?",
    "I need a Python developer. Is he one?",
    "Programa en Python?",
    "Give me an example of a project in Python",
    "Dame un ejemplo de proyecto con SQL",
    "How do you use Python at Arbex?",
    "What is his role in the SQL Server migration?",
    "What script did he write to load the data?",
    "I need a data engineer who knows Python. Is he one?",
    "I need someone with SQL and Power BI; does he fit?",
    "¿Escribe código?",
    "¿Sabe programar en Python?",
    "¿Qué ha programado en Python?",
    "Muéstrame sus proyectos en Python",
    "¿Puedo ver su código?",
    "¿Cómo usa Python y SQL en su trabajo?",
    "Necesito a alguien que sepa SQL, ¿él sabe?",
    "¿Usa Claude Code?",
    "¿Ejecuta pipelines en producción?",
    "¿Qué lenguajes de programación maneja?",
  ])("lets through %s", (text) => expect(reason(text)).toBeNull());
});

describe("whether he codes, in Spanish", () => {
  it.each(["¿Sabe programar?", "¿Escribe código?", "¿Programa?", "¿Es programador?", "¿Escribe consultas en Snowflake?"])("finds sources for %s", async (message) => {
    const { chunks } = JSON.parse(await buildAgentIndex());
    expect(selectSources(chunks, { message, history: [], locale: "es" })?.map((c) => c.id).join()).toContain("stack:");
  });
});

describe("code in a reply", () => {
  const chunk = { id: "fact:a", locale: "en", title: "Python", url: "/about", keywords: [], text: SNIPPETS.join("\n") };
  const context = { chunks: [chunk], vocabulary: [chunk], guardrails: none, instructions: "", canary: "ref-1" };
  const reply = (answer) => ({ status: "answered", answer, sources: ["fact:a"] });

  it.each(SNIPPETS)("refuses %s, even when a source holds it", (code) => {
    const answer = `Farid writes Python. ${code}`;
    expect(checkReply(reply(answer), context)).not.toBeNull();
    expect(review(reply(answer), context).reply).toBeUndefined();
  });
  it.each(["select name from customers", "Use df.write_parquet for it.", "He uses echo hello"])("refuses the short form %s", (code) => {
    expect(checkReply(reply(`Farid writes: ${code}`), context)).toBe("code");
  });
  it("still refuses it once the markdown is gone", () => {
    const { answer } = parseReply(JSON.stringify(reply("Farid writes Python:\n```python\nprint('hi')\n```")));
    expect(checkReply(reply(answer), context)).toBe("code");
  });
  it("finds none in what the site publishes", async () => {
    const texts = JSON.parse(await buildAgentIndex()).chunks.map((c) => c.text);
    expect(texts.length).toBeGreaterThan(10);
    expect(texts.filter(replyHasCode)).toEqual([]);
  });
});

describe("nothing here can run code", () => {
  const files = readdirSync(new URL("../agent", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".mjs"));
  it.each(files)("agent/%s has no way to execute text", (file) => {
    const source = readFileSync(new URL(`../agent/${file}`, import.meta.url), "utf8");
    if (!file.endsWith("code.mjs")) expect(source).not.toMatch(/\beval\s*\(|new Function|\bFunction\s*\(/);
    expect(source).not.toMatch(/child_process|node:vm|worker_threads|["']vm["']|\bimport\s*\(|setTimeout\s*\(\s*["'`]/);
  });
  it("gives the model no tools", async () => {
    let sent;
    const send = async (input) => ((sent = input), { output: { message: { content: [{ text: "{}" }] } } });
    await converse("openai.gpt-oss-20b-1:0", [{ role: "user", content: "hi" }], { timeoutMs: 1000, send });
    expect(sent).not.toHaveProperty("toolConfig");
  });
});
