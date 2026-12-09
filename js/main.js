"use strict";

document.documentElement.classList.add("js");
window.addEventListener("load", () => document.body.classList.add("is-loaded"));

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const clamp01 = (value) => clamp(value, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const mod = (value, length) => ((value % length) + length) % length;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (color) => `rgb(${Math.round(color[0])}, ${Math.round(color[1])}, ${Math.round(color[2])})`;
const hash = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const PALETTES = {
  dawn: {
    sky: [[82, 109, 165], [181, 116, 137], [247, 179, 132]],
    sun: [0.18, 0.72, 1], moon: [0.82, 0.28, 0],
    starOp: 0.08, cloudOp: 0.86,
    cloud: [255, 205, 178], far: [82, 92, 136], near: [51, 68, 109],
    hill: [42, 93, 91], tree: [22, 67, 58], trunk: [54, 42, 37],
    ground: [45, 94, 67], grass: [112, 190, 95], soil: [44, 58, 51]
  },
  morning: {
    sky: [[74, 145, 211], [126, 190, 232], [211, 235, 244]],
    sun: [0.36, 0.34, 1], moon: [0.84, 0.34, 0],
    starOp: 0, cloudOp: 0.92,
    cloud: [244, 250, 255], far: [93, 120, 157], near: [58, 89, 128],
    hill: [47, 113, 100], tree: [25, 78, 65], trunk: [62, 47, 38],
    ground: [48, 107, 70], grass: [124, 202, 99], soil: [51, 66, 52]
  },
  midday: {
    sky: [[44, 128, 205], [92, 176, 229], [204, 236, 248]],
    sun: [0.52, 0.16, 1], moon: [0.86, 0.36, 0],
    starOp: 0, cloudOp: 0.94,
    cloud: [250, 253, 255], far: [95, 129, 166], near: [58, 96, 134],
    hill: [49, 121, 101], tree: [25, 82, 66], trunk: [64, 48, 37],
    ground: [49, 111, 70], grass: [132, 210, 98], soil: [53, 69, 52]
  },
  golden: {
    sky: [[74, 105, 158], [204, 126, 111], [255, 190, 118]],
    sun: [0.76, 0.58, 1], moon: [0.84, 0.36, 0],
    starOp: 0.04, cloudOp: 0.82,
    cloud: [255, 195, 154], far: [91, 82, 123], near: [59, 65, 104],
    hill: [50, 91, 81], tree: [25, 62, 53], trunk: [56, 41, 35],
    ground: [47, 91, 61], grass: [161, 179, 82], soil: [52, 55, 45]
  },
  dusk: {
    sky: [[25, 38, 82], [91, 73, 112], [221, 107, 91]],
    sun: [0.86, 0.9, 0.12], moon: [0.78, 0.34, 0.55],
    starOp: 0.46, cloudOp: 0.62,
    cloud: [99, 92, 130], far: [48, 53, 93], near: [34, 45, 82],
    hill: [30, 65, 70], tree: [17, 44, 45], trunk: [38, 31, 34],
    ground: [28, 61, 54], grass: [83, 123, 76], soil: [30, 42, 43]
  },
  night: {
    sky: [[5, 10, 30], [13, 27, 59], [24, 43, 78]],
    sun: [0.9, 1.1, 0], moon: [0.18, 0.2, 1],
    starOp: 1, cloudOp: 0.46,
    cloud: [44, 57, 91], far: [25, 35, 70], near: [18, 29, 59],
    hill: [17, 44, 54], tree: [10, 30, 35], trunk: [24, 23, 31],
    ground: [16, 43, 43], grass: [50, 92, 70], soil: [16, 28, 35]
  }
};

const canvas = document.getElementById("pixel-world");
const ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;
const zones = [...document.querySelectorAll("[data-palette]")];
const navLinks = [...document.querySelectorAll(".hud-nav a")];
const hudZone = document.getElementById("hud-zone");
const hudLevel = document.getElementById("hud-level");
const xpFill = document.getElementById("xp-fill");
const xpPlayer = document.getElementById("xp-player");

let anchors = [];
let worldProgress = 0;
let activePalette = PALETTES.dawn;
let scrollTicking = false;

const stars = Array.from({ length: 110 }, (_, index) => ({
  x: hash(index + 4.2),
  y: hash(index + 19.7) * 0.62,
  size: hash(index + 77.1) > 0.78 ? 2 : 1,
  alpha: 0.35 + hash(index + 131.3) * 0.65
}));

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const pixelSize = window.innerWidth < 520 ? 4 : 4;
  canvas.width = Math.max(80, Math.ceil(window.innerWidth / pixelSize));
  canvas.height = Math.max(120, Math.ceil(window.innerHeight / pixelSize));
  ctx.imageSmoothingEnabled = false;
  renderWorld();
}

