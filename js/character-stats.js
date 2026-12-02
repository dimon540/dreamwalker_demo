/* DREAMWALKER — visible character traits and choice history */
(function () {
  "use strict";

  const STORAGE_VERSION = 1;
  const definitions = [
    { key:"confidence", label:"Упевненість", en:"Confidence", group:"core", description:"Наскільки героїня довіряє собі та готова бути помітною.", icon:"✧" },
    { key:"ambition", label:"Амбітність", en:"Ambition", group:"core", description:"Прагнення досягати більшого й перевіряти власні межі.", icon:"↗" },
    { key:"sociability", label:"Відкритість", en:"Openness", group:"core", description:"Готовність зближуватися з людьми та будувати зв'язки.", icon:"◇" },
    { key:"creativity", label:"Творчість", en:"Creativity", group:"core", description:"Потреба шукати власний погляд і незвичні рішення.", icon:"✦" },
    { key:"determination", label:"Рішучість", en:"Determination", group:"core", description:"Здатність триматися обраного шляху, навіть коли складно.", icon:"⌁" },
    { key:"sensitivity", label:"Чутливість", en:"Sensitivity", group:"core", description:"Увага до настроїв, деталей і почуттів інших.", icon:"♡" },
    { key:"recognition", label:"Потреба у визнанні", en:"Need for recognition", group:"story", description:"Наскільки важливо, щоб талант і зусилля героїні помічали.", icon:"☆" },
    { key:"selfDiscovery", label:"Пошук себе", en:"Self-discovery", group:"story", description:"Прагнення зрозуміти власні бажання та знайти своє місце.", icon:"⌖" },
    { key:"uncertainty", label:"Невпевненість", en:"Uncertainty", group:"story", description:"Сумніви, які можуть супроводжувати важливі рішення.", icon:"⋯" },
    { key:"caution", label:"Обережність", en:"Caution", group:"story", description:"Схильність спершу оцінити ризики й лише потім діяти.", icon:"◌" }
  ];
  const aliases = {
    confidence:"confidence", ambition:"ambition", sociability:"sociability",
    creativity:"creativity", determination:"determination", sensitivity:"sensitivity",
    recognition:"recognition", selfDiscovery:"selfDiscovery", uncertainty:"uncertainty", caution:"caution"
  };
  const language = () => typeof settings !== "undefined" && settings.language === "en";
  const copy = {
    uk: {
      back:"← До меню", kicker:"DREAMWALKER · ВНУТРІШНІЙ СВІТ", title:"Риси твоєї героїні",
      lead:"Вона змінюється не за один великий вчинок, а через десятки маленьких рішень.",
      core:"ОСНОВА ОСОБИСТОСТІ", story:"РИСИ, ЩО ВІДКРИВАЄ ІСТОРІЯ",
      history:"Історія змін", empty:"Поки що жодна риса не змінилася через сюжетні рішення. Продовжуй історію — і тут з'являться перші записи.",
      choice:"Вибір", point:"бал", points:"бали", sourceQuiz:"Початковий портрет", noHistory:"Початкові риси сформувалися під час короткого знайомства з героїнею.",
      gameBack:"Повернутися до історії", profile:"Поточний портрет", value:"Зараз", growth:"Зміни через сюжет",
      initial:"Початковий характер", event:"Сюжетний вибір"
    },
    en: {
      back:"← Main menu", kicker:"DREAMWALKER · INNER WORLD", title:"Your heroine's traits",
      lead:"She is shaped not by one grand gesture, but by dozens of small decisions.",
      core:"PERSONALITY FOUNDATIONS", story:"TRAITS REVEALED BY THE STORY",
      history:"History of changes", empty:"No story choice has changed these traits yet. Keep going — the first entries will appear here.",
      choice:"Choice", point:"point", points:"points", sourceQuiz:"Initial portrait", noHistory:"Your heroine's first traits were shaped during the opening personality quiz.",
      gameBack:"Return to story", profile:"Current portrait", value:"Now", growth:"Story changes",
      initial:"Starting personality", event:"Story choice"
    }
  };
  const t = key => (language() ? copy.en : copy.uk)[key] || key;

  function ensure() {
    if (!player || typeof player !== "object") return;
    if (player.characterStats && typeof player.characterStats === "object") return;
    const base = player.personality && typeof player.personality === "object" ? player.personality : {};
    const old = player.traits && typeof player.traits === "object" ? player.traits : {};
    const stats = {};
    definitions.forEach(item => {
      const fromBase = Number(base[item.key]) || 0;
      const fromOld = Number(old[item.key]) || 0;
      stats[item.key] = Math.max(0, fromBase, fromOld);
    });
    player.characterStats = stats;
    if (!Array.isArray(player.statHistory)) player.statHistory = [];
    player.characterStatsVersion = STORAGE_VERSION;
  }

  window.initializeCharacterStats = function (scores) {
    if (!player || typeof player !== "object") return;
    player.characterStats = {};
    definitions.forEach(item => { player.characterStats[item.key] = Math.max(0, Number(scores?.[item.key]) || 0); });
    player.statHistory = [];
    player.characterStatsVersion = STORAGE_VERSION;
  };

  window.recordCharacterStat = function (rawKey, delta, context) {
    ensure();
    const key = aliases[rawKey];
    if (!key || !player?.characterStats) return;
    const amount = Number(delta) || 1;
    player.characterStats[key] = Math.max(0, (Number(player.characterStats[key]) || 0) + amount);
    if (!Array.isArray(player.statHistory)) player.statHistory = [];
    const info = context || {};
    player.statHistory.unshift({
      id: Date.now() + "-" + Math.random().toString(36).slice(2,7),
      key, delta: amount, choice: String(info.choiceLabel || ""),
      scene: String(info.sceneTitle || info.sceneName || "DREAMWALKER"),
      date: Date.now()
    });
    player.statHistory = player.statHistory.slice(0, 80);
  };

  window.openCharacterStats = function (fromGame) {
    ensure();
    window.__dwStatsReturnToGame = !!fromGame;
    render();
  };

  window.openCharacterStatsFromGame = function () {
    window.__dwStatsReturnToGame = true;
    if (typeof togglePause === "function") togglePause(false);
    render();
  };

  window.closeCharacterStats = function () {
    const fromGame = !!window.__dwStatsReturnToGame;
    window.__dwStatsReturnToGame = false;
    const overlay = document.getElementById("dw-character-stats");
    if (overlay) overlay.remove();
    if (fromGame && typeof currentScene !== "undefined" && currentScene) {
      if (typeof showStep === "function") showStep();
    } else if (typeof showMenu === "function") showMenu();
  };

  function render() {
    ensure();
    const stats = player?.characterStats || {};
    const history = Array.isArray(player?.statHistory) ? player.statHistory : [];
    const max = Math.max(1, ...definitions.map(item => Number(stats[item.key]) || 0));
    const card = item => {
      const value = Number(stats[item.key]) || 0;
      const width = value ? Math.max(5, value / max * 100) : 0;
      const label = language() ? item.en : item.label;
      const amountLabel = value + " " + (value === 1 ? t("point") : t("points"));
      return '<article class="dw-trait-card ' + (value ? "has-value" : "is-quiet") + '">' +
        '<div class="dw-trait-card-top"><span class="dw-trait-icon">' + item.icon + '</span><span class="dw-trait-value">' + value + '</span></div>' +
        '<h3>' + label + '</h3><p>' + (language() ? ({
          confidence:"How readily she trusts herself and lets herself be seen.",
          ambition:"Her drive to achieve more and test her limits.",
          sociability:"Her willingness to connect with people and build bonds.",
          creativity:"Her need to find an original perspective and new solutions.",
          determination:"Her ability to stay on course when things get difficult.",
          sensitivity:"Her awareness of moods, details and other people's feelings.",
          recognition:"How much it matters that her talent and effort are noticed.",
          selfDiscovery:"Her desire to understand what she wants and where she belongs.",
          uncertainty:"The doubts that may accompany important decisions.",
          caution:"Her tendency to weigh the risks before taking action."
        })[item.key] : item.description) + '</p><div class="dw-trait-meter"><span style="width:' + width + '%"></span></div><small>' + amountLabel + '</small></article>';
    };
    const core = definitions.filter(item => item.group === "core").map(card).join("");
    const story = definitions.filter(item => item.group === "story").map(card).join("");
    const rows = history.map((entry, index) => {
      const item = definitions.find(def => def.key === entry.key);
      const label = item ? (language() ? item.en : item.label) : entry.key;
      const date = entry.date ? new Date(entry.date).toLocaleDateString(language() ? "en-US" : "uk-UA", {day:"2-digit",month:"short",year:"numeric"}) : "";
      const choiceText = language() && typeof window.dwTranslate === "function" ? window.dwTranslate(entry.choice || "—") : (entry.choice || "—");
      const sceneText = language() && typeof window.dwTranslate === "function" ? window.dwTranslate(entry.scene || "DREAMWALKER") : (entry.scene || "DREAMWALKER");
      return '<article class="dw-stat-history-row"><span class="dw-stat-history-number">' + String(history.length-index).padStart(2,"0") + '</span><div class="dw-stat-history-copy"><b>' + t("choice") + ': ' + escape(choiceText) + '</b><small>' + escape(sceneText) + (date ? " · " + date : "") + '</small></div><span class="dw-stat-history-change">+' + (Number(entry.delta) || 1) + '</span><span class="dw-stat-history-trait">' + label + '</span></article>';
    }).join("");
    const html = '<main class="dw-character-stats-page"><header class="dw-character-stats-header"><button onclick="closeCharacterStats()">' + t("back") + '</button><span>✦ DREAMWALKER</span></header>' +
      '<section class="dw-character-stats-content"><p class="dw-stats-kicker">' + t("kicker") + '</p><h1>' + t("title") + '</h1><p class="dw-stats-lead">' + t("lead") + '</p>' +
      '<div class="dw-stats-summary"><div><span>' + t("profile") + '</span><b>' + escape(player?.name || "Єва") + '</b></div><div><span>' + t("growth") + '</span><b>' + history.length + '</b></div><div><span>' + t("initial") + '</span><b>' + (player?.personalityCompleted ? "✦" : "—") + '</b></div></div>' +
      '<div class="dw-stats-section-head"><span>' + t("core") + '</span><i></i></div><div class="dw-traits-grid">' + core + '</div>' +
      '<div class="dw-stats-section-head"><span>' + t("story") + '</span><i></i></div><div class="dw-traits-grid dw-traits-story">' + story + '</div>' +
      '<div class="dw-stats-history-head"><div><p class="dw-stats-kicker">' + t("kicker") + '</p><h2>' + t("history") + '</h2></div><span>' + history.length + ' / 80</span></div>' +
      (rows ? '<div class="dw-stat-history-list">' + rows + '</div>' : '<div class="dw-stat-history-empty"><span>✧</span><p>' + t("empty") + '</p><small>' + t("noHistory") + '</small></div>') +
      '<button class="dw-stats-return" onclick="closeCharacterStats()">' + (window.__dwStatsReturnToGame ? t("gameBack") : t("back")) + ' <span>→</span></button></section></main>';
    let old = document.getElementById("dw-character-stats");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "dw-character-stats";
    el.className = "dw-character-stats-overlay";
    el.innerHTML = html;
    document.body.appendChild(el);
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
})();
