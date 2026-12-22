/* ==========================================================================
   HIER ANPASSEN – the only part you need to edit.
   Each entry is one voucher version. "default" is shown when the link has
   no ?v=... (or an unknown one). Open version "b" with  .../?v=b
   To use your own picture: put it into the cards/ folder and change "img".
   Optional, per version (leave out to keep the texts from index.html):
     title:  heading above the card
     before: line under the heading before the reveal
     after:  line under the heading after the reveal
     back:   text on the back of the card; after the reveal the card can be
             turned over ("Umdrehen"). { title: "...", text: `...` }
             A blank line in text starts a new paragraph.
   ========================================================================== */
const CARDS = {
  default: {
    img: "cards/gutschein-tropical-islands.jpg",
    alt: "Gutschein für eine Übernachtung im Tropical Island mit Malin und Tante Elli",
    title: "Frohe Weihnachten",
    before: "Hier ist etwas für dich versteckt – rubbel es frei!",
    after: "Juhu, das ist für dich! ✨",
  },
  b: {
    img: "cards/gutschein-leutasch.jpg",
    alt: "Gutschein für ein Geschwisterwochenende im Schnee vom 16.–18. Januar im Hotel Kristall in Leutasch",
    back: {
      title: "Lieber Daniel,",
      text: `dein Wichtel war dieses Jahr nicht brav: Er hat bewusst gelogen, geschummelt und andere Menschen, insbesondere die Wichtelfee, zur Täuschung verleitet! Es war aber alles für einen hoffentlich guten Zweck: Elli und ich waren vor einem Jahr von unserem Aufenthalt im Hotel Kristall so begeistert, dass wir beschlossen haben, dass wir da mal zu viert hin müssen. Also wurde der Plan meiner angeblichen Geburtstagsfeier erdacht, Fleur zur Manipulation der Lotterie überredet, und zack – nun haben wir alle vier Zeit, ein hoffentlich herrliches Winterwochenende in ungewohntem Luxus zu verbringen!

Pack die Badehose ein, der Pool auf dem Dach muss besucht werden (und das geht auch bei jedem Wetter). Dann noch ein Stoßgebet um Sonne und Schnee nach oben schicken. Das war’s an Vorbereitung – Elli und ich freuen uns schon gewaltig, Hanni und du hoffentlich auch.

Frohe Weihnachten wünscht
Die Bex
(und die Elli natürlich auch)`,
    },
  },
  c: {
    img: "cards/gutschein-leutasch.jpg",
    alt: "Gutschein für ein Geschwisterwochenende im Schnee vom 16.–18. Januar im Hotel Kristall in Leutasch",
    back: {
      title: "Liebe Hanni,",
      text: `dein Wichtel war dieses Jahr nicht brav: Er hat bewusst gelogen, geschummelt und andere Menschen – insbesondere die Wichtelfee – zur Täuschung verleitet!

Das alles geschah aber für einen hoffentlich guten Zweck: Bex und ich waren vor einem Jahr von unserem Aufenthalt im Hotel Kristall so begeistert, dass wir beschlossen haben, dass wir da unbedingt mal zu viert hinmüssen.

Also wurde der Plan von Bex’ angeblicher Geburtstagsfeier erdacht, Fleur zur Manipulation der Wichtellotterie überredet, und zack – nun haben wir alle vier Zeit, vom 15. bis 17. Januar 2027 ein hoffentlich herrliches Winterwochenende in Leutasch in ungewohntem Luxus zu verbringen!

Pack den Badeanzug ein, der Infinitypool auf dem Dach muss besucht werden (und das geht auch bei jedem Wetter). Dann noch ein Stoßgebet für Sonne und Schnee nach oben schicken, damit wir auch auf die Langlaufloipe kommen. Das war’s an Vorbereitung!

Bex und ich freuen uns schon gewaltig – Daniel und du hoffentlich auch.

Frohe Weihnachten wünscht
die Elli
(und die Bex natürlich auch)`,
    },
  },
};
/* ========================================================================== */

const HINT_TEXT = "Hier rubbeln ✨";
const REVEAL_THRESHOLD = 0.9;  // share of gold that must be rubbed off before the rest disappears
const BRUSH_RADIUS = 22;       // CSS px, about a fingertip
const CHECK_INTERVAL = 250;    // ms between "how much is rubbed off?" checks

