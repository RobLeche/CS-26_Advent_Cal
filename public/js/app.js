// Advent calendar: loads doors from /api/doors, renders them, and handles
// opening, the countdown, the product window, sharing and progress.
(() => {
  const STORAGE_KEY = "advent2026-opened";
  const WRAPS = ["#a8324a", "#1f5b4a", "#2b4a8f", "#4b3a7a", "#8a6a2a", "#5b7398", "#7a2f5c", "#2f6b6b"];
  const LIGHT_COLORS = ["#ffd56b", "#ff6b7d", "#6bd6a4", "#7ab8ff", "#fff3d6", "#c59bff"];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  const grid = $("grid");
  const modal = $("modal");
  let data = null;
  let skew = 0;
  let current = null;
  let refreshing = false;
  let toastTimer;

  const now = () => Date.now() + skew;

  // ---------- Remember which doors this visitor has opened ----------
  const opened = (() => {
    try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []); }
    catch { return new Set(); }
  })();
  const saveOpened = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...opened])); } catch {}
  };

  // ---------- Decorations ----------
  (function buildLights() {
    const strand = document.querySelector(".lights");
    const count = Math.max(10, Math.round(window.innerWidth / 44));
    for (let i = 0; i < count; i++) {
      const b = document.createElement("span");
      b.style.setProperty("--c", LIGHT_COLORS[i % LIGHT_COLORS.length]);
      b.style.setProperty("--delay", `${(i % 7) * 0.33}s`);
      strand.appendChild(b);
    }
  })();

  function giftIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("aria-hidden", "true");
    const parts = [
      ["rect", { x: 8, y: 26, width: 48, height: 32, rx: 4, fill: "#a8324a" }],
      ["rect", { x: 4, y: 18, width: 56, height: 12, rx: 3, fill: "#c23e58" }],
      ["rect", { x: 28, y: 18, width: 8, height: 40, fill: "#e0bf63" }],
      ["path", { d: "M32 18c-6-10-18-8-14-1 2 3 8 2 14 1zm0 0c6-10 18-8 14-1-2 3-8 2-14 1z", fill: "#e0bf63" }],
    ];
    for (const [tag, attrs] of parts) {
      const el = document.createElementNS(ns, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      svg.appendChild(el);
    }
    return svg;
  }

  function productImage(door) {
    if (!door.image) return giftIcon();
    const img = document.createElement("img");
    img.src = door.image;
    img.alt = door.title || `Day ${door.day} product`;
    img.loading = "lazy";
    img.addEventListener("error", () => img.replaceWith(giftIcon()), { once: true });
    return img;
  }

  // ---------- Time helpers ----------
  function parts(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }
  function humanWait(ms) {
    const p = parts(ms);
    if (p.d > 0) return `${p.d}d ${p.h}h`;
    if (p.h > 0) return `${p.h}h ${p.m}m`;
    if (p.m > 0) return `${p.m}m ${p.s}s`;
    return `${p.s}s`;
  }
  function shortDate(ms) {
    return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });
  }

  // ---------- Loading ----------
  async function load() {
    if (refreshing) return;
    refreshing = true;
    try {
      const page = new URLSearchParams(location.search);
      const api = new URLSearchParams();
      if (page.get("preview")) {
        api.set("preview", page.get("preview"));
        api.set("key", page.get("key") || "");
      }
      const res = await fetch("/api/doors" + (api.toString() ? "?" + api : ""), { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
      skew = data.now - Date.now();
      render();
    } catch (err) {
      if (!data) {
        grid.replaceChildren(Object.assign(document.createElement("p"), {
          className: "error",
          textContent: "We couldn't load the calendar just now. Please refresh the page.",
        }));
      }
    } finally {
      refreshing = false;
    }
  }

  // ---------- Rendering ----------
  function stateOf(door) {
    if (!door.unlocked) return "locked";
    return opened.has(door.day) ? "opened" : "ready";
  }

  function render() {
    $("store-name").textContent = data.storeName || "us";
    if (data.signupUrl) {
      $("signup-link").href = data.signupUrl;
      $("signup").hidden = false;
    }

    const unlocked = data.doors.filter((d) => d.unlocked);
    const today = unlocked.length && data.nextUnlock !== null ? unlocked[unlocked.length - 1].day : null;

    const frag = document.createDocumentFragment();
    for (const door of data.doors) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "door";
      btn.id = `day-${door.day}`;
      btn.dataset.day = door.day;
      btn.dataset.state = stateOf(door);
      btn.style.setProperty("--wrap", WRAPS[(door.day - 1) % WRAPS.length]);
      if (door.day === data.totalDays) btn.classList.add("finale");
      if (door.day === today) btn.classList.add("is-today");

      const inside = document.createElement("span");
      inside.className = "door-inside";
      if (door.unlocked) {
        inside.appendChild(productImage(door));
        const peek = document.createElement("span");
        peek.className = "peek";
        peek.textContent = door.title;
        inside.appendChild(peek);
      }

      const front = document.createElement("span");
      front.className = "door-front";
      const num = document.createElement("span");
      num.className = "door-num";
      num.textContent = door.day;
      const tag = document.createElement("span");
      tag.className = "door-tag";
      tag.textContent = door.unlocked ? "Open me!" : shortDate(door.unlockAt);
      front.append(num, tag);

      btn.append(inside, front);
      btn.setAttribute("aria-label", door.unlocked
        ? `Day ${door.day}: ${door.title}${opened.has(door.day) ? "" : " (new, open me)"}`
        : `Day ${door.day}: locked, opens ${shortDate(door.unlockAt)}`);
      frag.appendChild(btn);
    }
    grid.replaceChildren(frag);

    updateProgress();
    updateBanner();
    tick();
  }

  function updateProgress() {
    const unlocked = data.doors.filter((d) => d.unlocked);
    const box = $("progress");
    if (!unlocked.length) { box.hidden = true; return; }
    const seen = unlocked.filter((d) => opened.has(d.day)).length;
    box.hidden = false;
    $("progress-text").textContent = seen === unlocked.length
      ? `You've opened all ${unlocked.length} door${unlocked.length > 1 ? "s" : ""} so far ✦`
      : `You've opened ${seen} of ${unlocked.length} door${unlocked.length > 1 ? "s" : ""} so far`;
    $("progress-fill").style.width = `${(seen / unlocked.length) * 100}%`;
  }

  function updateBanner() {
    const banner = $("banner");
    if (data.nextUnlock === null) {
      banner.textContent = `All ${data.totalDays} doors are open! Thank you for celebrating with us, and happy holidays.`;
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  // ---------- Countdown ----------
  function tick() {
    if (!data) return;
    const label = $("countdown-label");
    if (data.nextUnlock === null) {
      $("countdown").hidden = true;
      return;
    }
    $("countdown").hidden = false;
    const remaining = data.nextUnlock - now();
    if (remaining <= 0) {
      load();
      return;
    }
    const next = data.doors.find((d) => !d.unlocked);
    label.textContent = next && next.day === 1 ? "The first door opens in" : `Door ${next ? next.day : ""} opens in`;
    const p = parts(remaining);
    $("cd-d").textContent = p.d;
    $("cd-h").textContent = String(p.h).padStart(2, "0");
    $("cd-m").textContent = String(p.m).padStart(2, "0");
    $("cd-s").textContent = String(p.s).padStart(2, "0");
  }
  setInterval(tick, 1000);

  // ---------- Interactions ----------
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".door");
    if (!btn || !data) return;
    const door = data.doors.find((d) => d.day === Number(btn.dataset.day));
    if (!door) return;

    if (!door.unlocked) {
      btn.classList.remove("wiggle");
      void btn.offsetWidth;
      btn.classList.add("wiggle");
      btn.addEventListener("animationend", () => btn.classList.remove("wiggle"), { once: true });
      toast(`Door ${door.day} opens in ${humanWait(door.unlockAt - now())}. No peeking! ✦`);
      return;
    }

    if (!opened.has(door.day)) {
      opened.add(door.day);
      saveOpened();
      btn.dataset.state = "opened";
      btn.setAttribute("aria-label", `Day ${door.day}: ${door.title}`);
      sparkle(btn);
      updateProgress();
      setTimeout(() => openModal(door), reducedMotion ? 0 : 700);
    } else {
      openModal(door);
    }
  });

  function openModal(door) {
    current = door;
    $("modal-media").replaceChildren(productImage(door));
    $("modal-day").textContent = `Day ${door.day} of ${data.totalDays}`;
    $("modal-title").textContent = door.title;
    $("modal-blurb").textContent = door.blurb || "";
    $("modal-price").textContent = door.price || "";
    $("modal-shop").href = door.url;
    if (history.replaceState) history.replaceState(null, "", `${location.search}#day-${door.day}`);
    if (typeof modal.showModal === "function") modal.showModal();
    else window.open(door.url, "_blank", "noopener");
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener("close", () => {
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (current) {
      const btn = $(`day-${current.day}`);
      if (btn) btn.focus({ preventScroll: true });
    }
  });

  $("modal-share").addEventListener("click", async () => {
    if (!current) return;
    const url = `${location.origin}${location.pathname}#day-${current.day}`;
    const text = `Day ${current.day} of the holiday advent calendar: ${current.title}`;
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text, url }); } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied. Share the cheer!");
    } catch {
      toast(url);
    }
  });

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
  }

  function sparkle(el) {
    if (reducedMotion) return;
    const layer = $("sparkles");
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const colors = ["#e0bf63", "#fff3d6", "#ffffff", "#f3d98d"];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("span");
      s.className = "sparkle";
      const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
      const dist = 50 + Math.random() * 70;
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      s.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      s.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      s.style.setProperty("--c", colors[i % colors.length]);
      layer.appendChild(s);
      setTimeout(() => s.remove(), 950);
    }
  }

  // Refresh when someone comes back to a tab left open overnight.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) load();
  });

  // ---------- Start ----------
  load().then(() => {
    const m = location.hash.match(/^#day-(\d+)$/);
    if (!m || !data) return;
    const door = data.doors.find((d) => d.day === Number(m[1]));
    if (!door || !door.unlocked) return;
    if (!opened.has(door.day)) {
      opened.add(door.day);
      saveOpened();
      const btn = $(`day-${door.day}`);
      if (btn) btn.dataset.state = "opened";
      updateProgress();
    }
    openModal(door);
  });
})();
