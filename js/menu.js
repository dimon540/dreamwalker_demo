const app = document.getElementById("app");


// =========================
// PLAYER NAME
// =========================

let player = JSON.parse(
    localStorage.getItem("dreamwalkerPlayer")
)
||
{
    name:"Єва"
};



function savePlayer(){

    localStorage.setItem(
        "dreamwalkerPlayer",
        JSON.stringify(player)
    );

}



// =========================
// SETTINGS
// =========================

let settings = JSON.parse(
    localStorage.getItem("dreamwalkerSettings")
) || {

    music:70,
    sound:80,
    textSpeed:5,
    language:"uk",
    autosave:true

};


function saveSettings(){
    if (settings.language === "Українська") settings.language = "uk";
    if (settings.language === "English") settings.language = "en";
    if (typeof window.dwLocalizeDOM === "function") window.dwLocalizeDOM();
    localStorage.setItem(
        "dreamwalkerSettings",
        JSON.stringify(settings)
    );

}



// =========================
// MAIN MENU
// =========================

function showMenu(){
app.innerHTML = `
<main class="menu menu-home"><div class="menu-atmosphere"></div><div class="menu-topbar"><span class="brand-mark">✦</span><span>DREAMWALKER</span><span class="topbar-edition">VISUAL NOVEL · 2026</span></div>
<section class="home-layout"><div class="home-copy"><p class="eyebrow">ІСТОРІЯ, ЯКА ПОЧИНАЄТЬСЯ З ТЕБЕ</p><h1 class="hero-title">DREAM<span>WALKER</span></h1><div class="hero-rule"><i></i></div><p class="hero-description">У кожної мрії є своя ціна.<br>У кожного шляху — свій початок.</p><div class="hero-meta"><span>✧</span> ЗНАЙДИ СВІЙ ШЛЯХ <span>·</span> СТВОРИ СВОЮ ІСТОРІЮ</div></div>
<nav class="main-navigation" aria-label="Головне меню"><button class="nav-primary" onclick="newGame()"><span class="nav-icon">✦</span><span><b>Нова гра</b><small>Почати свою історію</small></span><i>↗</i></button><button onclick="continueGame()"><span class="nav-icon">◷</span><span><b>Продовжити</b><small>Повернутися до історії</small></span><i>↗</i></button><button onclick="openLearningCenter()"><span class="nav-icon">Aa</span><span><b>Вивчати англійську</b><small>Слова з твоєї історії</small></span><i>↗</i></button><button onclick="openCharacterStats(false)"><span class="nav-icon">✧</span><span><b>${settings.language === "en" ? "Character traits" : "Особистість"}</b><small>${settings.language === "en" ? "Her traits and story changes" : "Риси та зміни героїні"}</small></span><i>↗</i></button><button onclick="showChapters()"><span class="nav-icon">▤</span><span><b>Розділи</b><small>Історія та епізоди</small></span><i>↗</i></button><button onclick="showSaves()"><span class="nav-icon">◇</span><span><b>Збереження</b><small>Твої точки повернення</small></span><i>↗</i></button><button onclick="showSettings()"><span class="nav-icon">⚙</span><span><b>Налаштування</b><small>Налаштуй свій досвід</small></span><i>↗</i></button><div class="nav-secondary"><button onclick="showCharacterJournal()">Персонажі</button><span>·</span><button onclick="openRelationships(false)">${settings.language === "en" ? "Relationships" : "Взаємини"}</button><span>·</span><button onclick="showCharacterJournal('journal')">Журнал</button><span>·</span><button onclick="showGallery()">Галерея</button><span>·</span><button onclick="showAbout()">Про гру</button></div></nav></section>
<footer class="menu-footer"><span>© DREAMWALKER</span><span>МРІЇ НЕ МАЮТЬ ЄДИНОГО МАРШРУТУ</span><span>UKR / ENG</span></footer></main>`;
}

function newGame(){
    showNameCreate();
}

function showNameCreate(){
    app.innerHTML = `
      <section class="menu name-screen">
        <div class="identity-panel">
          <p class="identity-kicker">DREAMWALKER · НОВА ІСТОРІЯ</p>
          <h1>Як тебе звати?</h1>
          <p class="identity-description">Почнімо з імені, з яким ця історія належатиме саме тобі.</p>
          <label class="identity-label" for="playerName">Ім'я головної героїні</label>
          <input id="playerName" class="name-input" maxlength="18" autocomplete="off" value="${escapeHtml(player.name || "Єва")}">
          <button class="identity-primary" onclick="confirmName()">Далі <span>→</span></button>
          <button class="identity-back" onclick="showMenu()">Повернутися до меню</button>
        </div>
      </section>
    `;
    document.getElementById("playerName").focus();
}

