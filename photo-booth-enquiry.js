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
    const href = base + (details.length ? encodeURIComponent("\n" + details.join("\n")) : "");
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
        guests: guests.validity.valid ? guests.value : ""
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
      }
    } catch (_) { /* All fields remain optional. */ }
    draft();
  }
  fields.addEventListener("input", draft);
  fields.addEventListener("change", draft);
  links.forEach(link => link.addEventListener("click", event => {
    draft();
    if (((day.value || day.validity.badInput) && !day.reportValidity()) || !guests.reportValidity()) {
      event.preventDefault();
      event.stopPropagation();
    }
  }));
  window.addEventListener("pageshow", restore);
  restore();
}());
