/**
 * RoutineOS — First-Time User Onboarding Pill Strip
 * Prepends a dismissible 3-step guide into main.container.
 */
(function () {
  const DISMISS_KEY = "routineos_hints_dismissed_v1";

  function getCurrentPage() {
    const p = (window.location.pathname || "").toLowerCase();
    if (p.includes("routines")) return "routines";
    if (p.includes("preview")) return "preview";
    return "index";
  }

  function renderStrip() {
    if (localStorage.getItem(DISMISS_KEY) === "true") return;
    const container = document.querySelector("main.container");
    if (!container || container.querySelector(".onboarding-strip")) return;

    const current = getCurrentPage();
    const profile = typeof getProfile === "function" ? getProfile() : {};
    const hasProfile = Boolean(profile.name && profile.email);
    const logs = typeof getSyncLogs === "function" ? getSyncLogs() : [];

    const strip = document.createElement("div");
    strip.className = "onboarding-strip";
    strip.setAttribute("role", "region");
    strip.setAttribute("aria-label", "Quick start steps");
    strip.innerHTML = `
      <div class="onboarding-pills">
        <a href="index.html" class="step-pill ${current === "index" ? "current" : ""} ${hasProfile ? "done" : ""}">
          1. Name &amp; Email
        </a>
        <span class="onboarding-arrow" aria-hidden="true">→</span>
        <a href="routines.html" class="step-pill ${current === "routines" ? "current" : ""}">
          2. Theme &amp; Persona
        </a>
        <span class="onboarding-arrow" aria-hidden="true">→</span>
        <a href="preview.html" class="step-pill ${current === "preview" ? "current" : ""} ${logs.length ? "done" : ""}">
          3. Email Score
        </a>
      </div>
      <button type="button" class="onboarding-dismiss" id="dismissOnboardingBtn">Got it</button>
    `;

    container.prepend(strip);
    document.getElementById("dismissOnboardingBtn").addEventListener("click", () => {
      localStorage.setItem(DISMISS_KEY, "true");
      strip.remove();
    });
  }

  window.resetOnboardingHints = function () {
    localStorage.removeItem(DISMISS_KEY);
    renderStrip();
  };

  document.addEventListener("DOMContentLoaded", renderStrip);
})();