function confirmName(){
    const field = document.getElementById("playerName");
    const name = (field?.value || "").trim() || "Єва";
    player = { name, traits: {}, personality: {}, characterStats: {}, statHistory: [], personalityCompleted: false };
    localStorage.removeItem("dreamwalkerCharacterJournal");
    if (typeof window.resetRelationshipsForNewGame === "function") window.resetRelationshipsForNewGame();
    personalityScores = Object.fromEntries(personalityTraitNames.map(key => [key, 0]));
    personalityQuestionIndex = 0;
    personalityChosenTraits = [];
    showPersonalityIntro();
}

const personalityTraitNames = [
    "confidence", "ambition", "sociability",
    "creativity", "determination", "sensitivity"
];

const personalityTraitLabels = {
    confidence: "Упевненість",
    ambition: "Амбітність",
    sociability: "Відкритість",
    creativity: "Творчість",
    determination: "Рішучість",
    sensitivity: "Чутливість"
};

let personalityScores = {};
let personalityQuestionIndex = 0;
let personalityChosenTraits = [];

const personalityQuestions = [
    {
        prompt: "Уяви: перед тобою відкривається можливість, про яку ти давно мріяла. Але ніхто не гарантує, що все вийде.",
        sub: "Що ти зробиш насамперед?",
        answers: [
            { text: "Зроблю крок уперед. Не хочу втрачати шанс.", trait: "confidence" },
            { text: "Спершу спробую зрозуміти, як перетворити шанс на щось більше.", trait: "creativity" },
            { text: "Поговорю з людиною, якій довіряю.", trait: "sociability" }
        ]
    },
    {
        prompt: "Коли ти думаєш про майбутнє, що для тебе найважливіше?",
        sub: "Не шукай правильної відповіді — обери те, що відчуваєш.",
        answers: [
            { text: "Досягти вершини й довести собі, на що я здатна.", trait: "ambition" },
            { text: "Створювати щось особливе, що матиме власний голос.", trait: "creativity" },
            { text: "Знайти людей, з якими зможу пройти цей шлях.", trait: "sociability" }
        ]
    },
    {
        prompt: "У тебе щось не вийшло. Результат зовсім не такий, як ти уявляла.",
        sub: "Якою буде твоя перша реакція?",
        answers: [
            { text: "Спробую ще раз. Одна невдача мене не зупинить.", trait: "determination" },
            { text: "Довго прокручуватиму все в голові й думатиму, що відчула не так.", trait: "sensitivity" },
            { text: "Знайду інший підхід — можливо, я просто дивилася не з того боку.", trait: "creativity" }
        ]
    },
    {
        prompt: "Ти опинилася в новій компанії, де майже нікого не знаєш.",
        sub: "Як поводитимешся?",
        answers: [
            { text: "Не чекатиму запрошення — сама почну розмову.", trait: "confidence" },
            { text: "Спершу придивлюся до людей і спробую відчути атмосферу.", trait: "sensitivity" },
            { text: "Знайду спільну справу, яка допоможе нам познайомитися.", trait: "sociability" }
        ]
    },
    {
        prompt: "Хтось критикує те, у що ти вклала багато сил.",
        sub: "Що тобі ближче?",
        answers: [
            { text: "Вислухаю й спробую зрозуміти, що можна покращити.", trait: "sensitivity" },
            { text: "Покажу результатом, що здатна на більше.", trait: "ambition" },
            { text: "Поставлю запитання й розберуся, чи справедлива ця критика.", trait: "creativity" }
        ]
    },
    {
        prompt: "Тобі пропонують ризикнути заради великої мети. Часу на роздуми небагато.",
        sub: "Який голос усередині тебе звучить найгучніше?",
        answers: [
            { text: "«Я хочу більшого. Треба наважитися».", trait: "ambition" },
            { text: "«Я складу план і зроблю все крок за кроком».", trait: "determination" },
            { text: "«Я не хочу проходити це наодинці — покличу когось поруч».", trait: "sociability" }
        ]
    }
];

function showPersonalityIntro(){
    app.innerHTML = `
      <section class="menu personality-screen">
        <div class="identity-panel personality-intro-panel">
          <p class="identity-kicker">DREAMWALKER · ТВОЯ ІСТОРІЯ</p>
          <div class="identity-orbit">✦</div>
          <h1>Яка ти всередині?</h1>
          <p class="identity-description">Мрії можуть бути схожими. Але люди, які до них ідуть, — різні.</p>
          <p class="identity-description">Кілька життєвих ситуацій допоможуть визначити, з чого почнеться характер твоєї героїні. Тут немає правильних чи неправильних відповідей.</p>
          <button class="identity-primary" onclick="showPersonalityQuestion()">Пізнати себе <span>→</span></button>
          <button class="identity-back" onclick="showNameCreate()">Назад</button>
        </div>
      </section>
    `;
}

