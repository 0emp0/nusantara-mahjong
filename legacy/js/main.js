import { SUITS, ALL_TILES } from "./tiles.js";

// Edit before launch: where order requests are sent.
const CONFIG = {
  orderEmail: "hello@example.com",
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/* ---------- nav ---------- */
const nav = $("[data-nav]");
const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 24);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- hero fan ---------- */
const fan = $("[data-fan]");
const joker = $(".fan-joker", fan);

function deal() {
  requestAnimationFrame(() => {
    fan.classList.add("is-dealt");
    setTimeout(() => fan.classList.add("is-settled"), reduceMotion ? 0 : 1700);
  });
}

if (joker.complete) deal();
else {
  joker.addEventListener("load", deal, { once: true });
  joker.addEventListener("error", deal, { once: true });
  setTimeout(deal, 1200); // never leave the hero empty on a slow connection
}

if (finePointer && !reduceMotion) {
  const stage = $("[data-hero-stage]").closest(".hero");
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const tick = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    fan.style.setProperty("--rx", `${cy.toFixed(2)}deg`);
    fan.style.setProperty("--ry", `${cx.toFixed(2)}deg`);
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02 ? requestAnimationFrame(tick) : 0;
  };
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 14;
    ty = -((e.clientY - r.top) / r.height - 0.5) * 9;
    if (!raf) raf = requestAnimationFrame(tick);
  });
  stage.addEventListener("pointerleave", () => {
    tx = ty = 0;
    if (!raf) raf = requestAnimationFrame(tick);
  });
}

/* ---------- tile element ---------- */
function tileImg(tile, { lazy = true } = {}) {
  const img = new Image(tile.w, tile.h);
  img.src = tile.src;
  img.alt = tile.note ? `${tile.name}: ${tile.note}` : tile.name;
  if (lazy) img.loading = "lazy";
  img.decoding = "async";
  return img;
}

const indexOf = (tile) => ALL_TILES.findIndex((t) => t.src === tile.src);

/* ---------- suits ---------- */
const tabsEl = $("[data-suit-tabs]");
const tilesEl = $("[data-suit-tiles]");
const copy = {
  han: $("[data-suit-han]"),
  classic: $("[data-suit-classic]"),
  name: $("[data-suit-name]"),
  title: $("[data-suit-title]"),
  story: $("[data-suit-story]"),
};
const copyBox = $(".suit-copy");

SUITS.forEach((suit, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "suit-tab";
  b.setAttribute("role", "tab");
  b.id = `tab-${suit.id}`;
  b.setAttribute("aria-controls", "suit-panel");
  b.innerHTML = `<span class="han" aria-hidden="true">${suit.han}</span>${suit.name}`;
  b.addEventListener("click", () => showSuit(i));
  tabsEl.append(b);
});
tilesEl.id = "suit-panel";

tabsEl.addEventListener("keydown", (e) => {
  const tabs = $$(".suit-tab", tabsEl);
  const cur = tabs.indexOf(document.activeElement);
  if (cur < 0) return;
  let next = null;
  if (e.key === "ArrowRight") next = (cur + 1) % tabs.length;
  if (e.key === "ArrowLeft") next = (cur - 1 + tabs.length) % tabs.length;
  if (e.key === "Home") next = 0;
  if (e.key === "End") next = tabs.length - 1;
  if (next === null) return;
  e.preventDefault();
  tabs[next].focus();
  showSuit(next);
});

