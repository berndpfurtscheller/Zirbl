/* Zirbl – Skripte: Cookie-Banner, Kauf und Kontaktformular sind nur gemockt. */

// Cookie-Banner: speichert die Auswahl nur im localStorage
const banner = document.getElementById("cookie-banner");

function getConsent() {
  try { return localStorage.getItem("zirbl-cookies"); } catch { return null; }
}

function setConsent(value) {
  try { localStorage.setItem("zirbl-cookies", value); } catch { /* privates Fenster */ }
  banner.hidden = true;
}

if (banner) {
  banner.hidden = getConsent() !== null;
  banner.querySelectorAll("[data-consent]").forEach((btn) =>
    btn.addEventListener("click", () => setConsent(btn.dataset.consent))
  );
  document.querySelectorAll("[data-open-cookies]").forEach((btn) =>
    btn.addEventListener("click", () => {
      banner.hidden = false;
      banner.querySelector("button").focus();
    })
  );
}