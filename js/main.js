// TODO: set to the deployed Google Apps Script web app URL (see CLAUDE.md, phase 4).
const RSVP_ENDPOINT = "";

// TODO: replace with the real ceremony time once known.
const WEDDING_DATE = new Date("2027-05-29T00:00:00+02:00");

const LANGS = ["en", "cs"];
const englishText = new Map();
let lang = "en";

const t = (key, ...args) => {
  const message = MESSAGES[lang][key];
  return typeof message === "function" ? message(...args) : message;
};

// Language: ?lang= in the URL, then the last choice, then the browser's language.
function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(fromUrl)) return fromUrl;
  try {
    const saved = localStorage.getItem("lang");
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage unavailable */ }
  return navigator.language.toLowerCase().startsWith("cs") ? "cs" : "en";
}

function setLang(next) {
  lang = next;
  document.documentElement.lang = next;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (!englishText.has(el)) englishText.set(el, el.innerHTML);
    el.innerHTML = next === "cs" ? PAGE_CS[el.dataset.i18n] ?? englishText.get(el) : englishText.get(el);
  });
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === next));
  try { localStorage.setItem("lang", next); } catch { /* storage unavailable */ }
  setStatus("");
  renderCountdown();
}

function renderCountdown() {
  const el = document.getElementById("countdown");
  const days = Math.ceil((WEDDING_DATE - new Date()) / 86400000);
  if (days > 1) el.textContent = t("countdown", days);
  else if (days === 1) el.textContent = t("tomorrow");
  else if (days === 0) el.textContent = t("today");
  else el.textContent = "";
}

// Each invite gets a personal link like ?code=K7M2; the backend keeps one reply per code.
function readInviteCode() {
  const code = new URLSearchParams(location.search).get("code");
  if (code) document.getElementById("rsvp-code").value = code.trim().toUpperCase();
}

function setStatus(text, kind) {
  const el = document.getElementById("rsvp-status");
  el.textContent = text;
  el.className = "form__status" + (kind ? ` form__status--${kind}` : "");
}

async function submitRsvp(event) {
  event.preventDefault();
  const form = event.target;

  if (!form.checkValidity()) return setStatus(t("missingFields"), "error");
  if (!form.code.value) return setStatus(t("missingCode"), "error");
  if (!RSVP_ENDPOINT) return setStatus(t("notConnected"), "error");

  const button = form.querySelector("button");
  button.disabled = true;
  setStatus(t("sending"));

  try {
    // Apps Script web apps don't handle CORS preflight, so send a simple text/plain request.
    const response = await fetch(RSVP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (result.ok) {
      setStatus(t(result.updated ? "updated" : "saved"), "ok");
      const code = form.code.value;
      form.reset();
      form.code.value = code;
    } else if (result.error === "unknown_code") {
      setStatus(t("unknownCode"), "error");
    } else if (result.error === "too_many_guests") {
      setStatus(t("tooManyGuests", result.seats), "error");
    } else {
      setStatus(t("failed"), "error");
    }
  } catch {
    setStatus(t("offline"), "error");
  } finally {
    button.disabled = false;
  }
}

// ?theme=<name> previews a theme from css/themes.css; the default is data-theme in index.html.
function setupThemes() {
  const root = document.documentElement;
  const picker = document.getElementById("theme-picker");
  const requested = new URLSearchParams(location.search).get("theme");
  if (requested) root.dataset.theme = requested;

  if (location.hostname.endsWith("hadasovi.cz")) return;
  picker.hidden = false;
  const sync = () => picker.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pick === root.dataset.theme));
  picker.addEventListener("click", (event) => {
    const name = event.target.dataset.pick;
    if (!name) return;
    root.dataset.theme = name;
    const url = new URL(location.href);
    url.searchParams.set("theme", name);
    try { history.replaceState(null, "", url); } catch { /* file:// in some browsers */ }
    sync();
  });
  sync();
}

setupThemes();
readInviteCode();
setLang(initialLang());
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
document.getElementById("rsvp-form").addEventListener("submit", submitRsvp);
