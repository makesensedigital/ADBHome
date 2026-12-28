// Measurement — Handbook §26.
//
// Loaded by the three documents right after config.js, deferred. It does two things and nothing
// else: it loads the tag container named in config.js, and it gives the page one way to say that
// something happened.
//
// THIRD PARTIES ENTER THROUGH ONE POINT, the container. Google Analytics 4 and Microsoft Clarity
// have no snippet anywhere in this repository; both are dispatched from it, by a team that does
// not read this file (config.analytics, debt D10, debt D11).
//
// A CONTAINER IS NOT A MEASUREMENT. Everything below DELIVERS to the data layer. Whether a tag on
// the other side records it is decided in the container, and nothing here can see that. The two
// events this site emits are declared in config.analytics.events — the contract, written first.
//
// NOTICE-ONLY: config.consent.mode is "notice-only", so there is no banner and no stored choice
// to consult before loading. The day that changes, the gate between a choice and the container
// belongs here, and it needs a receiver this architecture does not have (config.consent).

(function () {
  var config = window.SITE_CONFIG;
  window.dataLayer = window.dataLayer || [];

  // ---------------------------------------------------------------- the container
  var containerId = config ? String(config.tagContainerId || "").trim() : "";

  if (!containerId) {
    // Never silent: a site publishing without measurement cannot recover the history it did not
    // record. check-config fails the gate on the same condition; this is what a browser sees.
    console.error(
      "analytics: config.js did not load or tagContainerId is empty. The site is publishing " +
        "without measurement, and that history cannot be reconstructed backwards (Handbook §26).",
    );
  } else if (!document.querySelector('script[data-tag-container="' + containerId + '"]')) {
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.setAttribute("data-tag-container", containerId);
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(containerId);
    document.head.appendChild(s);
  }

  // ---------------------------------------------------------------- the API
  var base = function () {
    return { page_location: window.location.href, page_title: document.title };
  };
  var merge = function (a, b, c) {
    var out = {};
    [a, b, c].forEach(function (o) {
      if (!o) return;
      Object.keys(o).forEach(function (k) {
        out[k] = o[k];
      });
    });
    return out;
  };

  // An OUTCOME this site actually observed. Nothing on this site produces one today: there is no
  // form and no receiver, so every conversion completes somewhere else.
  window.trackEvent = function trackEvent(name, params) {
    if (!name) return;
    window.dataLayer.push(merge({ event: name, outcome_confirmed: true }, base(), params));
  };

  // A DEPARTURE. The visitor left towards something this site cannot see — the quoter, or a
  // messaging app — so the name says so and `outcome_confirmed` stays false. The suffix is forced
  // here rather than trusted to the caller: an intent recorded under an outcome's name inflates
  // the headline number by a margin nobody can estimate, and the history cannot be recomputed.
  window.trackIntent = function trackIntent(name, params) {
    if (!name) return;
    var safe = /_intent$/.test(name) ? name : name + "_intent";
    // `office` is pushed on every intent, undefined when there is none. The container remembers a
    // key until something overwrites it, so without this a click made after choosing an office would
    // be recorded against that office.
    window.dataLayer.push(merge({ event: safe, outcome_confirmed: false, office: undefined }, base(), params));
  };

  // ---------------------------------------------------------------- declarative collection
  // The markup declares what a control is (`data-analytics-event`, `data-analytics-label`); this
  // is the only listener. site.js adds those attributes to every control it wires, so a control
  // cannot be wired to a destination and forgotten by measurement.
  var clean = function (v) {
    return String(v || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80);
  };

  document.addEventListener("click", function (event) {
    var el = event.target && event.target.closest ? event.target.closest("[data-analytics-event]") : null;
    if (!el) return;

    var params = {
      event_category: el.getAttribute("data-analytics-category") || "engagement",
      event_label: el.getAttribute("data-analytics-label") || el.id || "",
      link_text: clean(el.textContent),
    };
    var name = el.getAttribute("data-analytics-event");

    if (el.hasAttribute("data-analytics-intent")) window.trackIntent(name, params);
    else window.trackEvent(name, params);
  });
})();