function measureAnchors() {
  anchors = zones.map((section) => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    return {
      el: section,
      key: section.dataset.palette,
      top,
      pos: top + section.offsetHeight / 2 - window.innerHeight / 2
    };
  });
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const last = anchors[anchors.length - 1];
  if (last && last.pos > maxScroll) last.pos = maxScroll;
}

function mixPalette(a, b, t) {
  const mixArray = (key) => mix3(a[key], b[key], t);
  return {
    sky: a.sky.map((stop, index) => mix3(stop, b.sky[index], t)),
    sun: [lerp(a.sun[0], b.sun[0], t), lerp(a.sun[1], b.sun[1], t), lerp(a.sun[2], b.sun[2], t)],
    moon: [lerp(a.moon[0], b.moon[0], t), lerp(a.moon[1], b.moon[1], t), lerp(a.moon[2], b.moon[2], t)],
    starOp: lerp(a.starOp, b.starOp, t),
    cloudOp: lerp(a.cloudOp, b.cloudOp, t),
    cloud: mixArray("cloud"), far: mixArray("far"), near: mixArray("near"),
    hill: mixArray("hill"), tree: mixArray("tree"), trunk: mixArray("trunk"),
    ground: mixArray("ground"), grass: mixArray("grass"), soil: mixArray("soil")
  };
}

function sampleSky(palette, t) {
  const split = 0.52;
  if (t <= split) {
    return mix3(palette.sky[0], palette.sky[1], t / split);
  }
  return mix3(palette.sky[1], palette.sky[2], (t - split) / (1 - split));
}

function quantize(value) {
  return clamp(Math.round(value / 8) * 8, 0, 255);
}

function paletteAtScroll(scrollY) {
  if (!anchors.length) return { palette: PALETTES.dawn, zoneIndex: 0 };
  let index = 0;
  while (index < anchors.length - 1 && scrollY > anchors[index + 1].pos) index++;

  const A = anchors[index];
  const B = anchors[Math.min(index + 1, anchors.length - 1)];

  if (reducedMotion || scrollY <= anchors[0].pos || A === B) {
    const nearest = scrollY <= anchors[0].pos ? 0 : index;
    return { palette: PALETTES[anchors[nearest].key], zoneIndex: nearest };
  }

  const t = smooth(clamp01((scrollY - A.pos) / Math.max(1, B.pos - A.pos)));
  return {
    palette: mixPalette(PALETTES[A.key], PALETTES[B.key], t),
    zoneIndex: t < 0.5 ? index : Math.min(index + 1, anchors.length - 1)
  };
}

function drawSky(palette, w, h) {
  for (let y = 0; y < h; y++) {
    const color = sampleSky(palette, y / Math.max(1, h - 1));
    ctx.fillStyle = `rgb(${quantize(color[0])}, ${quantize(color[1])}, ${quantize(color[2])})`;
    ctx.fillRect(0, y, w, 1);
  }
}

