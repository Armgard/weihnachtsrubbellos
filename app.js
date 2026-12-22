/* ==========================================================================
   HIER ANPASSEN – the only part you need to edit.
   Each entry is one voucher version. "default" is shown when the link has
   no ?v=... (or an unknown one). Open version "b" with  .../?v=b
   To use your own picture: put it into the cards/ folder and change "img".
   Optional, per version (leave out to keep the texts from index.html):
     title:  heading above the card
     before: line under the heading before the reveal
     after:  line under the heading after the reveal
   ========================================================================== */
const CARDS = {
  default: {
    img: "cards/gutschein-tropical-islands.jpg",
    alt: "Gutschein für eine Übernachtung im Tropical Island mit Malin und Tante Elli",
    title: "Frohe Weihnachten",
    before: "Hier ist etwas für dich versteckt – rubbel es frei!",
    after: "Juhu, das ist für dich! ✨",
  },
  b: { img: "cards/card-b.svg", alt: "Wichtelgutschein (Version B)" },
};
/* ========================================================================== */

const HINT_TEXT = "Hier rubbeln ✨";
const REVEAL_THRESHOLD = 0.55; // share of gold that must be rubbed off
const BRUSH_RADIUS = 22;       // CSS px, about a fingertip
const CHECK_INTERVAL = 250;    // ms between "how much is rubbed off?" checks

const cardEl = document.getElementById("card");
const img = document.getElementById("voucher");
const scratch = document.getElementById("scratch");
const sparkleCanvas = document.getElementById("sparkles");
const subline = document.getElementById("subline");
const ctx = scratch.getContext("2d");

let revealed = false;
let cssW = 0;
let cssH = 0;
const lastPoints = new Map(); // pointerId -> {x, y}
let lastCheck = 0;
let checkTimer = 0;

/* ---------- Version selection ---------- */

function selectCard() {
  const key = new URLSearchParams(location.search).get("v");
  return key !== null && Object.prototype.hasOwnProperty.call(CARDS, key)
    ? CARDS[key]
    : CARDS.default;
}

/* ---------- Gold layer ---------- */

function setupCanvas() {
  const rect = cardEl.getBoundingClientRect();
  cssW = rect.width;
  cssH = rect.height;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  scratch.width = Math.round(cssW * dpr);
  scratch.height = Math.round(cssH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintGold(cssW, cssH);
  cardEl.classList.add("ready");
}

function paintGold(w, h) {
  ctx.globalCompositeOperation = "source-over";

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#9c7a1c");
  g.addColorStop(0.18, "#e9cc6a");
  g.addColorStop(0.32, "#fff3bf");
  g.addColorStop(0.48, "#d4af37");
  g.addColorStop(0.66, "#f7e08f");
  g.addColorStop(0.82, "#b8921f");
  g.addColorStop(1, "#e6c75e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // fine foil speckle
  const dots = Math.round((w * h) / 18);
  for (let i = 0; i < dots; i++) {
    const light = Math.random() < 0.5;
    ctx.fillStyle = light
      ? `rgba(255, 250, 220, ${Math.random() * 0.35})`
      : `rgba(110, 80, 10, ${Math.random() * 0.25})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
  }

  // diagonal sheen bands
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = "#fffbe6";
  ctx.lineWidth = 2;
  for (let x = -h; x < w; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + h, 0);
    ctx.stroke();
  }
  ctx.restore();

  // inset border
  ctx.save();
  ctx.strokeStyle = "rgba(110, 78, 12, 0.45)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  const m = Math.min(w, h) * 0.05;
  roundRect(ctx, m, m, w - 2 * m, h - 2 * m, 12);
  ctx.stroke();
  ctx.restore();

  // embossed hint
  const size = Math.max(18, Math.min(w * 0.09, 44));
  ctx.font = `bold ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255, 250, 225, 0.75)";
  ctx.fillText(HINT_TEXT, w / 2 + 1, h / 2 + 1.5);
  ctx.fillStyle = "rgba(100, 70, 10, 0.7)";
  ctx.fillText(HINT_TEXT, w / 2, h / 2);
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* ---------- Rubbing ---------- */

function pointFromEvent(e) {
  const rect = scratch.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function erase(from, to) {
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = BRUSH_RADIUS * 2;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x + 0.01, to.y); // +0.01 so a single tap still draws a dot
  ctx.stroke();
}

scratch.addEventListener("pointerdown", (e) => {
  if (revealed) return;
  e.preventDefault();
  scratch.setPointerCapture(e.pointerId);
  const p = pointFromEvent(e);
  lastPoints.set(e.pointerId, p);
  erase(p, p);
});

scratch.addEventListener("pointermove", (e) => {
  const last = lastPoints.get(e.pointerId);
  if (!last || revealed) return;
  e.preventDefault();
  const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  let prev = last;
  for (const ev of events.length ? events : [e]) {
    const p = pointFromEvent(ev);
    erase(prev, p);
    prev = p;
  }
  lastPoints.set(e.pointerId, prev);
  scheduleCheck();
});

function endStroke(e) {
  if (!lastPoints.delete(e.pointerId)) return;
  checkReveal();
}
scratch.addEventListener("pointerup", endStroke);
scratch.addEventListener("pointercancel", endStroke);

// keyboard fallback for people who cannot rub
scratch.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    reveal();
  }
});

