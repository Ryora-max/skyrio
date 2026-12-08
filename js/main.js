/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO LANGIT — mesin interaksi
   1. Mesin langit  : gradien berganti fajar→malam mengikuti scroll
   2. Bintang       : kanvas bintang berkedip + bintang jatuh
   3. Pesawat kertas: terbang di jalur SVG mengikuti scroll
   4. Reveal, nav aktif, label waktu, easter egg "terbang"
   Semua vanilla — tidak ada library. Setiap baris bisa dijelaskan
   saat demo.
   ═══════════════════════════════════════════════════════════════ */

"use strict";

// tandai bahwa JS aktif: efek reveal hanya menyembunyikan konten kalau JS jalan.
// tanpa JS, semua konten tetap terlihat (progressive enhancement).
document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ════════════════════════════════════════════════════════════
   1. MESIN LANGIT
   Setiap section punya data-sky. Palet diinterpolasi mulus
   berdasarkan posisi scroll relatif terhadap anchor section.
   ════════════════════════════════════════════════════════════ */

// Format: stops = [posisi%, r, g, b] dari atas ke bawah (horison)
const PALETTES = {
  dawn: {
    stops: [[0, 109, 142, 199], [42, 199, 155, 192], [74, 247, 183, 141], [100, 255, 220, 168]],
    sun: [18, 74, 1], moon: [78, 70, 0],
    starOp: 0, birdOp: 1,
    cloud: [255, 217, 201], cloudOp: 0.92,
    ink: [28, 40, 72], inkA: 0.72, accent: [186, 62, 56],
    card: [255, 255, 255, 0.68], cardBorder: [255, 255, 255, 0.85],
  },
  morning: {
    stops: [[0, 94, 169, 224], [52, 147, 205, 240], [100, 208, 236, 249]],
    sun: [34, 32, 1], moon: [80, 75, 0],
    starOp: 0, birdOp: 1,
    cloud: [255, 255, 255], cloudOp: 0.95,
    ink: [28, 40, 72], inkA: 0.72, accent: [186, 62, 56],
    card: [255, 255, 255, 0.68], cardBorder: [255, 255, 255, 0.85],
  },
  midday: {
    stops: [[0, 47, 143, 214], [55, 116, 192, 236], [100, 207, 237, 251]],
    sun: [50, 13, 1], moon: [82, 80, 0],
    starOp: 0, birdOp: 0.9,
    cloud: [255, 255, 255], cloudOp: 0.95,
    ink: [24, 36, 66], inkA: 0.72, accent: [172, 58, 52],
    card: [255, 255, 255, 0.7], cardBorder: [255, 255, 255, 0.88],
  },
  golden: {
    stops: [[0, 74, 118, 180], [38, 199, 146, 154], [72, 244, 178, 124], [100, 255, 209, 143]],
    sun: [76, 58, 1], moon: [84, 66, 0],
    starOp: 0, birdOp: 0.75,
    cloud: [255, 205, 170], cloudOp: 0.9,
    ink: [52, 32, 58], inkA: 0.74, accent: [148, 50, 56],
    card: [255, 248, 238, 0.72], cardBorder: [255, 244, 228, 0.85],
  },
  dusk: {
    stops: [[0, 36, 34, 84], [42, 96, 60, 126], [74, 168, 84, 112], [90, 214, 108, 100], [100, 236, 128, 100]],
    sun: [86, 97, 0], moon: [82, 58, 0.55],
    starOp: 0.5, birdOp: 0.25,
    cloud: [96, 76, 122], cloudOp: 0.8,
    ink: [238, 240, 255], inkA: 0.88, accent: [255, 190, 130],
    card: [30, 34, 76, 0.5], cardBorder: [150, 160, 220, 0.28],
  },
  night: {
    stops: [[0, 5, 8, 28], [55, 16, 26, 62], [100, 30, 44, 85]],
    sun: [90, 110, 0], moon: [11, 15, 1],
    starOp: 1, birdOp: 0,
    cloud: [38, 48, 88], cloudOp: 0.7,
    ink: [234, 241, 255], inkA: 0.88, accent: [255, 205, 140],
    card: [16, 26, 62, 0.55], cardBorder: [150, 180, 255, 0.25],
  },
};

