import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

console.log("OPENROUTER:", process.env.OPENROUTER_API_KEY);
console.log("HF:", process.env.HF_API_KEY);

import "dotenv/config";
import handler from "./api/translate.js";
import http from "http";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

const server = http.createServer(async (req, res) => {
  const pathname = (req.url || "").split("?")[0];

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  if ((pathname === "/api/translate" || pathname === "/api/translate/") && req.method === "POST") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", async () => {
      try {
        req.body = JSON.parse(body || "{}");
      } catch {
        res.writeHead(400, { ...corsHeaders, "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON body" }));
        return;
      }

      const originalWriteHead = res.writeHead.bind(res);
      res.writeHead = (statusCode, headers = {}) =>
        originalWriteHead(statusCode, { ...corsHeaders, ...headers });

      await handler(req, res);
    });
  } else {
    res.writeHead(404, { ...corsHeaders, "Content-Type": "text/plain" });
    res.end("Not found");
  }
});

server.listen(3000, () => {
  console.log("DEV API running on http://localhost:3000");
  console.log("OPENROUTER:", !!process.env.OPENROUTER_API_KEY);
  console.log("HF:", !!process.env.HF_API_KEY);
});
