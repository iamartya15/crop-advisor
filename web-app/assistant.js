// Crop Assistant: LLM chat (NVIDIA NIM via /api/chat, key server-side)
// with built-in model/dataset answers as instant fallback. Voice input
// English voice uses IBM Watson Speech to Text / Text to Speech
// through /api/stt and /api/tts. Hindi and other Indian languages
// use browser Web Speech in that language (IBM TTS has no Hindi
// voice; IBM STT Hindi is only a telephony model, kept as fallback).
// Live mode: one tap starts a continuous spoken conversation
// (listen -> think -> speak -> listen again) until the user stops it.
// No IBM AutoAI/watsonx is used or claimed.

// Per-crop ideal conditions from the dataset: [mean, min, max] per feature.
const CROP_STATS = {"apple": {"N": [20.8, 0.0, 40.0], "P": [134.2, 120.0, 145.0], "K": [199.9, 195.0, 205.0], "temperature": [22.6, 21.0, 24.0], "humidity": [92.3, 90.0, 94.9], "ph": [5.9, 5.5, 6.5], "rainfall": [112.7, 100.1, 125.0]}, "banana": {"N": [100.2, 80.0, 120.0], "P": [82.0, 70.0, 95.0], "K": [50.0, 45.0, 55.0], "temperature": [27.4, 25.0, 29.9], "humidity": [80.4, 75.0, 85.0], "ph": [6.0, 5.5, 6.5], "rainfall": [104.6, 90.1, 119.8]}, "blackgram": {"N": [40.0, 20.0, 60.0], "P": [67.5, 55.0, 80.0], "K": [19.2, 15.0, 25.0], "temperature": [30.0, 25.1, 34.9], "humidity": [65.1, 60.1, 70.0], "ph": [7.1, 6.5, 7.8], "rainfall": [67.9, 60.4, 74.9]}, "chickpea": {"N": [40.1, 20.0, 60.0], "P": [67.8, 55.0, 80.0], "K": [79.9, 75.0, 85.0], "temperature": [18.9, 17.0, 21.0], "humidity": [16.9, 14.3, 20.0], "ph": [7.3, 6.0, 8.9], "rainfall": [80.1, 65.1, 94.8]}, "coconut": {"N": [22.0, 0.0, 40.0], "P": [16.9, 5.0, 30.0], "K": [30.6, 25.0, 35.0], "temperature": [27.4, 25.0, 29.9], "humidity": [94.8, 90.0, 100.0], "ph": [6.0, 5.5, 6.5], "rainfall": [175.7, 131.1, 225.6]}, "coffee": {"N": [101.2, 80.0, 120.0], "P": [28.7, 15.0, 40.0], "K": [29.9, 25.0, 35.0], "temperature": [25.5, 23.1, 27.9], "humidity": [58.9, 50.0, 69.9], "ph": [6.8, 6.0, 7.5], "rainfall": [158.1, 115.2, 199.5]}, "cotton": {"N": [117.8, 100.0, 140.0], "P": [46.2, 35.0, 60.0], "K": [19.6, 15.0, 25.0], "temperature": [24.0, 22.0, 26.0], "humidity": [79.8, 75.0, 84.9], "ph": [6.9, 5.8, 8.0], "rainfall": [80.4, 60.7, 99.9]}, "grapes": {"N": [23.2, 0.0, 40.0], "P": [132.5, 120.0, 145.0], "K": [200.1, 195.0, 205.0], "temperature": [23.8, 8.8, 41.9], "humidity": [81.9, 80.0, 84.0], "ph": [6.0, 5.5, 6.5], "rainfall": [69.6, 65.0, 74.9]}, "jute": {"N": [78.4, 60.0, 100.0], "P": [46.9, 35.0, 60.0], "K": [40.0, 35.0, 45.0], "temperature": [25.0, 23.1, 27.0], "humidity": [79.6, 70.9, 89.9], "ph": [6.7, 6.0, 7.5], "rainfall": [174.8, 150.2, 199.8]}, "kidneybeans": {"N": [20.8, 0.0, 40.0], "P": [67.5, 55.0, 80.0], "K": [20.1, 15.0, 25.0], "temperature": [20.1, 15.3, 24.9], "humidity": [21.6, 18.1, 25.0], "ph": [5.7, 5.5, 6.0], "rainfall": [105.9, 60.3, 149.7]}, "lentil": {"N": [18.8, 0.0, 40.0], "P": [68.4, 55.0, 80.0], "K": [19.4, 15.0, 25.0], "temperature": [24.5, 18.1, 29.9], "humidity": [64.8, 60.1, 69.9], "ph": [6.9, 5.9, 7.8], "rainfall": [45.7, 35.0, 54.9]}, "maize": {"N": [77.8, 60.0, 100.0], "P": [48.4, 35.0, 60.0], "K": [19.8, 15.0, 25.0], "temperature": [22.4, 18.0, 26.5], "humidity": [65.1, 55.3, 74.8], "ph": [6.2, 5.5, 7.0], "rainfall": [84.8, 60.7, 109.8]}, "mango": {"N": [20.1, 0.0, 40.0], "P": [27.2, 15.0, 40.0], "K": [29.9, 25.0, 35.0], "temperature": [31.2, 27.0, 36.0], "humidity": [50.2, 45.0, 55.0], "ph": [5.8, 4.5, 7.0], "rainfall": [94.7, 89.3, 100.8]}, "mothbeans": {"N": [21.4, 0.0, 40.0], "P": [48.0, 35.0, 60.0], "K": [20.2, 15.0, 25.0], "temperature": [28.2, 24.0, 32.0], "humidity": [53.2, 40.0, 65.0], "ph": [6.8, 3.5, 9.9], "rainfall": [51.2, 30.9, 74.4]}, "mungbean": {"N": [21.0, 0.0, 40.0], "P": [47.3, 35.0, 60.0], "K": [19.9, 15.0, 25.0], "temperature": [28.5, 27.0, 29.9], "humidity": [85.5, 80.0, 90.0], "ph": [6.7, 6.2, 7.2], "rainfall": [48.4, 36.1, 59.9]}, "muskmelon": {"N": [100.3, 80.0, 120.0], "P": [17.7, 5.0, 30.0], "K": [50.1, 45.0, 55.0], "temperature": [28.7, 27.0, 29.9], "humidity": [92.3, 90.0, 95.0], "ph": [6.4, 6.0, 6.8], "rainfall": [24.7, 20.2, 29.9]}, "orange": {"N": [19.6, 0.0, 40.0], "P": [16.6, 5.0, 30.0], "K": [10.0, 5.0, 15.0], "temperature": [22.8, 10.0, 34.9], "humidity": [92.2, 90.0, 95.0], "ph": [7.0, 6.0, 8.0], "rainfall": [110.5, 100.2, 119.7]}, "papaya": {"N": [49.9, 31.0, 70.0], "P": [59.0, 46.0, 70.0], "K": [50.0, 45.0, 55.0], "temperature": [33.7, 23.0, 43.7], "humidity": [92.4, 90.0, 94.9], "ph": [6.7, 6.5, 7.0], "rainfall": [142.6, 40.4, 248.9]}, "pigeonpeas": {"N": [20.7, 0.0, 40.0], "P": [67.7, 55.0, 80.0], "K": [20.3, 15.0, 25.0], "temperature": [27.7, 18.3, 37.0], "humidity": [48.1, 30.4, 69.7], "ph": [5.8, 4.5, 7.4], "rainfall": [149.5, 90.1, 198.8]}, "pomegranate": {"N": [18.9, 0.0, 40.0], "P": [18.8, 5.0, 30.0], "K": [40.2, 35.0, 45.0], "temperature": [21.8, 18.1, 25.0], "humidity": [90.1, 85.1, 95.0], "ph": [6.4, 5.6, 7.2], "rainfall": [107.5, 102.5, 112.5]}, "rice": {"N": [79.9, 60.0, 99.0], "P": [47.6, 35.0, 60.0], "K": [39.9, 35.0, 45.0], "temperature": [23.7, 20.0, 26.9], "humidity": [82.3, 80.1, 85.0], "ph": [6.4, 5.0, 7.9], "rainfall": [236.2, 182.6, 298.6]}, "watermelon": {"N": [99.4, 80.0, 120.0], "P": [17.0, 5.0, 30.0], "K": [50.2, 45.0, 55.0], "temperature": [25.6, 24.0, 27.0], "humidity": [85.2, 80.0, 90.0], "ph": [6.5, 6.0, 7.0], "rainfall": [50.8, 40.1, 59.8]}};