const skyEl = document.getElementById("sky");
const sections = [...document.querySelectorAll("section[data-sky]")];
const rootStyle = document.documentElement.style;

let anchors = [];
function measureAnchors() {
  anchors = sections.map((s) => ({
    el: s,
    key: s.dataset.sky,
    time: s.dataset.time || "",
    // posisi scrollY saat tengah section tepat di tengah viewport.
    // getBoundingClientRect + scrollY = posisi absolut di dokumen,
    // aman berapa pun kedalaman elemen di dalam container ber-position.
    pos: s.getBoundingClientRect().top + window.scrollY + s.offsetHeight / 2 - window.innerHeight / 2,
  }));
  // pastikan palet section terakhir benar-benar tercapai penuh:
  // tanpa ini, kalau anchor-nya melebihi scroll maksimum halaman,
  // langit malam tidak pernah 100% malam.
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const last = anchors[anchors.length - 1];
  if (last && last.pos > maxScroll) last.pos = maxScroll;
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t); // smoothstep: transisi lebih alami

// Interpolasi dua palet. a dan b: objek PALETTES, t: 0..1
function mixPalettes(a, b, t) {
  // samakan jumlah stops (ambil panjang maksimum, ujung stop terakhir diulang)
  const n = Math.max(a.stops.length, b.stops.length);
  const stopAt = (p, i) => p.stops[Math.min(i, p.stops.length - 1)];
  const stops = [];
  for (let i = 0; i < n; i++) {
    const sa = stopAt(a, i), sb = stopAt(b, i);
    stops.push([
      lerp(sa[0], sb[0], t),
      lerp(sa[1], sb[1], t),
      lerp(sa[2], sb[2], t),
      lerp(sa[3], sb[3], t),
    ]);
  }
  const mix3 = (ka, kb) => [lerp(ka[0], kb[0], t), lerp(ka[1], kb[1], t), lerp(ka[2], kb[2], t)];
  return {
    stops,
    sun: [lerp(a.sun[0], b.sun[0], t), lerp(a.sun[1], b.sun[1], t), lerp(a.sun[2], b.sun[2], t)],
    moon: [lerp(a.moon[0], b.moon[0], t), lerp(a.moon[1], b.moon[1], t), lerp(a.moon[2], b.moon[2], t)],
    starOp: lerp(a.starOp, b.starOp, t),
    birdOp: lerp(a.birdOp, b.birdOp, t),
    cloud: mix3(a.cloud, b.cloud),
    cloudOp: lerp(a.cloudOp, b.cloudOp, t),
    ink: mix3(a.ink, b.ink),
    inkA: lerp(a.inkA, b.inkA, t),
    accent: mix3(a.accent, b.accent),
    card: [lerp(a.card[0], b.card[0], t), lerp(a.card[1], b.card[1], t), lerp(a.card[2], b.card[2], t), lerp(a.card[3], b.card[3], t)],
    cardBorder: [lerp(a.cardBorder[0], b.cardBorder[0], t), lerp(a.cardBorder[1], b.cardBorder[1], t), lerp(a.cardBorder[2], b.cardBorder[2], t), lerp(a.cardBorder[3], b.cardBorder[3], t)],
  };
}