function showPersonalityQuestion(){
    const question = personalityQuestions[personalityQuestionIndex];
    const progress = ((personalityQuestionIndex + 1) / personalityQuestions.length) * 100;
    app.innerHTML = `
      <section class="menu personality-screen">
        <div class="personality-panel">
          <div class="personality-topline">
            <span class="identity-kicker">ТВОЯ ОСОБИСТІСТЬ</span>
            <span class="personality-count">${personalityQuestionIndex + 1} / ${personalityQuestions.length}</span>
          </div>
          <div class="personality-progress"><span style="width:${progress}%"></span></div>
          <p class="identity-kicker personality-step-label">МАЛЕНЬКІ РІШЕННЯ · ВЕЛИКІ РИСИ</p>
          <h1>${question.prompt}</h1>
          <p class="identity-description">${question.sub}</p>
          <div class="personality-answers" id="personalityAnswers"></div>
          <button class="identity-back" onclick="personalityBack()">← Назад</button>
        </div>
      </section>
    `;
    const answers = document.getElementById("personalityAnswers");
    question.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "personality-answer";
        button.innerHTML = `<span class="answer-index">0${index + 1}</span><span>${escapeHtml(answer.text)}</span><span class="answer-arrow">↗</span>`;
        button.addEventListener("click", () => choosePersonalityAnswer(answer.trait));
        answers.appendChild(button);
    });
}

function choosePersonalityAnswer(trait){
    if (!personalityTraitNames.includes(trait)) return;
    personalityScores[trait] = (personalityScores[trait] || 0) + 1;
    personalityChosenTraits[personalityQuestionIndex] = trait;
    personalityQuestionIndex += 1;
    if (personalityQuestionIndex < personalityQuestions.length) showPersonalityQuestion();
    else showPersonalityResult();
}

function personalityBack(){
    if (personalityQuestionIndex > 0) {
        personalityQuestionIndex -= 1;
        const previousTrait = personalityChosenTraits[personalityQuestionIndex];
        if (previousTrait) {
            personalityScores[previousTrait] = Math.max(0, (personalityScores[previousTrait] || 0) - 1);
            personalityChosenTraits[personalityQuestionIndex] = null;
        }
        showPersonalityQuestion();
    } else {
        showPersonalityIntro();
    }
}

function showPersonalityResult(){
    const ranked = personalityTraitNames
        .map(key => ({ key, score: personalityScores[key] || 0 }))
        .sort((a, b) => b.score - a.score);
    const strongest = ranked.filter(item => item.score > 0).slice(0, 3);
    const descriptions = {
        confidence: "Ти схильна довіряти собі й не боїшся бути помітною.",
        ambition: "Тобі важливо прагнути більшого й перевіряти власні межі.",
        sociability: "Люди та зв'язки з ними можуть стати важливою частиною твого шляху.",
        creativity: "Ти шукаєш власний погляд і не завжди обираєш очевидний шлях.",
        determination: "Ти вмієш триматися обраного напрямку, навіть коли непросто.",
        sensitivity: "Ти тонко відчуваєш атмосферу й небайдужа до того, що відбувається навколо."
    };
    player.personality = { ...personalityScores };
    player.traits = { ...personalityScores };
    if (typeof initializeCharacterStats === "function") initializeCharacterStats(personalityScores);
    player.personalityCompleted = true;
    savePlayer();
    app.innerHTML = `
      <section class="menu personality-screen">
        <div class="identity-panel personality-result-panel">
          <p class="identity-kicker">ТВОЯ ІСТОРІЯ ПОЧИНАЄТЬСЯ</p>
          <div class="identity-orbit">✧</div>
          <h1>У кожної мрії — свій характер.</h1>
          <p class="identity-description">У твоєї героїні вже є перші риси. Але це лише початок — події та рішення попереду ще не раз змінять її.</p>
          <div class="personality-traits">
            ${strongest.map(item => `<div class="trait-card"><span>${escapeHtml(personalityTraitLabels[item.key])}</span><p>${escapeHtml(descriptions[item.key])}</p></div>`).join("")}
          </div>
          <button class="identity-primary" onclick="startScene('scene1')">Увійти в історію <span>→</span></button>
        </div>
      </section>
    `;
}
// =========================
// CONTINUE
// =========================

