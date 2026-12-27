/**
 * RoutineOS — Shared Application Logic
 * Storage: localStorage for instant offline/stage fallback.
 * Backend: Google Apps Script Web App via x-www-form-urlencoded (no-cors).
 */

const BACKEND_URL = "https://script.google.com/macros/s/AKfycbzrrF8ukrChsna9dS9m_4IuTnBZoq6NXNx0KRyg1qmzPwgDM9j-PoAot6imtgJUsv3zdw/exec";

const STORAGE_KEYS = {
  profile: "routineos_profile_v1",
  tasks: "routineos_tasks_v1",
  logs: "routineos_sync_logs_v1",
  theme: "routineos_theme_v1",
  hintsDismissed: "routineos_hints_dismissed_v1"
};

const VALID_THEMES = ["anime", "marvel", "simplistic", "professional"];

const AVATARS = [
  {
    id: "astro",
    label: "Star Explorer",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="28" fill="#1e293b" stroke="currentColor" stroke-width="2.5"/>
      <rect x="18" y="20" width="28" height="22" rx="11" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
      <ellipse cx="27" cy="31" rx="3" ry="3.5" fill="#38bdf8"/>
      <ellipse cx="37" cy="31" rx="3" ry="3.5" fill="#38bdf8"/>
      <path d="M26 48h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <circle cx="46" cy="18" r="3" fill="#facc15"/>
    </svg>`
  },
  {
    id: "scholar",
    label: "Scholar",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="28" fill="#1e1b4b" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="32" cy="33" r="14" fill="#fde68a"/>
      <path d="M16 25l16-8 16 8-16 7-16-7z" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>
      <circle cx="27" cy="33" r="2.2" fill="#0f172a"/>
      <circle cx="37" cy="33" r="2.2" fill="#0f172a"/>
      <path d="M28 40c2 2 6 2 8 0" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "zen",
    label: "Zen Guide",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="28" fill="#064e3b" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="32" cy="32" r="14" fill="#fef3c7"/>
      <path d="M24 31c1.5-2 4.5-2 6 0M34 31c1.5-2 4.5-2 6 0" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M28 39c2 1.8 6 1.8 8 0" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
      <path d="M32 10c4 5-4 5 0 10" stroke="#34d399" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "builder",
    label: "Builder",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="28" fill="#3b0764" stroke="currentColor" stroke-width="2.5"/>
      <rect x="20" y="21" width="24" height="22" rx="8" fill="#e2e8f0"/>
      <rect x="22" y="27" width="20" height="7" rx="3.5" fill="#0f172a"/>
      <circle cx="28" cy="30.5" r="2" fill="#fb7185"/>
      <circle cx="36" cy="30.5" r="2" fill="#fb7185"/>
      <path d="M27 38h10" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "creator",
    label: "Creator",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="28" fill="#172554" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="32" cy="32" r="14" fill="#fed7aa"/>
      <path d="M18 28c2-12 26-12 28 0" fill="#ff4f9a"/>
      <circle cx="27" cy="33" r="2.2" fill="#0f172a"/>
      <circle cx="37" cy="33" r="2.2" fill="#0f172a"/>
      <path d="M29 39c1.5 1.8 4.5 1.8 6 0" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "guardian",
    label: "Guardian",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="28" fill="#450a0a" stroke="currentColor" stroke-width="2.5"/>
      <path d="M32 14l14 6v12c0 9-6 15-14 18-8-3-14-9-14-18V20l14-6z" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-width="2"/>
      <circle cx="27" cy="31" r="2.2" fill="#fef08a"/>
      <circle cx="37" cy="31" r="2.2" fill="#fef08a"/>
      <path d="M28 38h8" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  }
];

const PERSONA_TEMPLATES = {
  Student: [
    { id: "t1", title: "Morning Maths / Science Revision", time: "06:30", category: "Focus", done: true },
    { id: "t2", title: "Attend School / Live Classes", time: "08:00", category: "Core", done: false },
    { id: "t3", title: "Practice 2 Previous-Year Questions", time: "17:00", category: "Exam Prep", done: false },
    { id: "t4", title: "Short Break + Hydration Walk", time: "18:30", category: "Health", done: false },
    { id: "t5", title: "Nightly Desk Reset & Plan Tomorrow", time: "21:15", category: "Habit", done: false }
  ],
  Homemaker: [
    { id: "h1", title: "Morning Tea & Quiet 10-Min Stretch", time: "06:30", category: "Self-Care", done: true },
    { id: "h2", title: "Breakfast & Kitchen Reset", time: "08:00", category: "Home", done: false },
    { id: "h3", title: "Errands / Grocery Inventory Check", time: "11:00", category: "Planning", done: false },
    { id: "h4", title: "Evening Meal Prep", time: "18:00", category: "Home", done: false },
    { id: "h5", title: "Unwind Read or Family Time", time: "21:00", category: "Rest", done: false }
  ],
  "Elderly Care": [
    { id: "e1", title: "Morning Medication & Water", time: "07:30", category: "Health", done: true },
    { id: "e2", title: "Light Mobility Walk (15 min)", time: "08:30", category: "Movement", done: false },
    { id: "e3", title: "Check-In Call with Family", time: "11:30", category: "Social", done: false },
    { id: "e4", title: "Afternoon BP / Vitals Log", time: "16:00", category: "Health", done: false },
    { id: "e5", title: "Evening Medication & Warm Dinner", time: "20:00", category: "Care", done: false }
  ],
  Businessperson: [
    { id: "b1", title: "Top 3 Priorities & Inbox Triage", time: "08:30", category: "Strategy", done: true },
    { id: "b2", title: "Deep Work Block (No Meetings)", time: "09:30", category: "Focus", done: false },
    { id: "b3", title: "Client / Team Follow-Ups", time: "13:30", category: "Growth", done: false },
    { id: "b4", title: "Cashflow / Metrics Quick Review", time: "17:00", category: "Ops", done: false },
    { id: "b5", title: "Shut Down & Log Next-Day Wins", time: "19:00", category: "Reset", done: false }
  ],
  "All-Rounder": [
    { id: "a1", title: "Hydrate + 5-Min Mobility", time: "07:00", category: "Health", done: true },
    { id: "a2", title: "Primary Deep Work Sprint", time: "09:00", category: "Focus", done: false },
    { id: "a3", title: "Skill Building / Reading (30 min)", time: "16:30", category: "Growth", done: false },
    { id: "a4", title: "Personal Admin & Quick Tidy", time: "19:00", category: "Life", done: false },
    { id: "a5", title: "Wind Down Without Screens", time: "22:00", category: "Rest", done: false }
  ]
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generateUserId() {
  return "USR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function isBackendConfigured() {
  return (
    typeof BACKEND_URL === "string" &&
    BACKEND_URL.startsWith("https://") &&
    !BACKEND_URL.includes("YOUR_APPS_SCRIPT_EXEC_URL")
  );
}

/* ---- Theme ---- */
function getTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  return VALID_THEMES.includes(saved) ? saved : "professional";
}

function applyTheme(themeName) {
  const theme = VALID_THEMES.includes(themeName) ? themeName : "professional";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_KEYS.theme, theme);
  document.querySelectorAll("[data-theme-select]").forEach((sel) => {
    sel.value = theme;
  });
  window.dispatchEvent(new CustomEvent("routineos:themechange", { detail: { theme } }));
}

/* ---- Profile ---- */
function getProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore corrupt JSON
  }
  return {
    userId: generateUserId(),
    name: "",
    email: "",
    avatarId: "astro",
    persona: "Student",
    workType: "Study & Daily Habits"
  };
}

function saveProfile(profile) {
  const clean = {
    userId: profile.userId || generateUserId(),
    name: String(profile.name || "").trim(),
    email: String(profile.email || "").trim(),
    avatarId: profile.avatarId || "astro",
    persona: PERSONA_TEMPLATES[profile.persona] ? profile.persona : "Student",
    workType: String(profile.workType || "").trim()
  };
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(clean));
  return clean;
}

function getAvatarById(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}

/* ---- Tasks ---- */
function getTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.tasks);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // fallback to starter template
  }
  const starter = PERSONA_TEMPLATES[getProfile().persona] || PERSONA_TEMPLATES.Student;
  const cloned = starter.map((t) => ({ ...t }));
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(cloned));
  return cloned;
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  const stats = calculateScore(tasks);
  if (typeof window.updateChibiMood === "function") {
    window.updateChibiMood(stats.score);
  }
  return stats;
}

function loadPersonaTemplate(persona) {
  const template = PERSONA_TEMPLATES[persona] || PERSONA_TEMPLATES.Student;
  const cloned = template.map((t, i) => ({
    ...t,
    id: `${persona.toLowerCase().replace(/[^a-z]/g, "")}-${Date.now()}-${i}`
  }));
  saveTasks(cloned);
  return cloned;
}

function calculateScore(tasks) {
  const total = Array.isArray(tasks) ? tasks.length : 0;
  const completed = total ? tasks.filter((t) => Boolean(t.done)).length : 0;
  const score = total ? Math.round((completed / total) * 100) : 0;
  return { completed, total, score };
}

/* ---- Sync Logs ---- */
function getSyncLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.logs);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function addSyncLog(entry) {
  const logs = getSyncLogs();
  logs.unshift({
    id: "LOG-" + Date.now(),
    timestamp: new Date().toISOString(),
    ...entry
  });
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs.slice(0, 50)));
  return logs;
}

function clearSyncLogs() {
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify([]));
}

/* ---- Backend Dispatch (CORS-safe x-www-form-urlencoded + no-cors) ---- */
async function sendToBackend(payloadObj) {
  const body = `payload=${encodeURIComponent(JSON.stringify(payloadObj))}`;
  const isLive = isBackendConfigured();

  if (!isLive) {
    addSyncLog({
      type: payloadObj.type || "sync",
      email: payloadObj.email || "(not set)",
      score: payloadObj.routineScore ?? "-",
      status: "demo_local",
      note: "Saved locally (BACKEND_URL not configured yet)",
      payload: payloadObj
    });
    return { ok: true, mode: "demo_local" };
  }

  try {
    await fetch(BACKEND_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
      },
      body
    });
    addSyncLog({
      type: payloadObj.type || "sync",
      email: payloadObj.email || "(not set)",
      score: payloadObj.routineScore ?? "-",
      status: "sent_no_cors",
      note: "Dispatched to Apps Script Web App",
      payload: payloadObj
    });
    return { ok: true, mode: "sent_no_cors" };
  } catch (err) {
    addSyncLog({
      type: payloadObj.type || "sync",
      email: payloadObj.email || "(not set)",
      score: payloadObj.routineScore ?? "-",
      status: "error",
      note: err && err.message ? err.message : "Network error",
      payload: payloadObj
    });
    return { ok: false, mode: "error", error: err };
  }
}

/* ---- Toasts ---- */
function showToast(message) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

/* ---- Initialize Theme Immediately ---- */
applyTheme(getTheme());
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(getTheme());
});