const rgb = (c) => `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;
const rgba = (c) => `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${c[3].toFixed(3)})`;

const timeClockEl = document.getElementById("time-clock");
const timePeriodEl = document.getElementById("time-period");
const timeAltEl = document.getElementById("time-alt");
let currentTimeText = "";

// tint halus foto hero per palet langit (rgba)
const TINTS = {
  dawn: [255, 150, 90, 0.16],
  morning: [255, 255, 255, 0],
  midday: [190, 225, 255, 0.1],
  golden: [255, 170, 80, 0.26],
  dusk: [150, 90, 140, 0.26],
  night: [90, 120, 210, 0.3],
};

function setTimeLabel(text) {
  // format data-time: "05.24 · Fajar" — dipisah agar di layar kecil
  // bagian "· Fajar" bisa disembunyikan lewat CSS
  const [clock, period] = text.split("·").map((s) => s.trim());
  timeClockEl.textContent = clock || text;
  timePeriodEl.textContent = period ? " · " + period : "";
}

function applySky(p, timeText) {
  // gradien langit
  const grad = `linear-gradient(180deg, ${p.stops
    .map((s) => `${rgb([s[1], s[2], s[3]])} ${s[0].toFixed(1)}%`)
    .join(", ")})`;
  skyEl.style.background = grad;

  // matahari, bulan, bintang, burung
  rootStyle.setProperty("--sun-x", p.sun[0].toFixed(2) + "%");
  rootStyle.setProperty("--sun-y", p.sun[1].toFixed(2) + "%");
  rootStyle.setProperty("--sun-op", p.sun[2].toFixed(3));
  rootStyle.setProperty("--moon-x", p.moon[0].toFixed(2) + "%");
  rootStyle.setProperty("--moon-y", p.moon[1].toFixed(2) + "%");
  rootStyle.setProperty("--moon-op", p.moon[2].toFixed(3));
  rootStyle.setProperty("--star-op", p.starOp.toFixed(3));
  rootStyle.setProperty("--bird-op", p.birdOp.toFixed(3));

  // warna awan, tinta, aksen, kartu
  rootStyle.setProperty("--cloud-color", rgb(p.cloud));
  rootStyle.setProperty("--cloud-op", p.cloudOp.toFixed(3));
  rootStyle.setProperty("--ink", rgb(p.ink));
  rootStyle.setProperty("--ink-soft", `rgba(${Math.round(p.ink[0])}, ${Math.round(p.ink[1])}, ${Math.round(p.ink[2])}, ${p.inkA.toFixed(3)})`);
  rootStyle.setProperty("--accent", rgb(p.accent));
  rootStyle.setProperty("--card-bg", rgba(p.card));
  rootStyle.setProperty("--card-border", rgba(p.cardBorder));
  rootStyle.setProperty("--nav-bg", rgba([p.card[0], p.card[1], p.card[2], Math.min(p.card[3] + 0.05, 0.85)]));
  rootStyle.setProperty("--nav-border", rgba(p.cardBorder));

  // label waktu di pojok
  if (timeText && timeText !== currentTimeText) {
    currentTimeText = timeText;
    setTimeLabel(timeText);
  }
}

function skyAtScroll(scrollY) {
  if (!anchors.length) return;
  // cari pasangan anchor yang mengapit posisi scroll sekarang
  let i = 0;
  while (i < anchors.length - 1 && scrollY > anchors[i + 1].pos) i++;

  const A = anchors[i];
  const B = anchors[Math.min(i + 1, anchors.length - 1)];
  let p, timeText, activeId;

  if (scrollY <= anchors[0].pos) {
    p = PALETTES[anchors[0].key];
    timeText = anchors[0].time;
    activeId = anchors[0].el.id;
  } else if (A === B) {
    p = PALETTES[A.key];
    timeText = A.time;
    activeId = A.el.id;
  } else {
    const t = smooth(clamp01((scrollY - A.pos) / (B.pos - A.pos)));
    p = mixPalettes(PALETTES[A.key], PALETTES[B.key], t);
    // label waktu & nav berganti di tengah transisi
    timeText = t < 0.5 ? A.time : B.time;
    activeId = (t < 0.5 ? A : B).el.id;
  }
  applySky(p, timeText);
  setActiveNav(activeId);

  // tint foto hero mengikuti palet yang sedang aktif
  const tt = scrollY <= anchors[0].pos || A === B ? 0 : smooth(clamp01((scrollY - A.pos) / (B.pos - A.pos)));
  const ta = TINTS[A.key], tb = TINTS[B.key];
  rootStyle.setProperty(
    "--photo-tint",
    `rgba(${Math.round(lerp(ta[0], tb[0], tt))}, ${Math.round(lerp(ta[1], tb[1], tt))}, ${Math.round(lerp(ta[2], tb[2], tt))}, ${lerp(ta[3], tb[3], tt).toFixed(3)})`
  );
}

/* ════════════════════════════════════════════════════════════
   2. NAV AKTIF
   ════════════════════════════════════════════════════════════ */
const navLinks = [...document.querySelectorAll(".nav-links a")];
function setActiveNav(sectionId) {
  navLinks.forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + sectionId);
  });
}

/* ════════════════════════════════════════════════════════════
   3. KANVAS BINTANG
   ════════════════════════════════════════════════════════════ */
const starCanvas = document.getElementById("stars");
const sctx = starCanvas.getContext("2d");
let stars = [];
let shootingStar = null;
let nextShoot = 4; // detik pertama sebelum bintang jatuh pertama

function buildStars() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  starCanvas.width = window.innerWidth * dpr;
  starCanvas.height = window.innerHeight * dpr;
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round((window.innerWidth * window.innerHeight) / 8500);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight * 0.92,
    r: 0.4 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2,
    speed: 0.4 + Math.random() * 1.2,
    depth: 0.4 + Math.random() * 0.6, // untuk variasi kecerahan
  }));
}

function drawStars(time) {
  sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (const s of stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * 0.001 * s.speed + s.phase);
    sctx.globalAlpha = tw * s.depth;
    sctx.fillStyle = "#e8eeff";
    sctx.beginPath();
    sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    sctx.fill();
  }

  // bintang jatuh sesekali
  if (shootingStar) {
    const s = shootingStar;
    const age = (time - s.born) / 1000;
    const life = 1.1;
    if (age > life) {
      shootingStar = null;
    } else {
      const x = s.x + s.vx * age;
      const y = s.y + s.vy * age;
      const fade = 1 - age / life;
      const grad = sctx.createLinearGradient(x, y, x - s.vx * 0.35, y - s.vy * 0.35);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * fade})`);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      sctx.globalAlpha = 1;
      sctx.strokeStyle = grad;
      sctx.lineWidth = 1.8;
      sctx.lineCap = "round";
      sctx.beginPath();
      sctx.moveTo(x, y);
      sctx.lineTo(x - s.vx * 0.35, y - s.vy * 0.35);
      sctx.stroke();
    }
  } else if (time / 1000 > nextShoot) {
    // jadwalkan bintang jatuh baru
    const ang = Math.PI * (0.12 + Math.random() * 0.14); // arah jatuh diagonal
    const spd = 260 + Math.random() * 160;
    shootingStar = {
      x: window.innerWidth * (0.25 + Math.random() * 0.6),
      y: window.innerHeight * (0.05 + Math.random() * 0.25),
      vx: Math.cos(ang) * spd * (Math.random() < 0.5 ? -1 : 1),
      vy: Math.sin(ang) * spd,
      born: time,
    };
    nextShoot = time / 1000 + 4 + Math.random() * 6;
  }
  sctx.globalAlpha = 1;
}