let currentSuit = -1;
function showSuit(i, { animate = true } = {}) {
  if (i === currentSuit) return;
  currentSuit = i;
  const suit = SUITS[i];

  $$(".suit-tab", tabsEl).forEach((t, k) => {
    t.setAttribute("aria-selected", String(k === i));
    t.tabIndex = k === i ? 0 : -1;
  });
  const active = $$(".suit-tab", tabsEl)[i];
  if (active && tabsEl.scrollWidth > tabsEl.clientWidth) {
    tabsEl.scrollTo({ left: active.offsetLeft - 22, behavior: reduceMotion ? "auto" : "smooth" });
  }
  tilesEl.setAttribute("aria-labelledby", `tab-${suit.id}`);

  copy.han.textContent = suit.han;
  copy.classic.textContent = suit.classic;
  copy.name.textContent = suit.name;
  const same = suit.classic === suit.name; // the Joker keeps its name
  copy.classic.hidden = same;
  copy.classic.nextElementSibling.hidden = same;
  copy.title.textContent = suit.title;
  copy.story.textContent = suit.story;

  tilesEl.style.setProperty("--cols", suit.cols);
  tilesEl.style.setProperty("--tw", `${suit.tileWidth}px`);
  // equal heights across the row: a tile a few px narrower than its siblings
  // gets a proportionally narrower width instead of standing taller
  const aspects = suit.tiles.map((x) => x.w / x.h).sort((a, b) => a - b);
  const refAspect = aspects[Math.floor(aspects.length / 2)];
  tilesEl.replaceChildren(
    ...suit.tiles.map((tile) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile-btn";
      b.setAttribute("aria-label", `Look closer: ${tile.name}`);
      const img = tileImg(tile);
      img.style.width = `${Math.min(100, ((tile.w / tile.h) / refAspect) * 100).toFixed(2)}%`;
      b.append(img);
      if (suit.id !== "angklung") {
        const cap = document.createElement("span");
        cap.className = "tile-cap";
        cap.textContent = tile.note;
        cap.setAttribute("aria-hidden", "true");
        b.append(cap);
      }
      b.addEventListener("click", () => openLightbox(indexOf(tile), b));
      return b;
    })
  );

  if (animate && !reduceMotion) {
    copyBox.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: EASE });
    [...tilesEl.children].forEach((el, k) =>
      el.animate(
        [
          { opacity: 0, transform: "translateY(34px) rotate(-5deg) scale(0.94)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 650, delay: 60 + k * 45, easing: "cubic-bezier(0.18, 0.9, 0.24, 1.06)", fill: "backwards" }
      )
    );
  }
}
showSuit(0, { animate: false });

/* ---------- full set wall ---------- */
const wall = $("[data-wall]");
SUITS.forEach((suit) => {
  const g = document.createElement("div");
  g.className = "wall-group" + (suit.tiles.length >= 8 ? " is-wide" : "");
  g.innerHTML = `<p class="wall-label"><span class="han" aria-hidden="true">${suit.han}</span><strong>${suit.name}</strong>${suit.classic}</p>`;
  const row = document.createElement("div");
  row.className = "wall-tiles";
  suit.tiles.forEach((tile) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "wall-tile";
    b.setAttribute("aria-label", `Look closer: ${tile.name}`);
    b.append(tileImg(tile));
    b.addEventListener("click", () => openLightbox(indexOf(tile), b));
    row.append(b);
  });
  g.append(row);
  wall.append(g);
});

/* ---------- flip (shared by the back section and the lightbox) ---------- */
function makeFlip(btn, { drag = false, start = 0 } = {}) {
  const inner = $(".flip-inner", btn);
  let angle = start;
  const set = (deg, { snap = true } = {}) => {
    angle = deg;
    inner.style.setProperty("--flip", `${deg}deg`);
    if (snap) btn.setAttribute("aria-pressed", String(Math.round(deg / 180) % 2 !== 0));
  };
  const api = {
    toggle: () => set(angle + 180),
    reset: () => {
      inner.style.transition = "none";
      set(0);
      inner.offsetWidth; // apply without animating
      inner.style.transition = "";
    },
  };

  let dragged = false;
  btn.addEventListener("click", () => {
    if (dragged) { dragged = false; return; }
    api.toggle();
  });

  if (drag) {
    // the face is an <img>; without this the browser starts a native image drag
    // and cancels the pointer mid-gesture
    btn.addEventListener("dragstart", (e) => e.preventDefault());
    let startX = 0, startAngle = 0, active = false;
    btn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      active = true;
      dragged = false;
      startX = e.clientX;
      startAngle = angle;
    });
    btn.addEventListener("pointermove", (e) => {
      if (!active) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 6) {
        dragged = true;
        btn.classList.add("is-dragging");
        btn.setPointerCapture(e.pointerId);
      }
      if (dragged) set(startAngle + dx * 0.7, { snap: false });
    });
    const end = () => {
      if (!active) return;
      active = false;
      btn.classList.remove("is-dragging");
      if (dragged) set(Math.round(angle / 180) * 180);
    };
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
  }
  return api;
}

