/* Keep the call and standard WhatsApp links usable without JavaScript. */
(function () {
  "use strict";
  const fields = document.querySelector(".booth-fields");
  const area = document.getElementById("area");
  const day = document.getElementById("day");
  const guests = document.getElementById("guests");
  const wa = document.getElementById("wa");
  const base = wa.href;
  const links = [wa, ...document.querySelectorAll('a.btn[href^="https://wa.me/919666744397"]')];
  const key = "ee.booth.switch";
  const venue = document.getElementById("ee-venue");
  const time = document.getElementById("ee-time");
  const demo = document.querySelector(".ee-demo");
  const demoBase = demo && demo.href;
  const cities = {
    "hyderabad": "Hyderabad",
    "bengaluru": "Bengaluru (Bangalore)",
    "chennai": "Chennai",
    "goa": "Goa",
    "pune": "Pune",
    "mumbai": "Mumbai",
    "thane": "Thane",
    "navi-mumbai": "Navi Mumbai",
    "vijayawada": "Vijayawada",
    "visakhapatnam": "Visakhapatnam (Vizag)",
    "kerala": "Kerala"
  };
  // Location guide links carry a public city slug only.
  function fromGuide() {
    const slug = location.hash.slice(1).replace(/^city-/, "");
    if (!location.hash.startsWith("#city-") || !Object.prototype.hasOwnProperty.call(cities, slug)) return;
    area.value = cities[slug];
    fields.closest("details").open = true;
  }
  window.addEventListener("hashchange", () => { fromGuide(); draft(); });
  const indianDay = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

  function draft() {
    day.min = indianDay();
    const details = [];
    if (area.value) details.push("Location: " + area.value);
    if (day.value && day.validity.valid) {
      const date = new Date(day.value + "T12:00:00");
      details.push("Date: " + date.toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
      }));
    }
    if (guests.value && guests.validity.valid) details.push("Guests: " + guests.valueAsNumber);
    if (time && time.value) details.push("Start time: " + time.value + " IST");
    if (venue && venue.value.trim()) details.push("Venue or area: " + venue.value.trim());
    const suffix = details.length ? encodeURIComponent("\n" + details.join("\n")) : "";
    const href = base + suffix;
    if (demo) demo.href = demoBase + suffix;
    links.forEach(link => { link.href = href; });
  }

  // Carry the optional details across a booth switch in this tab, off the page URL.
  document.querySelector(".booth-tabs").addEventListener("click", event => {
    const tab = event.target.closest("a");
    if (!tab || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({
        page: tab.pathname, at: Date.now(), area: area.value,
        day: day.validity.valid ? day.value : "",
        guests: guests.validity.valid ? guests.value : "",
        venue: venue ? venue.value : "", time: time ? time.value : ""
      }));
    } catch (_) { /* Private browsing can disable storage. */ }
  });

  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (saved && saved.page === location.pathname && Date.now() - saved.at < 60000) {
        area.value = saved.area;
        day.value = saved.day >= indianDay() ? saved.day : "";
        guests.value = saved.guests;
        if (venue) venue.value = saved.venue || "";
        if (time) time.value = saved.time || "";
        if (area.value || day.value || guests.value || saved.venue || saved.time) fields.closest("details").open = true;
      }
    } catch (_) { /* All fields remain optional. */ }
    draft();
  }
  fields.addEventListener("input", draft);
  fields.addEventListener("change", draft);
  [...links, ...(demo ? [demo] : [])].forEach(link => link.addEventListener("click", event => {
    draft();
    const invalid = [day, guests, time].find(input => input && !input.validity.valid);
    if (invalid) {
      fields.closest("details").open = true;
      invalid.reportValidity();
      event.preventDefault();
      event.stopPropagation();
    }
  }));
  // Do not reset the selected area when returning from WhatsApp.
  window.addEventListener("pageshow", event => { if (event.persisted) draft(); });
  restore();
  if (location.hash.startsWith("#city-")) { fromGuide(); draft(); }
}());
