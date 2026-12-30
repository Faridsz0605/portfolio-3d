// Lambda entry point: wires handler.mjs to AWS. The SDK ships with the Node runtime,
// so the function has no dependencies to install or bundle.
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { GetParameterCommand, SSMClient } from "@aws-sdk/client-ssm";

import { createHandler } from "./handler.mjs";

const { TABLE_NAME, KNOWLEDGE_BUCKET, SITE_URL } = process.env;
const PARAMETERS = process.env.PARAMETER_PREFIX ?? "/sayagos";

// One retry: the next provider is a better use of the time left than a third attempt.
const bedrock = new BedrockRuntimeClient({ maxAttempts: 2 });
const dynamo = new DynamoDBClient({});
const s3 = new S3Client({});
const ssm = new SSMClient({});

/** Keep a value for `ms`; a failure is not kept. */
const cached = (ms, load) => {
  const entries = new Map();
  return (key = "") => {
    const hit = entries.get(key);
    if (hit && hit.until > Date.now()) return hit.value;
    const value = load(key);
    entries.set(key, { value, until: Date.now() + ms });
    value.catch(() => entries.delete(key));
    return value;
  };
};

/** -> the value, or null when the parameter does not exist. */
const parameter = cached(60_000, async (name) => {
  try {
    const out = await ssm.send(new GetParameterCommand({ Name: `${PARAMETERS}/${name}`, WithDecryption: true }));
    return out.Parameter.Value;
  } catch (error) {
    if (error.name === "ParameterNotFound") return null;
    throw error;
  }
});

const privateKnowledge = cached(300_000, async () => {
  const out = await s3.send(new GetObjectCommand({ Bucket: KNOWLEDGE_BUCKET, Key: "knowledge.json" }));
  return JSON.parse(await out.Body.transformToString());
});

// Published with the site on every deploy, so it never lags behind the pages.
const publicIndex = cached(300_000, async () => {
  const response = await fetch(`${SITE_URL}/agent-index.json`, { signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw new Error(`public index: HTTP ${response.status}`);
  return (await response.json()).chunks;
});

const log = (entry) => console.log(JSON.stringify(entry));

export const handler = createHandler({
  log,
  config: async () => {
    const value = await parameter("agent/config");
    return value === null ? {} : JSON.parse(value);
  },
  knowledge: async () => {
    const { chunks, voice, guardrails } = await privateKnowledge();
    const published = await publicIndex().catch((error) => {
      log({ error: "public index", detail: error.message });
      return [];
    });
    return { chunks: [...chunks, ...published], voice, guardrails };
  },
  store: {
    hit: async (key) => {
      const out = await dynamo.send(
        new UpdateItemCommand({
          TableName: TABLE_NAME,
          Key: { pk: { S: key } },
          UpdateExpression: "ADD hits :one SET expiresAt = if_not_exists(expiresAt, :expires)",
          ExpressionAttributeValues: {
            ":one": { N: "1" },
            ":expires": { N: String(Math.floor(Date.now() / 1000) + 24 * 3600) },
          },
          ReturnValues: "UPDATED_NEW",
        }),
      );
      return Number(out.Attributes.hits.N);
    },
  },
  hashKey: async () => {
    const key = await parameter("agent/ip-hash-key");
    if (!key) throw new Error("ip hash key is not configured");
    return key;
  },
  converse: (input, abortSignal) => bedrock.send(new ConverseCommand(input), { abortSignal }),
  providerKey: (name) => parameter(`llm/${name}`),
});
