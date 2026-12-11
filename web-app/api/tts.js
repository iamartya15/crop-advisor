// IBM Watson Text to Speech proxy. The API key stays server-side in
// Vercel env vars (IBM_TTS_API_KEY, IBM_TTS_URL) and is never logged
// or returned. On missing env or IBM error, returns 503 JSON so the
// frontend falls back to the browser's speechSynthesis.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const apiKey = process.env.IBM_TTS_API_KEY;
  const baseUrl = process.env.IBM_TTS_URL;
  if (!apiKey || !baseUrl) {
    return res.status(503).json({ error: "tts_not_configured" });
  }

  let text = "";
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    text = String((body && body.text) || "").trim().slice(0, 600);
  } catch (e) {
    text = "";
  }
  if (!text) {
    return res.status(400).json({ error: "text_required" });
  }

  try {
    const url = baseUrl.replace(/\/$/, "") +
      "/v1/synthesize?voice=" + encodeURIComponent("en-US_AllisonV3Voice");
    const ibmRes = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "audio/mp3",
        "Authorization": "Basic " + Buffer.from("apikey:" + apiKey).toString("base64")
      },
      body: JSON.stringify({ text })
    });
    if (!ibmRes.ok) {
      return res.status(503).json({ error: "tts_unavailable" });
    }
    const audio = Buffer.from(await ibmRes.arrayBuffer());
    res.setHeader("Content-Type", ibmRes.headers.get("content-type") || "audio/mp3");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(audio);
  } catch (e) {
    return res.status(503).json({ error: "tts_unavailable" });
  }
}
