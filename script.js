/* Zirbl – Skripte: Cookie-Banner, Kauf und Kontaktformular sind nur gemockt.
   Es werden keine Daten an einen Server gesendet. */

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

// Kauf (gemockt)
const buyNotice = document.getElementById("buy-notice");
document.querySelectorAll("[data-buy]").forEach((btn) =>
  btn.addEventListener("click", () => {
    buyNotice.textContent = `Demo: Der Kauf von „${btn.dataset.buy}“ wurde simuliert. Es wurde nichts bezahlt.`;
  })
);

// Kontaktformular (gemockt) mit zugänglichen Fehlermeldungen
const form = document.getElementById("contact-form");
if (form) {
  form.noValidate = true;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstInvalid = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const error = document.getElementById(field.id + "-error");
      let msg = "";
      if (field.validity.valueMissing) msg = "Bitte füllen Sie dieses Feld aus.";
      else if (field.validity.typeMismatch) msg = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
      error.textContent = msg;
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msg && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) return firstInvalid.focus();
    form.hidden = true;
    const success = document.getElementById("contact-success");
    success.hidden = false;
    success.focus();
  });
}