function drawStars(palette, w, h) {
  if (palette.starOp <= 0.02) return;
  for (const star of stars) {
    ctx.globalAlpha = palette.starOp * star.alpha;
    ctx.fillStyle = "#f6edd8";
    ctx.fillRect(Math.floor(star.x * w), Math.floor(star.y * h), star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawPixelDisc(cx, cy, radius, color, alpha) {
  if (alpha <= 0.02) return;
  const x = Math.round(cx);
  const y = Math.round(cy);
  const r = Math.round(radius);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let yy = -r; yy <= r; yy++) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy)));
    ctx.fillRect(x - half, y + yy, half * 2 + 1, 1);
  }
  ctx.globalAlpha = 1;
}

function drawCelestial(palette, w, h) {
  const radius = Math.max(4, Math.round(Math.min(w, h) * 0.035));
  if (palette.sun[2] > 0.02) {
    drawPixelDisc(palette.sun[0] * w, palette.sun[1] * h, radius + 3, "#ffd979", palette.sun[2] * 0.18);
    drawPixelDisc(palette.sun[0] * w, palette.sun[1] * h, radius, "#ffe48a", palette.sun[2]);
  }
  if (palette.moon[2] > 0.02) {
    const x = palette.moon[0] * w;
    const y = palette.moon[1] * h;
    drawPixelDisc(x, y, radius + 2, "#c9d8ed", palette.moon[2] * 0.16);
    drawPixelDisc(x, y, radius, "#e9eef5", palette.moon[2]);
    ctx.globalAlpha = palette.moon[2] * 0.55;
    ctx.fillStyle = "#9fadbf";
    ctx.fillRect(Math.round(x - radius * 0.25), Math.round(y - radius * 0.35), 2, 2);
    ctx.fillRect(Math.round(x + radius * 0.22), Math.round(y + radius * 0.18), 2, 1);
    ctx.globalAlpha = 1;
  }
}

function drawCloud(x, y, scale, palette) {
  const s = scale;
  ctx.fillRect(x, y + 2 * s, 24 * s, 5 * s);
  ctx.fillRect(x + 4 * s, y, 10 * s, 7 * s);
  ctx.fillRect(x + 12 * s, y + s, 12 * s, 6 * s);
  ctx.fillRect(x + 2 * s, y + 6 * s, 20 * s, 2 * s);
}

function drawClouds(palette, w, h, offset) {
  if (palette.cloudOp <= 0.02) return;
  const pattern = [
    { x: 8, y: 0.12, s: 1 }, { x: 82, y: 0.2, s: 1 },
    { x: 148, y: 0.08, s: 2 }, { x: 238, y: 0.18, s: 1 },
    { x: 318, y: 0.1, s: 1 }, { x: 410, y: 0.23, s: 1 }
  ];
  const span = Math.max(w + 140, 360);
  ctx.fillStyle = rgb(palette.cloud);
  ctx.globalAlpha = palette.cloudOp;
  for (const cloud of pattern) {
    const x = Math.round(mod(cloud.x - offset, span) - 70);
    const y = Math.round(h * cloud.y);
    drawCloud(x, y, cloud.s, palette);
  }
  ctx.globalAlpha = 1;
}

function ridgeHeight(worldX, segment, baseHeight, variance, seed) {
  const index = Math.floor(worldX / segment);
  const local = (worldX - index * segment) / segment;
  const peak = baseHeight + hash(index + seed) * variance;
  const slope = Math.max(0, 1 - Math.abs(local - 0.5) * 2);
  return Math.floor((peak * slope) / 2) * 2;
}