const FEATURE_LABELS = {
  N: "Nitrogen N (kg/ha)", P: "Phosphorus P (kg/ha)", K: "Potassium K (kg/ha)",
  temperature: "Temperature (°C)", humidity: "Humidity (%)",
  ph: "Soil pH", rainfall: "Rainfall (mm)"
};

// Extra spellings users may type for each crop.
const CROP_ALIASES = {
  kidneybeans: ["kidney bean", "kidney beans", "rajma"],
  pigeonpeas: ["pigeon pea", "pigeon peas", "arhar", "tur dal"],
  mothbeans: ["moth bean", "moth beans"],
  mungbean: ["mung bean", "moong"],
  blackgram: ["black gram", "urad"],
  muskmelon: ["musk melon", "muskmelon"],
  watermelon: ["water melon"],
  chickpea: ["chick pea", "chana"],
  pomegranate: ["anar"],
  rice: ["paddy", "chawal"]
};

function findCrop(text) {
  const t = text.toLowerCase();
  for (const crop of Object.keys(CROP_STATS)) {
    const names = [crop, CROP_HINDI[crop]].concat(CROP_ALIASES[crop] || []);
    for (const name of names) {
      if (!name) continue;
      const n = name.toLowerCase();
      if (/^[a-z ]+$/.test(n)) {
        // English names need word boundaries so "price" does not match "rice".
        if (new RegExp("(?<![a-z])" + n + "(?![a-z])").test(t)) return crop;
      } else if (t.includes(n)) {
        return crop;
      }
    }
  }
  return null;
}

function predictAll(values) {
  const x = FEATURES.map((f) => values[f]);
  const totals = new Array(MODEL.classes.length).fill(0);
  for (const tree of MODEL.trees) {
    let node = tree;
    while (node[0] !== -1) node = x[node[0]] <= node[1] ? node[2] : node[3];
    for (const [classIdx, prob] of node[1]) totals[classIdx] += prob;
  }
  return totals
    .map((v, i) => ({ crop: MODEL.classes[i], confidence: Math.round((v / MODEL.trees.length) * 1000) / 10 }))
    .sort((a, b) => b.confidence - a.confidence);
}