function continueGame(){
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem("dreamwalkerProgress") || "null"); } catch (_) {}
    if (saved && saved.sceneData && Array.isArray(saved.sceneData.steps)) { resumeGame(); return; }
    app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content"><p class="eyebrow">ТВОЯ ІСТОРІЯ</p><h1 class="section-title">Продовжити</h1><p class="section-lead">Тут з'явиться твій останній момент у DREAMWALKER.</p><div class="empty-state"><div class="empty-symbol">◷</div><h2>Історія ще не почалася</h2><p>Створи нову гру, і ми збережемо місце, де ти зупинилася.</p><button class="panel-primary" onclick="newGame()">Почати нову історію <span>→</span></button></div></section><footer class="menu-footer"><span>© DREAMWALKER</span><span>ТВОЯ ІСТОРІЯ ЧЕКАЄ</span></footer></main>`;
}
function showChapters(){
app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content"><p class="eyebrow">ШЛЯХ ГЕРОЇНІ</p><h1 class="section-title">Розділи</h1><p class="section-lead">Кожна глава — ще один крок до себе.</p><div class="chapter-grid"><article class="chapter-feature"><div class="chapter-art"><span>01</span><i>✧</i></div><div class="chapter-info"><p class="eyebrow">ПРОЛОГ · ДОСТУПНО</p><h2>Незнайоме місто</h2><p>Іноді все починається з місця, де ти ніколи не була.</p><button class="panel-primary" onclick="newGame()">Розпочати пролог <span>→</span></button></div></article><article class="chapter-locked"><span class="lock-mark">Ⅱ</span><div><p class="eyebrow">РОЗДІЛ 01</p><h2>Новий горизонт</h2><p>Перший день у Aurora Entertainment, нові знайомства та перші випробування.</p></div><span class="lock-label">ПІСЛЯ ПРОЛОГУ</span></article><article class="chapter-locked"><span class="lock-mark">Ⅲ</span><div><p class="eyebrow">РОЗДІЛ 02</p><h2>Нова глава</h2><p>Твоя історія ще пишеться.</p></div><span class="lock-label">СКОРО</span></article></div></section><footer class="menu-footer"><span>© DREAMWALKER</span><span>РОЗДІЛИ ІСТОРІЇ</span></footer></main>`;
}

function readDreamwalkerSaveSlots(){
    try {
        const parsed = JSON.parse(localStorage.getItem("dreamwalkerSaveSlots") || "{}");
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) { return {}; }
}

function formatSaveDate(timestamp){
    if (!timestamp) return "Час невідомий";
    try {
        return new Date(timestamp).toLocaleString("uk-UA", {
            day: "2-digit", month: "long", year: "numeric",
            hour: "2-digit", minute: "2-digit"
        });
    } catch (_) { return "Збереження"; }
}

function getSaveLocation(data){
    const scene = data?.sceneData;
    const title = scene?.title || data?.sceneName || "DREAMWALKER";
    const count = scene?.steps?.length || 0;
    const step = Math.min((Number(data?.step) || 0) + 1, count || 1);
    return { title, step, count };
}

function saveToSlot(slotNumber){
    if (typeof saveGameProgress === "function" && typeof currentScene !== "undefined" && currentScene) saveGameProgress(true);
    let progress = null;
    try { progress = JSON.parse(localStorage.getItem("dreamwalkerProgress") || "null"); } catch (_) {}
    if (!progress?.sceneData?.steps?.length) {
        alert("Спочатку розпочни історію — тоді тут можна буде створити збереження.");
        return;
    }
    const slots = readDreamwalkerSaveSlots();
    if (slots[String(slotNumber)] && !confirm("Перезаписати збереження в цьому слоті? Попередня версія буде замінена.")) return;
    slots[String(slotNumber)] = { ...progress, updatedAt: Date.now(), slotNumber: Number(slotNumber) };
    try {
        localStorage.setItem("dreamwalkerSaveSlots", JSON.stringify(slots));
        showSaves();
    } catch (error) {
        console.error("Не вдалося створити збереження:", error);
        alert("Не вдалося зберегти гру. Можливо, у браузері недостатньо місця.");
    }
}

function loadSaveSlot(slotNumber){
    const saved = readDreamwalkerSaveSlots()[String(slotNumber)];
    if (!saved?.sceneData?.steps?.length) return;
    try {
        localStorage.setItem("dreamwalkerProgress", JSON.stringify(saved));
        if (saved.player) { player = saved.player; if (typeof savePlayer === "function") savePlayer(); }
        if (typeof resumeGame === "function") resumeGame();
    } catch (error) {
        console.error("Не вдалося відкрити збереження:", error);
        alert("Не вдалося відкрити це збереження.");
    }
}

