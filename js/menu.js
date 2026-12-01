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

<div class="menu">


<h1 class="logo">
DREAMWALKER
</h1>



<div class="menu-buttons">


<button onclick="newGame()">
Нова гра
</button>



<button onclick="continueGame()">
Продовжити
</button>



<button onclick="showChapters()">
Розділи
</button>



<button onclick="showSaves()">
Збереження
</button>



<button onclick="showSettings()">
Налаштування
</button>



<button onclick="showGallery()">
Галерея
</button>



<button onclick="showAbout()">
Про гру
</button>



</div>


</div>

`;

}



// =========================
// NEW GAME
// =========================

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

app.innerHTML=`

<div class="menu">


<h1 class="logo">
Продовжити
</h1>


<div class="menu-buttons">

<p>
Збережень поки немає
</p>


<button onclick="showMenu()">
← Назад
</button>


</div>


</div>

`;

}



// =========================
// CHAPTERS
// =========================

function showChapters(){

app.innerHTML=`

<div class="menu">


<h1 class="logo">
Розділи
</h1>



<div class="chapters-panel">



<div class="chapter-card">


<h2>
🌙 Пролог
</h2>


<p>
Незнайоме місто
</p>


<button onclick="newGame()">
▶ Почати
</button>


</div>



<div class="chapter-card locked">

<h2>
🔒 Розділ 1
</h2>


<p>
Завершіть пролог
</p>


</div>



<div class="chapter-card locked">

<h2>
🔒 Розділ 2
</h2>


<p>
Недоступно
</p>


</div>



<div class="chapter-card locked">

<h2>
🔒 Розділ 3
</h2>


<p>
Недоступно
</p>


</div>



<button onclick="showMenu()">
← Назад
</button>



</div>


</div>

`;

}



// =========================
// SAVES
// =========================

function showSaves(){

app.innerHTML=`

<div class="menu">


<h1 class="logo">
Збереження
</h1>



<div class="menu-buttons">


<p>
Слотів поки немає
</p>



<button onclick="showMenu()">
← Назад
</button>



</div>


</div>

`;

}



// =========================
// SETTINGS
// =========================

function showSettings(){


app.innerHTML=`

<div class="menu">


<h1 class="logo">
Налаштування
</h1>



<div class="settings-panel">


<label id="musicLabel">
🎵 Музика: ${settings.music}%
</label>


<input 
id="music"
type="range"
min="0"
max="100"
value="${settings.music}"
>



<label id="soundLabel">
🔊 Звуки: ${settings.sound}%
</label>


<input 
id="sound"
type="range"
min="0"
max="100"
value="${settings.sound}"
>



<label id="textLabel">
💬 Швидкість тексту: ${settings.textSpeed}
</label>


<input 
id="textSpeed"
type="range"
min="1"
max="10"
value="${settings.textSpeed}"
>



<label>
🌐 Мова
</label>


<select id="language">

<option>
Українська
</option>

<option>
English
</option>

</select>



<label class="checkbox">

<input 
type="checkbox"
id="autosave"
${settings.autosave ? "checked":""}
>

Автозбереження

</label>



<button onclick="applySettings()">
Зберегти
</button>



<button onclick="showMenu()">
← Назад
</button>



</div>


</div>

`;



document.getElementById("music").oninput=function(){

document.getElementById("musicLabel").innerHTML =
"🎵 Музика: "+this.value+"%";

};



document.getElementById("sound").oninput=function(){

document.getElementById("soundLabel").innerHTML =
"🔊 Звуки: "+this.value+"%";

};



document.getElementById("textSpeed").oninput=function(){

document.getElementById("textLabel").innerHTML =
"💬 Швидкість тексту: "+this.value;

};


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

app.innerHTML=`

<div class="menu">


<h1 class="logo">
Галерея
</h1>


<button class="game-button" onclick="showMenu()">
← Назад
</button>


</div>

`;

}



// =========================
// ABOUT
// =========================

function showAbout(){

app.innerHTML=`

<div class="menu">


<h1 class="logo">
DREAMWALKER
</h1>



<p>
Візуальна новела про мрії,
страхи та шлях до мети.
</p>



<button class="game-button" onclick="showMenu()">
← Назад
</button>



</div>

`;

}



// START

showMenu();
