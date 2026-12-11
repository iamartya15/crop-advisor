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
  document.getElementById("predict").addEventListener("click", () => {
    const values = {};
    for (const f of FEATURES) values[f] = parseFloat(document.getElementById(f).value);
    const errorEl = document.getElementById("error");
    const errors = [];
    if (FEATURES.some((f) => Number.isNaN(values[f]))) errors.push("Please fill every value. · कृपया सभी मान भरें।");
    if (!(values.ph >= 0 && values.ph <= 14)) errors.push("pH must be between 0 and 14.");
    if (!(values.humidity >= 0 && values.humidity <= 100)) errors.push("Humidity must be between 0 and 100%.");
    if (values.temperature <= 0) errors.push("Temperature looks too low — please check the value.");
    if (errors.length) {
      errorEl.textContent = errors.join(" ");
      errorEl.hidden = false;
      document.getElementById("result").hidden = true;
      return;
    }
    errorEl.hidden = true;
    const top3 = predictTop3(values);
    const best = top3[0];
    document.getElementById("best").textContent =
      "Best crop for your field: " + titleCase(best.crop) + " (" + CROP_HINDI[best.crop] + ")";
    document.getElementById("top3").innerHTML = top3.map((r, i) =>
      '<div class="row"><div class="meta"><span>' + (i + 1) + ". " + titleCase(r.crop) +
      " (" + CROP_HINDI[r.crop] + ')</span><span>' + r.confidence.toFixed(1) + '%</span></div>' +
      '<div class="bar"><i style="width:' + Math.min(r.confidence, 100) + '%"></i></div></div>'
    ).join("");
    document.getElementById("tip").innerHTML =
      "<strong>Growing tip for " + titleCase(best.crop) + ":</strong> " + CROP_TIPS[best.crop];
    const result = document.getElementById("result");
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

if (typeof module !== "undefined") module.exports = { predictTop3, FEATURES };