// loop hanya berjalan saat bintang terlihat (hemat baterai)
let starRunning = false;
function starLoop(time) {
  if (!starRunning) return;
  drawStars(time);
  requestAnimationFrame(starLoop);
}
function updateStarLoop() {
  const op = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--star-op")) || 0;
  const should = op > 0.02 && !reducedMotion;
  if (should && !starRunning) {
    starRunning = true;
    requestAnimationFrame(starLoop);
  } else if (!should && starRunning) {
    starRunning = false;
  }
  // saat reduced motion: gambar sekali, statis
  if (reducedMotion && op > 0.02) drawStars(0);
}

/* ════════════════════════════════════════════════════════════
   4. PESAWAT KERTAS DI JALUR PERJALANAN
   ════════════════════════════════════════════════════════════ */
const journeyEl = document.getElementById("journey");
const flightPath = document.getElementById("flight-path");
const planeEl = document.getElementById("paper-plane");
let pathLen = 0;

function measurePath() {
  if (flightPath) pathLen = flightPath.getTotalLength();
}

function updatePlane(scrollY) {
  if (!flightPath || !planeEl || !journeyEl) return;
  if (reducedMotion) {
    // posisi statis di awal jalur untuk reduced motion
    const pt0 = flightPath.getPointAtLength(0);
    placePlane(pt0, pt0, 0);
    return;
  }
  const rect = journeyEl.getBoundingClientRect();
  const jTop = rect.top + scrollY;
  const jHeight = rect.height;
  const center = scrollY + window.innerHeight / 2;
  const progress = clamp01((center - jTop) / jHeight);

  const len = progress * pathLen;
  const pt = flightPath.getPointAtLength(len);
  const ptAhead = flightPath.getPointAtLength(Math.min(len + 3, pathLen));
  placePlane(pt, ptAhead, progress);
}