/* ---------- Reveal check ---------- */

const probe = document.createElement("canvas");
probe.width = 48;
probe.height = 64;
const probeCtx = probe.getContext("2d", { willReadFrequently: true });

function erasedShare() {
  probeCtx.clearRect(0, 0, probe.width, probe.height);
  probeCtx.drawImage(scratch, 0, 0, probe.width, probe.height);
  const data = probeCtx.getImageData(0, 0, probe.width, probe.height).data;
  let cleared = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 128) cleared++;
  }
  return cleared / (data.length / 4);
}

function scheduleCheck() {
  const now = performance.now();
  if (now - lastCheck >= CHECK_INTERVAL) {
    checkReveal();
  } else if (!checkTimer) {
    checkTimer = setTimeout(checkReveal, CHECK_INTERVAL);
  }
}

function checkReveal() {
  clearTimeout(checkTimer);
  checkTimer = 0;
  lastCheck = performance.now();
  if (!revealed && erasedShare() >= REVEAL_THRESHOLD) reveal();
}

function reveal() {
  if (revealed) return;
  revealed = true;
  lastPoints.clear();
  scratch.classList.add("gone");
  cardEl.classList.add("revealed");
  subline.classList.add("revealed");
  subline.querySelector(".before").setAttribute("aria-hidden", "true");
  subline.querySelector(".after").removeAttribute("aria-hidden");
  playSparkles();
}

/* ---------- Sparkles ---------- */

function playSparkles() {
  const sctx = sparkleCanvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  sparkleCanvas.width = Math.round(vw * dpr);
  sparkleCanvas.height = Math.round(vh * dpr);
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const box = cardEl.getBoundingClientRect();
  const pad = 24;
  const particles = Array.from({ length: 70 }, () => ({
    x: box.left - pad + Math.random() * (box.width + 2 * pad),
    y: box.top - pad + Math.random() * (box.height + 2 * pad),
    size: 5 + Math.random() * 13,
    delay: Math.random() * 550,
    life: 650 + Math.random() * 450,
    drift: -10 - Math.random() * 25,
    spin: (Math.random() - 0.5) * 1.2,
    round: Math.random() < 0.3,
  }));

  const start = performance.now();
  const total = 1500;

  function frame(now) {
    const t = now - start;
    sctx.clearRect(0, 0, vw, vh);
    for (const p of particles) {
      const local = (t - p.delay) / p.life;
      if (local <= 0 || local >= 1) continue;
      const alpha = Math.sin(Math.PI * local);
      const s = p.size * (0.5 + 0.5 * alpha);
      const y = p.y + p.drift * local;
      sctx.save();
      sctx.globalAlpha = alpha;
      sctx.translate(p.x, y);
      sctx.rotate(p.spin * local);
      if (p.round) {
        sctx.fillStyle = "#fff6cf";
        sctx.beginPath();
        sctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
        sctx.fill();
      } else {
        drawGlint(sctx, s);
      }
      sctx.restore();
    }
    if (t < total) {
      requestAnimationFrame(frame);
    } else {
      sctx.clearRect(0, 0, vw, vh);
    }
  }
  requestAnimationFrame(frame);
}

function drawGlint(c, s) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, s);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.35, "#fff1b8");
  g.addColorStop(1, "rgba(212, 175, 55, 0)");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, -s);
  c.quadraticCurveTo(s * 0.12, -s * 0.12, s, 0);
  c.quadraticCurveTo(s * 0.12, s * 0.12, 0, s);
  c.quadraticCurveTo(-s * 0.12, s * 0.12, -s, 0);
  c.quadraticCurveTo(-s * 0.12, -s * 0.12, 0, -s);
  c.fill();
}

/* ---------- Start ---------- */

let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (revealed || !cardEl.classList.contains("ready")) return;
    const rect = cardEl.getBoundingClientRect();
    if (Math.abs(rect.width - cssW) > 1 || Math.abs(rect.height - cssH) > 1) {
      setupCanvas(); // size changed (e.g. rotation): start with fresh gold
    }
  }, 150);
});

function start() {
  const card = selectCard();
  if (card.title) {
    document.querySelector("h1").textContent = card.title;
    document.title = card.title;
  }
  if (card.before) subline.querySelector(".before").textContent = card.before;
  if (card.after) subline.querySelector(".after").textContent = card.after;
  img.alt = card.alt || "";
  img.addEventListener("load", () => {
    if (img.naturalWidth && img.naturalHeight) {
      cardEl.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
    }
    // wait one frame so the card has its final size before painting the gold
    requestAnimationFrame(setupCanvas);
  });
  img.addEventListener("error", () => {
    cardEl.classList.add("missing");
    cardEl.textContent = `Bild nicht gefunden: ${card.img}`;
  });
  img.src = card.img;
}

start();
