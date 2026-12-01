// Returns the advent calendar doors. Only doors whose unlock time has passed
// (12:01 AM US Eastern on their day) include product details, so nobody can
// peek at future products by reading the page source.

const config = require("../../data/products.json");

// Exact moment (UTC milliseconds) that a given day's door unlocks.
// December is always Eastern Standard Time (UTC-5), set by utcOffsetHours.
function unlockTime(day) {
  const [y, m, d] = config.startDate.split("-").map(Number);
  const [hh, mm] = config.unlockTime.split(":").map(Number);
  return Date.UTC(y, m - 1, d + (day - 1), hh - config.utcOffsetHours, mm);
}

// Adds tracking tags so Shopify analytics shows sales from the calendar.
function withUtm(url, day) {
  try {
    const u = new URL(url);
    u.searchParams.set("utm_source", "advent");
    u.searchParams.set("utm_medium", "calendar");
    u.searchParams.set("utm_campaign", config.campaign || "advent");
    u.searchParams.set("utm_content", "day" + day);
    return u.toString();
  } catch {
    return url;
  }
}

// Testing only: ?preview=2026-12-10 (or 2026-12-02T00:01) &key=<PREVIEW_KEY>
// pretends it is that Eastern date/time. Ignored unless the key matches.
function previewTime(q) {
  const key = process.env.PREVIEW_KEY;
  if (!key || !q.preview || q.key !== key) return null;
  let s = String(q.preview).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T12:00";
  if (/T\d{2}:\d{2}$/.test(s)) s += ":00";
  const offset = config.utcOffsetHours;
  const sign = offset <= 0 ? "-" : "+";
  const t = Date.parse(s + sign + String(Math.abs(offset)).padStart(2, "0") + ":00");
  return Number.isNaN(t) ? null : t;
}

exports.handler = async (event) => {
  const preview = previewTime((event && event.queryStringParameters) || {});
  const now = preview !== null ? preview : Date.now();

  const doors = [...config.products]
    .sort((a, b) => a.day - b.day)
    .map((p) => {
      const unlockAt = unlockTime(p.day);
      if (now < unlockAt) return { day: p.day, unlocked: false, unlockAt };
      return {
        day: p.day,
        unlocked: true,
        unlockAt,
        title: p.title,
        blurb: p.blurb,
        price: p.price,
        image: p.image,
        url: withUtm(p.shopifyUrl, p.day),
      };
    });

  const next = doors.find((d) => !d.unlocked);

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify({
      now,
      preview: preview !== null,
      storeName: config.storeName,
      signupUrl: config.signupUrl || "",
      totalDays: doors.length,
      startsAt: unlockTime(1),
      nextUnlock: next ? next.unlockAt : null,
      doors,
    }),
  };
};