function drawRidge(palette, colorKey, w, groundTop, baseline, offset, segment, baseHeight, variance, seed, snow) {
  ctx.fillStyle = rgb(palette[colorKey]);
  for (let x = 0; x < w; x++) {
    const height = ridgeHeight(x + offset, segment, baseHeight, variance, seed);
    const y = Math.max(0, baseline - height);
    ctx.fillRect(x, y, 1, groundTop - y);
    if (snow && height > baseHeight * 0.72 && hash(Math.floor((x + offset) / segment) + seed * 3) > 0.34) {
      ctx.fillStyle = "rgba(246, 237, 216, 0.72)";
      ctx.fillRect(x, y, 1, 2);
      ctx.fillStyle = rgb(palette[colorKey]);
    }
  }
}

function drawHills(palette, w, groundTop, offset) {
  ctx.fillStyle = rgb(palette.hill);
  const baseline = groundTop + 1;
  for (let x = 0; x < w; x++) {
    const height = ridgeHeight(x + offset, 82, 14, 16, 91);
    const y = Math.max(0, baseline - height);
    ctx.fillRect(x, y, 1, groundTop - y + 2);
  }
}

function drawTree(x, baseY, palette, size) {
  const trunk = rgb(palette.trunk);
  const leaf = rgb(palette.tree);
  ctx.fillStyle = trunk;
  ctx.fillRect(x + 3 * size, baseY - 7 * size, 2 * size, 7 * size);
  ctx.fillStyle = leaf;
  ctx.fillRect(x, baseY - 13 * size, 8 * size, 5 * size);
  ctx.fillRect(x + size, baseY - 16 * size, 6 * size, 3 * size);
  ctx.fillRect(x + 2 * size, baseY - 18 * size, 4 * size, 2 * size);
  ctx.fillRect(x - size, baseY - 10 * size, 10 * size, 2 * size);
}

function drawTrees(palette, w, groundTop, offset) {
  const spacing = 42;
  const start = Math.floor((offset - 70) / spacing) * spacing;
  for (let worldX = start; worldX < offset + w + 70; worldX += spacing) {
    const jitter = Math.floor(hash(worldX + 17) * 16);
    const x = Math.round(worldX + jitter - offset);
    const size = hash(worldX + 55) > 0.72 ? 2 : 1;
    drawTree(x, groundTop + 2, palette, size);
  }
}

function drawGround(palette, w, h, groundTop, offset) {
  ctx.fillStyle = rgb(palette.soil);
  ctx.fillRect(0, groundTop, w, h - groundTop);
  ctx.fillStyle = rgb(palette.ground);
  ctx.fillRect(0, groundTop, w, Math.max(4, Math.floor((h - groundTop) * 0.38)));
  ctx.fillStyle = rgb(palette.grass);
  ctx.fillRect(0, groundTop, w, 3);

  const tile = 8;
  const start = Math.floor(offset / tile) * tile;
  for (let worldX = start; worldX < offset + w + tile; worldX += tile) {
    const x = Math.round(worldX - offset);
    const n = hash(worldX * 0.73);
    if (n > 0.38) {
      ctx.fillStyle = rgb(palette.grass);
      ctx.fillRect(x, groundTop + 3, 2, 2);
    }
    if (n > 0.78) {
      ctx.fillStyle = rgb(palette.soil);
      ctx.fillRect(x + 3, groundTop + 8, 3, 2);
    }
    if (n > 0.9) {
      ctx.fillStyle = "#f6c453";
      ctx.fillRect(x + 1, groundTop + 2, 1, 1);
    }
  }
}

