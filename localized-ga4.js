/* Eternity Events GA4 initialization for localized service pages only.
   Mirrors the existing English service-page stream. No consent defaults are changed. */
(function () {
  "use strict";
  if (document.querySelector('script[src*="gtag/js?id=G-VNYZL2VEH7"]')) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", "G-VNYZL2VEH7");
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=G-VNYZL2VEH7";
  document.head.appendChild(script);
}());
