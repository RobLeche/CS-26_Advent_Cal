// Flying reindeer: every 20-30 seconds the team swoops across the sky,
// tilting into the curve, bobbing in a galloping rhythm, and leaving a
// trail of glittering stardust. Skipped for visitors who prefer reduced motion.
(() => {
  const img = document.querySelector(".reindeer");
  const scene = document.querySelector(".scene");
  if (!img || !scene || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const DUST = ["#f6d77a", "#fff1bf", "#d28ee8", "#fff4fc"];
  const FLIGHT_MS = 8000;
  let flying = false;

  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) * 0.35 + t * 0.65;

  function dust(x, y) {
    const d = document.createElement("span");
    d.className = "stardust";
    const size = 2 + Math.random() * 4;
    d.style.width = d.style.height = `${size}px`;
    d.style.left = `${x + (Math.random() - 0.5) * 18}px`;
    d.style.top = `${y + (Math.random() - 0.5) * 14}px`;
    d.style.background = DUST[(Math.random() * DUST.length) | 0];
    d.style.setProperty("--fall", `${18 + Math.random() * 36}px`);
    d.style.setProperty("--drift", `${-10 - Math.random() * 24}px`);
    d.style.animationDuration = `${900 + Math.random() * 900}ms`;
    scene.appendChild(d);
    setTimeout(() => d.remove(), 1900);
  }

  function fly() {
    if (flying || document.hidden) return schedule();
    flying = true;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = img.getBoundingClientRect().width || 320;
    const h = w * 0.56;
    const startX = -w - 20;
    const endX = vw + 40;
    const baseY = vh * (0.1 + Math.random() * 0.1);
    const swoop = vh * (0.05 + Math.random() * 0.04);
    const climb = vh * 0.08;
    let start = null;
    let lastDust = 0;
    let prev = null;

    img.style.opacity = "1";

    const step = (now) => {
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / FLIGHT_MS);
      const p = ease(t);
      const x = startX + (endX - startX) * p;
      // Dip down then climb away, with a quick galloping bob on top
      const y = baseY + swoop * Math.sin(Math.PI * 2 * p) - climb * p + Math.sin(now / 70) * 4;
      let angle = 0;
      if (prev) {
        const dx = x - prev.x;
        const dy = y - prev.y;
        angle = Math.max(-10, Math.min(10, (Math.atan2(dy, dx) * 180) / Math.PI));
      }
      const stretch = 1 + Math.sin(now / 70) * 0.025;
      img.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${stretch}, ${2 - stretch})`;
      prev = { x, y };

      // Stardust falls from behind the last pair of reindeer
      if (now - lastDust > 22) {
        lastDust = now;
        dust(x + w * 0.06, y + h * 0.72);
        if (Math.random() < 0.5) dust(x + w * 0.18, y + h * 0.78);
      }

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        img.style.opacity = "0";
        flying = false;
        schedule();
      }
    };
    requestAnimationFrame(step);
  }

  function schedule(delay) {
    setTimeout(fly, delay ?? 20000 + Math.random() * 10000);
  }

  schedule(3000);
})();
