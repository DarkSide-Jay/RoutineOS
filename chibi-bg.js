/**
 * RoutineOS — Interactive Parallax Canvas Background & Score-Reactive Chibi Mascot
 * Respects prefers-reduced-motion and syncs color live with --accent.
 */
(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getAccentColor() {
    const val = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    return val || "#60a5fa";
  }

  /* ---- 1. Mouse-Reactive Background Canvas ---- */
  function initCanvas() {
    let canvas = document.getElementById("bgCanvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "bgCanvas";
      document.body.prepend(canvas);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let accent = getAccentColor();

    const nodeCount = Math.min(44, Math.max(20, Math.floor((width * height) / 28000)));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.4 + Math.random() * 1.8
    }));

    const mouse = { x: width / 2, y: height / 2, active: false };

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    });

    window.addEventListener("routineos:themechange", () => {
      accent = getAccentColor();
      if (prefersReducedMotion) drawFrame();
    });

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        const dx = mouse.active ? (mouse.x - width / 2) * 0.012 : 0;
        const dy = mouse.active ? (mouse.y - height / 2) * 0.012 : 0;
        const px = n.x + dx;
        const py = n.y + dy;

        ctx.beginPath();
        ctx.arc(px, py, n.r, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.42;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const mx = m.x + dx;
          const my = m.y + dy;
          const dist = Math.hypot(px - mx, py - my);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(mx, my);
            ctx.strokeStyle = accent;
            ctx.globalAlpha = (1 - dist / 140) * 0.16;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  /* ---- 2. Score-Reactive Chibi Mascot Dock ---- */
  const TIPS = [
    "Click me anytime for a quick routine tip!",
    "Pick a Persona in Setup to preload realistic starter tasks.",
    "Try switching themes in the top bar—my glow matches!",
    "Finish a task in Routines to boost your live score.",
    "Preview & Sync keeps an offline log of every email attempt."
  ];
  let tipIndex = 0;

  function mascotSvg(mood) {
    let eyes = `<circle cx="23" cy="30" r="2.8" fill="#0f172a"/><circle cx="37" cy="30" r="2.8" fill="#0f172a"/>`;
    let mouth = `<path d="M26 37c2 2 6 2 8 0" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
    let sparkle = "";

    if (mood === "sleepy") {
      eyes = `<path d="M19 30h8M33 30h8" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>`;
      mouth = `<circle cx="30" cy="38" r="2.4" fill="#0f172a"/>`;
    } else if (mood === "ecstatic") {
      eyes = `<path d="M19 30l4-4 4 4M33 30l4-4 4 4" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      mouth = `<path d="M24 36c3 5 9 5 12 0z" fill="#ef4444"/>`;
      sparkle = `<path d="M47 13l1.6 3.8 3.8 1.6-3.8 1.6L47 24.8l-1.6-3.8-3.8-1.6 3.8-1.6z" fill="#facc15"/>`;
    } else if (mood === "focused") {
      eyes = `<circle cx="23" cy="30" r="2.5" fill="#0f172a"/><circle cx="37" cy="30" r="2.5" fill="#0f172a"/>`;
      mouth = `<path d="M26 38h8" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>`;
    }

    return `<svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${sparkle}
      <circle cx="15" cy="18" r="6" fill="var(--accent)"/>
      <circle cx="45" cy="18" r="6" fill="var(--accent)"/>
      <circle cx="30" cy="31" r="19" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="19" cy="35" rx="3.2" ry="2" fill="#fda4af" opacity="0.7"/>
      <ellipse cx="41" cy="35" rx="3.2" ry="2" fill="#fda4af" opacity="0.7"/>
      ${eyes}
      ${mouth}
    </svg>`;
  }

  function initChibi() {
    if (document.getElementById("chibiDock")) return;
    const dock = document.createElement("div");
    dock.id = "chibiDock";
    dock.innerHTML = `
      <div class="chibi-bubble" id="chibiBubble" role="status" aria-live="polite">Hi! Ready to build a great routine?</div>
      <button class="chibi-avatar" id="chibiBtn" type="button" aria-label="Cycle RoutineOS mascot tip">
        ${mascotSvg("happy")}
      </button>
    `;
    document.body.appendChild(dock);

    const cycle = () => {
      tipIndex = (tipIndex + 1) % TIPS.length;
      const bubble = document.getElementById("chibiBubble");
      if (bubble) bubble.textContent = TIPS[tipIndex];
    };

    document.getElementById("chibiBtn").addEventListener("click", cycle);
    document.getElementById("chibiBubble").addEventListener("click", cycle);
  }

  window.updateChibiMood = function (score, customText) {
    const btn = document.getElementById("chibiBtn");
    const bubble = document.getElementById("chibiBubble");
    if (!btn || !bubble) return;

    const num = Number(score) || 0;
    let mood = "focused";
    let msg = "Small steps add up—check off your first task!";

    if (num >= 100) {
      mood = "ecstatic";
      msg = "100%! You crushed every task today!";
    } else if (num >= 70) {
      mood = "happy";
      msg = `${num}% complete—strong momentum!`;
    } else if (num >= 30) {
      mood = "focused";
      msg = `${num}% done—keep steady!`;
    } else if (num === 0) {
      mood = "sleepy";
      msg = "0% so far—let's kick off one easy win.";
    }

    btn.innerHTML = mascotSvg(mood);
    bubble.textContent = customText || msg;
  };

  document.addEventListener("DOMContentLoaded", () => {
    initCanvas();
    initChibi();
    if (typeof calculateScore === "function" && typeof getTasks === "function") {
      const s = calculateScore(getTasks());
      window.updateChibiMood(s.score);
    }
  });
})();
