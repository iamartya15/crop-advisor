const FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"];

const CROP_TIPS = {
  rice: "Keep the field flooded with 2-5 cm standing water; apply urea in 3 split doses.",
  maize: "Apply NPK 120:60:40 kg/ha; keep the field weed-free for the first 40 days.",
  chickpea: "Needs very little nitrogen; add phosphorus and treat seed with Rhizobium culture.",
  kidneybeans: "Use well-drained soil and balanced NPK; avoid waterlogging at flowering.",
  pigeonpeas: "Deep, well-drained soil works best; apply 20:50 kg/ha NP at sowing.",
  mothbeans: "Very drought-hardy; sow with the first monsoon rain and add a light dose of phosphorus.",
  mungbean: "Short-duration crop; apply 20:40 kg/ha NP and harvest pods in 2-3 pickings.",
  blackgram: "Grows well on residual moisture; add phosphorus and sulphur for better pod filling.",
  lentil: "Cool-season crop; apply 20:40 kg/ha NP and one light irrigation at flowering.",
  pomegranate: "Needs well-drained soil and drip irrigation; prune regularly for good fruit size.",
  banana: "Heavy feeder — apply NPK in splits with plenty of organic manure and regular irrigation.",
  mango: "Plant in deep, well-drained soil; apply manure after harvest and prune dead wood yearly.",
  grapes: "Needs pruning twice a year and controlled irrigation; use trellis support for vines.",
  watermelon: "Sandy loam is ideal; give frequent light irrigation but stop near ripening for sweetness.",
  muskmelon: "Warm, dry weather at ripening gives sweet fruit; avoid wetting the vines while watering.",
  apple: "Needs winter chilling; plant on slopes with good drainage and prune every dormant season.",
  orange: "Apply NPK with zinc and iron micronutrients; keep the basin weed-free and mulched.",
  papaya: "Very sensitive to waterlogging; plant on raised beds and feed NPK monthly in splits.",
  coconut: "Apply NPK plus 25 kg organic manure per palm yearly; irrigate regularly in summer.",
  cotton: "Apply NPK 120:60:60 kg/ha in splits; monitor closely for bollworm from day 45.",
  jute: "Needs standing water at early growth; apply nitrogen in two splits for tall, fine fibre.",
  coffee: "Grows best under shade; mulch heavily and apply NPK in two splits before the monsoon."
};

const CROP_HINDI = {
  rice: "धान", maize: "मक्का", chickpea: "चना", kidneybeans: "राजमा",
  pigeonpeas: "अरहर", mothbeans: "मोठ", mungbean: "मूंग", blackgram: "उड़द",
  lentil: "मसूर", pomegranate: "अनार", banana: "केला", mango: "आम",
  grapes: "अंगूर", watermelon: "तरबूज", muskmelon: "खरबूजा", apple: "सेब",
  orange: "संतरा", papaya: "पपीता", coconut: "नारियल", cotton: "कपास",
  jute: "जूट", coffee: "कॉफ़ी"
};