function cropInfoReply(crop) {
  const s = CROP_STATS[crop];
  const lines = FEATURES.map((f) => {
    const [mean, min, max] = s[f];
    return "• " + FEATURE_LABELS[f] + ": about " + mean + " (range " + min + "–" + max + ")";
  });
  return titleCase(crop) + " (" + CROP_HINDI[crop] + ") — ideal conditions from the dataset:\n" +
    lines.join("\n") + "\n💡 Tip: " + CROP_TIPS[crop];
}

function parseChatNumbers(text, base) {
  const values = Object.assign({}, base);
  const t = text.toLowerCase();
  const patterns = [
    ["N", /\bn\s*[:=]?\s*(\d+(?:\.\d+)?)/],
    ["P", /\bp\s*[:=]?\s*(\d+(?:\.\d+)?)/],
    ["K", /\bk\s*[:=]?\s*(\d+(?:\.\d+)?)/],
    ["temperature", /(?:temp|temperature|तापमान)\s*[:=]?\s*(\d+(?:\.\d+)?)/],
    ["humidity", /(?:humidity|नमी)\s*[:=]?\s*(\d+(?:\.\d+)?)/],
    ["ph", /\bph\s*[:=]?\s*(\d+(?:\.\d+)?)/],
    ["rainfall", /(?:rain|rainfall|वर्षा|बारिश)\s*[:=]?\s*(\d+(?:\.\d+)?)/]
  ];
  let found = false;
  for (const [key, re] of patterns) {
    const m = t.match(re);
    if (m) { values[key] = parseFloat(m[1]); found = true; }
  }
  if (!found) {
    const nums = t.match(/\d+(?:\.\d+)?/g);
    if (nums && nums.length >= 7) {
      FEATURES.forEach((f, i) => { values[f] = parseFloat(nums[i]); });
      found = true;
    }
  }
  return found ? values : base;
}

function predictionReply(values, askedCrop) {
  const ranked = predictAll(values);
  const top3 = ranked.slice(0, 3);
  let reply = "Based on the values in the form (N " + values.N + ", P " + values.P +
    ", K " + values.K + ", temperature " + values.temperature + "°C, humidity " +
    values.humidity + "%, pH " + values.ph + ", rainfall " + values.rainfall +
    " mm), the model suggests:\n" +
    top3.map((r, i) => (i + 1) + ". " + titleCase(r.crop) + " (" + CROP_HINDI[r.crop] +
      ") — " + r.confidence.toFixed(1) + "% confidence").join("\n") +
    "\n💡 Tip for " + titleCase(top3[0].crop) + ": " + CROP_TIPS[top3[0].crop];
  if (askedCrop) {
    const idx = ranked.findIndex((r) => r.crop === askedCrop);
    reply += "\n\nFor " + titleCase(askedCrop) + " (" + CROP_HINDI[askedCrop] +
      ") specifically: it ranks #" + (idx + 1) + " of 22 for these values, with " +
      ranked[idx].confidence.toFixed(1) + "% confidence.";
  }
  reply += "\n\nChange the form values and ask again, or type values here like: N 90, P 40, K 40, temp 25, humidity 80, ph 6.5, rainfall 200.";
  return reply;
}

const HELP_REPLY = "I am the Crop Assistant (फसल सहायक). Ask me anything about farming, in Hindi, Hinglish or English:\n" +
  "• Which crop suits my field? (I use the form values above)\n" +
  "• Tomato me keede lag gaye, kya karu?\n" +
  "• Tell me about rice / banana / any of the 22 crops\n" +
  "• Gehu me khaad kitni dalu? (general farming questions work too)\n" +
  "Tap 🎙️ Live to talk to me by voice, continuously. Hindi crop names work too: धान, मक्का, केला, कपास.";

