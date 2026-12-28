// Local stand-in for the API: `pnpm build && pnpm dev:api`, then run the site with
// VITE_CHAT_API_URL=http://localhost:8787/api/chat. MOCK=quota|slow|badjson|invent
// rehearses a failure.
import { createServer } from "node:http";

import { localHandler, privateKnowledge, publicChunks } from "./local-agent.js";

const PORT = Number(process.env.PORT ?? 8787);
const own = privateKnowledge();
const handler = localHandler({
  knowledge: { ...own, chunks: [...own.chunks, ...publicChunks()] },
  mode: () => process.env.MOCK ?? "ok",
  log: (entry) => console.log(JSON.stringify(entry)),
});

createServer(async (request, response) => {
  const cors = {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "POST",
  };
  if (request.method === "OPTIONS") return response.writeHead(204, cors).end();
  if (request.method !== "POST" || request.url !== "/api/chat") return response.writeHead(404, cors).end();
  let body = "";
  for await (const chunk of request) body += chunk;
  const out = await handler({ body, requestContext: { http: { sourceIp: request.socket.remoteAddress } } });
  response.writeHead(out.statusCode, { ...out.headers, ...cors }).end(out.body);
}).listen(PORT, "127.0.0.1", () => console.log(`chat API on http://localhost:${PORT}/api/chat (knowledge: ${own.dir})`));
