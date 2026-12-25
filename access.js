// Бұл — браузерлік құпиясөз тосқауылы; серверлік қорғаныс емес.
(() => {
  "use strict";
  const key = "math-ubt-access-v1";
  const expected = "1411483b26c2bd13d733f5c2cec5b4a5af139cf12d11c277f201069f7666f3a0";
  try {
    if (localStorage.getItem("theme") === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    if (sessionStorage.getItem(key) === expected) {
      document.body.classList.remove("access-locked");
      return;
    }
  } catch (_) { /* Storage can be disabled. */ }

  const gate = document.createElement("main");
  gate.id = "accessGate";
  gate.innerHTML = `
    <form class="access-card" novalidate>
      <h1>Сайтқа кіру</h1>
      <label for="sitePassword">Құпиясөз</label>
      <div class="password-field">
        <input type="password" id="sitePassword" required autocomplete="current-password" autocapitalize="none" spellcheck="false" aria-describedby="accessError">
        <button type="button" class="password-toggle" aria-label="Құпиясөзді көрсету" title="Құпиясөзді көрсету" aria-pressed="false" aria-controls="sitePassword">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/>
            <circle cx="12" cy="12" r="3"/>
            <path class="eye-slash" d="M3 3l18 18"/>
          </svg>
        </button>
      </div>
      <p class="access-error" id="accessError" role="alert" hidden></p>
      <button type="submit" class="send-btn">Кіру</button>
    </form>`;
  document.body.prepend(gate);
  const form = gate.querySelector("form");
  const input = gate.querySelector("input");
  const error = gate.querySelector(".access-error");
  const button = gate.querySelector('button[type="submit"]');
  const toggle = gate.querySelector(".password-toggle");
  toggle.addEventListener("click", () => {
    const visible = input.type === "password";
    const start = input.selectionStart, end = input.selectionEnd;
    input.type = visible ? "text" : "password";
    if (start !== null) input.setSelectionRange(start, end);
    const label = visible ? "Құпиясөзді жасыру" : "Құпиясөзді көрсету";
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("title", label);
    toggle.setAttribute("aria-pressed", String(visible));
  });
  function clearError() {
    error.hidden = true;
    error.textContent = "";
    input.removeAttribute("aria-invalid");
  }
  function showError(message, invalid = false) {
    error.textContent = message;
    error.hidden = false;
    if (invalid) {
      input.setAttribute("aria-invalid", "true");
      input.focus();
      requestAnimationFrame(() => {
        if (!error.hidden) error.scrollIntoView({block: "nearest"});
      });
    }
  }
  input.addEventListener("input", clearError);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    clearError();
    if (!input.value) {
      showError("Құпиясөзді енгізіңіз.", true);
      return;
    }
    button.disabled = true;
    try {
      if (!window.crypto || !window.crypto.subtle) {
        showError("Сайтты HTTPS арқылы ашыңыз.");
        return;
      }
      const bytes = new TextEncoder().encode(input.value);
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      const actual = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
      if (actual !== expected) {
        showError("Құпиясөз қате. Қайталап көріңіз.", true);
        return;
      }
      try { sessionStorage.setItem(key, expected); } catch (_) {}
      gate.remove();
      document.body.classList.remove("access-locked");
    } catch (_) {
      showError("Қайталап көріңіз.");
    } finally {
      button.disabled = false;
    }
  });
})();
