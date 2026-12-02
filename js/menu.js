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
    language:"Українська",
    autosave:true

};


function saveSettings(){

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
<nav class="main-navigation" aria-label="Головне меню"><button class="nav-primary" onclick="newGame()"><span class="nav-icon">✦</span><span><b>Нова гра</b><small>Почати свою історію</small></span><i>↗</i></button><button onclick="continueGame()"><span class="nav-icon">◷</span><span><b>Продовжити</b><small>Повернутися до історії</small></span><i>↗</i></button><button onclick="showChapters()"><span class="nav-icon">▤</span><span><b>Розділи</b><small>Історія та епізоди</small></span><i>↗</i></button><button onclick="showSaves()"><span class="nav-icon">◇</span><span><b>Збереження</b><small>Твої точки повернення</small></span><i>↗</i></button><button onclick="showSettings()"><span class="nav-icon">⚙</span><span><b>Налаштування</b><small>Налаштуй свій досвід</small></span><i>↗</i></button><div class="nav-secondary"><button onclick="showGallery()">Галерея</button><span>·</span><button onclick="showAbout()">Про гру</button></div></nav></section>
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
    player = { name, traits: {}, personality: {}, personalityCompleted: false };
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

function showSaves(){
app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content"><p class="eyebrow">ТВОЇ МОМЕНТИ</p><h1 class="section-title">Збереження</h1><p class="section-lead">Збережені моменти твоєї історії будуть зібрані тут.</p><div class="empty-state"><div class="empty-symbol">◇</div><h2>Поки що тут тихо</h2><p>Почни пригоду — і важливі моменти з'являться у цьому просторі.</p><button class="panel-primary" onclick="newGame()">Створити історію <span>→</span></button></div></section><footer class="menu-footer"><span>© DREAMWALKER</span><span>ЗБЕРІГАЙ ВАЖЛИВЕ</span></footer></main>`;
}

function showSettings(){
app.innerHTML = `<main class="menu sub-menu"><div class="sub-menu-header"><button class="back-link" onclick="showMenu()">← ГОЛОВНЕ МЕНЮ</button><span class="brand-mark">✦ DREAMWALKER</span></div><section class="sub-menu-content"><p class="eyebrow">ТВОЄ СЕРЕДОВИЩЕ</p><h1 class="section-title">Налаштування</h1><p class="section-lead">Зроби подорож комфортною для себе.</p><div class="settings-card">
<div class="setting-row"><div><b>Музика</b><small>Гучність музичного супроводу</small></div><strong id="musicLabel">${settings.music}%</strong><input id="music" type="range" min="0" max="100" value="${settings.music}"></div>
<div class="setting-row"><div><b>Звуки</b><small>Атмосфера та звукові ефекти</small></div><strong id="soundLabel">${settings.sound}%</strong><input id="sound" type="range" min="0" max="100" value="${settings.sound}"></div>
<div class="setting-row"><div><b>Швидкість тексту</b><small>Темп появи діалогів</small></div><strong id="textLabel">${settings.textSpeed}/10</strong><input id="textSpeed" type="range" min="1" max="10" value="${settings.textSpeed}"></div>
<div class="setting-row setting-select-row"><div><b>Мова</b><small>Мова інтерфейсу</small></div><select id="language"><option ${settings.language==="Українська"?"selected":""}>Українська</option><option ${settings.language==="English"?"selected":""}>English</option></select></div>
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