makeFlip($("[data-flip]"), { drag: true, start: 180 });

/* ---------- lightbox ---------- */
const lb = $("[data-lightbox]");
const lbFlipBtn = $("[data-lb-flip]");
const lbFlip = makeFlip(lbFlipBtn);
const lbImg = $("[data-lb-img]");
let lbIndex = 0;
let lbReturn = null;

function renderLightbox() {
  const tile = ALL_TILES[lbIndex];
  lbFlip.reset();
  lbFlipBtn.style.setProperty("--ar", (tile.w / tile.h).toFixed(4));
  lbFlipBtn.style.setProperty("--nh", `${tile.h}px`); // never upscale past native pixels
  lbImg.width = tile.w;
  lbImg.height = tile.h;
  lbImg.src = tile.src;
  lbImg.alt = `${tile.name} tile, face up`;
  $("[data-lb-suit]").innerHTML = `<span class="han" aria-hidden="true">${tile.suit.han}</span>${tile.suit.name} · in place of ${tile.suit.classic}`;
  $("[data-lb-name]").textContent = tile.name;
  $("[data-lb-note]").textContent = tile.note;
  $("[data-lb-count]").textContent = `Tile ${lbIndex + 1} of ${ALL_TILES.length}. Tap the tile to see its back.`;
}

function openLightbox(i, from) {
  lbIndex = i;
  lbReturn = from || null;
  renderLightbox();
  lb.showModal();
}

const step = (d) => {
  lbIndex = (lbIndex + d + ALL_TILES.length) % ALL_TILES.length;
  renderLightbox();
};

$("[data-lb-prev]").addEventListener("click", () => step(-1));
$("[data-lb-next]").addEventListener("click", () => step(1));
$("[data-lb-close]").addEventListener("click", () => lb.close());
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
lb.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
});
lb.addEventListener("close", () => lbReturn?.focus({ preventScroll: true }));

let touchX = null;
lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  touchX = null;
});

/* ---------- artwork → tile compare ---------- */
const compare = $("[data-compare]");
$("[data-compare-range]").addEventListener("input", (e) => {
  compare.style.setProperty("--pos", `${e.target.value}%`);
});

/* ---------- name tile ---------- */
const nameTile = $("[data-name-tile]");
const nameMain = $("[data-name-main]");
const nameSub = $("[data-name-sub]");
const nameFace = $(".name-face", nameTile);
const nameInput = $("[data-name-input]");
const subInput = $("[data-sub-input]");

function fitName() {
  nameMain.textContent = nameInput.value.trim() || "Nama";
  nameSub.textContent = subInput.value.trim();
  const max = nameFace.clientWidth * 0.26;
  nameMain.style.setProperty("--fs", `${max}px`);
  const w = nameMain.scrollWidth;
  const avail = nameFace.clientWidth;
  if (w > avail) nameMain.style.setProperty("--fs", `${Math.max(14, (max * avail) / w)}px`);
}

nameInput.addEventListener("input", fitName);
subInput.addEventListener("input", fitName);
$$('input[name="ink"]').forEach((r) =>
  r.addEventListener("change", () => nameTile.style.setProperty("--ink-color", r.value))
);
new ResizeObserver(fitName).observe(nameFace);
document.fonts?.ready.then(fitName);

/* ---------- order form ---------- */
const form = $("[data-order-form]");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const set = data.get("set") || "Nusantara set";
  const body = [
    `Set: ${set}`,
    `Name: ${data.get("name")}`,
    `Contact: ${data.get("contact")}`,
    `Ship to: ${data.get("city") || "-"}`,
    "",
    data.get("message") || "",
  ].join("\n");
  location.href = `mailto:${CONFIG.orderEmail}?subject=${encodeURIComponent(`Order request: ${set}`)}&body=${encodeURIComponent(body)}`;
  $("[data-form-note]").textContent = `Your email app should open now. If it doesn't, write to ${CONFIG.orderEmail}.`;
});

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add("is-in");
      io.unobserve(en.target);
    }
  }),
  { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
);
$$(".reveal").forEach((el) => io.observe(el));

$("[data-year]").textContent = new Date().getFullYear();
