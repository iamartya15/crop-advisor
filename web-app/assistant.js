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
    lines.join("\n") + "\nTip: " + CROP_TIPS[crop];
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
    "\nTip for " + titleCase(top3[0].crop) + ": " + CROP_TIPS[top3[0].crop];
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
  "Tap Live to talk to me by voice, continuously. Hindi crop names work too: धान, मक्का, केला, कपास.";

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
    return "Namaste! " + HELP_REPLY;
  }
  if (/(what can you do|help|मदद|क्या कर सकते|options|menu)/.test(t)) {
    return HELP_REPLY;
  }

  const crop = findCrop(raw);
  const wantsPrediction = /(predict|recommend|suggest|which crop|suit|grow|best crop|should i|फसल|सुझाव|बोऊं|बोना|उगाऊं|कौन सी|कौनसी)/.test(t);

  if (wantsPrediction) {
    const baseVals = formValues || {};
    const parsed = parseChatNumbers(raw, baseVals);
    const hasValues = !!formValues || parsed !== baseVals;
    if (!hasValues) {
      return "Pehle upar wale form me apni mitti aur mausam ke values bhar kar Predict dabaiye, phir main usi result par salah dunga. Ya yahi values likh dijiye, jaise: N 90, P 40, K 40, temp 25, humidity 80, ph 6.5, rainfall 200.";
    }
    return predictionReply(parsed, crop);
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
  // Offline fallback: ask a clarifying question instead of dumping a
  // prediction the user never asked for. Topic chips are shown by UI.
  return "Samajh nahi aaya, thoda aur bataiye: aap kis fasal ke baare me pooch rahe hain, aur samasya kya hai (keede, khaad, sinchai ya beej)? Jaise likhiye: \"tomato me keede lag gaye\" ya \"gehu me khaad kitni dalu\".";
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
  const $ = (id) => document.getElementById(id);
  const listEl = $("chat-messages"), inputEl = $("chat-input"), sendEl = $("chat-send");
  const micEl = $("chat-mic"), speakEl = $("chat-speak"), langEl = $("chat-lang");
  const popupEl = $("chat-popup"), fabEl = $("chat-fab"), scrimEl = $("chat-scrim");
  const statusEl = $("chat-status"), emptyEl = $("chat-empty");
  const followEl = $("followups"), newMsgEl = $("new-msg");
  const contextRow = $("context-row"), contextText = $("context-text");
  let voiceRepliesOn = false;
  let pending = false;
  let lastWho = null;
  let nearBottom = true;
  let predictionContext = null; // snapshot only after actual Predict
  let contextActive = false;

  const ICON = {
    mic: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    stop: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    volOff: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    volOn: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    copy: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" stroke-width="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    listen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 9.5a4 4 0 0 1 0 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    sprout: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21v-8m0 0c0-4 3-7 8-7 0 5-3 8-8 7Zm0 0c0-4-3-7-8-7 0 5 3 8 8 7Z" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4 2.5 20h19L12 4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/></svg>'
  };
  micEl.innerHTML = ICON.mic;
  speakEl.innerHTML = ICON.volOff;

  // ---- Localised UI strings (hi / en / hinglish; auto = bilingual) ----
  const STR = {
    en: { online:"Online", listening:"Listening…", thinking:"Thinking…", speaking:"Speaking…",
      placeholder:"Ask anything…", send:"Send", retry:"Retry", edit:"Edit",
      clear:"Clear chat", about:"About", newMsg:"New message ↓", basic:"Basic mode",
      copy:"Copy reply", listen:"Listen to reply", still:"Still working, one moment…",
      netErr:"I could not reach the assistant. Check your connection and try again. Your question is saved below.",
      timeoutErr:"That took too long. Please try again. Your question is saved below.",
      micDenied:"Microphone permission was not given. Tap the lock/site icon in the browser address bar, allow Microphone, then tap the mic again. Or type your question.",
      noSpeech:"I could not hear anything. Tap the mic and speak again, or type your question.",
      sttFail:"I could not understand that clearly. Please speak again, or type your question.",
      needChrome:"Voice input needs Chrome (or Edge) with microphone permission. Typing still works here.",
      liveListen:"Listening… speak now", liveThink:"Thinking…", liveSpeak:"Speaking…",
      liveHintSpeak:"Tap the orb to interrupt", liveHintListen:"Speak, I will answer aloud",
      liveGreet:"Namaste! I am the Crop Assistant. What would you like to ask?",
      liveSilence:"I am listening, please speak. You can ask any farming question.",
      liveEnded:"Live chat ended", typeInstead:"Type instead",
      followups:["Tell me about rice","How much fertiliser for wheat?","Tomato pests, what to do?"],
      resultQ:(b)=>"My result shows "+b+". How should I take care of this crop?",
      context:(b)=>"Result: "+b },
    hi: { online:"ऑनलाइन", listening:"सुन रहा हूँ…", thinking:"सोच रहा हूँ…", speaking:"बोल रहा हूँ…",
      placeholder:"कुछ पूछें…", send:"भेजें", retry:"फिर कोशिश करें", edit:"बदलें",
      clear:"चैट साफ़ करें", about:"जानकारी", newMsg:"नया संदेश ↓", basic:"बेसिक मोड",
      copy:"जवाब कॉपी करें", listen:"जवाब सुनें", still:"थोड़ा समय लग रहा है…",
      netErr:"सहायक से संपर्क नहीं हो सका। इंटरनेट जाँचकर फिर कोशिश करें। आपका सवाल नीचे सुरक्षित है।",
      timeoutErr:"जवाब में ज़्यादा समय लग गया। फिर कोशिश करें। आपका सवाल नीचे सुरक्षित है।",
      micDenied:"माइक की अनुमति नहीं मिली। ब्राउज़र के एड्रेस बार में लॉक/साइट आइकन दबाकर Microphone की अनुमति दें, फिर माइक दबाएँ। या लिखकर पूछ लें।",
      noSpeech:"कुछ सुनाई नहीं दिया। माइक दबाकर फिर बोलें, या लिखकर पूछ लें।",
      sttFail:"आवाज़ साफ़ समझ नहीं आई। फिर से बोलें, या लिखकर पूछ लें।",
      needChrome:"आवाज़ से पूछने के लिए Chrome (या Edge) और माइक की अनुमति चाहिए। लिखकर भी पूछ सकते हैं।",
      liveListen:"सुन रहा हूँ… बोलिए", liveThink:"सोच रहा हूँ…", liveSpeak:"बोल रहा हूँ…",
      liveHintSpeak:"रोकने के लिए गोले को दबाएँ", liveHintListen:"बोलिए, मैं बोलकर जवाब दूँगा",
      liveGreet:"नमस्ते! मैं फसल सहायक हूँ। बोलिए, क्या पूछना है?",
      liveSilence:"मैं सुन रहा हूँ, आप बोलिए। कोई भी सवाल पूछ सकते हैं।",
      liveEnded:"लाइव बात खत्म हुई", typeInstead:"लिखकर पूछें",
      followups:["धान के बारे में बताइए","गेहूँ में खाद कितनी डालूँ?","टमाटर में कीड़े लग गए, क्या करूँ?"],
      resultQ:(b)=>"मेरे परिणाम में "+b+" आया है। इस फसल की देखभाल कैसे करूँ?",
      context:(b)=>"परिणाम: "+b },
    hinglish: { online:"Online", listening:"Sun raha hu…", thinking:"Soch raha hu…", speaking:"Bol raha hu…",
      placeholder:"Kuch poochiye…", send:"Bhejein", retry:"Phir try karein", edit:"Badlein",
      clear:"Chat saaf karein", about:"About", newMsg:"Naya message ↓", basic:"Basic mode",
      copy:"Reply copy karein", listen:"Reply sunein", still:"Thoda time lag raha hai…",
      netErr:"Assistant se connect nahi ho paya. Internet check karke phir try karein. Aapka sawaal neeche safe hai.",
      timeoutErr:"Jawab me zyada time lag gaya. Phir try karein. Aapka sawaal neeche safe hai.",
      micDenied:"Mic ki permission nahi mili. Browser ke address bar me lock/site icon dabakar Microphone allow karein, phir mic dabayein. Ya likh kar pooch lein.",
      noSpeech:"Kuch sunai nahi diya. Mic dabakar phir boliye, ya likh kar pooch lein.",
      sttFail:"Awaaz saaf samajh nahi aayi. Phir se boliye, ya likh kar pooch lein.",
      needChrome:"Voice ke liye Chrome (ya Edge) aur mic permission chahiye. Likh kar bhi pooch sakte hain.",
      liveListen:"Sun raha hu… boliye", liveThink:"Soch raha hu…", liveSpeak:"Bol raha hu…",
      liveHintSpeak:"Rokne ke liye gole ko dabayein", liveHintListen:"Boliye, main bol kar jawab dunga",
      liveGreet:"Namaste! Main Crop Assistant hu. Boliye, kya poochna hai?",
      liveSilence:"Main sun raha hu, aap boliye. Koi bhi sawaal pooch sakte hain.",
      liveEnded:"Live baat khatm hui", typeInstead:"Likh kar poochiye",
      followups:["Dhan ke baare me batao","Gehu me khaad kitni dalu?","Tomato me keede lag gaye, kya karu?"],
      resultQ:(b)=>"Mere result me "+b+" aaya hai. Is fasal ki dekhbhal kaise karu?",
      context:(b)=>"Result: "+b }
  };
  STR.auto = Object.assign({}, STR.hinglish, {
    online:"Online", placeholder:"Ask anything… कुछ पूछें",
    followups:["मेरे खेत के लिए कौन सी फसल सही रहेगी?","Gehu me khaad kitni dalu?","Tell me about rice"] });

  // ---- Language selection ----
  // IBM Watson STT has a Hindi model (hi-IN_Telephony) but no Hindi
  // multimedia model, and IBM TTS has no Hindi voice at all. So Hindi
  // and other Indian languages are captured and spoken with the
  // browser's Web Speech service in the correct language; English
  // uses IBM Watson STT/TTS. Auto listens as Hindi (hi-IN).
  let selectedLang = "auto";
  try { selectedLang = localStorage.getItem("crop-lang") || "auto"; } catch (e) {}
  if ([...langEl.options].some((o) => o.value === selectedLang)) langEl.value = selectedLang;
  else selectedLang = "auto";
  function uiKey() {
    if (selectedLang === "hi-IN" || selectedLang === "mr-IN") return "hi";
    if (selectedLang === "hinglish") return "hinglish";
    if (selectedLang === "en-IN") return "en";
    if (selectedLang === "auto") return "auto";
    return "en";
  }
  const t = () => STR[uiKey()];
  function applyStrings() {
    inputEl.placeholder = t().placeholder;
    $("menu-clear-label").textContent = t().clear;
    $("menu-about-label").textContent = t().about;
    newMsgEl.textContent = t().newMsg;
    $("live-type").textContent = t().typeInstead + (uiKey() === "en" ? "" : "");
    if (!liveOn) setStatus("online");
    updateSend();
  }
  langEl.addEventListener("change", () => {
    selectedLang = langEl.value;
    try { localStorage.setItem("crop-lang", selectedLang); } catch (e) {}
    if (liveOn) stopLive();
    applyStrings();
  });
  function recognitionLang() {
    return (selectedLang === "auto" || selectedLang === "hinglish") ? "hi-IN" : selectedLang;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  function useBrowserCapture() { return selectedLang !== "en-IN" && !!Recognition; }
  function detectScriptLang(text) {
    const s = String(text || "");
    if (/[\u0900-\u097F]/.test(s)) return "hi-IN";
    if (/[\u0980-\u09FF]/.test(s)) return "bn-IN";
    if (/[\u0B80-\u0BFF]/.test(s)) return "ta-IN";
    if (/[\u0C00-\u0C7F]/.test(s)) return "te-IN";
    if (/[\u0A80-\u0AFF]/.test(s)) return "gu-IN";
    if (/[\u0C80-\u0CFF]/.test(s)) return "kn-IN";
    if (/[\u0D00-\u0D7F]/.test(s)) return "ml-IN";
    if (/[\u0A00-\u0A7F]/.test(s)) return "pa-IN";
    if (/[\u0B00-\u0B7F]/.test(s)) return "or-IN";
    if (/[\u0600-\u06FF]/.test(s)) return "ur-IN";
    return null;
  }
  function looksHinglish(text) {
    const words = String(text || "").toLowerCase().match(/[a-z]+/g) || [];
    const markers = new Set(["hai","hain","hu","ho","aap","boliye","karein","kya","nahi","mein","ka","ki","ke","ko","se","aur","bhi","kuch","pooch","sakte","raha","rahi","karo","karna","chahiye","wala","wali","theek","accha","bahut","abhi","phir","lekin","kyunki","matlab","batao","dijiye","suniye","samajh","aayi","gaya","gayi","hoga","hogi","dena","lena","aapka","aapki","mera","meri","tum","yeh","woh","isliye","jaise","kaise","kab","kahan","kyun","kitna","kitni"]);
    let hits = 0;
    for (const w of words) if (markers.has(w)) hits++;
    return hits >= 2;
  }

  // ---- Status line ----
  function setStatus(state) {
    const map = { online: t().online, listening: t().listening, thinking: t().thinking, speaking: t().speaking };
    statusEl.textContent = map[state] || t().online;
  }

  // ---- Speech output (IBM Watson TTS for English, browser otherwise) ----
  let currentAudio = null, currentSpeakResolve = null;
  function stopSpeaking() {
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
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
    utter.lang = want;
    utter.rate = 0.98;
    if (onDone) { utter.onend = onDone; utter.onerror = onDone; }
    window.speechSynthesis.speak(utter);
  }
  function speak(text, force) {
    if (!force && !voiceRepliesOn) return Promise.resolve();
    const clean = cleanForSpeech(text);
    if (!clean) return Promise.resolve();
    stopSpeaking();
    setStatus("speaking");
    const doneStatus = () => { if (!liveOn) setStatus("online"); };
    const scriptLang = detectScriptLang(clean);
    const browserLang = scriptLang ||
      (selectedLang === "hinglish" || looksHinglish(clean) ? "en-IN" : null) ||
      (selectedLang !== "auto" && selectedLang !== "en-IN" ? selectedLang : null);
    if (browserLang) {
      return new Promise((resolve) => {
        if (!("speechSynthesis" in window)) { doneStatus(); return resolve(); }
        currentSpeakResolve = () => { doneStatus(); resolve(); };
        speakWithBrowser(clean, () => { currentSpeakResolve = null; doneStatus(); resolve(); }, browserLang);
      });
    }
    return (async () => {
      try {
        const res = await fetch("/api/tts", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean })
        });
        if (!res.ok) throw new Error("tts unavailable");
        const blob = await res.blob();
        if (!force && !voiceRepliesOn) { doneStatus(); return; }
        await new Promise((resolve) => {
          currentAudio = new Audio(URL.createObjectURL(blob));
          const done = () => { currentSpeakResolve = null; doneStatus(); resolve(); };
          currentSpeakResolve = done;
          currentAudio.onended = done;
          currentAudio.onerror = done;
          currentAudio.play().catch(done);
        });
      } catch (e) {
        if (force || voiceRepliesOn) {
          await new Promise((resolve) => {
            if (!("speechSynthesis" in window)) { doneStatus(); return resolve(); }
            currentSpeakResolve = () => { doneStatus(); resolve(); };
            speakWithBrowser(clean, () => { currentSpeakResolve = null; doneStatus(); resolve(); }, "en-IN");
          });
        } else doneStatus();
      }
    })();
  }
  speakEl.addEventListener("click", () => {
    voiceRepliesOn = !voiceRepliesOn;
    speakEl.innerHTML = voiceRepliesOn ? ICON.volOn : ICON.volOff;
    speakEl.classList.toggle("on", voiceRepliesOn);
    speakEl.setAttribute("aria-pressed", String(voiceRepliesOn));
    if (voiceRepliesOn) speak(uiKey() === "hi" ? "आवाज़ वाले जवाब चालू हैं। फसल के बारे में पूछिए।" : "Voice replies are on. Ask me about a crop.");
    else stopSpeaking();
  });

  // ---- Message rendering ----
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  }
  // Safe lightweight markdown: **bold**, bullet lines, line breaks.
  function renderMarkdown(text) {
    const lines = String(text || "").split("\n");
    let html = "", inList = false;
    const inline = (s) => escapeHtml(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    for (const raw of lines) {
      const line = raw.trim();
      const bullet = line.match(/^(?:[-•*]|\d+[.)])\s+(.*)$/);
      if (bullet) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += "<li>" + inline(bullet[1]) + "</li>";
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        if (line) html += "<p>" + inline(line) + "</p>";
      }
    }
    if (inList) html += "</ul>";
    return html || "<p></p>";
  }
  function fmtTime(ts) {
    try { return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
    catch (e) { return ""; }
  }
  function scrollCheck() {
    nearBottom = listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight < 90;
    if (nearBottom) newMsgEl.hidden = true;
  }
  listEl.addEventListener("scroll", scrollCheck);
  function maybeScroll(force) {
    if (force || nearBottom) {
      listEl.scrollTop = listEl.scrollHeight;
      newMsgEl.hidden = true;
    } else {
      newMsgEl.hidden = popupEl.hidden;
    }
  }
  newMsgEl.addEventListener("click", () => { listEl.scrollTop = listEl.scrollHeight; newMsgEl.hidden = true; });

  const chatHistory = [];
  function saveHistory() {
    try { sessionStorage.setItem("crop-chat", JSON.stringify(chatHistory.slice(-20))); } catch (e) {}
  }
  function hideEmpty() { if (emptyEl) emptyEl.hidden = true; }

  function addMessage(text, who, opts) {
    opts = opts || {};
    hideEmpty();
    const ts = opts.ts || Date.now();
    const row = document.createElement("div");
    row.className = "msg-row " + who + (lastWho !== who ? " group-start" : "");
    if (who === "assistant") {
      const ava = document.createElement("span");
      ava.className = "msg-ava" + (lastWho === "assistant" ? " spacer" : "");
      ava.setAttribute("aria-hidden", "true");
      if (lastWho !== "assistant") ava.innerHTML = ICON.sprout;
      row.appendChild(ava);
    }
    const col = document.createElement("div");
    col.className = "msg-col";
    const bubble = document.createElement("div");
    bubble.className = "msg " + who;
    if (detectScriptLang(text) === "hi-IN") bubble.lang = "hi";
    bubble.innerHTML = renderMarkdown(text);
    col.appendChild(bubble);
    const meta = document.createElement("div");
    meta.className = "msg-meta";
    if (opts.basic) {
      const tag = document.createElement("span");
      tag.className = "basic-tag"; tag.textContent = t().basic;
      meta.appendChild(tag);
    }
    const time = document.createElement("span");
    time.className = "msg-time"; time.textContent = fmtTime(ts);
    meta.appendChild(time);
    if (who === "assistant") {
      const copyBtn = document.createElement("button");
      copyBtn.type = "button"; copyBtn.className = "msg-act";
      copyBtn.innerHTML = ICON.copy;
      copyBtn.title = t().copy; copyBtn.setAttribute("aria-label", t().copy);
      copyBtn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(text); } catch (e) {}
        copyBtn.innerHTML = ICON.check;
        setTimeout(() => { copyBtn.innerHTML = ICON.copy; }, 1400);
      });
      const listenBtn = document.createElement("button");
      listenBtn.type = "button"; listenBtn.className = "msg-act";
      listenBtn.innerHTML = ICON.listen;
      listenBtn.title = t().listen; listenBtn.setAttribute("aria-label", t().listen);
      listenBtn.addEventListener("click", () => speak(text, true));
      meta.appendChild(copyBtn); meta.appendChild(listenBtn);
    }
    col.appendChild(meta);
    row.appendChild(col);
    listEl.appendChild(row);
    lastWho = who;
    maybeScroll(who === "user" || opts.forceScroll);
    return row;
  }

  function addErrorCard(message, question) {
    hideEmpty();
    const card = document.createElement("div");
    card.className = "error-card";
    card.setAttribute("role", "alert");
    const head = document.createElement("div");
    head.className = "eh";
    head.innerHTML = ICON.alert;
    const span = document.createElement("span");
    span.textContent = message;
    head.appendChild(span);
    card.appendChild(head);
    const acts = document.createElement("div");
    acts.className = "acts";
    if (question) {
      const retry = document.createElement("button");
      retry.type = "button"; retry.className = "retry"; retry.textContent = t().retry;
      retry.addEventListener("click", () => { card.remove(); lastWho = null; ask(question, { skipUser: true }); });
      const edit = document.createElement("button");
      edit.type = "button"; edit.className = "edit"; edit.textContent = t().edit;
      edit.addEventListener("click", () => {
        inputEl.value = question; autogrow(); updateSend(); inputEl.focus();
      });
      acts.appendChild(retry); acts.appendChild(edit);
      card.appendChild(acts);
    }
    listEl.appendChild(card);
    lastWho = null;
    maybeScroll(true);
    return card;
  }

  function showFollowups() {
    followEl.innerHTML = "";
    for (const q of t().followups.slice(0, 3)) {
      const chip = document.createElement("button");
      chip.type = "button"; chip.className = "chip"; chip.textContent = q;
      chip.addEventListener("click", () => ask(q));
      followEl.appendChild(chip);
    }
    followEl.hidden = false;
  }
  function hideFollowups() { followEl.hidden = true; followEl.innerHTML = ""; }

  // ---- Prediction context pill (only after an actual Predict) ----
  function showContext() {
    if (!predictionContext || !predictionContext.top3.length) return;
    const best = predictionContext.top3[0];
    contextText.textContent = t().context(titleCase(best.crop) + " (" + CROP_HINDI[best.crop] + ") " + best.confidence.toFixed(1) + "%");
    contextRow.hidden = false;
    contextActive = true;
  }
  document.addEventListener("crop-prediction", (e) => {
    predictionContext = e.detail;
    showContext();
  });
  $("context-remove").addEventListener("click", () => {
    contextActive = false;
    contextRow.hidden = true;
  });

  // ---- Ask flow: one request at a time, 25s timeout ----
  async function getReply(q, voice) {
    const ctx = { voice: !!voice, language: selectedLang };
    if (contextActive && predictionContext) {
      ctx.formValues = predictionContext.values;
      ctx.top3 = predictionContext.top3;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, history: chatHistory.slice(-8), context: ctx }),
        signal: ctrl.signal
      });
      if (!res.ok) throw Object.assign(new Error("chat unavailable"), { kind: "network" });
      const data = await res.json();
      if (data.text && data.text.trim()) return { text: data.text.trim(), basic: false };
      throw Object.assign(new Error("empty reply"), { kind: "network" });
    } catch (e) {
      if (e && e.name === "AbortError") e.kind = "timeout";
      else if (!e.kind) e.kind = "network";
      // Built-in fallback: specific crop/topic/prediction answers are
      // shown labelled Basic mode; otherwise surface an error card.
      const fallback = answerQuestion(q, (contextActive && predictionContext) ? predictionContext.values : null);
      const clarifying = fallback.indexOf("Samajh nahi aaya") === 0;
      if (!clarifying) return { text: fallback, basic: true };
      throw Object.assign(e, { fallback });
    } finally {
      clearTimeout(timer);
    }
  }

  function showTyping() {
    hideEmpty();
    const row = document.createElement("div");
    row.className = "msg-row assistant group-start";
    row.innerHTML = '<span class="msg-ava" aria-hidden="true">' + ICON.sprout + '</span>' +
      '<div class="msg-col"><div class="msg assistant"><span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="sr-only" role="status">' + escapeHtml(t().thinking) + '</span>' +
      '<div class="typing-cap" hidden>' + escapeHtml(t().still) + '</div></div></div>';
    listEl.appendChild(row);
    lastWho = "assistant";
    maybeScroll(true);
    const capTimer = setTimeout(() => {
      const cap = row.querySelector(".typing-cap");
      if (cap) { cap.hidden = false; maybeScroll(false); }
    }, 8000);
    return { remove() { clearTimeout(capTimer); row.remove(); } };
  }

  async function ask(text, opts) {
    opts = opts || {};
    const q = (text || "").trim();
    if (!q || pending) return;
    pending = true;
    updateSend();
    hideFollowups();
    if (!opts.skipUser) addMessage(q, "user", { forceScroll: true });
    setStatus("thinking");
    const typing = showTyping();
    try {
      const reply = await getReply(q, !!opts.voice);
      typing.remove();
      addMessage(reply.text, "assistant", { basic: reply.basic });
      chatHistory.push({ role: "user", content: q, ts: Date.now() },
                       { role: "assistant", content: reply.text, ts: Date.now() });
      saveHistory();
      showFollowups();
      maybeScroll(false);
      setStatus("online");
      if (!opts.voice) speak(reply.text);
      return reply.text;
    } catch (e) {
      typing.remove();
      setStatus("online");
      addErrorCard(e.kind === "timeout" ? t().timeoutErr : t().netErr, q);
      if (e.fallback) { addMessage(e.fallback, "assistant", { basic: true }); showFollowups(); }
      // Draft is never lost: restore the question into the composer.
      if (!inputEl.value.trim()) { inputEl.value = q; autogrow(); }
      return null;
    } finally {
      pending = false;
      updateSend();
    }
  }

  // ---- Composer ----
  function autogrow() {
    inputEl.style.height = "auto";
    inputEl.style.height = Math.min(inputEl.scrollHeight, 112) + "px";
  }
  function updateSend() {
    sendEl.disabled = pending || !inputEl.value.trim();
    sendEl.setAttribute("aria-label", t().send);
    sendEl.title = t().send;
  }
  inputEl.addEventListener("input", () => { autogrow(); updateSend(); });
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const v = inputEl.value; inputEl.value = ""; autogrow(); updateSend();
      ask(v);
    }
  });
  sendEl.addEventListener("click", () => {
    const v = inputEl.value; inputEl.value = ""; autogrow(); updateSend();
    ask(v);
  });
  document.querySelectorAll("#chat-empty [data-q]").forEach((btn) => {
    btn.addEventListener("click", () => ask(btn.dataset.q));
  });

  // ---- Voice input (mic button) ----
  let recognition = null, mediaRecorder = null, recordStream = null, recordTimer = null;
  function resetMicUi() {
    micEl.classList.remove("listening");
    micEl.innerHTML = ICON.mic;
    inputEl.placeholder = t().placeholder;
    if (!liveOn) setStatus("online");
  }
  function startWebSpeech() {
    if (!Recognition) { addErrorCard(t().needChrome, null); return; }
    if (recognition) { recognition.stop(); return; }
    recognition = new Recognition();
    recognition.lang = recognitionLang();
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    let finalText = "", hadError = false;
    micEl.classList.add("listening");
    micEl.innerHTML = ICON.stop;
    inputEl.placeholder = t().listening;
    setStatus("listening");
    recognition.onresult = (event) => {
      let interim = "";
      for (const result of event.results) {
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      inputEl.value = (finalText + interim).trim();
      autogrow(); updateSend();
    };
    recognition.onerror = (event) => {
      hadError = true;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") addErrorCard(t().micDenied, null);
      else if (event.error === "no-speech") addErrorCard(t().noSpeech, null);
      else if (event.error !== "aborted") addErrorCard(t().sttFail, null);
    };
    recognition.onend = () => {
      resetMicUi();
      recognition = null;
      if (!hadError && finalText.trim()) { inputEl.value = ""; autogrow(); updateSend(); ask(finalText); }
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
      .find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x)) || "";
    mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    mediaRecorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mediaRecorder.onstop = async () => {
      resetMicUi();
      if (recordStream) { recordStream.getTracks().forEach((x) => x.stop()); recordStream = null; }
      const recorder = mediaRecorder;
      mediaRecorder = null;
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      if (!blob.size) { startWebSpeech(); return; }
      inputEl.placeholder = t().thinking;
      setStatus("thinking");
      try {
        const res = await fetch("/api/stt?lang=" + (recognitionLang().startsWith("hi") ? "hi" : "en"), {
          method: "POST", headers: { "Content-Type": blob.type }, body: blob
        });
        if (!res.ok) throw new Error("stt unavailable");
        const data = await res.json();
        resetMicUi();
        if (data.transcript && data.transcript.trim()) ask(data.transcript);
        else addErrorCard(t().sttFail, null);
      } catch (e) {
        resetMicUi();
        startWebSpeech();
      }
    };
    micEl.classList.add("listening");
    micEl.innerHTML = ICON.stop;
    inputEl.placeholder = t().listening;
    setStatus("listening");
    mediaRecorder.start();
    recordTimer = setTimeout(stopRecording, 20000);
  }
  micEl.addEventListener("click", async () => {
    if (mediaRecorder) { stopRecording(); return; }
    if (recognition) { recognition.stop(); return; }
    if (useBrowserCapture()) { startWebSpeech(); return; }
    if (navigator.mediaDevices && window.MediaRecorder) {
      try { await startIbmRecording(); return; }
      catch (e) {
        if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) {
          addErrorCard(t().micDenied, null);
          return;
        }
      }
    }
    startWebSpeech();
  });

  // ---- Live voice conversation (full-panel takeover) ----
  const liveBtn = $("chat-live"), livePanel = $("live-panel"), liveOrb = $("live-orb");
  const liveStatus = $("live-status"), liveText = $("live-text"), liveHint = $("live-hint");
  const liveTimerEl = $("live-timer");
  let liveOn = false, liveStarting = false, liveStream = null, liveRecorder = null;
  let liveAudioCtx = null, liveState = "idle", liveSilencePrompts = 0;
  let liveStartedAt = 0, liveTimerInt = null, liveTurns = 0;

  function fmtDur(ms) {
    const s = Math.floor(ms / 1000);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  function setLiveUi(state, text) {
    liveState = state;
    livePanel.dataset.state = state;
    const labels = { listening: t().liveListen, thinking: t().liveThink, speaking: t().liveSpeak };
    liveStatus.textContent = labels[state] || "Live";
    liveHint.textContent = state === "speaking" ? t().liveHintSpeak
      : state === "listening" ? t().liveHintListen : "";
    if (text !== undefined) liveText.textContent = text;
    setStatus(state === "idle" ? "online" : state);
  }

  function recordUtterance() {
    return new Promise((resolve) => {
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
        .find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x)) || "";
      const recorder = new MediaRecorder(liveStream, mimeType ? { mimeType } : undefined);
      liveRecorder = recorder;
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      if (liveAudioCtx.state === "suspended") liveAudioCtx.resume().catch(() => {});
      const analyser = liveAudioCtx.createAnalyser();
      analyser.fftSize = 512;
      const source = liveAudioCtx.createMediaStreamSource(liveStream);
      source.connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      const started = Date.now();
      let speechAt = 0, lastLoud = 0;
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

  let liveRecognition = null;
  function webSpeechOnce(onInterim) {
    return new Promise((resolve) => {
      if (!Recognition) return resolve("");
      const rec = new Recognition();
      liveRecognition = rec;
      rec.lang = recognitionLang();
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let finalText = "", done = false;
      const finish = (x) => {
        if (done) return;
        done = true;
        if (liveRecognition === rec) liveRecognition = null;
        resolve((x || "").trim());
      };
      rec.onresult = (e) => {
        let interim = "";
        for (const r of e.results) {
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (onInterim) onInterim((finalText + interim).trim());
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          if (liveOn) { stopLive(); addErrorCard(t().micDenied, null); }
        }
        finish(finalText);
      };
      rec.onend = () => finish(finalText);
      setTimeout(() => { try { rec.stop(); } catch (e) {} finish(finalText); }, 15000);
      try { rec.start(); } catch (e) { finish(""); }
    });
  }

  async function transcribe(blob) {
    const res = await fetch("/api/stt?lang=" + (recognitionLang().startsWith("hi") ? "hi" : "en"), {
      method: "POST", headers: { "Content-Type": blob.type }, body: blob
    });
    if (!res.ok) throw new Error("stt unavailable");
    const data = await res.json();
    return (data.transcript || "").trim();
  }

  async function liveLoop() {
    while (liveOn) {
      setLiveUi("listening", "");
      let question = "";
      if (useBrowserCapture()) {
        question = await webSpeechOnce((x) => {
          if (liveOn && x) setLiveUi("listening", x);
        });
      } else {
        let blob = null;
        try { blob = await recordUtterance(); } catch (e) { blob = null; }
        if (!liveOn) break;
        if (blob) {
          setLiveUi("thinking", "");
          try { question = await transcribe(blob); }
          catch (e) {
            if (!liveOn) break;
            setLiveUi("listening", "");
            question = await webSpeechOnce();
          }
        }
      }
      if (!liveOn) break;
      if (!question) {
        liveSilencePrompts++;
        if (liveSilencePrompts === 1) {
          setLiveUi("speaking", t().liveSilence);
          await speak(t().liveSilence, true);
        } else {
          await new Promise((r) => setTimeout(r, 400));
        }
        continue;
      }
      liveSilencePrompts = 0;
      liveTurns++;
      addMessage(question, "user");
      setLiveUi("thinking", question);
      setStatus("thinking");
      let reply = null;
      try {
        const r = await getReply(question, true);
        reply = r.text;
        addMessage(reply, "assistant", { basic: r.basic });
      } catch (e) {
        reply = e.fallback || t().netErr;
        addMessage(reply, "assistant", { basic: true });
      }
      chatHistory.push({ role: "user", content: question, ts: Date.now() },
                       { role: "assistant", content: reply, ts: Date.now() });
      saveHistory();
      if (!liveOn) break;
      setLiveUi("speaking", reply);
      await speak(reply, true);
    }
  }

  async function startLive() {
    if (liveOn || liveStarting) return;
    liveStarting = true;
    if (useBrowserCapture()) {
      liveStream = null; liveAudioCtx = null;
    } else {
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        liveStarting = false;
        addErrorCard(t().needChrome, null);
        return;
      }
      try {
        liveStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
      } catch (e) {
        liveStarting = false;
        addErrorCard(t().micDenied, null);
        return;
      }
      liveAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (liveAudioCtx.state === "suspended") await liveAudioCtx.resume().catch(() => {});
    }
    liveStarting = false;
    liveOn = true;
    liveSilencePrompts = 0;
    liveTurns = 0;
    liveStartedAt = Date.now();
    liveTimerEl.textContent = "00:00";
    liveTimerInt = setInterval(() => { liveTimerEl.textContent = fmtDur(Date.now() - liveStartedAt); }, 500);
    hideEmpty();
    livePanel.hidden = false;
    popupEl.classList.add("live-on");
    setLiveUi("speaking", t().liveGreet);
    await speak(t().liveGreet, true);
    if (liveOn) liveLoop();
  }

  function stopLive() {
    liveStarting = false;
    if (!liveOn && livePanel.hidden) return;
    const dur = liveStartedAt ? Date.now() - liveStartedAt : 0;
    const turns = liveTurns;
    liveOn = false;
    if (liveTimerInt) { clearInterval(liveTimerInt); liveTimerInt = null; }
    stopSpeaking();
    if (liveRecognition) { try { liveRecognition.stop(); } catch (e) {} liveRecognition = null; }
    if (liveRecorder && liveRecorder.state !== "inactive") liveRecorder.stop();
    if (liveStream) { liveStream.getTracks().forEach((x) => x.stop()); liveStream = null; }
    if (liveAudioCtx) { liveAudioCtx.close().catch(() => {}); liveAudioCtx = null; }
    livePanel.hidden = true;
    popupEl.classList.remove("live-on");
    setStatus("online");
    if (turns > 0 || dur > 3000) {
      hideEmpty();
      const chip = document.createElement("div");
      chip.className = "live-summary";
      chip.textContent = t().liveEnded + " · " + fmtDur(dur);
      listEl.appendChild(chip);
      lastWho = null;
      maybeScroll(true);
      showFollowups();
    }
  }

  liveBtn.addEventListener("click", () => { if (!liveOn) startLive(); });
  $("empty-live").addEventListener("click", startLive);
  $("live-stop").addEventListener("click", stopLive);
  $("live-type").addEventListener("click", () => { stopLive(); inputEl.focus(); });
  liveOrb.addEventListener("click", () => {
    if (liveOn && liveState === "speaking") stopSpeaking();
  });
  const heroLive = $("hero-live");
  if (heroLive) heroLive.addEventListener("click", () => { openChat(); startLive(); });

  // ---- Panel open/close, menu, about, focus trap, keyboard viewport ----
  const menuEl = $("chat-menu"), menuBtn = $("chat-menu-btn"), aboutEl = $("chat-about");
  function closeMenu() { menuEl.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", () => {
    const open = menuEl.hidden;
    menuEl.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) $("menu-clear").focus();
  });
  document.addEventListener("click", (e) => {
    if (!menuEl.hidden && !menuEl.contains(e.target) && e.target !== menuBtn && !menuBtn.contains(e.target)) closeMenu();
  });
  $("menu-about").addEventListener("click", () => { closeMenu(); aboutEl.hidden = false; $("about-close").focus(); });
  $("about-close").addEventListener("click", () => { aboutEl.hidden = true; menuBtn.focus(); });
  $("menu-clear").addEventListener("click", () => {
    closeMenu();
    chatHistory.length = 0;
    try { sessionStorage.removeItem("crop-chat"); } catch (e) {}
    listEl.querySelectorAll(".msg-row,.error-card,.live-summary").forEach((n) => n.remove());
    lastWho = null;
    hideFollowups();
    if (emptyEl) emptyEl.hidden = false;
    inputEl.focus();
  });

  function openChat() {
    popupEl.hidden = false;
    scrimEl.hidden = false;
    fabEl.hidden = true;
    document.body.classList.add("chat-lock");
    listEl.scrollTop = (emptyEl && !emptyEl.hidden) ? 0 : listEl.scrollHeight;
    nearBottom = true;
    if (window.matchMedia("(min-width: 641px)").matches) inputEl.focus();
    else $("chat-close").focus();
  }
  function closeChat() {
    if (liveOn) stopLive();
    popupEl.hidden = true;
    scrimEl.hidden = true;
    fabEl.hidden = false;
    document.body.classList.remove("chat-lock");
    closeMenu();
    aboutEl.hidden = true;
    if (recognition) recognition.stop();
    if (mediaRecorder) stopRecording();
    stopSpeaking();
    setStatus("online");
    fabEl.focus();
  }
  fabEl.addEventListener("click", openChat);
  $("chat-close").addEventListener("click", closeChat);
  scrimEl.addEventListener("click", closeChat);
  const navAssistant = $("nav-assistant");
  // nav button is wired in index.html to click the FAB; nothing extra here.

  document.addEventListener("keydown", (e) => {
    if (popupEl.hidden) return;
    if (e.key === "Escape") {
      if (!aboutEl.hidden) { aboutEl.hidden = true; menuBtn.focus(); }
      else if (!menuEl.hidden) { closeMenu(); menuBtn.focus(); }
      else if (liveOn) stopLive();
      else closeChat();
      return;
    }
    if (e.key === "Tab") {
      const focusables = [...popupEl.querySelectorAll(
        'button:not([disabled]), select, textarea, a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Keep the composer above the on-screen keyboard.
  if (window.visualViewport) {
    const setVvh = () => {
      document.documentElement.style.setProperty("--vvh", window.visualViewport.height + "px");
    };
    window.visualViewport.addEventListener("resize", setVvh);
    setVvh();
  }

  // ---- Restore session history (last 20 turns) ----
  try {
    const saved = JSON.parse(sessionStorage.getItem("crop-chat") || "[]");
    if (Array.isArray(saved) && saved.length) {
      for (const m of saved.slice(-20)) {
        if (m && m.content && (m.role === "user" || m.role === "assistant")) {
          addMessage(m.content, m.role, { ts: m.ts, forceScroll: true });
          chatHistory.push(m);
        }
      }
      if (chatHistory.length) showFollowups();
    }
  } catch (e) {}

  applyStrings();
  autogrow();

  // Public API for page wiring (Ask about this result, QA harness).
  window.CropAssistant = {
    open: openChat,
    close: closeChat,
    ask: ask,
    renderMessage: (text, who) => addMessage(text, who || "assistant", { forceScroll: true }),
    startLive: startLive,
    stopLive: stopLive,
    askAboutResult: (best) => {
      openChat();
      if (predictionContext) showContext();
      ask(t().resultQ(best));
    }
  };
}

if (typeof module !== "undefined") module.exports = { answerQuestion, CROP_STATS, cleanForSpeech };
