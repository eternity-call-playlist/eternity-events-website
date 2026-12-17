/* Only send a quote on explicit, valid submission. No customer identity in links, analytics or storage. */
(function () {
  "use strict";
  const byId = id => document.getElementById(id);
  const form = byId("quote-form");
  if (!form || !window.fetch || !window.AbortController) return;
  const endpoint = "https://api.hsforms.com/submissions/v3/integration/submit/246352683/8c907483-9f7b-44b2-8a91-7d73eef3928c";
  const fullName = byId("customer-name");
  const phone = byId("mobile");
  const area = byId("area");
  const city = byId("other-city");
  const day = byId("day");
  const guests = byId("guests");
  const service = byId("quote-service");
  const submit = byId("send-quote");
  const backup = byId("quote-backup");
  const feedback = byId("quote-status");
  const consent = byId("consent");
  const dateInIndia = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  let pending = false;
  let complete = false;

  function setLocation() {
    const other = area.value === "another location";
    byId("other-city-row").hidden = !other;
    city.disabled = !other;
    city.required = other;
    if (!other) city.setCustomValidity("");
  }

  function normalizedNumber() {
    return phone.value.trim().replace(/[\s()-]/g, "").replace(/^(?:\+?91|0)(?=[6-9]\d{9}$)/, "");
  }
  function validate() {
    day.min = dateInIndia();
    setLocation();
    phone.setCustomValidity(/^[6-9]\d{9}$/.test(normalizedNumber()) ? "" : "Enter a 10-digit Indian mobile number.");
    for (const field of [fullName, city, service]) {
      if (!field || field.disabled) continue;
      field.setCustomValidity(field.value.trim() ? "" : "Please fill in this field.");
    }
  }
  function status(state, message) {
    feedback.dataset.state = state;
    feedback.textContent = message;
    if (state !== "sending") feedback.focus({preventScroll:true});
    feedback.scrollIntoView({block:"nearest"});
  }
  function requestBody(test) {
    const origin = new URLSearchParams(location.search);
    const paid = ["gclid","gbraid","wbraid"].some(key => Boolean(origin.get(key))) ||
      (origin.get("utm_source") === "google" && ["cpc","ppc","paidsearch"].includes(origin.get("utm_medium")));
    const source = test ? "TEST - Website Quote (ignore, no follow-up)" :
      (paid ? "Website quote (Google Ads link)" : "Website quote");
    const data = {
      firstname: fullName.value.trim(),
      phone: "+91" + normalizedNumber(),
      event_date: String(Date.parse(day.value + "T00:00:00Z")),
      event_city: city.disabled ? area.value : city.value.trim(),
      required_service: form.dataset.service || service.value.trim(),
      message: source + (guests.value ? "\nGuests: " + guests.valueAsNumber : "")
    };
    return {
      fields: Object.entries(data).map(([name,value]) => ({objectTypeId:"0-1",name,value})),
      context: {pageName: document.title, pageUri: location.origin + location.pathname},
      legalConsentOptions: {consent: {
        consentToProcess: consent.checked, text: byId("consent-text").textContent
      }}
    };
  }
  function initialise() {
    day.min = dateInIndia();
    setLocation();
    if (!complete && !pending) submit.disabled = false;
    if (byId("quote") && ["#quote","#get-free-quote"].includes(location.hash)) byId("quote").open = true;
  }
  window.addEventListener("pageshow", initialise);
  window.addEventListener("hashchange", initialise);
  area.addEventListener("change", setLocation);
  area.addEventListener("input", setLocation);
  form.addEventListener("input", e => {
    if (e.target.setCustomValidity) e.target.setCustomValidity("");
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (pending || complete || byId("q-extra").value) return;
    validate();
    if (!form.reportValidity()) return;
    const test = /^TEST\s*[-–—]\s*Website Quote$/i.test(fullName.value.trim());
    const body = requestBody(test);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 16000);
    const controls = Array.from(form.elements).filter(input => !input.disabled);
    pending = true;
    backup.hidden = true;
    form.setAttribute("aria-busy","true");
    controls.forEach(input => { input.disabled = true; });
    status("sending","Sending your request…");
    let accepted = false;
    let rejected = false;
    try {
      const response = await fetch(endpoint, {
        method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
        headers: {"Content-Type":"application/json"}, signal: controller.signal,
        body: JSON.stringify(body)
      });
      rejected = response.status >= 400 && response.status < 500;
      if (response.status === 200) {
        const reply = await response.json();
        accepted = reply && !reply.errors?.length && reply.status !== "error" &&
          (typeof reply.inlineMessage === "string" || typeof reply.redirectUri === "string");
      }
    } catch (_) {
      // A connection loss can leave delivery uncertain. Never send an automatic retry.
    } finally {
      clearTimeout(timeout);
      form.removeAttribute("aria-busy");
      pending = false;
    }
    if (!accepted) {
      controls.forEach(input => { input.disabled = false; });
      backup.hidden = false;
      status("error",rejected ? "We couldn't accept your request. Check the details or use the HubSpot form below." :
        "We couldn't confirm delivery. Please call or WhatsApp us to check before trying again.");
      return;
    }
    complete = true;
    form.reset();
    setLocation();
    area.dispatchEvent(new Event("change",{bubbles:true}));
    submit.textContent = "Request sent";
    status("success", "Thank you! We received your quote request. Our team will contact you about availability and pricing.");
    if (!test && typeof window.gtag === "function") {
      window.gtag("event","generate_lead",{method:"website_quote",service_id:form.dataset.code});
    }
  });
  backup.hidden = true;
  initialise();
}());