// Useful built-in answers for common farming topics, used when the LLM
// backend is unavailable so the assistant never dead-ends.
const TOPIC_ANSWERS = [
  [/(keede|keeda|pest|insect|कीड़े|कीट|इल्ली)/, "Keede ke liye pehle pehchano: patte ke neeche dekho, safed makkhi, aphid ya illi (caterpillar) hai?\n• Halke keede: neem tel 5 ml per litre paani me milakar shaam ko chhidko, 5-7 din me dobara.\n• Zyada illi/keede: label ke hisaab se sahi keetnashak (jaise imidacloprid ya chlorantraniliprole wali dawa) sahi matra me chhidko, zyada matra fasal jala sakti hai.\n• Khet saaf rakho, keede wale patte todkar hata do.\nDawa ka label padho aur sthaniya krishi adhikari se salah lo. Kaunsi fasal me keede lage hain, batao to exact upaay dunga."],
  [/(khaad|fertilizer|urea|dap|खाद|यूरिया|उर्वरक)/, "Khaad mitti parikshan (soil test) ke hisaab se dalna sabse sahi hai. Aam taur par:\n• Buwai ke samay DAP/NPK base dose me, urea 2-3 hisso me (split) dalo, ek saath zyada urea barbaad hota hai.\n• Gobar khaad/compost har saal dalne se mitti ki taakat badhti hai.\n• Upar wale form me N, P, K bhar kar Predict dabao, model tumhare khet ke liye sahi fasal batayega.\nKaunsi fasal ke liye khaad pooch rahe ho?"],
  [/(sinchai|irrigation|paani kab|पानी|सिंचाई)/, "Sinchai ka sahi samay fasal ki stage par hai: ankuran, phool aane aur daana bharne ke samay paani sabse zaroori hai.\n• Subah ya shaam ko paani do, dopahar ki dhoop me paani ud jata hai.\n• Drip sinchai se 40-60% paani bachta hai aur paidawar bhi badhti hai.\n• Mitti me ungli dal kar nami check karo; upar se sookhi lage tabhi paani do."],
  [/(beej|seed|बीज)/, "Achha beej aadhi fasal hai:\n• Pramanit (certified) beej lo, packet par ankuran % aur date check karo.\n• Buwai se pehle beej upchaar karo: Trichoderma ya Rhizobium culture (dalhan ke liye) se beej ko lapeto.\n• Purana rakha beej hai to pehle 100 daane geele kapde me ankurit karke % check kar lo."],
  [/(mandi|bhav|price|daam|मंडी|भाव)/, "Mandi bhav roz badalta hai, isliye main aaj ka pakka bhav nahi de sakta. Sahi bhav ke liye:\n• Apni najdeeki mandi ya eNAM portal (enam.gov.in) par aaj ka bhav dekho.\n• Fasal saaf-suthri aur sookhi le jao, achhi quality par bhav zyada milta hai.\n• MSP wali fasal hai to sarkari kharid kendra ka rate bhi compare karo."],
  [/(mausam|weather|baarish|बारिश|मौसम)/, "Mausam ka pakka haal roz badalta hai. Sahi jaankari ke liye IMD ka Mausam app ya mausam.imd.gov.in dekho.\n• Baarish se pehle khaad ya dawa ka chhidkav mat karo, dhul jayegi.\n• Zyada baarish ki chetaavni ho to khet me paani nikalne ka raasta saaf rakho."]
];

function answerQuestion(text, formValues) {
  const raw = (text || "").trim();
  const t = raw.toLowerCase();
  if (!raw) return HELP_REPLY;

  if (/^(hi|hello|hey|namaste|नमस्ते|हैलो)\b/.test(t)) {
    return "Namaste! 🙏 " + HELP_REPLY;
  }
  if (/(what can you do|help|मदद|क्या कर सकते|options|menu)/.test(t)) {
    return HELP_REPLY;
  }

  const crop = findCrop(raw);
  const wantsPrediction = /(predict|recommend|suggest|which crop|suit|grow|best crop|should i|फसल|सुझाव|बोऊं|बोना|उगाऊं|कौन सी|कौनसी)/.test(t);

  if (wantsPrediction) {
    return predictionReply(parseChatNumbers(raw, formValues), crop);
  }
  if (crop) {
    return cropInfoReply(crop);
  }
  for (const [pattern, answer] of TOPIC_ANSWERS) {
    if (pattern.test(t)) return answer;
  }
  if (/(ideal|condition|require|need|चाहिए|स्थिति)/.test(t)) {
    return "Tell me the crop name and I will give its ideal conditions. For example: \"Ideal conditions for banana\". The dataset covers 22 crops: " +
      Object.keys(CROP_STATS).map(titleCase).join(", ") + ".";
  }
  // Never dead-end: answer with the field prediction plus help, so the
  // user always gets something useful even if the LLM is unavailable.
  return predictionReply(parseChatNumbers(raw, formValues), null) +
    "\n\nAur kuch poochna hai to seedha likho, jaise \"tomato me keede lag gaye\" ya \"gehu me khaad kitni dalu\".";
}

