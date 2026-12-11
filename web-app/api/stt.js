// IBM Watson Speech to Text proxy. The API key stays server-side in
// Vercel env vars (IBM_STT_API_KEY, IBM_STT_URL) and is never logged
// or returned. On missing env or IBM error, returns 503 JSON so the
// frontend falls back to the browser's Web Speech recognition.
// ?lang=hi uses IBM's hi-IN_Telephony model (the only Hindi model IBM
// offers; there is no Hindi multimedia/broadband model). The frontend
// normally captures Hindi with browser Web Speech (hi-IN) and uses
// this only as a fallback. Default is Indian English.
export const config = { api: { bodyParser: false } };

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 4 * 1024 * 1024) { reject(new Error("too_large")); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function recognize(baseUrl, apiKey, audio, contentType, model) {
  const url = baseUrl.replace(/\/$/, "") +
    "/v1/recognize?model=" + encodeURIComponent(model);
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": contentType,
      "Authorization": "Basic " + Buffer.from("apikey:" + apiKey).toString("base64")
    },
    body: audio
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const apiKey = process.env.IBM_STT_API_KEY;
  const baseUrl = process.env.IBM_STT_URL;
  if (!apiKey || !baseUrl) {
    return res.status(503).json({ error: "stt_not_configured" });
  }

  let audio;
  try {
    audio = await readBody(req);
  } catch (e) {
    return res.status(413).json({ error: "audio_too_large" });
  }
  if (!audio || audio.length === 0) {
    return res.status(400).json({ error: "audio_required" });
  }
  const contentType = req.headers["content-type"] || "audio/webm;codecs=opus";

  const lang = String((req.query && req.query.lang) || "").toLowerCase();
  const models = lang.startsWith("hi")
    ? ["hi-IN_Telephony"]
    : ["en-IN_BroadbandModel", "en-US_BroadbandModel"];
  try {
    let ibmRes = null;
    for (const model of models) {
      ibmRes = await recognize(baseUrl, apiKey, audio, contentType, model);
      if (ibmRes.ok) break;
    }
    if (!ibmRes.ok) {
      return res.status(503).json({ error: "stt_unavailable" });
    }
    const data = await ibmRes.json();
    const transcript = ((data.results || [])
      .map((r) => (r.alternatives && r.alternatives[0] && r.alternatives[0].transcript) || "")
      .join(" ")).trim();
    return res.status(200).json({ transcript });
  } catch (e) {
    return res.status(503).json({ error: "stt_unavailable" });
  }
}
