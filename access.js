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
    <form class="access-card">
      <h1>Сайтқа кіру</h1>
      <label for="sitePassword">Құпиясөз</label>
      <input type="password" id="sitePassword" required autocomplete="current-password">
      <button type="submit" class="send-btn">Кіру</button>
      <p class="access-error" role="status" aria-live="polite"></p>
    </form>`;
  document.body.prepend(gate);
  const form = gate.querySelector("form");
  const input = gate.querySelector("input");
  const error = gate.querySelector(".access-error");
  const button = gate.querySelector("button");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    button.disabled = true;
    try {
      if (!window.crypto || !window.crypto.subtle) {
        error.textContent = "Сайтты HTTPS арқылы ашыңыз.";
        return;
      }
      const bytes = new TextEncoder().encode(input.value);
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      const actual = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
      if (actual !== expected) {
        error.textContent = "Құпиясөз қате.";
        input.select();
        return;
      }
      try { sessionStorage.setItem(key, expected); } catch (_) {}
      gate.remove();
      document.body.classList.remove("access-locked");
    } catch (_) {
      error.textContent = "Қайталап көріңіз.";
    } finally {
      button.disabled = false;
    }
  });
})();
