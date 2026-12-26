// Behaviour — Handbook §26.
//
// EVERY EXTERNAL DESTINATION IS BUILT HERE FROM config.js. The markup carries a key, never a
// number and never a composed message: `data-messaging="hogar"`, `data-quoter="hero"`. That is
// what makes "one configuration module holds every external identifier" true rather than
// aspirational, and scripts/check-config.mjs enforces it. Until 2026-12-24 the same messaging
// number was written by hand in fourteen places on the home page (debt D1, paid).
//
// Loaded deferred, after config.js and analytics.js, by every document. Deferred scripts run in
// order before DOMContentLoaded, so the inline map code in index.html can rely on `ADB_SITE`.
//
// WITHOUT SCRIPTING NOTHING HERE RUNS, and the page is written for that case too: a messaging
// control's served `href` points at the contact block where the number is printed, and a quoter
// control's served `href` is the quoter itself.

(function () {
  // ---------------------------------------------------------------- theme and menu
  // Before the configuration check on purpose: neither needs config.js. A page without the
  // controls (privacy.html, 404.html) skips this.
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var current = root.getAttribute("data-theme");
      if (!current) current = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.setAttribute("data-theme", current === "dark" ? "light" : "dark");
    });
  }

  var menuBtn = document.getElementById("menuBtn");
  var links = document.getElementById("navlinks");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  var config = window.SITE_CONFIG;
  if (!config) {
    console.error("site: config.js did not load — conversion controls keep their fallback destinations.");
    return;
  }

  // ---------------------------------------------------------------- destinations
  var messagingUrl = function (text) {
    return "https://wa.me/" + config.messagingNumber + "?text=" + encodeURIComponent(text || "");
  };

  // The quoter with the campaign tags its own funnel board reads (config.quoter.campaign), plus
  // `utm_content` naming the control. Nothing about the visitor travels in this address.
  var quoterUrl = function (control) {
    var q = config.quoter || {};
    var tags = q.campaign || {};
    var pairs = Object.keys(tags).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(tags[k]);
    });
    if (control) pairs.push("utm_content=" + encodeURIComponent(control));
    return q.url + (pairs.length ? "?" + pairs.join("&") : "");
  };

  // Used by the presence map, whose popups are built at runtime from the office list.
  window.ADB_SITE = {
    messagingUrl: messagingUrl,
    quoterUrl: quoterUrl,
    officeMessagingUrl: function (office) {
      var template = (config.messages && config.messages.oficina) || "";
      return messagingUrl(template.replace("{office}", office));
    },
  };

  // ---------------------------------------------------------------- messaging controls
  // The composed text is the ENTIRE context the business receives, so it comes from the template
  // registered against the control's key — never from the markup, where it would drift away from
  // what the button says. An unknown key is reported and the control keeps its fallback: a link
  // that opens a chat with an empty or a wrong message looks exactly like one that works.
  document.querySelectorAll("[data-messaging]").forEach(function (el) {
    var key = el.getAttribute("data-messaging");
    var text = config.messages && config.messages[key];
    if (!text) {
      console.error('site: no message template registered for data-messaging="' + key + '".');
      return;
    }
    el.setAttribute("href", messagingUrl(text));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
    // A messaging handoff is a departure this site cannot observe, so it is an intent (§26).
    el.setAttribute("data-analytics-event", "messaging");
    el.setAttribute("data-analytics-intent", "");
  });

  // ---------------------------------------------------------------- quoter controls
  // Same tab: the quoter is the next step of the same visit, not a detour to come back from.
  // It is still a departure — what happens there is recorded there — so it is an intent too.
  if (config.quoter && config.quoter.url) {
    document.querySelectorAll("[data-quoter]").forEach(function (el) {
      el.setAttribute("href", quoterUrl(el.getAttribute("data-quoter")));
      el.setAttribute("data-analytics-event", "quote_start");
      el.setAttribute("data-analytics-intent", "");
    });
  }

  // ---------------------------------------------------------------- mailbox
  document.querySelectorAll("[data-mailbox]").forEach(function (el) {
    el.setAttribute("href", "mailto:" + config.contactMailbox);
    if (!el.textContent.trim()) el.textContent = config.contactMailbox;
  });
})();