// Prepare a reply for speech: plain text, no markdown/emoji, kept short.
function cleanForSpeech(text) {
  let s = String(text || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/[*_#>`•·]/g, " ")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\s+/g, " ")
    .replace(/\.\s*\./g, ".")
    .trim();
  if (s.length > 550) {
    const cut = s.lastIndexOf(". ", 550);
    s = cut > 200 ? s.slice(0, cut + 1) : s.slice(0, 550);
  }
  return s;
}

// ---- Chat UI wiring (browser only) ----
if (typeof document !== "undefined") {
  const listEl = document.getElementById("chat-messages");
  const inputEl = document.getElementById("chat-input");
  const sendEl = document.getElementById("chat-send");
  const micEl = document.getElementById("chat-mic");
  const speakEl = document.getElementById("chat-speak");
  let voiceRepliesOn = false; // default OFF: page never talks unprompted

  // ---- Language selection ----
  // IBM Watson STT has a Hindi model (hi-IN_Telephony) but no Hindi
  // multimedia model, and IBM TTS has no Hindi voice at all. So Hindi
  // and other Indian languages are captured and spoken with the
  // browser's Web Speech service in the correct language; English
  // uses IBM Watson STT/TTS. Auto listens as Hindi (hi-IN), which
  // also captures Hinglish speech well on Chrome.
  const langEl = document.getElementById("chat-lang");
  let selectedLang = "auto";
  try { selectedLang = localStorage.getItem("crop-lang") || "auto"; } catch (e) {}
  if (langEl) {
    if ([...langEl.options].some((o) => o.value === selectedLang)) langEl.value = selectedLang;
    else selectedLang = "auto";
    langEl.addEventListener("change", () => {
      selectedLang = langEl.value;
      try { localStorage.setItem("crop-lang", selectedLang); } catch (e) {}
      if (liveOn) stopLive();
    });
  }
  function recognitionLang() {
    return (selectedLang === "auto" || selectedLang === "hinglish") ? "hi-IN" : selectedLang;
  }
  function useBrowserCapture() {
    // Hindi/Indian languages: browser recognition in that language.
    // English: IBM Watson STT. No browser recognition -> IBM fallback.
    return selectedLang !== "en-IN" && !!Recognition;
  }
  function detectScriptLang(text) {
    const t = String(text || "");
    if (/[\u0900-\u097F]/.test(t)) return "hi-IN"; // Devanagari
    if (/[\u0980-\u09FF]/.test(t)) return "bn-IN";
    if (/[\u0B80-\u0BFF]/.test(t)) return "ta-IN";
    if (/[\u0C00-\u0C7F]/.test(t)) return "te-IN";
    if (/[\u0A80-\u0AFF]/.test(t)) return "gu-IN";
    if (/[\u0C80-\u0CFF]/.test(t)) return "kn-IN";
    if (/[\u0D00-\u0D7F]/.test(t)) return "ml-IN";
    if (/[\u0A00-\u0A7F]/.test(t)) return "pa-IN";
    if (/[\u0B00-\u0B7F]/.test(t)) return "or-IN";
    if (/[\u0600-\u06FF]/.test(t)) return "ur-IN";
    return null; // Latin script: English or Hinglish
  }
  function looksHinglish(text) {
    const words = String(text || "").toLowerCase().match(/[a-z]+/g) || [];
    const markers = new Set(["hai","hain","hu","ho","aap","boliye","karein","kya","nahi","mein","ka","ki","ke","ko","se","aur","bhi","kuch","pooch","sakte","raha","rahi","karo","karna","chahiye","wala","wali","theek","accha","bahut","abhi","phir","lekin","kyunki","matlab","batao","dijiye","suniye","samajh","aayi","gaya","gayi","hoga","hogi","dena","lena","aapka","aapki","mera","meri","tum","yeh","woh","isliye","jaise","kaise","kab","kahan","kyun","kitna","kitni"]);
    let hits = 0;
    for (const w of words) if (markers.has(w)) hits++;
    return hits >= 2;
  }
  let currentAudio = null; // IBM TTS audio element currently playing
  let currentSpeakResolve = null; // resolves the pending speak() promise

  function stopSpeaking() {
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    // pause()/cancel() do not reliably fire onended, so resolve manually;
    // otherwise the live loop waits forever after Stop or barge-in.
    if (currentSpeakResolve) { const r = currentSpeakResolve; currentSpeakResolve = null; r(); }
  }

  function speakWithBrowser(clean, onDone, lang) {
    if (!("speechSynthesis" in window)) { if (onDone) onDone(); return; }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    const want = lang || "en-IN";
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang === want) ||
                  voices.find((v) => v.lang && v.lang.startsWith(want.slice(0, 2))) ||
                  voices.find((v) => v.lang === "en-IN") ||
                  voices.find((v) => v.lang && v.lang.startsWith("en"));
    if (voice) utter.voice = voice;
    utter.lang = want; // lang tag helps even if no exact voice installed
    utter.rate = 0.98;
    if (onDone) { utter.onend = onDone; utter.onerror = onDone; }
    window.speechSynthesis.speak(utter);
  }

  // Voice replies, routed by language: Hindi/Indian-language replies
  // are spoken by the browser voice for that language (IBM TTS has no
  // Hindi voice); Hinglish by an Indian-English browser voice; plain
  // English by IBM Watson Text to Speech. Resolves when speech ends,
  // which the live conversation loop waits for.
  function speak(text, force) {
    if (!force && !voiceRepliesOn) return Promise.resolve();
    const clean = cleanForSpeech(text);
    if (!clean) return Promise.resolve();
    stopSpeaking();
    const scriptLang = detectScriptLang(clean);
    const browserLang = scriptLang ||
      (selectedLang === "hinglish" || looksHinglish(clean) ? "en-IN" : null) ||
      (selectedLang !== "auto" && selectedLang !== "en-IN" ? selectedLang : null);
    if (browserLang) {
      return new Promise((resolve) => {
        if (!("speechSynthesis" in window)) return resolve();
        currentSpeakResolve = resolve;
        speakWithBrowser(clean, () => { currentSpeakResolve = null; resolve(); }, browserLang);
      });
    }
    return (async () => {
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean })
        });
        if (!res.ok) throw new Error("tts unavailable");
        const blob = await res.blob();
        if (!force && !voiceRepliesOn) return;
        await new Promise((resolve) => {
          currentAudio = new Audio(URL.createObjectURL(blob));
          const done = () => { currentSpeakResolve = null; resolve(); };
          currentSpeakResolve = done;
          currentAudio.onended = done;
          currentAudio.onerror = done;
          currentAudio.play().catch(done);
        });
      } catch (e) {
        if (force || voiceRepliesOn) {
          await new Promise((resolve) => {
            if (!("speechSynthesis" in window)) return resolve();
            currentSpeakResolve = resolve;
            speakWithBrowser(clean, () => { currentSpeakResolve = null; resolve(); }, "en-IN");
          });
        }
      }
    })();
  }

  speakEl.addEventListener("click", () => {
    voiceRepliesOn = !voiceRepliesOn;
    speakEl.textContent = voiceRepliesOn ? "🔊" : "🔇";
    speakEl.classList.toggle("on", voiceRepliesOn);
    speakEl.setAttribute("aria-pressed", String(voiceRepliesOn));
    if (voiceRepliesOn) speak("Voice replies are on. Ask me about a crop.");
    else stopSpeaking();
  });

  function addMessage(text, who) {
    const div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text;
    listEl.appendChild(div);
    listEl.scrollTop = listEl.scrollHeight;
  }

  function formValues() {
    const values = {};
    for (const f of FEATURES) values[f] = parseFloat(document.getElementById(f).value);
    return values;
  }

  const chatHistory = [];

  // LLM first (NVIDIA NIM via /api/chat with form values + model top-3
  // as context); built-in answers if the LLM backend is unavailable.
  async function getReply(q, voice) {
    const values = formValues();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          history: chatHistory.slice(-8),
          context: { formValues: values, top3: predictAll(values).slice(0, 3), voice: !!voice, language: selectedLang }
        })
      });
      if (!res.ok) throw new Error("chat unavailable");
      const data = await res.json();
      if (data.text && data.text.trim()) return data.text.trim();
      throw new Error("empty reply");
    } catch (e) {
      return answerQuestion(q, values);
    }
  }

  async function ask(text) {
    const q = (text || "").trim();
    if (!q) return;
    addMessage(q, "user");
    inputEl.value = "";
    const typing = document.createElement("div");
    typing.className = "msg assistant typing";
    typing.textContent = "Soch raha hu…";
    listEl.appendChild(typing);
    listEl.scrollTop = listEl.scrollHeight;
    const reply = await getReply(q, false);
    typing.remove();
    addMessage(reply, "assistant");
    chatHistory.push({ role: "user", content: q }, { role: "assistant", content: reply });
    speak(reply);
  }

  // Voice input: IBM Watson Speech to Text first (record with
  // MediaRecorder, POST to /api/stt), Web Speech recognition as
  // fallback when recording or the IBM service is unavailable.
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let mediaRecorder = null;
  let recordStream = null;
  let recordTimer = null;

  function resetMicUi() {
    micEl.classList.remove("listening");
    micEl.textContent = "🎤";
    inputEl.placeholder = "Ask about a crop… (फसल के बारे में पूछें)";
  }

  function startWebSpeech() {
    if (!Recognition) {
      addMessage("Voice input needs Chrome (or Edge) with microphone permission. Typing still works here. · आवाज़ से पूछने के लिए Chrome चाहिए, लिखकर भी पूछ सकते हैं।", "assistant");
      return;
    }
    if (recognition) { recognition.stop(); return; }
    recognition = new Recognition();
    recognition.lang = recognitionLang();
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    let finalText = "";
    micEl.classList.add("listening");
    micEl.textContent = "⏺️";
    inputEl.placeholder = "Sun raha hu… boliye (Listening…)";
    recognition.onresult = (event) => {
      let interim = "";
      for (const result of event.results) {
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      inputEl.value = (finalText + interim).trim();
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        addMessage("Microphone permission was not given, so voice input cannot start. Please allow the microphone, or type your question. · माइक की अनुमति नहीं मिली, लिखकर पूछ लें।", "assistant");
      } else if (event.error === "no-speech") {
        addMessage("I could not hear anything. Please tap the mic and speak again, or type your question.", "assistant");
      }
    };
    recognition.onend = () => {
      resetMicUi();
      recognition = null;
      if (finalText.trim()) ask(finalText);
    };
    try { recognition.start(); }
    catch (e) { recognition = null; resetMicUi(); }
  }

  function stopRecording() {
    if (recordTimer) { clearTimeout(recordTimer); recordTimer = null; }
    if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
  }

  async function startIbmRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordStream = stream;
    const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/wav"]
      .find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
    mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    mediaRecorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mediaRecorder.onstop = async () => {
      resetMicUi();
      if (recordStream) { recordStream.getTracks().forEach((t) => t.stop()); recordStream = null; }
      const recorder = mediaRecorder;
      mediaRecorder = null;
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      if (!blob.size) { startWebSpeech(); return; }
      inputEl.placeholder = "Samajh raha hu… (Understanding…)";
      try {
        const res = await fetch("/api/stt?lang=" + (recognitionLang().startsWith("hi") ? "hi" : "en"), {
          method: "POST",
          headers: { "Content-Type": blob.type },
          body: blob
        });
        if (!res.ok) throw new Error("stt unavailable");
        const data = await res.json();
        resetMicUi();
        if (data.transcript && data.transcript.trim()) ask(data.transcript);
        else addMessage("I could not hear that clearly. Please tap the mic and speak again, or type your question.", "assistant");
      } catch (e) {
        resetMicUi();
        startWebSpeech();
      }
    };
    micEl.classList.add("listening");
    micEl.textContent = "⏺️";
    inputEl.placeholder = "Boliye, phir mic dobara dabayein (Speak, then tap mic again)";
    mediaRecorder.start();
    recordTimer = setTimeout(stopRecording, 20000); // 20s cap
  }

  micEl.addEventListener("click", async () => {
    if (mediaRecorder) { stopRecording(); return; }
    if (recognition) { recognition.stop(); return; }
    // Hindi/Indian languages: browser recognition in that language
    // captures far better than IBM's English model. English: IBM STT.
    if (useBrowserCapture()) { startWebSpeech(); return; }
    if (navigator.mediaDevices && window.MediaRecorder) {
      try { await startIbmRecording(); return; }
      catch (e) {
        if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) {
          addMessage("Microphone permission was not given, so voice input cannot start. Please allow the microphone, or type your question. · माइक की अनुमति नहीं मिली, लिखकर पूछ लें।", "assistant");
          return;
        }
      }
    }
    startWebSpeech();
  });

  sendEl.addEventListener("click", () => ask(inputEl.value));
  inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") ask(inputEl.value); });
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => ask(chip.textContent));
  });

  // ---- Live voice conversation ----
  // One tap: listen (IBM STT) -> think (LLM) -> speak (IBM TTS) ->
  // listen again, until the user taps Stop or closes the popup.
  // Silence detection ends each utterance automatically; tapping the
  // orb while the assistant speaks barges in and starts listening.
  const liveBtn = document.getElementById("chat-live");
  const livePanel = document.getElementById("live-panel");
  const liveOrb = document.getElementById("live-orb");
  const liveStatus = document.getElementById("live-status");
  const liveText = document.getElementById("live-text");
  const liveStop = document.getElementById("live-stop");
  let liveOn = false;
  let liveStarting = false;
  const popupForLive = document.getElementById("chat-popup");
  let liveStream = null;
  let liveRecorder = null;
  let liveAudioCtx = null;
  let liveState = "idle"; // listening | thinking | speaking
  let liveSilencePrompts = 0;

  function setLiveUi(state, status, text) {
    liveState = state;
    livePanel.dataset.state = state;
    if (status) liveStatus.textContent = status;
    if (text !== undefined) liveText.textContent = text;
  }

  function recordUtterance() {
    // Resolves with an audio Blob, or null if nothing was said.
    return new Promise((resolve) => {
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
        .find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
      const recorder = new MediaRecorder(liveStream, mimeType ? { mimeType } : undefined);
      liveRecorder = recorder;
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };

      // Voice activity detection: stop after 1.3s of silence once
      // speech was heard; give up after 9s of no speech; cap 25s.
      if (liveAudioCtx.state === "suspended") liveAudioCtx.resume().catch(() => {});
      const analyser = liveAudioCtx.createAnalyser();
      analyser.fftSize = 512;
      const source = liveAudioCtx.createMediaStreamSource(liveStream);
      source.connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      const started = Date.now();
      let speechAt = 0;
      let lastLoud = 0;
      const timer = setInterval(() => {
        if (!liveOn || recorder.state === "inactive") { clearInterval(timer); return; }
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) { const d = (v - 128) / 128; sum += d * d; }
        const rms = Math.sqrt(sum / buf.length);
        const now = Date.now();
        if (rms > 0.02) { if (!speechAt) speechAt = now; lastLoud = now; }
        if (speechAt && now - lastLoud > 1300) { clearInterval(timer); recorder.stop(); }
        else if (!speechAt && now - started > 9000) { clearInterval(timer); recorder.stop(); }
        else if (now - started > 25000) { clearInterval(timer); recorder.stop(); }
      }, 90);

      recorder.onstop = () => {
        clearInterval(timer);
        try { source.disconnect(); } catch (e) {}
        liveRecorder = null;
        if (!speechAt) return resolve(null);
        resolve(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
      };
      recorder.onerror = () => { clearInterval(timer); try { source.disconnect(); } catch (e) {} liveRecorder = null; resolve(null); };
      try { recorder.start(); } catch (e) { clearInterval(timer); resolve(null); }
    });
  }

  // One-shot browser recognition in the selected language. Primary
  // capture for Hindi/Indian languages; fallback for English.
  let liveRecognition = null;
  function webSpeechOnce(onInterim) {
    return new Promise((resolve) => {
      if (!Recognition) return resolve("");
      const rec = new Recognition();
      liveRecognition = rec;
      rec.lang = recognitionLang();
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let finalText = "";
      let done = false;
      const finish = (t) => {
        if (done) return;
        done = true;
        if (liveRecognition === rec) liveRecognition = null;
        resolve((t || "").trim());
      };
      rec.onresult = (e) => {
        let interim = "";
        for (const r of e.results) {
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (onInterim) onInterim((finalText + interim).trim());
      };
      rec.onerror = () => finish(finalText);
      rec.onend = () => finish(finalText);
      setTimeout(() => { try { rec.stop(); } catch (e) {} finish(finalText); }, 15000);
      try { rec.start(); } catch (e) { finish(""); }
    });
  }

  async function transcribe(blob) {
    const res = await fetch("/api/stt?lang=" + (recognitionLang().startsWith("hi") ? "hi" : "en"), {
      method: "POST",
      headers: { "Content-Type": blob.type },
      body: blob
    });
    if (!res.ok) throw new Error("stt unavailable");
    const data = await res.json();
    return (data.transcript || "").trim();
  }

  async function liveLoop() {
    while (liveOn) {
      setLiveUi("listening", "🎧 Sun raha hu… boliye (rokne ke liye Stop dabayein)", "");
      let question = "";
      if (useBrowserCapture()) {
        // Hindi/Indian language: browser recognition in that language,
        // interim transcript shown live so the user sees it heard right.
        question = await webSpeechOnce((t) => {
          if (liveOn && t) setLiveUi("listening", "🎧 Sun raha hu…", t);
        });
      } else {
        // English (or no browser recognition): record + IBM Watson STT.
        let blob = null;
        try { blob = await recordUtterance(); } catch (e) { blob = null; }
        if (!liveOn) break;
        if (blob) {
          setLiveUi("thinking", "🤔 Samajh raha hu…", "");
          try { question = await transcribe(blob); }
          catch (e) {
            if (!liveOn) break;
            setLiveUi("listening", "🎧 Sun raha hu… boliye (rokne ke liye Stop dabayein)", "");
            question = await webSpeechOnce();
          }
        }
      }
      if (!liveOn) break;
      if (!question) {
        liveSilencePrompts++;
        if (liveSilencePrompts === 1) {
          setLiveUi("speaking", "🔊 Bol raha hu", "Main sun raha hu, aap boliye. Koi bhi sawaal pooch sakte hain.");
          await speak("Main sun raha hu, aap boliye. Koi bhi sawaal pooch sakte hain.", true);
        } else {
          await new Promise((r) => setTimeout(r, 400));
        }
        continue;
      }
      liveSilencePrompts = 0;
      addMessage(question, "user");
      setLiveUi("thinking", "🤔 Soch raha hu…", "Aap: " + question);
      const reply = await getReply(question, true);
      if (!liveOn) break;
      addMessage(reply, "assistant");
      chatHistory.push({ role: "user", content: question }, { role: "assistant", content: reply });
      setLiveUi("speaking", "🔊 Bol raha hu (rokne ke liye gola dabayein)", reply);
      await speak(reply, true);
    }
  }

  async function startLive() {
    if (liveOn || liveStarting) return;
    liveStarting = true;
    if (useBrowserCapture()) {
      // Browser recognition manages its own microphone; opening a
      // second getUserMedia stream can block it on Android Chrome.
      liveStream = null;
      liveAudioCtx = null;
    } else {
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        liveStarting = false;
        addMessage("Live voice ke liye Chrome (ya Edge) aur microphone chahiye. Likh kar bhi pooch sakte hain.", "assistant");
        return;
      }
      try {
        liveStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
      } catch (e) {
        liveStarting = false;
        addMessage("Microphone ki anumati nahi mili, isliye live baat shuru nahi ho sakti. Mic allow karke phir try karein, ya likh kar pooch lein.", "assistant");
        return;
      }
      liveAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (liveAudioCtx.state === "suspended") await liveAudioCtx.resume().catch(() => {});
    }
    liveStarting = false;
    liveOn = true;
    liveSilencePrompts = 0;
    livePanel.hidden = false;
    if (popupForLive) popupForLive.classList.add("live-on");
    liveBtn.classList.add("on");
    liveBtn.textContent = "⏹ Live band karein";
    setLiveUi("speaking", "🔊 Bol raha hu", "Namaste! Main Crop Assistant hu. Boliye, kya poochna hai?");
    await speak("Namaste! Main Crop Assistant hu. Boliye, kya poochna hai?", true);
    if (liveOn) liveLoop();
  }

  function stopLive() {
    liveStarting = false;
    if (!liveOn && livePanel.hidden) return;
    liveOn = false;
    stopSpeaking();
    if (liveRecognition) { try { liveRecognition.stop(); } catch (e) {} liveRecognition = null; }
    if (liveRecorder && liveRecorder.state !== "inactive") liveRecorder.stop();
    if (liveStream) { liveStream.getTracks().forEach((t) => t.stop()); liveStream = null; }
    if (liveAudioCtx) { liveAudioCtx.close().catch(() => {}); liveAudioCtx = null; }
    livePanel.hidden = true;
    if (popupForLive) popupForLive.classList.remove("live-on");
    liveBtn.classList.remove("on");
    liveBtn.textContent = "🎙️ Live baat karein";
  }

  liveBtn.addEventListener("click", () => { liveOn ? stopLive() : startLive(); });
  liveStop.addEventListener("click", stopLive);
  liveOrb.addEventListener("click", () => {
    // Barge-in: tap while speaking -> stop audio, loop listens again.
    if (liveOn && liveState === "speaking") stopSpeaking();
  });
  const heroLive = document.getElementById("hero-live");
  if (heroLive) heroLive.addEventListener("click", () => { openChat(); startLive(); });

  // Floating popup open/close.
  const fabEl = document.getElementById("chat-fab");
  const popupEl = document.getElementById("chat-popup");
  const closeEl = document.getElementById("chat-close");
  function openChat() {
    popupEl.hidden = false;
    fabEl.hidden = true;
    listEl.scrollTop = listEl.scrollHeight;
    if (window.matchMedia("(min-width: 640px)").matches) inputEl.focus();
  }
  function closeChat() {
    popupEl.hidden = true;
    fabEl.hidden = false;
    stopLive();
    if (recognition) recognition.stop();
    if (mediaRecorder) stopRecording();
    stopSpeaking();
  }
  fabEl.addEventListener("click", openChat);
  closeEl.addEventListener("click", closeChat);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !popupEl.hidden) closeChat();
  });

  addMessage("Namaste! 🙏 Main Crop Assistant hu. Kuch bhi poochiye: kaunsi fasal boyein, keede ka upaay, khaad kitni dalen. 🎙️ Live dabakar bol kar bhi baat kar sakte hain.", "assistant");
}

if (typeof module !== "undefined") module.exports = { answerQuestion, CROP_STATS, cleanForSpeech };