function placePlane(pt, ptAhead) {
  const jw = journeyEl.clientWidth;
  const jh = journeyEl.clientHeight;
  // SVG direntangkan (preserveAspectRatio="none") — konversi manual ke px
  const x1 = (pt.x / 1000) * jw, y1 = (pt.y / 2600) * jh;
  const x2 = (ptAhead.x / 1000) * jw, y2 = (ptAhead.y / 2600) * jh;
  // sudut gerak dalam koordinat piksel + koreksi orientasi gambar pesawat (hidung di -25°)
  const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI) + 25;
  const half = planeEl.offsetWidth / 2;
  planeEl.style.transform = `translate(${x1 - half}px, ${y1 - half}px) rotate(${angle}deg)`;
}

/* ════════════════════════════════════════════════════════════
   5. REVEAL SAAT SCROLL
   ════════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        revealObserver.unobserve(e.target);
      }
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ════════════════════════════════════════════════════════════
   6. LOOP UTAMA — digerakkan scroll, di-throttle dengan rAF
   ════════════════════════════════════════════════════════════ */
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    skyAtScroll(y);
    updatePlane(y);
    updateStarLoop();
    // altimeter: 0 ft di darat, 33.000 ft di ketinggian jelajah
    const max = document.body.scrollHeight - window.innerHeight;
    const ft = Math.round((max > 0 ? clamp01(y / max) : 0) * 330);
    timeAltEl.textContent = ft ? ` · ${ft * 100} ft` : "";
    checkFlightData();
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });

function remeasure() {
  measureAnchors();
  measurePath();
  buildStars();
  onScroll();
}
window.addEventListener("resize", remeasure);
// font dapat mengubah tinggi konten setelah dimuat — ukur ulang
if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);

/* ════════════════════════════════════════════════════════════
   7. PARALLAKS MOUSE DI HERO (halus, desktop saja)
   ════════════════════════════════════════════════════════════ */
const heroPhoto = document.querySelector(".photo-ring");
const heroSection = document.getElementById("hero");
if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  heroSection.addEventListener("mousemove", (e) => {
    const r = heroSection.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    heroPhoto.style.translate = `${dx * -14}px ${dy * -10}px`;
  });
  heroSection.addEventListener("mouseleave", () => {
    heroPhoto.style.translate = "0 0";
  });
}

/* ════════════════════════════════════════════════════════════
   8. EASTER EGG — ketik "terbang" atau klik tombol pesawat
   ════════════════════════════════════════════════════════════ */
const flyby = document.getElementById("flyby");
function launchFlyby() {
  if (reducedMotion) return;
  flyby.classList.remove("go");
  void flyby.offsetWidth; // paksa reflow agar animasi bisa diulang
  flyby.classList.add("go");
}
document.getElementById("send-plane").addEventListener("click", launchFlyby);

let keyBuffer = "";
window.addEventListener("keydown", (e) => {
  if (e.key.length !== 1) return;
  keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-7);
  if (keyBuffer === "terbang") {
    launchFlyby();
    keyBuffer = "";
  }
});

// pesan kecil untuk yang membuka devtools
console.log(
  "%c✈ halo, pengintip kode!",
  "font-size:16px;font-weight:bold;color:#2f8fd6"
);
console.log(
  "Website ini dibangun tanpa framework — setiap barisnya bisa dijelaskan. Coba ketik \"terbang\" di halaman ini."
);

/* ════════════════════════════════════════════════════════════
   9. STRIP STATISTIK — angka menghitung naik saat terlihat
   ════════════════════════════════════════════════════════════ */
const fdEl = document.querySelector(".flight-data");
let fdDone = false;
function checkFlightData() {
  if (fdDone || !fdEl) return;
  if (fdEl.getBoundingClientRect().top > window.innerHeight * 0.88) return;
  fdDone = true;
  const nums = fdEl.querySelectorAll(".fd-num");
  const t0 = performance.now();
  const dur = reducedMotion ? 0 : 1400;
  const tick = (now) => {
    const k = dur ? Math.min(1, (now - t0) / dur) : 1;
    const ease = 1 - Math.pow(1 - k, 3);
    nums.forEach((n) => {
      n.textContent = Math.round(+n.dataset.count * ease) + (n.dataset.suffix || "");
    });
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ════════════════════════════════════════════════════════════
   MULAI
   ════════════════════════════════════════════════════════════ */
remeasure();
onScroll();
