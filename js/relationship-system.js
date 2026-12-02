/* DREAMWALKER — relationship system
   Hidden, persistent relationship values shared by friendship, romance, family and rivalry.
   New people can be registered without changing the engine.
*/
(function () {
  "use strict";

  const STORAGE_KEY = "dreamwalkerRelationships";
  const VERSION = 1;
  const defaults = {
    astra: { name: "Астра Лі", en: "Astra Lee", role: "Артистка · орієнтир", enRole: "Artist · an admired figure", kind: "acquaintance", intro: "Поки що ти знаєш її переважно з публічних виступів.", enIntro: "For now, you mostly know her through public performances." },
    rin: { name: "Рін Хара", en: "Rin Hara", role: "Учасниця програми · перша подруга", enRole: "Program participant · first friend", kind: "friend", intro: "Перше знайоме обличчя в новому місті. Ваш зв'язок тільки починається.", enIntro: "The first familiar face in a new city. Your connection is only beginning." },
    noah: { name: "Ноа Кім", en: "Noah Kim", role: "Продюсер · керівник програми", enRole: "Producer · program director", kind: "professional", intro: "Поки що між вами переважає професійна дистанція.", enIntro: "For now, your connection is mostly professional." },
    kai: { name: "Кай Морріс", en: "Kai Morris", role: "Музичний журналіст", enRole: "Music journalist", kind: "acquaintance", intro: "Ви познайомилися біля комплексу Aurora. Довіра ще формується.", enIntro: "You met outside the Aurora complex. Trust is still taking shape." },
    loon: { name: "Містер Лун", en: "Mr. Loon", role: "Засновник Aurora", enRole: "Founder of Aurora", kind: "professional", intro: "Ви ще не знайомі особисто.", enIntro: "You have not met in person yet." }
  };

  const labels = {
    uk: {
      title: "Взаємини", subtitle: "Люди, зв'язки та історії, які ви створюєте разом.",
      note: "Показники взаємин приховані. Тут відображається лише те, що героїня вже може відчути або зрозуміти.",
      back: "← Назад", return: "Повернутися до історії", menu: "До головного меню",
      recent: "Останні зміни", empty: "Важливі моменти ваших взаємин з'являтимуться тут у міру проходження.", noPeople: "Тут з’являтимуться люди, з якими героїня познайомиться під час історії.",
      states: { acquaintance:"Знайомство", warming:"Контакт стає теплішим", trust:"Формується довіра", friend:"Дружній зв'язок", close:"Близька людина", romance:"Романтична іскра", tension:"Є невирішена напруга", professional:"Професійний зв'язок", family:"Родинний зв'язок", distant:"Поки що дистанція" },
      types: { friend:"Дружба", romance:"Романтика", family:"Родина", professional:"Професійний зв'язок", rivalry:"Суперництво", acquaintance:"Знайомство" },
      memory: "Ти зробила вибір, який вплинув на ваш зв'язок.", future: "Цей зв'язок ще може змінитися."
    },
    en: {
      title: "Relationships", subtitle: "People, bonds and stories you create together.",
      note: "Relationship values stay hidden. This page only reflects what the heroine can currently sense or understand.",
      back: "← Back", return: "Return to story", menu: "Main menu",
      recent: "Recent moments", empty: "Important moments in your relationships will appear here as the story unfolds.", noPeople: "People will appear here as the heroine meets them throughout the story.",
      states: { acquaintance:"Getting acquainted", warming:"A warmer connection", trust:"Trust is growing", friend:"A friendly bond", close:"Someone close", romance:"A romantic spark", tension:"Unresolved tension", professional:"Professional connection", family:"Family bond", distant:"Still keeping a distance" },
      types: { friend:"Friendship", romance:"Romance", family:"Family", professional:"Professional", rivalry:"Rivalry", acquaintance:"Acquaintance" },
      memory: "You made a choice that affected this connection.", future: "This connection can still change."
    }
  };
  const isEn = () => typeof settings !== "undefined" && settings.language === "en";
  const t = key => (isEn() ? labels.en : labels.uk)[key];
  const stateText = key => (isEn() ? labels.en : labels.uk).states[key] || (isEn() ? "Getting to know each other" : "Знайомство");

  function freshRecord(person) {
    return {
      id: person.id, name: person.name, en: person.en || person.name,
      role: person.role || "", enRole: person.enRole || person.role || "",
      kind: person.kind || "acquaintance",
      discovered: person.discovered === true,
      trust: 0, closeness: 0, friendship: 0, romance: 0, respect: 0, tension: 0,
      history: [], flags: {}
    };
  }

  function load() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; } catch (_) {}
    if (typeof player !== "undefined" && player && player.relationshipData && typeof player.relationshipData === "object") saved = player.relationshipData;
    const people = saved.people && typeof saved.people === "object" ? saved.people : {};
    Object.keys(defaults).forEach(id => {
      if (!people[id]) people[id] = freshRecord({ id, ...defaults[id] });
      else {
        const base = freshRecord({ id, ...defaults[id] });
        people[id] = { ...base, ...people[id], history: Array.isArray(people[id].history) ? people[id].history : [], flags: people[id].flags || {}, discovered: people[id].discovered === true || (Array.isArray(people[id].history) && people[id].history.length > 0) };
      }
    });
    return { version: VERSION, people, appliedChoices: Array.isArray(saved.appliedChoices) ? saved.appliedChoices : [] };
  }

  let data = load();
  function persist() {
    if (typeof player !== "undefined" && player && typeof player === "object") player.relationshipData = JSON.parse(JSON.stringify(data));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (error) { console.warn("Could not save relationship data", error); }
    try { if (typeof savePlayer === "function") savePlayer(); } catch (_) {}
  }

  window.registerRelationshipCharacter = function (person) {
    if (!person || !person.id) return false;
    const id = String(person.id);
    if (!data.people[id]) data.people[id] = freshRecord({ ...person, id });
    else {
      const current = data.people[id];
      ["name","en","role","enRole","kind"].forEach(key => { if (person[key]) current[key] = person[key]; });
    }
    persist();
    return true;
  };

  window.discoverRelationshipCharacter = function (id) {
    const person = data.people[id];
    if (!person || person.discovered) return false;
    person.discovered = true;
    persist();
    return true;
  };

  window.discoverRelationshipFromSpeaker = function (speaker) {
    if (!speaker) return false;
    const value = String(speaker).trim().toLocaleLowerCase();
    const match = Object.values(data.people).find(person => [person.name, person.en].some(name => name && String(name).toLocaleLowerCase() === value));
    return match ? window.discoverRelationshipCharacter(match.id) : false;
  };

  window.applyRelationshipChoice = function (choice, context) {
    if (!choice || !choice.relationships) return;
    const ctx = context || {};
    const choiceId = [ctx.scene || "scene", ctx.step ?? 0, ctx.choiceIndex ?? 0].join(":");
    if (data.appliedChoices.includes(choiceId)) return;
    const effects = choice.relationships;
    Object.keys(effects).forEach(id => {
      if (!data.people[id]) {
        const p = defaults[id] || { name: id, kind: "acquaintance" };
        data.people[id] = freshRecord({ id, ...p });
      }
      const person = data.people[id];
      person.discovered = true;
      const change = effects[id] || {};
      ["trust","closeness","friendship","romance","respect","tension"].forEach(key => {
        if (Number.isFinite(Number(change[key]))) person[key] = Math.max(0, Math.min(100, person[key] + Number(change[key])));
      });
      if (change.flag) person.flags[change.flag] = true;
      const event = {
        id: choiceId, date: Date.now(),
        choice: String(choice.label || ""),
        scene: String(ctx.sceneTitle || ctx.scene || ""),
        summary: String(change.memory || "")
      };
      person.history.unshift(event);
      person.history = person.history.slice(0, 30);
    });
    data.appliedChoices.push(choiceId);
    data.appliedChoices = data.appliedChoices.slice(-500);
    persist();
  };

  function relationshipState(person) {
    if (person.tension >= 4) return "tension";
    if (person.kind === "family") return "family";
    if (person.romance >= 3) return "romance";
    if (person.closeness >= 5 || person.friendship >= 5) return "close";
    if (person.friendship >= 2) return "friend";
    if (person.trust >= 3) return "trust";
    if (person.kind === "professional" && person.trust < 2) return "professional";
    if (person.closeness > 0 || person.trust > 0 || person.respect > 0) return "warming";
    return person.kind === "acquaintance" ? "acquaintance" : "distant";
  }

  window.openRelationships = function (fromGame) {
    window.__dwRelationshipsReturnToGame = !!fromGame;
    if (fromGame && typeof togglePause === "function") togglePause(false);
    render();
  };

  window.closeRelationships = function () {
    const fromGame = !!window.__dwRelationshipsReturnToGame;
    window.__dwRelationshipsReturnToGame = false;
    const page = document.getElementById("dw-relationships-page");
    if (page) page.remove();
    if (fromGame && typeof currentScene !== "undefined" && currentScene && typeof showStep === "function") showStep();
    else if (typeof showMenu === "function") showMenu();
  };

  function render() {
    data = load();
    const en = isEn();
    const people = Object.values(data.people).filter(person => person.discovered === true);
    const cards = people.map(person => {
      const name = en ? person.en : person.name;
      const role = en ? person.enRole : person.role;
      const status = stateText(relationshipState(person));
      const type = (en ? labels.en : labels.uk).types[person.kind] || (en ? "Connection" : "Зв'язок");
      const last = person.history[0];
      const lastText = last ? (en ? labels.en.memory : (last.summary || labels.uk.memory)) : (en ? person.enIntro || "" : person.intro || "");
      return '<article class="dw-rel-card dw-rel-' + escape(person.id) + '">' +
        '<div class="dw-rel-card-top"><span class="dw-rel-symbol">' + symbol(person.id) + '</span><span class="dw-rel-kind">' + escape(type) + '</span></div>' +
        '<h2>' + escape(name) + '</h2><p class="dw-rel-role">' + escape(role) + '</p>' +
        '<div class="dw-rel-status"><i></i><span>' + escape(status) + '</span></div>' +
        '<p class="dw-rel-description">' + escape(lastText) + '</p>' +
        (last ? '<div class="dw-rel-last"><small>' + escape(last.scene) + '</small><b>' + escape(last.choice) + '</b></div>' : '<div class="dw-rel-last dw-rel-placeholder">' + escape(en ? labels.en.future : labels.uk.future) + '</div>') +
        '</article>';
    }).join("");
    const html = '<main class="dw-relationships-page"><header class="dw-rel-header"><button onclick="closeRelationships()">' + t("back") + '</button><span>✦ DREAMWALKER</span></header>' +
      '<section class="dw-rel-content"><p class="dw-rel-kicker">DREAMWALKER · CONNECTIONS</p><h1>' + t("title") + '</h1><p class="dw-rel-subtitle">' + t("subtitle") + '</p>' +
      '<div class="dw-rel-note"><span>✧</span><p>' + t("note") + '</p></div>' + (cards ? '<div class="dw-rel-grid">' + cards + '</div>' : '<p class="dw-rel-empty">' + t("noPeople") + '</p>') +
      '<section class="dw-rel-history"><div class="dw-rel-history-heading"><span>' + t("recent") + '</span><i></i></div>' +
      (people.some(p => p.history.length) ? people.flatMap(p => p.history.slice(0,3).map(item => ({...item, person: en ? p.en : p.name}))).sort((a,b) => b.date-a.date).slice(0,8).map(item => '<article class="dw-rel-history-row"><b>' + escape(item.person) + '</b><span>' + escape(en ? labels.en.memory : (item.summary || labels.uk.memory)) + '</span><small>' + new Date(item.date).toLocaleDateString(en ? "en-US" : "uk-UA") + '</small></article>').join("") : '<p class="dw-rel-empty">' + t("empty") + '</p>') +
      '</section><button class="dw-rel-return" onclick="closeRelationships()">' + (window.__dwRelationshipsReturnToGame ? t("return") : t("menu")) + ' <span>→</span></button></section></main>';
    let old = document.getElementById("dw-relationships-page");
    if (old) old.remove();
    const node = document.createElement("div");
    node.id = "dw-relationships-page";
    node.innerHTML = html;
    document.body.appendChild(node);
  }

  function symbol(id) {
    return ({astra:"✦",rin:"☄",noah:"♛",kai:"◎",loon:"☾"})[id] || "◇";
  }
  function escape(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }

  window.getRelationshipSnapshot = function () {
    return JSON.parse(JSON.stringify(data));
  };
  window.restoreRelationshipData = function (snapshot) {
    if (!snapshot || typeof snapshot !== "object" || !snapshot.people) return false;
    data = { version: VERSION, people: snapshot.people, appliedChoices: Array.isArray(snapshot.appliedChoices) ? snapshot.appliedChoices : [] };
    Object.keys(defaults).forEach(id => { if (!data.people[id]) data.people[id] = freshRecord({ id, ...defaults[id] }); });
    persist();
    return true;
  };
  window.resetRelationshipsForNewGame = function () {
    data = { version: VERSION, people: {}, appliedChoices: [] };
    Object.keys(defaults).forEach(id => { data.people[id] = freshRecord({ id, ...defaults[id] }); });
    persist();
  };
  persist();
})();
