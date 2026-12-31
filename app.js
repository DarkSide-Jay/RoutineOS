const SUITE_CONFIG = {
  // Replace with your deployed Google Apps Script /exec URL (consumer UI hides internal DB IDs)
  GATEWAY_URL: "REPLACE_WITH_GATEWAY_EXEC_URL",
  // Replace with your second website URL (ContextVault) when deployed
  COMPANION_URL: "REPLACE_WITH_SECOND_WEBSITE_URL",
  COMPANION_LABEL: "ContextVault DB",
  MAX_PHOTO_BYTES: 5 * 1024 * 1024
};
const STORAGE_KEY = "routineos_consumer_v2";
const THEMES = ["simplistic", "anime", "marvel", "cafe", "professional"];
const WALLPAPERS = {
  none: "none",
  anime: "linear-gradient(180deg, rgba(10,7,24,0.74), rgba(10,7,24,0.94)), radial-gradient(circle at 20% 20%, rgba(34,211,238,0.30), transparent 48%)",
  cafe: "linear-gradient(180deg, rgba(24,16,11,0.74), rgba(24,16,11,0.94)), radial-gradient(circle at 75% 15%, rgba(245,158,11,0.28), transparent 48%)",
  marvel: "linear-gradient(180deg, rgba(18,8,10,0.78), rgba(18,8,10,0.95)), radial-gradient(circle at 50% 10%, rgba(220,38,38,0.30), transparent 48%)",
  minimal: "linear-gradient(180deg, rgba(9,11,15,0.88), rgba(9,11,15,0.98))"
};
const PERSONAS = {
  "Student": { workTypes: ["Exam & Board Prep", "Commerce & CA Track", "AI & Coding Labs"], tasks: [
    { id: "s1", title: "Deep-focus concept block", time: "07:30", done: true, emergencyMin: 0 },
    { id: "s2", title: "Practice set & error log", time: "16:30", done: false, emergencyMin: 30 },
    { id: "s3", title: "Active recall review", time: "21:00", done: false, emergencyMin: 0 }
  ]},
  "Homemaker": { workTypes: ["Pantry & Meal Ops", "Budget & Bills", "Family Care"], tasks: [
    { id: "h1", title: "Expiry & stock scan", time: "07:30", done: true, emergencyMin: 0 },
    { id: "h2", title: "Batch cooking & prep", time: "10:30", done: false, emergencyMin: 60 },
    { id: "h3", title: "Evening reset", time: "20:30", done: false, emergencyMin: 0 }
  ]},
  "Elderly Care": { workTypes: ["Vitals & Hydration", "Medication Rhythm", "Low-Strain Day"], tasks: [
    { id: "e1", title: "Morning water & vitals", time: "07:15", done: true, emergencyMin: 15 },
    { id: "e2", title: "Midday medication check", time: "13:00", done: false, emergencyMin: 15 },
    { id: "e3", title: "Caregiver check-in", time: "21:00", done: false, emergencyMin: 0 }
  ]},
  "Businessperson": { workTypes: ["Retail & Stock", "Client Follow-Ups", "Cashflow Close"], tasks: [
    { id: "b1", title: "Opening cash & ledger", time: "09:00", done: true, emergencyMin: 0 },
    { id: "b2", title: "Priority follow-ups", time: "15:00", done: false, emergencyMin: 30 },
    { id: "b3", title: "Daily margin closeout", time: "20:00", done: false, emergencyMin: 0 }
  ]},
  "All-Rounder": { workTypes: ["Hybrid Builder", "Ops + Study", "Balanced Sprint"], tasks: [
    { id: "a1", title: "High-leverage ship block", time: "08:00", done: true, emergencyMin: 0 },
    { id: "a2", title: "Movement & reset", time: "17:30", done: false, emergencyMin: 30 },
    { id: "a3", title: "Digest & wrap-up", time: "22:00", done: false, emergencyMin: 0 }
  ]}
};
const AVATARS = [
  { id: "av1", bg: "#0ea5e9", fg: "#04121c", label: "JK" },
  { id: "av2", bg: "#10b981", fg: "#041710", label: "AI" },
  { id: "av3", bg: "#f59e0b", fg: "#1c1203", label: "OS" },
  { id: "av4", bg: "#8b5cf6", fg: "#f5f3ff", label: "ED" },
  { id: "av5", bg: "#ec4899", fg: "#fdf2f8", label: "HM" },
  { id: "av6", bg: "#64748b", fg: "#f8fafc", label: "BZ" }
];
function avatarSvg(av, size = 44) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect width="48" height="48" rx="12" fill="${av.bg}"/><circle cx="24" cy="19" r="8" fill="${av.fg}" opacity="0.22"/><text x="24" y="30" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="${av.fg}">${av.label}</text></svg>`;
}
function defaultState() {
  return {
    name: "", email: "", avatarId: "av1", customPfpData: "", customPfpName: "",
    theme: "simplistic", wallpaper: "minimal", persona: "Student",
    workType: PERSONAS["Student"].workTypes[0], customRole: "",
    tasks: structuredClone(PERSONAS["Student"].tasks),
    includeRewardEmail: true, lastDelivery: "Ready"
  };
}
function loadState() {
  try { return { ...defaultState(), ...(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")) }; }
  catch { return defaultState(); }
}
function saveState(s) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
function computeScore(tasks) {
  if (!tasks || !tasks.length) return 0;
  return Math.round((tasks.filter(t => t.done).length / tasks.length) * 100);
}
function validateAndReadPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("Select an image first."));
    if (!file.type.startsWith("image/")) return reject(new Error("Only image files are supported."));
    if (file.size > SUITE_CONFIG.MAX_PHOTO_BYTES) return reject(new Error("Photo must be 5 MB or smaller."));
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = () => reject(new Error("Failed to read image."));
    r.readAsDataURL(file);
  });
}
function generateRoleTodos(roleText) {
  const clean = (roleText || "Custom Role").trim();
  const blocks = [
    `${clean}: Core deliverable sprint`,
    `${clean}: Stakeholder / resource check`,
    `${clean}: Quality verification`,
    `${clean}: Hand-off & wrap-up`
  ];
  return blocks.map((title, i) => ({
    id: `role-${Date.now()}-${i}`, title, time: `${String(9 + i * 2).padStart(2, "0")}:00`, done: false, emergencyMin: 0
  }));
}
async function sendGatewayPayload(payload) {
  const state = loadState();
  if (SUITE_CONFIG.GATEWAY_URL.includes("REPLACE_WITH_GATEWAY_EXEC_URL")) {
    state.lastDelivery = "Local preview ready (connect gateway URL to send email)";
    saveState(state);
    return { ok: false, label: state.lastDelivery };
  }
  try {
    const form = new URLSearchParams();
    form.set("payload", JSON.stringify(payload));
    await fetch(SUITE_CONFIG.GATEWAY_URL, { method: "POST", mode: "no-cors", body: form });
    state.lastDelivery = "Digest dispatched";
    saveState(state);
    return { ok: true, label: state.lastDelivery };
  } catch {
    state.lastDelivery = "Saved locally; retry sync when online";
    saveState(state);
    return { ok: false, label: state.lastDelivery };
  }
}
function renderRewardCard(el, name, score) {
  const safe = (name || "Friend").replace(/[<>&"]/g, "");
  el.innerHTML = `<div class="reward-box"><div class="cat-bounce">(=^･ω･^=)ﾉ♪</div><strong>Reward unlocked for ${safe}!</strong><p class="muted">Score ${score}% · Personalized [name] jingle ready.</p><button type="button" class="btn" id="playSongBtn">Play [name] Song</button></div>`;
  el.querySelector("#playSongBtn").onclick = () => AudioFX.playRewardSong();
}
function wireCompanionLink() {
  const el = document.getElementById("companionLink");
  if (!el) return;
  if (SUITE_CONFIG.COMPANION_URL.includes("REPLACE_WITH_SECOND_WEBSITE_URL")) {
    el.href = "#";
    el.title = "Set SUITE_CONFIG.COMPANION_URL in app.js";
    el.onclick = (e) => { e.preventDefault(); alert("Add your second website URL in SUITE_CONFIG.COMPANION_URL inside app.js."); };
  } else {
    el.href = SUITE_CONFIG.COMPANION_URL;
  }
}
