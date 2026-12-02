// Sets the festive background's time of day from the clock in New York
// (US Eastern). Morning is brighter, night is dimmer. Checks every minute.
// Testing: add ?sky=dawn, ?sky=day, ?sky=dusk or ?sky=night to the address.
(() => {
  const root = document.documentElement;
  const PHASES = ["dawn", "day", "dusk", "night"];
  const forced = new URLSearchParams(location.search).get("sky");

  function easternHour() {
    try {
      return Number(new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        hour: "numeric",
        hourCycle: "h23",
      }).format(new Date()));
    } catch {
      return new Date().getHours();
    }
  }

  function phase() {
    if (PHASES.includes(forced)) return forced;
    const h = easternHour();
    if (h >= 6 && h < 9) return "dawn";   // 6 to 9 AM: sunrise
    if (h >= 9 && h < 16) return "day";   // 9 AM to 4 PM: bright
    if (h >= 16 && h < 19) return "dusk"; // 4 to 7 PM: sunset
    return "night";                       // 7 PM to 6 AM: moon and stars
  }

  const apply = () => { root.dataset.sky = phase(); };
  apply();
  setInterval(apply, 60 * 1000);
})();