function deleteSaveSlot(slotNumber){
    const slots = readDreamwalkerSaveSlots();
    if (!slots[String(slotNumber)] || !confirm("Видалити це збереження? Цю дію не можна скасувати.")) return;
    delete slots[String(slotNumber)];
    localStorage.setItem("dreamwalkerSaveSlots", JSON.stringify(slots));
    showSaves();
}

function showSaves(){
    const slots = readDreamwalkerSaveSlots();
    let autosave = null;
    try { autosave = JSON.parse(localStorage.getItem("dreamwalkerProgress") || "null"); } catch (_) {}
    const validAutosave = !!autosave?.sceneData?.steps?.length;
    const cards = [1, 2, 3].map(number => {
        const saved = slots[String(number)];
        if (!saved?.sceneData?.steps?.length) return `<article class="save-slot-card save-slot-empty">
            <div class="save-slot-top"><span class="save-slot-number">SLOT 0${number}</span><span class="save-slot-status">ПОРОЖНЬО</span></div>
            <div class="save-slot-empty-mark">＋</div><h2>Вільний слот</h2>
            <p>Збережи тут поточний момент своєї історії.</p>
            <button class="panel-primary" onclick="saveToSlot(${number})" ${validAutosave ? "" : "disabled"}>Зберегти тут <span>→</span></button>
        </article>`;
        const info = getSaveLocation(saved);
        return `<article class="save-slot-card">
            <div class="save-slot-top"><span class="save-slot-number">SLOT 0${number}</span><span class="save-slot-status">ЗБЕРЕЖЕНО</span></div>
            <div class="save-slot-symbol">✧</div><h2>${escapeHtml(info.title)}</h2>
            <p class="save-slot-meta">${formatSaveDate(saved.updatedAt)}</p>
            <p class="save-slot-progress">Епізод ${info.step}${info.count ? " / " + info.count : ""}</p>
            <div class="save-slot-actions"><button class="panel-primary" onclick="loadSaveSlot(${number})">Завантажити <span>→</span></button>
            <button class="save-slot-overwrite" onclick="saveToSlot(${number})">Перезаписати</button>
            <button class="save-slot-delete" onclick="deleteSaveSlot(${number})">Видалити</button></div>
        </article>`;
    }).join("");
    const autosaveCard = validAutosave ? (() => {
        const info = getSaveLocation(autosave);
        return `<article class="save-autosave-card"><div><span class="save-slot-status">АВТОЗБЕРЕЖЕННЯ</span>
            <h2>${escapeHtml(info.title)}</h2><p>${formatSaveDate(autosave.updatedAt)} · Епізод ${info.step}${info.count ? " / " + info.count : ""}</p>
            </div><button class="panel-primary" onclick="continueGame()">Продовжити <span>→</span></button></article>`;
    })() : `<div class="empty-state"><div class="empty-symbol">◷</div><h2>Історія ще не почалася</h2>
        <p>Почни гру, щоб з'явилося перше автозбереження.</p><button class="panel-primary" onclick="newGame()">Створити історію <span>→</span></button></div>`;
    app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div>
      <section class="sub-menu-content"><p class="eyebrow">ТВОЇ МОМЕНТИ</p><h1 class="section-title">Збереження</h1>
      <p class="section-lead">Автозбереження та три окремі слоти для важливих моментів історії.</p>
      <div class="save-autosave-wrap">${autosaveCard}</div><div class="save-slots-grid">${cards}</div></section>
      <footer class="menu-footer"><span>© DREAMWALKER</span><span>ТВОЯ ІСТОРІЯ — ТВОЇ РІШЕННЯ</span></footer></main>`;
}

function showSettings(){
app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content"><p class="eyebrow">ТВОЄ СЕРЕДОВИЩЕ</p><h1 class="section-title">Налаштування</h1><p class="section-lead">Зроби подорож комфортною для себе.</p><div class="settings-card">
<div class="setting-row"><div><b>Музика</b><small>Гучність музичного супроводу</small></div><strong id="musicLabel">${settings.music}%</strong><input id="music" type="range" min="0" max="100" value="${settings.music}"></div>
<div class="setting-row"><div><b>Звуки</b><small>Атмосфера та звукові ефекти</small></div><strong id="soundLabel">${settings.sound}%</strong><input id="sound" type="range" min="0" max="100" value="${settings.sound}"></div>
<div class="setting-row"><div><b>Швидкість тексту</b><small>Темп появи діалогів</small></div><strong id="textLabel">${settings.textSpeed}/10</strong><input id="textSpeed" type="range" min="1" max="10" value="${settings.textSpeed}"></div>
<div class="setting-row setting-select-row"><div><b>Мова</b><small>Мова інтерфейсу</small></div><select id="language"><option value="uk" ${settings.language!=="en"?"selected":""}>Українська</option><option value="en" ${settings.language==="en"?"selected":""}>English</option></select></div>
<label class="setting-toggle"><span><b>Автозбереження</b><small>Зберігати прогрес автоматично</small></span><input type="checkbox" id="autosave" ${settings.autosave?"checked":""}><i></i></label><div class="settings-actions"><button class="panel-primary" onclick="applySettings()">Зберегти зміни <span>→</span></button><button class="panel-quiet" onclick="showMenu()">Скасувати</button></div></div></section><footer class="menu-footer"><span>© DREAMWALKER</span><span>НАЛАШТУЙ СВОЮ ПОДОРОЖ</span></footer></main>`;
document.getElementById("music").oninput=function(){document.getElementById("musicLabel").textContent=this.value+"%";};document.getElementById("sound").oninput=function(){document.getElementById("soundLabel").textContent=this.value+"%";};document.getElementById("textSpeed").oninput=function(){document.getElementById("textLabel").textContent=this.value+"/10";};
}