function predictTop3(values) {
  const x = FEATURES.map((f) => values[f]);
  const totals = new Array(MODEL.classes.length).fill(0);
  for (const tree of MODEL.trees) {
    let node = tree;
    while (node[0] !== -1) {
      node = x[node[0]] <= node[1] ? node[2] : node[3];
    }
    for (const [classIdx, prob] of node[1]) totals[classIdx] += prob;
  }
  const proba = totals.map((v) => v / MODEL.trees.length);
  return proba
    .map((p, i) => ({ crop: MODEL.classes[i], confidence: Math.round(p * 1000) / 10 }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);
}

function titleCase(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

if (typeof document !== "undefined") {
  const RANGES = { N:[0,150], P:[0,150], K:[0,210], temperature:[1,50], humidity:[0,100], ph:[0,14], rainfall:[0,300] };
  const RANGE_MSG = {
    N:"Nitrogen should be 0-150 kg/ha.", P:"Phosphorus should be 0-150 kg/ha.",
    K:"Potassium should be 0-210 kg/ha.", temperature:"Temperature looks off — enter 1-50 °C.",
    humidity:"Humidity must be between 0 and 100%.", ph:"pH must be between 0 and 14.",
    rainfall:"Rainfall should be 0-300 mm."
  };
  let hasResult = false;

  function fieldError(f, msg) {
    const input = document.getElementById(f);
    const box = input.closest(".input-box");
    if (box) box.classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    let err = input.closest(".field").querySelector(".field-err");
    if (msg) {
      if (!err) { err = document.createElement("div"); err.className = "field-err"; err.setAttribute("role","alert"); input.closest(".field").appendChild(err); }
      err.textContent = msg;
    } else if (err) err.remove();
  }

  // Input changed after a result: mark it stale, clear preset highlight.
  for (const f of FEATURES) {
    document.getElementById(f).addEventListener("input", () => {
      fieldError(f, "");
      document.querySelectorAll("[data-preset]").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed","false"); });
      if (hasResult) document.getElementById("stale-badge").hidden = false;
    });
  }

  function resultText() {
    const snap = window.CropPrediction;
    if (!snap) return "";
    return "Crop Advisor result: " + snap.top3.map((r,i)=> (i+1)+". "+titleCase(r.crop)+" ("+CROP_HINDI[r.crop]+") "+r.confidence.toFixed(1)+"%").join(", ") +
      ". Tip: " + CROP_TIPS[snap.top3[0].crop] + " https://crop-advisor-chi.vercel.app";
  }
  async function copyResult(btn) {
    try { await navigator.clipboard.writeText(resultText()); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = resultText(); document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove();
    }
    const old = btn.innerHTML; btn.textContent = "Copied";
    setTimeout(() => { btn.innerHTML = old; }, 1600);
  }
  const copyBtn = document.getElementById("copy-result");
  const shareBtn = document.getElementById("share-result");
  if (copyBtn) copyBtn.addEventListener("click", () => copyResult(copyBtn));
  if (shareBtn) shareBtn.addEventListener("click", async () => {
    if (navigator.share) { try { await navigator.share({ title:"Crop Advisor result", text: resultText() }); } catch(e){} }
    else copyResult(shareBtn);
  });

  document.getElementById("predict").addEventListener("click", () => {
    const values = {};
    for (const f of FEATURES) values[f] = parseFloat(document.getElementById(f).value);
    const errorEl = document.getElementById("error");
    const errors = [];
    let firstBad = null;
    for (const f of FEATURES) {
      const [lo, hi] = RANGES[f];
      let msg = "";
      if (Number.isNaN(values[f])) msg = "Please fill this value. · यह मान भरें।";
      else if (values[f] < lo || values[f] > hi) msg = RANGE_MSG[f];
      fieldError(f, msg);
      if (msg) { errors.push(msg); if (!firstBad) firstBad = f; }
    }
    if (errors.length) {
      errorEl.textContent = errors.join(" ");
      errorEl.hidden = false;
      document.getElementById("result").hidden = true;
      hasResult = false;
      document.getElementById(firstBad).focus();
      return;
    }
    errorEl.hidden = true;
    const predictBtn = document.getElementById("predict");
    const btnHtml = predictBtn.innerHTML;
    predictBtn.disabled = true;
    predictBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Predicting… · सोच रहे हैं…';
    setTimeout(() => {
      predictBtn.disabled = false;
      predictBtn.innerHTML = btnHtml;
      const top3 = predictTop3(values);
      const best = top3[0];
      // Snapshot for the assistant: context is attached only from an
      // actual Predict, never from untouched form defaults.
      window.CropPrediction = { values: Object.assign({}, values), top3: top3, at: Date.now() };
      document.dispatchEvent(new CustomEvent("crop-prediction", { detail: window.CropPrediction }));
      document.getElementById("best").textContent =
        "Best crop for your field: " + titleCase(best.crop) + " (" + CROP_HINDI[best.crop] + ")";
      document.getElementById("top3").innerHTML = top3.map((r, i) =>
        '<div class="row"><div class="meta"><span>' + (i + 1) + ". " + titleCase(r.crop) +
        " (" + CROP_HINDI[r.crop] + ')</span><span class="pct" data-conf="' + r.confidence + '">0.0%</span></div>' +
        '<div class="bar"><i data-w="' + Math.min(r.confidence, 100) + '" style="width:0%"></i></div></div>'
      ).join("");
      document.getElementById("tip").innerHTML =
        "<strong>Growing tip for " + titleCase(best.crop) + ":</strong> " + CROP_TIPS[best.crop];
      const result = document.getElementById("result");
      document.getElementById("stale-badge").hidden = true;
      result.hidden = false;
      hasResult = true;
      // Animated bars + count-up percentages.
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => {
        document.querySelectorAll("#top3 .bar i").forEach((el) => { el.style.width = el.dataset.w + "%"; });
        document.querySelectorAll("#top3 .pct").forEach((el) => {
          const target = parseFloat(el.dataset.conf);
          if (reduced) { el.textContent = target.toFixed(1) + "%"; return; }
          const t0 = performance.now();
          const tick = (t) => {
            const k = Math.min((t - t0) / 600, 1);
            el.textContent = (target * k).toFixed(1) + "%";
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      });
      result.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
      result.focus({ preventScroll: true });
    }, 320);
  });
}

if (typeof module !== "undefined") module.exports = { predictTop3, FEATURES };
