// Gentle background snowfall. Skipped for visitors who prefer reduced motion.
(() => {
  const canvas = document.getElementById("snow");
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, flakes = [], running = true;

  const make = (anywhere) => {
    const r = Math.random() * 2.2 + 0.6;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -6,
      r,
      vy: r * 0.32 + 0.22,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.004 + Math.random() * 0.01,
      o: 0.35 + Math.random() * 0.5,
    };
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(Math.min(150, (w * h) / 9000));
    while (flakes.length < target) flakes.push(make(true));
    if (flakes.length > target) flakes.length = target;
  };

  const tick = () => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.sway += f.swaySpeed;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.35;
      if (f.y > h + 6) Object.assign(f, make(false));
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.o})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(tick);
  });
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(tick);
})();