function applySettings(){


settings.music =
Number(document.getElementById("music").value);


settings.sound =
Number(document.getElementById("sound").value);


settings.textSpeed =
Number(document.getElementById("textSpeed").value);


settings.language =
document.getElementById("language").value;


settings.autosave =
document.getElementById("autosave").checked;



saveSettings();
if(typeof applyRuntimeSettings === "function") applyRuntimeSettings();
showMenu();


}



// =========================
// GALLERY
// =========================

function showGallery(){
app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content"><p class="eyebrow">ВІЗУАЛЬНА ПАМ'ЯТЬ</p><h1 class="section-title">Галерея</h1><p class="section-lead">Місця, образи й миті, що залишаються після історії.</p><div class="empty-state"><div class="empty-symbol">✧</div><h2>Галерея відкривається поступово</h2><p>Ілюстрації та пам'ятні моменти з'являтимуться тут у міру проходження гри.</p><button class="panel-quiet" onclick="showMenu()">Повернутися</button></div></section><footer class="menu-footer"><span>© DREAMWALKER</span><span>МИТІ, ЩО ЗАЛИШАЮТЬСЯ</span></footer></main>`;
}

function showAbout(){
app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content about-content"><p class="eyebrow">ПРО ПРОЄКТ</p><h1 class="section-title">DREAMWALKER</h1><div class="about-divider">✦</div><p class="about-quote">«Іноді найважчий шлях — це шлях до себе».</p><p class="section-lead">Інтерактивна історія про мрії, музику, дорослішання та вибір власного шляху. Тут немає єдиної правильної відповіді — є лише рішення, які поступово створюють твою історію.</p><div class="about-signature">A STORY ABOUT FINDING YOURSELF</div><button class="panel-quiet" onclick="showMenu()">Повернутися до меню</button></section><footer class="menu-footer"><span>© DREAMWALKER</span><span>ЗНАЙДИ СВІЙ ШЛЯХ</span></footer></main>`;
}

// START

showMenu();


// =========================
// CHARACTER PROFILES & JOURNAL
// =========================

