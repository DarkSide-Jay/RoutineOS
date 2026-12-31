document.addEventListener("DOMContentLoaded", () => {
  const k = "routineos_tips_hidden_v2";
  if (localStorage.getItem(k) === "1") return;
  const main = document.querySelector("main.container");
  if (!main || document.getElementById("tipStrip")) return;
  const d = document.createElement("div"); d.id = "tipStrip"; d.className = "hint-strip";
  d.innerHTML = `<span class="hint-pill">1. Profile & PFP (<=5MB)</span><span class="hint-pill">2. Theme & Wallpaper</span><span class="hint-pill">3. Role To-Dos & Email Score</span><button type="button" class="hint-dismiss" id="hideTips">Hide</button>`;
  main.prepend(d);
  document.getElementById("hideTips").onclick = () => { localStorage.setItem(k, "1"); d.remove(); };
});
