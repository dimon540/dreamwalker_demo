/* DREAMWALKER — hidden developer panel
   Convenience lock for private testing. This is NOT server-side authentication:
   the browser receives this script, so a technical user can inspect or bypass it.
*/
(() => {
  "use strict";

  const STORAGE_KEY = "dw_dev_panel_password_v1";
  const SALT_KEY = "dw_dev_panel_salt_v1";
  let root = null;

  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])
  );

  async function digest(value, salt) {
    if (!window.crypto || !crypto.subtle) throw new Error("Secure password hashing is unavailable in this browser.");
    const bytes = new TextEncoder().encode(salt + ":" + value);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash)).map(byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function randomSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes).map(byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function requestAccess() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const first = window.prompt("ПЕРВЫЙ ЗАПУСК РЕЖИМА РАЗРАБОТЧИКА\nПридумай пароль для этой учётной записи браузера:");
      if (first === null) return false;
      if (first.trim().length < 6) {
        window.alert("Пароль должен содержать не менее 6 символов.");
        return false;
      }
      const second = window.prompt("Повтори пароль:");
      if (second !== first) {
        window.alert("Пароли не совпали. Попробуй ещё раз.");
        return false;
      }
      const salt = randomSalt();
      localStorage.setItem(SALT_KEY, salt);
      localStorage.setItem(STORAGE_KEY, await digest(first, salt));
      return true;
    }
    const entered = window.prompt("ВВЕДИ ПАРОЛЬ РАЗРАБОТЧИКА:");
    if (entered === null) return false;
    const salt = localStorage.getItem(SALT_KEY) || "";
    const candidate = await digest(entered, salt);
    if (candidate !== stored) {
      window.alert("Неверный пароль.");
      return false;
    }
    return true;
  }

  function sceneNames() {
    return Object.keys(scenes || {}).filter(name => scenes[name] && Array.isArray(scenes[name].steps));
  }

  function snapshotText() {
    const data = {
      currentScene: typeof currentSceneName !== "undefined" ? currentSceneName : null,
      currentStep: typeof currentStep !== "undefined" ? currentStep + 1 : null,
      player: typeof player !== "undefined" ? {
        name: player?.name,
        traits: player?.traits || {},
        characterStats: player?.characterStats || {},
        statHistory: player?.statHistory || []
      } : null,
      relationships: typeof window.getRelationshipSnapshot === "function" ? window.getRelationshipSnapshot() : null
    };
    return JSON.stringify(data, null, 2);
  }

  function addStyles() {
    if (document.getElementById("dw-dev-panel-styles")) return;
    const style = document.createElement("style");
    style.id = "dw-dev-panel-styles";
    style.textContent = `
      #dw-dev-panel{position:fixed;inset:0;z-index:99999;background:rgba(5,7,18,.78);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Arial,sans-serif;color:#f4f2ff}
      #dw-dev-panel *{box-sizing:border-box}
      #dw-dev-panel .dw-dev-card{width:min(920px,100%);max-height:min(88vh,900px);overflow:auto;background:#15182b;border:1px solid rgba(196,177,255,.24);border-radius:20px;box-shadow:0 24px 90px #0009;padding:22px}
      #dw-dev-panel .dw-dev-head{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #ffffff20;padding-bottom:16px;margin-bottom:18px}
      #dw-dev-panel h2{font-size:20px;letter-spacing:.12em;margin:0}
      #dw-dev-panel .dw-dev-sub{color:#aaa7c5;font-size:12px;margin-top:6px}
      #dw-dev-panel button,#dw-dev-panel select,#dw-dev-panel input{font:inherit;border-radius:10px;border:1px solid #ffffff28;background:#20243d;color:#fff;padding:10px 12px}
      #dw-dev-panel button{cursor:pointer}
      #dw-dev-panel button:hover{background:#34395c}
      #dw-dev-panel .dw-dev-primary{background:#8b72d9;border-color:#a995ed;color:white;font-weight:700}
      #dw-dev-panel .dw-dev-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
      #dw-dev-panel label{display:block;color:#c5c1dc;font-size:12px;margin-bottom:7px}
      #dw-dev-panel select,#dw-dev-panel input{width:100%}
      #dw-dev-panel .dw-dev-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
      #dw-dev-panel .dw-dev-section{margin-top:20px}
      #dw-dev-panel .dw-dev-section h3{font-size:13px;letter-spacing:.12em;color:#c7b9ff;text-transform:uppercase}
      #dw-dev-panel pre{white-space:pre-wrap;overflow:auto;max-height:260px;background:#0c0f1d;border:1px solid #ffffff18;border-radius:12px;padding:14px;color:#d7d3ec;font-size:11px;line-height:1.5}
      #dw-dev-panel .dw-dev-close{font-size:20px;line-height:1;padding:8px 12px}
      @media(max-width:620px){#dw-dev-panel{padding:8px}#dw-dev-panel .dw-dev-card{padding:15px;border-radius:15px}#dw-dev-panel .dw-dev-grid{grid-template-columns:1fr}#dw-dev-panel h2{font-size:16px}}
    `;
    document.head.appendChild(style);
  }

  function closePanel() {
    if (root) root.remove();
    root = null;
  }

  function renderPanel() {
    addStyles();
    const names = sceneNames();
    const selected = typeof currentSceneName !== "undefined" && names.includes(currentSceneName) ? currentSceneName : names[0];
    root = document.createElement("div");
    root.id = "dw-dev-panel";
    root.innerHTML = `
      <section class="dw-dev-card" role="dialog" aria-modal="true" aria-label="Панель розробника">
        <header class="dw-dev-head">
          <div><h2>✦ DREAMWALKER · DEV MODE</h2><div class="dw-dev-sub">Локальне тестування сцен і стану гри</div></div>
          <button class="dw-dev-close" type="button" data-action="close" aria-label="Закрити">×</button>
        </header>
        <div class="dw-dev-grid">
          <div><label for="dw-dev-scene">Сцена</label><select id="dw-dev-scene">${names.map(name => `<option value="${escapeHtml(name)}" ${name === selected ? "selected" : ""}>${escapeHtml(name)} · ${(scenes[name].steps || []).length} кроків</option>`).join("")}</select></div>
          <div><label for="dw-dev-step">Крок (починаючи з 1)</label><input id="dw-dev-step" type="number" min="1" value="${typeof currentStep !== "undefined" ? currentStep + 1 : 1}"></div>
        </div>
        <div class="dw-dev-actions">
          <button class="dw-dev-primary" type="button" data-action="jump">Перейти до сцени / кроку</button>
          <button type="button" data-action="start">Начать сцену сначала</button>
          <button type="button" data-action="refresh">Обновить данные</button>
        </div>
        <div class="dw-dev-section"><h3>Состояние игры</h3><pre id="dw-dev-state">${escapeHtml(snapshotText())}</pre></div>
        <div class="dw-dev-actions"><button type="button" data-action="copy">Скопировать состояние</button><button type="button" data-action="lock">Сменить пароль</button><button type="button" data-action="close">Закрыть панель</button></div>
      </section>`;
    document.body.appendChild(root);

    root.addEventListener("click", async event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const action = button.dataset.action;
      if (action === "close") return closePanel();
      if (action === "refresh") {
        const state = root.querySelector("#dw-dev-state");
        if (state) state.textContent = snapshotText();
      }
      if (action === "jump" || action === "start") {
        const sceneName = root.querySelector("#dw-dev-scene").value;
        const scene = scenes[sceneName];
        if (!scene) return window.alert("Сцена не найдена.");
        startScene(sceneName);
        if (action === "jump") {
          const requested = Number(root.querySelector("#dw-dev-step").value) || 1;
          currentStep = Math.max(0, Math.min(scene.steps.length - 1, requested - 1));
          showStep();
        }
        // Close the overlay after navigation so the selected scene is visible.
        closePanel();
      }
      if (action === "copy") {
        try {
          await navigator.clipboard.writeText(snapshotText());
          button.textContent = "Скопировано";
        } catch (_) {
          window.alert("Не удалось скопировать. Выдели текст состояния вручную.");
        }
      }
      if (action === "lock") {
        if (!window.confirm("Сбросить локальный пароль? При следующем входе можно будет задать новый.")) return;
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(SALT_KEY);
        closePanel();
        window.alert("Пароль сброшен для этого браузера.");
      }
    });
  }

  async function openPanel() {
    if (root) return closePanel();
    try {
      if (await requestAccess()) renderPanel();
    } catch (error) {
      console.error("DREAMWALKER developer panel:", error);
      window.alert("Не удалось проверить пароль в этом браузере. Открой игру через HTTPS и попробуй снова.");
    }
  }

  document.addEventListener("keydown", event => {
    if (event.ctrlKey && event.shiftKey && event.code === "KeyD") {
      event.preventDefault();
      openPanel();
    }
    if (event.key === "Escape" && root) closePanel();
  });
})();