const dreamwalkerCharacters = {
    astra: {
        name: "Астра Лі",
        role: "Артистка · головна зірка свого покоління",
        age: "23 роки",
        symbol: "✦",
        color: "astra",
        short: "Її присутність відчувається навіть тоді, коли вона мовчить.",
        personality: "Спокійна, упевнена й зібрана. Астра не прагне привертати увагу гучними жестами — її сила в природній впевненості.",
        known: "Одна з найвідоміших артисток свого покоління. Її виступи й музика стали орієнтиром для багатьох молодих виконавців.",
        detail: "За стриманістю Астри стоїть людина, яка дуже серйозно ставиться до власної справи. Поки що ти знаєш про неї переважно з публічних виступів і матеріалів Aurora.",
        journal: "Ти вперше звернула увагу на Астру через матеріали Aurora. Її ім'я з'являється на екранах міста, а її кар'єра здається майже недосяжним орієнтиром."
    },
    rin: {
        name: "Рін Хара",
        role: "Молода артистка · учасниця програми",
        age: "20 років",
        symbol: "☄",
        color: "rin",
        short: "Щира енергія, за якою легко помітити справжню зацікавленість людьми.",
        personality: "Жвава, відкрита й доброзичлива. Рін легко починає розмову та не боїться показувати емоції.",
        known: "Рін бере участь у програмі розвитку молодих талантів Aurora Entertainment. Вона стає одним із перших знайомств героїні в новому середовищі.",
        detail: "Її безпосередність допомагає розрядити напруження, але це не означає, що вона сприймає власну мрію легковажно.",
        journal: "Ви познайомилися в холі Aurora. Рін першою заговорила з тобою, і нове місце стало трохи менш чужим."
    },
    noah: {
        name: "Ноа Кім",
        role: "Продюсер · керівник програми",
        age: "28 років",
        symbol: "♛",
        color: "noah",
        short: "Аналітичний розум і спокій людини, яка звикла бачити загальну картину.",
        personality: "Стриманий, уважний до деталей і раціональний. Ноа рідко говорить зайве та оцінює ситуацію з кількох сторін.",
        known: "Працює продюсером і бере участь у керуванні програмою Aurora. Його підхід до роботи побудований на структурі, спостереженні й аналізі.",
        detail: "За професійною дистанцією поки складно зрозуміти, що саме він думає про учасників. Його оцінка може виявитися важливішою, ніж здається спочатку.",
        journal: "Під час ознайомчої зустрічі Ноа пояснив учасникам принципи програми. Пізніше саме з ним призначили індивідуальну зустріч."
    },
    kai: {
        name: "Кай Морріс",
        role: "Музичний журналіст",
        age: "26 років",
        symbol: "◎",
        color: "kai",
        short: "Комунікабельний співрозмовник, який не боїться ставити прямі запитання.",
        personality: "Відкритий, товариський і чесний. Кай легко підтримує розмову, але за невимушеністю ховається професійна уважність.",
        known: "Працює музичним журналістом і цікавиться людьми та процесами всередині музичної індустрії.",
        detail: "Його запитання можуть змусити подивитися на власні прагнення під іншим кутом. Поки що ти знаєш про нього небагато.",
        journal: "Ви зустрілися біля комплексу Aurora. Кай заговорив із тобою як журналіст, але розмова виявилася менш формальною, ніж можна було очікувати."
    },
    loon: {
        name: "Містер Лун",
        role: "Засновник Aurora Entertainment",
        age: "58 років",
        symbol: "☾",
        color: "loon",
        short: "Людина, яка перетворила невелику команду на впливову компанію.",
        personality: "Мудрий і досвідчений. Його історія пов'язана з розвитком Aurora та музичної індустрії.",
        known: "Засновник Aurora Entertainment. Починав із невеликої команди й поступово побудував компанію, що стала одним із помітних гравців індустрії.",
        detail: "Поки що ти знаєш про містера Луна лише з історії компанії. Особисто ви ще не знайомі.",
        journal: "Ти прочитала історію Aurora й дізналася, що компанію заснував містер Лун. Його шлях став частиною історії цього місця."
    }
};

function readCharacterJournal() {
    try {
        const value = JSON.parse(localStorage.getItem("dreamwalkerCharacterJournal") || "{}");
        return value && typeof value === "object" ? value : {};
    } catch (_) { return {}; }
}

function discoverDreamwalkerCharacter(id) {
    if (!dreamwalkerCharacters[id]) return;
    const journal = readCharacterJournal();
    if (journal[id]) return;
    journal[id] = { discoveredAt: Date.now() };
    try { localStorage.setItem("dreamwalkerCharacterJournal", JSON.stringify(journal)); } catch (_) {}
}

function registerCharacterDiscoveries(step) {
    if (!step) return;
    const text = [step.speaker, step.text].filter(Boolean).join(" ").toLocaleLowerCase("uk-UA");
    const checks = [
        ["astra", ["астра лі", "астра"]],
        ["rin", ["рін хара", "рін"]],
        ["noah", ["ноа кім", "ноа"]],
        ["kai", ["кай морріс", "кай"]],
        ["loon", ["містер лун", "містер лун"]]
    ];
    checks.forEach(([id, variants]) => {
        if (variants.some(name => text.includes(name))) discoverDreamwalkerCharacter(id);
    });
}