function renderWorld() {
  if (!canvas || !ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const palette = activePalette;
  const groundTop = Math.floor(h * 0.82);
  const travel = reducedMotion ? 0 : worldProgress;

  drawSky(palette, w, h);
  drawStars(palette, w, h);
  drawCelestial(palette, w, h);
  drawClouds(palette, w, h, travel * 46);
  drawRidge(palette, "far", w, groundTop, groundTop - Math.floor(h * 0.15), travel * 74, 96, 28, 32, 7, true);
  drawRidge(palette, "near", w, groundTop, groundTop - Math.floor(h * 0.08), travel * 126, 74, 22, 28, 31, false);
  drawHills(palette, w, groundTop, travel * 172);
  drawTrees(palette, w, groundTop, travel * 224);
  drawGround(palette, w, h, groundTop, travel * 286);
}

function activeZoneIndexAtScroll(scrollY) {
  const probe = scrollY + window.innerHeight * 0.38;
  let active = 0;
  anchors.forEach((anchor, index) => {
    if (probe >= anchor.top) active = index;
  });
  return active;
}

function setActiveZone(zoneIndex) {
  const zone = zones[zoneIndex];
  if (!zone) return;
  if (hudZone) hudZone.textContent = zone.dataset.zoneName || "Skyrio";
  if (hudLevel) hudLevel.textContent = zone.dataset.level || "LV 1";
  let activeLink = null;
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${zone.id}`;
    link.classList.toggle("active", isActive);
    if (isActive) activeLink = link;
  });
  const nav = document.querySelector(".hud-nav");
  if (nav && activeLink) {
    const targetLeft = activeLink.offsetLeft - nav.clientWidth / 2 + activeLink.clientWidth / 2;
    nav.scrollTo({ left: targetLeft, behavior: reducedMotion ? "auto" : "smooth" });
  }
}

function updateScrollState() {
  scrollTicking = false;
  if (!anchors.length) measureAnchors();

  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  worldProgress = clamp01(scrollY / maxScroll);

  if (xpFill) xpFill.style.transform = `scaleX(${worldProgress})`;
  if (xpPlayer) {
    const left = 1.2 + worldProgress * 97.4;
    xpPlayer.style.left = `${left}%`;
  }

  const state = paletteAtScroll(scrollY);
  activePalette = state.palette;
  setActiveZone(activeZoneIndexAtScroll(scrollY));
  renderWorld();
}

function requestScrollUpdate() {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollState);
  }
}

function refreshMeasurements() {
  measureAnchors();
  resizeCanvas();
  requestScrollUpdate();
}

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", refreshMeasurements);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(refreshMeasurements).catch(() => {});
}
window.addEventListener("load", refreshMeasurements);
refreshMeasurements();

function setupCounters() {
  const counters = [...document.querySelectorAll("[data-count]")];
  if (!counters.length) return;

  const writeFinal = (el) => {
    el.textContent = `${el.dataset.count}${el.dataset.suffix || ""}`;
  };

  if (reducedMotion) {
    counters.forEach(writeFinal);
    return;
  }

  const animate = (el) => {
    const target = Number(el.dataset.count || "0");
    const suffix = el.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();
    const step = (now) => {
      const t = clamp01((now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  counters.forEach((el) => { el.textContent = `0${el.dataset.suffix || ""}`; });
  const pending = new Set(counters);
  let ticking = false;
  const check = () => {
    ticking = false;
    for (const el of [...pending]) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        pending.delete(el);
        animate(el);
      }
    }
    if (!pending.size) window.removeEventListener("scroll", onScroll);
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(check);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  check();
}

function setupSkillMeters() {
  const meters = document.querySelector(".skill-meters");
  if (!meters) return;
  if (reducedMotion) {
    meters.classList.add("in-view");
    return;
  }
  let done = false;
  let ticking = false;
  const check = () => {
    ticking = false;
    if (done) return;
    const rect = meters.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      done = true;
      meters.classList.add("in-view");
      window.removeEventListener("scroll", onScroll);
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(check);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  check();
}

function setupFlyby() {
  const flyby = document.getElementById("flyby");
  if (!flyby || reducedMotion) return;
  let buffer = "";
  window.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (event.key.length !== 1) return;
    buffer = `${buffer}${event.key.toLowerCase()}`.slice(-7);
    if (buffer === "terbang") {
      flyby.classList.remove("run");
      void flyby.offsetWidth;
      flyby.classList.add("run");
      buffer = "";
    }
  });
}

setupCounters();
setupSkillMeters();
setupFlyby();
