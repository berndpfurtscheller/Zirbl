/* Zirbl – main.js
   Gemockte Funktionen. Es werden keine Daten gesendet und nichts nachgeladen.
   Einzige gespeicherte Information: die Cookie-Entscheidung im localStorage. */
(function () {
  "use strict";

  // Kennzeichnet, dass JavaScript aktiv ist (blendet .js-only-Elemente ein).
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  /* ------------------------------------------------------------------------
     1. Mobile Navigation
     ------------------------------------------------------------------------ */
  var navToggle = document.querySelector(".nav-toggle");
  if (navToggle) {
    var navList = document.getElementById(navToggle.getAttribute("aria-controls"));

    var setNavOpen = function (open) {
      navToggle.setAttribute("aria-expanded", String(open));
    };

    navToggle.addEventListener("click", function () {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    // Escape schließt das Menü und gibt den Fokus an den Button zurück.
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || navToggle.getAttribute("aria-expanded") !== "true") return;
      if (navList && navList.contains(document.activeElement)) navToggle.focus();
      setNavOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     2. Cookie-Banner (Mock)
     Nicht blockierend; Entscheidung im localStorage; es wird nichts geladen.
     ------------------------------------------------------------------------ */
  var CONSENT_KEY = "zirbl-consent";
  var CHOICE_LABELS = { necessary: "Nur notwendige", all: "Alle akzeptieren" };

  function readConsent() {
    try {
      var raw = window.localStorage.getItem(CONSENT_KEY);
      var data = raw ? JSON.parse(raw) : null;
      return data && CHOICE_LABELS[data.choice] ? data : null;
    } catch (e) {
      return null;
    }
  }

  function writeConsent(choice) {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({
        choice: choice,
        date: new Date().toISOString()
      }));
    } catch (e) {
      // Speicher nicht verfügbar (z. B. privater Modus): Entscheidung gilt nur für diese Seite.
    }
  }

  function applyConsent(choice) {
    if (choice === "all") {
      console.info("Demo: Analyse wäre jetzt aktiv");
    }
  }

  // Bannerinhalt – die einzige Stelle, an der der Text C1 eingefügt wird.
  var BANNER_HTML =
    '<h2 class="cookie-banner__title" id="cookie-banner-title" tabindex="-1">Cookie-Einstellungen</h2>' +
    '<!-- REF C1 -->' +
    '<p class="placeholder">Text folgt (C1)</p>' +
    '<p class="cookie-banner__state" hidden></p>' +
    '<div class="cookie-banner__actions">' +
      '<button type="button" class="button" data-consent="necessary">Nur notwendige</button>' +
      '<button type="button" class="button" data-consent="all">Alle akzeptieren</button>' +
    '</div>' +
    '<p class="cookie-banner__link"><a href="datenschutz.html">Datenschutzerklärung</a></p>';

  var banner = document.createElement("section");
  banner.className = "cookie-banner";
  banner.id = "cookie-banner";
  banner.setAttribute("aria-labelledby", "cookie-banner-title");
  banner.hidden = true;
  banner.innerHTML = BANNER_HTML;

  // Im DOM direkt nach dem Skip-Link: per Tastatur früh erreichbar, optisch unten.
  var skipLink = document.querySelector(".skip-link");
  if (skipLink) skipLink.insertAdjacentElement("afterend", banner);
  else document.body.insertBefore(banner, document.body.firstChild);

  var bannerState = banner.querySelector(".cookie-banner__state");
  var returnFocusTo = null;

  // Platz unter dem Inhalt freihalten, damit das Banner nichts dauerhaft verdeckt.
  function updateBannerSpace() {
    var height = banner.hidden ? 0 : Math.ceil(banner.getBoundingClientRect().height) + 16;
    document.documentElement.style.setProperty("--cookie-banner-space", height + "px");
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(updateBannerSpace).observe(banner);
  }
  window.addEventListener("resize", updateBannerSpace);

  function openBanner(moveFocus) {
    var consent = readConsent();
    if (consent) {
      bannerState.textContent = "Aktuelle Auswahl: " + CHOICE_LABELS[consent.choice] + ".";
      bannerState.hidden = false;
    } else {
      bannerState.hidden = true;
    }
    banner.hidden = false;
    updateBannerSpace();
    if (moveFocus) banner.querySelector(".cookie-banner__title").focus();
  }

  function closeBanner() {
    var hadFocus = banner.contains(document.activeElement);
    banner.hidden = true;
    updateBannerSpace();
    if (hadFocus) {
      var target = returnFocusTo || document.getElementById("main");
      if (target) target.focus();
    }
    returnFocusTo = null;
  }

  banner.addEventListener("click", function (event) {
    var button = event.target.closest("[data-consent]");
    if (!button) return;
    var choice = button.getAttribute("data-consent");
    writeConsent(choice);
    applyConsent(choice);
    closeBanner();
  });

  // Escape schließt das Banner, wenn bereits eine Entscheidung vorliegt.
  banner.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && readConsent()) closeBanner();
  });

  // Fokus nicht verdeckt (WCAG 2.4.11): fokussierte Elemente über das Banner scrollen.
  document.addEventListener("focusin", function (event) {
    if (banner.hidden || banner.contains(event.target)) return;
    var rect = event.target.getBoundingClientRect();
    var limit = window.innerHeight - banner.getBoundingClientRect().height - 16;
    if (rect.bottom > limit) window.scrollBy(0, rect.bottom - limit);
  });

  document.querySelectorAll("[data-cookie-settings]").forEach(function (button) {
    button.setAttribute("aria-controls", "cookie-banner");
    button.addEventListener("click", function () {
      returnFocusTo = button;
      openBanner(true);
    });
  });

  var existing = readConsent();
  if (existing) applyConsent(existing.choice);
  else openBanner(false);
})();