function showCharacterJournal(view = "profiles", selectedId = null) {
    const journal = readCharacterJournal();
    const ids = Object.keys(dreamwalkerCharacters);
    const discovered = ids.filter(id => journal[id]);
    const activeId = selectedId && journal[selectedId] ? selectedId : (discovered[0] || null);
    const active = activeId ? dreamwalkerCharacters[activeId] : null;
    const profileCards = ids.map(id => {
        const item = dreamwalkerCharacters[id];
        const unlocked = !!journal[id];
        return `<button class="character-index-card ${item.color} ${unlocked ? "is-known" : "is-locked"} ${activeId === id ? "is-active" : ""}" onclick="showCharacterJournal('profiles','${id}')" ${unlocked ? "" : "disabled"}>
            <span class="character-index-symbol">${unlocked ? item.symbol : "?"}</span>
            <span class="character-index-copy"><b>${unlocked ? item.name : "Невідомий персонаж"}</b><small>${unlocked ? item.role : "Буде відкрито під час історії"}</small></span>
            <span class="character-index-arrow">${unlocked ? "↗" : "·"}</span>
        </button>`;
    }).join("");
    const detail = active ? `<article class="character-profile-detail ${active.color}">
        <div class="character-profile-art"><span class="character-art-orbit">${active.symbol}</span><small>ІЛЮСТРАЦІЯ ПЕРСОНАЖА</small><span class="character-art-note">МІСЦЕ ДЛЯ АРТУ ХУДОЖНИКА</span></div>
        <div class="character-profile-body"><p class="eyebrow">ДОСЬЄ · ${active.role.toLocaleUpperCase("uk-UA")}</p><h2>${active.name}</h2><p class="character-profile-age">${active.age}</p><p class="character-profile-quote">«${active.short}»</p>
        <div class="character-fact-grid"><section><span>ХАРАКТЕР</span><p>${active.personality}</p></section><section><span>ЩО ВІДОМО</span><p>${active.known}</p></section></div>
        <p class="character-profile-detail-text">${active.detail}</p><div class="character-profile-foot"><span>ЗАПИС ВІДКРИТО</span><time>${new Date(journal[activeId].discoveredAt).toLocaleDateString("uk-UA")}</time></div></div>
      </article>` : `<div class="character-journal-empty"><span>✧</span><h2>Історія знайомств ще попереду</h2><p>Коли ти зустрінеш персонажів або дізнаєшся про них під час історії, їхні профілі з'являться тут.</p></div>`;
    const journalRows = discovered
        .sort((a,b) => journal[a].discoveredAt - journal[b].discoveredAt)
        .map((id,index) => {
            const item = dreamwalkerCharacters[id];
            return `<article class="journal-entry ${item.color}"><span class="journal-entry-number">${String(index+1).padStart(2,"0")}</span><div><p class="eyebrow">ЗАПИС · ${new Date(journal[id].discoveredAt).toLocaleDateString("uk-UA")}</p><h3>${item.name}</h3><p>${item.journal}</p></div><span class="journal-entry-mark">${item.symbol}</span></article>`;
        }).join("");
    app.innerHTML = `<main class="menu sub-menu character-journal-menu"><div class="sub-menu-header"><button class="back-link" onclick="closeCharacterJournal()">← НАЗАД</button><span class="brand-mark">✦ DREAMWALKER</span></div>
      <section class="sub-menu-content character-journal-content"><p class="eyebrow">ЛЮДИ, ЯКІ ЗМІНЮЮТЬ ТВОЮ ІСТОРІЮ</p><h1 class="section-title">Персонажі <span>&</span> журнал</h1><p class="section-lead">Знайомся, спостерігай і збирай власну історію зустрічей.</p>
      <div class="character-journal-tabs"><button class="${view === "profiles" ? "active" : ""}" onclick="showCharacterJournal('profiles')">Профілі <span>${discovered.length}/${ids.length}</span></button><button class="${view === "journal" ? "active" : ""}" onclick="showCharacterJournal('journal')">Журнал <span>${discovered.length}</span></button></div>
      ${view === "profiles" ? `<div class="character-profiles-layout"><nav class="character-index">${profileCards}</nav><div class="character-profile-stage">${detail}</div></div>` : `<div class="character-journal-list">${journalRows || `<div class="character-journal-empty"><span>✧</span><h2>Поки що жодного запису</h2><p>Журнал поповнюватиметься автоматично, коли в історії з'являтимуться нові знайомства.</p></div>`}</div>`}
      </section><footer class="menu-footer"><span>© DREAMWALKER</span><span>ЗУСТРІЧІ, ЯКІ ЗАЛИШАЮТЬСЯ</span></footer></main>`;
}

let characterJournalReturnToGame = false;
function openCharacterJournalFromGame() {
    characterJournalReturnToGame = true;
    showCharacterJournal();
}
function closeCharacterJournal() {
    if (characterJournalReturnToGame && typeof currentScene !== "undefined" && currentScene) {
        characterJournalReturnToGame = false;
        showStep();
        return;
    }
    characterJournalReturnToGame = false;
    showMenu();
}
