/* =======================
   Helper: send JSON
======================= */
function sendJSON(res, status, data) {
  if (typeof res.status === "function") {
    return res.status(status).json(data);
  }
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

/* =======================
   AI Translation (OpenAI-compatible API)
======================= */
function buildSystemPrompt(source, target) {
  const sourceLabel = source && source !== "auto" ? source : "auto-detected source language";
  return [
    "You are a deterministic translation engine.",
    `Translate the user text from ${sourceLabel} to ${target}.`,
    "Return only the translation, with no extra words.",
    "Do not add explanations, notes, labels, comments, metadata, quotes, or markdown.",
    "Do not wrap output in code fences.",
    "Preserve line breaks, paragraph boundaries, list order, punctuation, numbers, and spacing as much as possible.",
    "If text contains mixed languages, translate only the parts that are not already in the target language.",
    "If a segment is untranslatable (names, IDs, URLs, emails, code), keep it unchanged.",
    "Output must be plain text only."
  ].join(" ");
}

function cleanModelOutput(text) {
  if (!text) return "";
  let out = String(text).trim();

  // Defensive cleanup in case model wraps output with Markdown fences.
  out = out.replace(/^```[a-zA-Z]*\s*/g, "").replace(/\s*```$/g, "").trim();

  return out;
}

async function translateWithModel(text, source, target) {
  const apiUrl = process.env.GROQ_API_URL || "https://api.groq.com/openai/v1/chat/completions";
  const apiKey = process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY;
  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  if (!apiKey) {
    throw new Error("Missing API key for translation model");
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json"
  };

  if (apiUrl.includes("openrouter.ai")) {
    headers["HTTP-Referer"] = "http://localhost";
    headers["X-Title"] = "WB FileTranslate";
  }

  const response = await fetch(apiUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      temperature: 0,
      top_p: 1,
      messages: [
        { role: "system", content: buildSystemPrompt(source, target) },
        { role: "user", content: text }
      ]
    })
  });

  if (!response.ok) {
    const t = await response.text();
    throw new Error(`Model API error ${response.status}: ${t}`);
  }

  const data = await response.json();
  const out = cleanModelOutput(data?.choices?.[0]?.message?.content);

  if (!out) {
    throw new Error("Model API returned empty translation");
  }

  return out;
}

/* =======================
   API Handler
======================= */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJSON(res, 405, { error: "Method Not Allowed" });
  }

  try {
    const body = req.body || await new Promise((resolve) => {
      let raw = "";
      req.on("data", chunk => (raw += chunk));
      req.on("end", () => resolve(JSON.parse(raw || "{}")));
    });

    const { text, source, target } = body;

    if (!text || !target) {
      return sendJSON(res, 400, { error: "Missing required parameters: text, target" });
    }

    const translatedText = await translateWithModel(
      text,
      source || "auto",
      target
    );

    return sendJSON(res, 200, { translatedText });

  } catch (err) {
    console.error("Translate API error:", err.message);
    return sendJSON(res, 502, {
      error: "Translation service unavailable"
    });
  }
}
