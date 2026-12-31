function applyAppearance(theme, wallpaper, playCue = false) {
  const t = THEMES.includes(theme) ? theme : "simplistic";
  const w = WALLPAPERS[wallpaper] ? wallpaper : "minimal";
  document.documentElement.setAttribute("data-theme", t);
  let wp = document.getElementById("wallpaperLayer");
  if (!wp) { wp = document.createElement("div"); wp.id = "wallpaperLayer"; document.body.prepend(wp); }
  wp.style.background = WALLPAPERS[w];
  const s = loadState();
  s.theme = t; s.wallpaper = w; saveState(s);
  if (playCue && typeof AudioFX !== "undefined") AudioFX.playThemeCue(t);
  updateChibiMood(computeScore(s.tasks || []), `Theme: ${t}`);
}
function initBackground() {
  if (document.getElementById("bgCanvas")) return;
  const c = document.createElement("canvas"); c.id = "bgCanvas"; document.body.prepend(c);
  const ctx = c.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pts = Array.from({ length: 34 }, (_, i) => ({ x: (i * 113) % 1200, y: (i * 67) % 800, r: 1.5 + (i % 3), vx: ((i % 5) - 2) * 0.1, vy: ((i % 3) - 1) * 0.08 }));
  let mx = 0, my = 0;
  window.addEventListener("pointermove", e => { mx = (e.clientX / window.innerWidth - 0.5) * 16; my = (e.clientY / window.innerHeight - 0.5) * 16; });
  const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
  resize(); window.addEventListener("resize", resize);
  const tick = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#38bdf8";
    for (const p of pts) {
      if (!reduced) { p.x = (p.x + p.vx + c.width) % c.width; p.y = (p.y + p.vy + c.height) % c.height; }
      ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.arc(p.x + mx * (p.r * 0.2), p.y + my * (p.r * 0.2), p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; requestAnimationFrame(tick);
  };
  tick();
}
function initChibi() {
  if (document.querySelector(".chibi-dock")) return;
  const dock = document.createElement("div"); dock.className = "chibi-dock";
  dock.innerHTML = `<div id="chibiBubble" class="chibi-bubble">Tap me for a quick check.</div><button id="chibiBtn" class="chibi-btn" type="button" aria-label="Chibi mascot"><svg width="70" height="70" viewBox="0 0 72 72"><circle cx="36" cy="38" r="24" fill="#fde68a" stroke="#111827" stroke-width="2.5"/><circle cx="27" cy="36" r="3.5" fill="#111827"/><circle cx="45" cy="36" r="3.5" fill="#111827"/><path id="chibiMouth" d="M28 45 Q36 54 44 45" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/><path d="M14 28 Q36 6 58 28 Q46 22 36 25 Q26 22 14 28 Z" fill="#38bdf8"/></svg></button>`;
  document.body.appendChild(dock);
  const s = loadState();
  const who = s.name || "there";
  const lines = [`Hey ${who}, keep the momentum.`, "Upload a PFP <= 5 MB anytime.", "Try switching anime & cafe themes."];
  let i = 0;
  document.getElementById("chibiBtn").onclick = () => {
    updateChibiMood(computeScore(loadState().tasks || []), lines[i++ % lines.length]);
    if (typeof AudioFX !== "undefined") AudioFX.playRewardSong();
  };
}
function updateChibiMood(score, text) {
  const b = document.getElementById("chibiBubble"); const m = document.getElementById("chibiMouth");
  if (!b || !m) return;
  m.setAttribute("d", score >= 60 ? "M28 45 Q36 54 44 45" : "M29 49 Q36 44 43 49");
  b.textContent = text || `${score}% routine score.`;
}
document.addEventListener("DOMContentLoaded", () => {
  const s = loadState();
  applyAppearance(s.theme, s.wallpaper, false);
  initBackground();
  initChibi();
  if (typeof wireCompanionLink === "function") wireCompanionLink();
});