const cardEl = document.getElementById("card");
const front = document.getElementById("front");
const backEl = document.getElementById("back");
const backScroll = document.getElementById("back-scroll");
const actions = document.getElementById("actions");
const flipBtn = document.getElementById("flip");
const img = document.getElementById("voucher");
const scratch = document.getElementById("scratch");
const sparkleCanvas = document.getElementById("sparkles");
const subline = document.getElementById("subline");
const ctx = scratch.getContext("2d");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let revealed = false;
let hasBack = false;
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
  updateScrollHint();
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
  if (hasBack) {
    setTimeout(() => {
      flipBtn.disabled = false;
      actions.classList.add("show");
    }, 600);
  }
}

/* ---------- Back side ---------- */

function renderBack(back) {
  if (!back || !(back.title || back.text)) return false;
  if (back.title) {
    const h = document.createElement("h2");
    h.textContent = back.title;
    backScroll.append(h);
  }
  for (const para of String(back.text || "").split(/\n\s*\n/)) {
    if (!para.trim()) continue;
    const p = document.createElement("p");
    p.textContent = para.trim();
    backScroll.append(p);
  }
  addBackStars();
  cardEl.classList.add("has-back");
  actions.hidden = false;
  backScroll.addEventListener("scroll", updateScrollHint, { passive: true });
  return true;
}

// small golden stars twinkling in the frame of the back (never over the text)
const BACK_STARS = [
  // [left, top, size px, delay s]
  ["13px", "13px", 20, 0], ["calc(100% - 13px)", "13px", 20, 1.1],
  ["13px", "calc(100% - 13px)", 20, 1.7], ["calc(100% - 13px)", "calc(100% - 13px)", 20, 0.5],
  ["32%", "13px", 13, 0.8], ["70%", "13px", 14, 2.0],
  ["28%", "calc(100% - 13px)", 14, 1.4], ["66%", "calc(100% - 13px)", 13, 0.3],
  ["13px", "38%", 13, 2.2], ["13px", "68%", 14, 0.9],
  ["calc(100% - 13px)", "30%", 14, 1.9], ["calc(100% - 13px)", "62%", 13, 0.6],
];

function addBackStars() {
  const layer = document.createElement("div");
  layer.className = "back-stars";
  layer.setAttribute("aria-hidden", "true");
  for (const [left, top, size, delay] of BACK_STARS) {
    const star = document.createElement("span");
    star.style.left = left;
    star.style.top = top;
    star.style.setProperty("--s", `${size}px`);
    star.style.animationDelay = `${delay}s`;
    layer.append(star);
  }
  backEl.append(layer);
}

// soft fade at the bottom edge while there is more text below
function updateScrollHint() {
  const more = backScroll.scrollTop + backScroll.clientHeight < backScroll.scrollHeight - 4;
  backScroll.classList.toggle("more", more);
}

function setFlipped(toBack) {
  if (!revealed || !hasBack) return;
  cardEl.classList.toggle("flipped", toBack);
  flipBtn.textContent = toBack ? "Zurück ↺" : "Umdrehen ↻";
  flipBtn.setAttribute("aria-pressed", String(toBack));
  front.inert = toBack;
  backEl.inert = !toBack;
  (toBack ? front : backEl).setAttribute("aria-hidden", "true");
  (toBack ? backEl : front).removeAttribute("aria-hidden");
  if (toBack && !reducedMotion.matches) {
    setTimeout(() => {
      if (cardEl.classList.contains("flipped")) playSparkles();
    }, 400); // when the back starts to show
  }
}

flipBtn.addEventListener("click", () => {
  setFlipped(!cardEl.classList.contains("flipped"));
});

front.addEventListener("click", (e) => {
  // the click that ends the final rub stroke lands on the scratch canvas: ignore it
  if (e.target === scratch) return;
  if (!cardEl.classList.contains("flipped")) setFlipped(true);
});

/* ---------- Sparkles ---------- */

let sparkleRun = 0; // a new burst stops any burst still running

function playSparkles() {
  const run = ++sparkleRun;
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
    if (run !== sparkleRun) return;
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
    if (run !== sparkleRun) return;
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
    updateScrollHint();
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
  hasBack = renderBack(card.back);
  img.alt = card.alt || "";
  img.addEventListener("load", () => {
    if (img.naturalWidth && img.naturalHeight) {
      cardEl.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
    }
    // wait one frame so the card has its final size before painting the gold
    requestAnimationFrame(setupCanvas);
  });
  img.addEventListener("error", () => {
    front.classList.add("missing");
    front.textContent = `Bild nicht gefunden: ${card.img}`;
  });
  img.src = card.img;
}

start();
