/* Eternity Events: anonymous enquiry click events for existing GA4 tracking.
   Use phone_click, whatsapp_click and quote_form_click separately.
   contact_click overlaps phone and WhatsApp. No click confirms a lead or booking.
   Does not transmit phone numbers, WhatsApp message text or customer details. */
(function () {
  "use strict";
  if (window.__eeEnquiryClicksInstalled) return;
  window.__eeEnquiryClicksInstalled = true;
  document.addEventListener("click", function (event) {
    if (event.defaultPrevented) return;
    var target = event.target;
    var anchor = target && target.closest ? target.closest("a[href]") : null;
    if (!anchor) return;
    var href = anchor.getAttribute("href") || "";
    var method = "";
    if (/^https?:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(href)) method = "whatsapp";
    else if (/^tel:/i.test(href)) method = "phone";
    else if (anchor.classList.contains("ee-quote-link") &&
        href.split(/[?#]/, 1)[0] === "https://42o6y3.share-na2.hsforms.com/2jJB0g597RLKKkX1z7vOSjA") {
      method = "quote_form";
    }
    if (!method) return;
    if (typeof window.gtag !== "function") return;
    var id = "";
    var card = anchor.closest(".service-card");
    if (card) {
      var label = card.querySelector(".eyebrow");
      var match = label && label.textContent.match(/EE-\d{3}/i);
      if (match) id = match[0].toUpperCase();
    }
    // Catalogue links include a public EE-### service code in the WhatsApp URL.
    // Extract only that code locally; never send the message, phone number or URL.
    if (!id && method === "whatsapp") {
      var urlMatch = href.match(/EE-\d{3}/i);
      if (!urlMatch) {
        try { urlMatch = decodeURIComponent(href).match(/EE-\d{3}/i); }
        catch (error) { /* Keep the generic label for malformed URLs. */ }
      }
      if (urlMatch) id = urlMatch[0].toUpperCase();
    }
    if (!id) {
      var matchPage = window.location.pathname.match(/-ee-(\d{3})\.html$/i);
      if (matchPage) id = "EE-" + matchPage[1];
    }
    // Only report the CTA, never the draft, form fields or destination URL.
    // Keep the two new events in the existing Analytics stream.
    if (method === "quote_form" || method === "phone") {
      window.gtag("event", method === "phone" ? "phone_click" : "quote_form_click", {
        send_to: "G-VNYZL2VEH7",
        contact_method: method,
        service_id: id || "general",
        page_path: window.location.pathname
      });
      if (method === "quote_form") return;
    }
    window.gtag("event", "contact_click", {
      send_to: "G-VNYZL2VEH7",
      contact_method: method,
      service_id: id || "general",
      page_path: window.location.pathname
    });
    // Match the existing GA4-imported WhatsApp click conversion action.
    // This is a button click, not proof that a WhatsApp message was sent.
    if (method === "whatsapp") {
      window.gtag("event", "whatsapp_click", {
        send_to: "G-VNYZL2VEH7",
        contact_method: "whatsapp",
        service_id: id || "general",
        page_path: window.location.pathname
      });
    }
  }, false);
}());

/* Load the Eternity Events HubSpot tracker on public catalogue pages. */
(function () {
  "use strict";
  if (document.currentScript && document.currentScript.hasAttribute("data-clicks-only")) return;
  if (location.hostname !== "eternity-call-playlist.github.io") return;
  var path = location.pathname;
  if (!/^\/eternity-events-website\/(?:index\.html|about\.html|explore\.html|(?:services|catalogue)\/(?:[\w-]+\.html)?)?$/.test(path)) return;
  if (document.getElementById("hs-script-loader")) return;
  var script = document.createElement("script");
  script.id = "hs-script-loader";
  script.async = true;
  script.defer = true;
  script.src = "https://js-na2.hs-scripts.com/246352683.js";
  document.body.appendChild(script);
})();

/* The Ads number callback is for calls only. Google supplies a forwarding
   number on eligible visits. With no assignment the business link stays put. */
(function () {
  "use strict";
  if (location.hostname !== "eternity-call-playlist.github.io" ||
      !location.pathname.startsWith("/eternity-events-website/") ||
      !document.querySelector("a.ee-quote-link") || typeof window.gtag !== "function" ||
      window.__eeAdsPhone) return;
  window.__eeAdsPhone = true;
  window.gtag("config", "AW-11117254418");
  window.gtag("config", "AW-11117254418/Ub1ZCK-1pc8dEJKuj7Up", {
    phone_conversion_number: "+919666744397",
    phone_conversion_callback: function (formatted, mobile) {
      var dial = String(mobile || "").replace(/[\s().-]/g, "");
      if (!/^\+?\d{10,15}$/.test(dial)) return;
      if (/^91\d{10}$/.test(dial)) dial = "+" + dial;
      document.querySelectorAll('a[href="tel:+919666744397"], a[data-ee-call-forwarded]').forEach(function (a) {
        a.setAttribute("href", "tel:" + dial);
        a.setAttribute("data-ee-call-forwarded", "");
        if (a.classList.contains("call-now")) a.setAttribute("aria-label", "Call Eternity Events");
      });
    }
  });
}());
