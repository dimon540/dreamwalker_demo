// DREAMWALKER — visual novel runner
// Scene 1 data and its artwork are intentionally left untouched.

let currentScene = null;
let currentSceneName = null;
let currentStep = 0;
let typing = false;
let typingTimer = null;
let sceneMusic = null;
let citySound = null;
let sceneTransitioning = false;
let chapterTransitionTimer = null;

function startScene(sceneName) {
    sceneTransitioning = false;
    const scene = scenes[sceneName];
    if (!scene) {
        console.error("Сцена не найдена:", sceneName);
        return;
    }
    currentSceneName = sceneName;
    currentScene = scene;
    currentStep = 0;
    if (sceneName === "scene4") {
        window.__dreamAlarmPlayed = false;
        window.__dreamPhonePlayed = false;
    }
    try { playSceneAudio(sceneName); } catch (error) { console.warn("Аудіо сцени недоступне:", error); }
    showStep();
}

function getStoryProgressPercent() {
    const chapterOrder = ["chapter1", "chapter1_2", "chapter1_3", "chapter1_4", "chapter1_5", "chapter1_6", "chapter1_7", "chapter1_8", "chapter1_9", "chapter1_10", "chapter1_11"];
    if (!currentSceneName || !currentSceneName.startsWith("chapter1")) {
        return currentScene?.steps?.length ? Math.round(((currentStep + 1) / currentScene.steps.length) * 100) : 0;
    }
    let total = 0;
    let completed = 0;
    chapterOrder.forEach(name => {
        const length = scenes[name]?.steps?.length || 0;
        total += length;
        if (name === currentSceneName) completed += currentStep + 1;
        else if (chapterOrder.indexOf(name) < chapterOrder.indexOf(currentSceneName)) completed += length;
    });
    return total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
}
function showStep() {
    if (!currentScene || !currentScene.steps[currentStep]) return;
    clearInterval(typingTimer);
    typing = false;

    const sourceStep = currentScene.steps[currentStep];
    const step = typeof window.dwLocalizedStep === "function" ? window.dwLocalizedStep(sourceStep) : sourceStep;
    try { if (typeof registerCharacterDiscoveries === "function") registerCharacterDiscoveries(sourceStep); } catch (error) { console.warn("Не вдалося оновити журнал персонажів:", error); }
    try { if (typeof window.discoverRelationshipFromSpeaker === "function") window.discoverRelationshipFromSpeaker(sourceStep.speaker); } catch (error) { console.warn("Не вдалося оновити взаємини:", error); }
    saveGameProgress();
    try { updateSceneAudio(currentSceneName, currentStep, currentScene.steps.length); } catch (error) { console.warn("Не вдалося оновити аудіо:", error); }
    try { updateChapterAudio(currentSceneName, sourceStep); } catch (error) { console.warn("Не вдалося оновити аудіо глави:", error); }
    try { playDreamSceneAudio(currentSceneName, currentStep, currentScene.steps.length); } catch (error) { console.warn("Аудіоефекти сцени недоступні:", error); }
    const isChoice = Array.isArray(step.choices) && step.choices.length > 0;
    const progressPercent = getStoryProgressPercent();
    const speakerMarkup = step.speaker
        ? `<div class="speaker character-speaker"><span class="speaker-orbit">✦</span>${escapeHtml(step.speaker)}</div>`
        : step.name === true
            ? `<div class="speaker"><span class="speaker-orbit">✦</span>${escapeHtml(player.name || "Єва")}</div>`
            : `<div class="speaker narrator"><span class="speaker-orbit">✧</span>Оповідач</div>`;

    app.innerHTML = `
      <main class="screen screen-intro">
        <div class="screen">
          <div id="background" class="background-show"></div>
          <div class="scene-vignette"></div>
          <div class="scene-topbar"><div class="scene-brand"><span>✦</span> DREAMWALKER</div><div class="scene-progress"><span style="width:${progressPercent}%"></span></div><button class="scene-learning" type="button" onclick="openStoryEnglish()" aria-label="English moment">EN <span>✦</span></button><button class="scene-pause" type="button" onclick="togglePause()" aria-label="Пауза">Ⅱ</button></div>
          <div id="dialogue-box">
            <div class="dialogue-topline"><span class="dialogue-chapter">${escapeHtml(typeof window.dwTranslate === "function" ? window.dwTranslate(currentScene.title || "DREAMWALKER") : (currentScene.title || "DREAMWALKER"))}</span><span class="dialogue-counter">${String(currentStep + 1).padStart(2,"0")} / ${String(currentScene.steps.length).padStart(2,"0")}</span></div>
            ${speakerMarkup}
            <div id="dialogue" aria-live="polite"></div>
            <div id="choice-list" class="choice-list"></div>
            <button id="next-button" class="game-button" type="button" ${isChoice ? "hidden" : ""}>
              ${step.chapterEnding ? "Завершити главу" : step.ending ? (currentSceneName === "scene4" ? "Завершити пролог" : "Завершити") : "Далі"} <i>→</i>
            </button>
          </div>
        </div>
        <div id="pause-layer" class="pause-layer" hidden><div class="pause-card"><p class="pause-kicker">DREAMWALKER</p><div class="pause-star">✦</div><h2>Перепочинь</h2><p>Твоя історія зачекає.</p><button class="pause-resume" onclick="togglePause(false)">Повернутися до історії <span>→</span></button><button class="pause-journal" onclick="openCharacterJournalFromGame()">Профілі та журнал персонажів</button><button class="pause-journal" onclick="openRelationships(true)">${settings.language === "en" ? "Relationships · bonds and memories" : "Взаємини · зв’язки та спогади"}</button><button class="pause-journal" onclick="openCharacterStatsFromGame()">${settings.language === "en" ? "Character traits · heroine’s profile" : "Особистість · риси героїні"}</button><button class="pause-journal" onclick="openInGameSettings()">Налаштування</button><button class="pause-journal" onclick="openStoryEnglish()">English · вивчати слова</button><section id="ingame-settings" class="ingame-settings" hidden><p class="pause-kicker">ТВОЄ СЕРЕДОВИЩЕ</p><h3>Налаштування</h3><label class="ingame-setting"><span>Музика <b id="game-music-value">${settings.music}%</b></span><input id="game-music" type="range" min="0" max="100" value="${settings.music}"></label><label class="ingame-setting"><span>Звуки <b id="game-sound-value">${settings.sound}%</b></span><input id="game-sound" type="range" min="0" max="100" value="${settings.sound}"></label><label class="ingame-setting"><span>Швидкість тексту <b id="game-text-value">${settings.textSpeed}/10</b></span><input id="game-text" type="range" min="1" max="10" value="${settings.textSpeed}"></label><label class="ingame-setting ingame-setting-toggle"><span>Автозбереження</span><input id="game-autosave" type="checkbox" ${settings.autosave?"checked":""}></label><label class="ingame-setting"><span>Мова</span><select id="game-language"><option value="uk" ${settings.language!=="en"?"selected":""}>Українська</option><option value="en" ${settings.language==="en"?"selected":""}>English</option></select></label><div class="ingame-settings-actions"><button class="pause-resume" onclick="applyInGameSettings()">Зберегти <span>→</span></button><button class="pause-menu" onclick="closeInGameSettings()">Назад</button></div></section><button class="pause-menu" onclick="exitToMenu()">Зберегти й вийти до меню</button></div></div>
      </main>
    `;

    const nextButton = document.getElementById("next-button");
    if (nextButton) {
        nextButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            nextStep();
        });
    }

    const bg = document.getElementById("background");
    bg.className = "background-show";
    if (step.visual && step.visual.startsWith("chapter-")) {
        bg.classList.add("chapter-background");
        bg.style.backgroundImage = "none";
        bg.innerHTML = renderChapterPlaceholder(step.visual);
    } else if (step.visual === "morning-room") {
        bg.classList.add("background-morning-room");
        const roomFocus = currentSceneName === "scene4" && currentStep >= 11 ? "message" : currentSceneName === "scene4" && currentStep >= 10 ? "phone" : "default";
        bg.classList.add(`room-focus-${roomFocus}`);
        bg.style.backgroundImage = "none";
        bg.innerHTML = `
          <div class="room-window"><div class="window-sky"></div><div class="window-sun"></div><div class="window-city"></div><div class="window-mullion vertical"></div><div class="window-mullion horizontal"></div><div class="curtain curtain-left"></div><div class="curtain curtain-right"></div></div>
          <div class="room-wall-art"><span>✦</span><i></i><b></b></div>
          <div class="room-lamp"><i></i><b></b></div>
          <div class="room-nightstand"><div class="nightstand-drawer"></div><div class="room-clock"><span>07:14</span></div><div class="room-phone"><i></i></div></div>
          <div class="room-bed"><div class="bed-headboard"></div><div class="bed-pillow"></div><div class="bed-duvet"></div></div>
          <div class="room-sunlight"></div>
          <div class="room-phone-card"><span class="phone-card-brand">✦ AURORA ENTERTAINMENT</span><b>Відкрито набір талантів</b><small>Зроби перший крок до своєї мрії.</small></div>
        `;
    } else {
        bg.style.backgroundImage = step.background ? `url("${step.background}")` : "none";
    }
    if (step.camera === "close") bg.classList.add("camera-close");
    if (step.camera === "far") bg.classList.add("camera-far");
    if (step.visual === "whiteout") bg.classList.add("background-whiteout");

    const dialogue = document.getElementById("dialogue");
    dialogue.style.fontSize = "";
    typeText(step.text || "", dialogue);
    window.onresize = () => fitDialogueText(dialogue);

    if (isChoice) {
        const list = document.getElementById("choice-list");
        step.choices.forEach((choice, index) => {
            const button = document.createElement("button");
            button.className = "choice-button";
            button.type = "button";
            button.textContent = choice.label;
            button.addEventListener("click", () => chooseOption(index));
            list.appendChild(button);
        });
    }
}

function renderChapterPlaceholder(visual) {
    const labelMap = {
        "chapter-room": "HOME", "chapter-packing": "HOME", "chapter-travel": "CITY LINE",
        "chapter-station": "ARRIVAL", "chapter-lobby": "AURORA ENTERTAINMENT",
        "chapter-auditorium": "AURORA · TALENT PROGRAM", "chapter-lounge": "LOUNGE",
        "chapter-studio": "CREATIVE LAB", "chapter-corridor": "AURORA",
        "chapter-night": "CITY LIGHTS", "chapter-dorm": "RESIDENCE",
        "chapter-dorm-lounge": "RESIDENCE · COMMON AREA", "chapter-elevator": "27F"
    };
    const safeVisual = /^[a-z0-9-]+$/.test(visual) ? visual : "chapter-room";
    return [
      '<div class="chapter-visual-art visual-' + safeVisual + '">',
      '<div class="chapter-art-atmosphere"></div>',
      '<div class="chapter-art-skyline"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>',
      '<div class="chapter-art-window"><div class="chapter-art-window-glow"></div></div>',
      '<div class="chapter-art-architecture"><i></i><i></i><i></i><i></i></div>',
      '<div class="chapter-art-furniture"><i></i><i></i><i></i></div>',
      '<div class="chapter-art-sign">' + (labelMap[safeVisual] || "DREAMWALKER") + '</div>',
      '<div class="chapter-art-floor"></div><div class="chapter-art-grain"></div></div>'
    ].join("");
}
function fitDialogueText(target) {
    if (!target) return;
    const computed = window.getComputedStyle(target);
    const baseSize = parseFloat(computed.fontSize) || 18;
    const minSize = window.innerWidth <= 700 ? 12 : 13;
    let size = baseSize;
    target.style.fontSize = size + "px";
    while (target.scrollHeight > target.clientHeight + 1 && size > minSize) {
        size -= 0.5;
        target.style.fontSize = size + "px";
    }
}

function typeText(value, target) {
    target.textContent = "";
    target.style.fontSize = "";
    const text = String(value);
    let index = 0;
    typing = true;
    const speed = Math.max(12, 48 - ((Number(settings?.textSpeed) || 5) * 4));
    typingTimer = setInterval(() => {
        target.textContent += text[index] || "";
        index += 1;
        if (index % 12 === 0) fitDialogueText(target);
        if (index >= text.length) {
            clearInterval(typingTimer);
            typing = false;
            fitDialogueText(target);
        }
    }, speed);
}

function revealCurrentText() {
    clearInterval(typingTimer);
    const target = document.getElementById("dialogue");
    if (target && currentScene?.steps[currentStep]) {
        target.textContent = (typeof window.dwTranslate === "function" ? window.dwTranslate(currentScene.steps[currentStep].text || "") : (currentScene.steps[currentStep].text || ""));
        fitDialogueText(target);
    }
    typing = false;
}

function chooseOption(index) {
    const step = currentScene?.steps[currentStep];
    const choice = step?.choices?.[index];
    if (!choice) return;

    if (!player.traits) player.traits = {};
    if (typeof window.applyRelationshipChoice === "function") window.applyRelationshipChoice(choice, { scene: currentSceneName, step: currentStep, choiceIndex: index, sceneTitle: currentScene.title || currentSceneName });
    if (choice.stat) {
        player.traits[choice.stat] = (player.traits[choice.stat] || 0) + 1;
        if (typeof recordCharacterStat === "function") recordCharacterStat(choice.stat, 1, {
            choiceLabel: choice.label, sceneTitle: currentScene.title || currentSceneName, sceneName: currentSceneName, stepIndex: currentStep
        });
    }
    if (typeof savePlayer === "function") savePlayer();

    const followUp = Array.isArray(choice.after)
        ? choice.after.map(item => ({ ...item, visual: item.visual || step.visual }))
        : [];
    if (followUp.length) currentScene.steps.splice(currentStep + 1, 0, ...followUp);

    currentScene.steps[currentStep] = {
        name: true,
        text: choice.reply,
        camera: "close",
        background: step.background,
        visual: step.visual,
        afterChoice: true
    };
    showStep();
}

function nextStep() {
    if (sceneTransitioning) return;
    if (typing) {
        revealCurrentText();
        return;
    }

    const step = currentScene?.steps[currentStep];
    if (step?.choices?.length) return;

    if (step?.ending) {
        stopSceneAudio();
        if (currentSceneName === "scene4") {
            showChapterTransition();
        } else if (step.chapterEnding || currentSceneName.startsWith("chapter1")) {
            showChapterEnd();
        } else {
            showMenu();
        }
        return;
    }

    currentStep += 1;
    if (currentStep < currentScene.steps.length) {
        showStep();
        return;
    }

    const next = step?.nextScene || ({
        scene1: "scene2",
        scene2: "scene3",
        scene3: "scene4"
    }[currentSceneName]);

    if (next && scenes[next]) transitionToScene(next);
    else showMenu();
}

function showChapterEnd() {
    sceneTransitioning = false;
    if (chapterTransitionTimer) { clearTimeout(chapterTransitionTimer); chapterTransitionTimer = null; }
    app.innerHTML = [
      '<main class="chapter-transition chapter-ready chapter-end-screen"><div class="chapter-stars"></div>',
      '<div class="chapter-orbit chapter-orbit-one"></div><div class="chapter-orbit chapter-orbit-two"></div>',
      '<header class="chapter-transition-brand"><span>✦</span> DREAMWALKER</header>',
      '<section class="chapter-transition-content"><p class="chapter-transition-kicker">ПЕРША ЧАСТИНА ТВОЄЇ ІСТОРІЇ</p>',
      '<div class="chapter-transition-symbol">✧</div><p class="chapter-transition-number">ГЛАВА <b>01</b></p>',
      '<h1>НОВИЙ ГОРИЗОНТ</h1><p class="chapter-transition-quote">Іноді найважливіші відповіді починаються з нового запитання.</p>',
      '<p class="chapter-coming-soon">Далі — особиста розмова, яка може змінити все.</p>',
      '<button class="chapter-return-button" type="button" onclick="showMenu()">До головного меню <span>→</span></button></section>',
      '<footer class="chapter-transition-footer"><span>ТВОЯ ІСТОРІЯ ПРОДОВЖУЄТЬСЯ</span><span>01 / ∞</span></footer></main>'
    ].join("");
}
function showChapterTransition() {
    sceneTransitioning = true;
    if (chapterTransitionTimer) clearTimeout(chapterTransitionTimer);

    app.innerHTML = `
      <main class="chapter-transition chapter-loading">
        <div class="chapter-stars"></div>
        <div class="chapter-orbit chapter-orbit-one"></div>
        <div class="chapter-orbit chapter-orbit-two"></div>
        <header class="chapter-transition-brand"><span>✦</span> DREAMWALKER</header>
        <section class="chapter-transition-content">
          <p class="chapter-transition-kicker">ПРОЛОГ ЗАВЕРШЕНО</p>
          <div class="chapter-transition-symbol">✧</div>
          <p class="chapter-transition-number">ГЛАВА <b>01</b></p>
          <h1>НОВИЙ ГОРИЗОНТ</h1>
          <p class="chapter-transition-quote">Кожна велика історія починається з одного кроку.</p>
          <div class="chapter-loading-track"><span></span></div>
          <p class="chapter-loading-label">ГОТУЄМО НАСТУПНИЙ РОЗДІЛ</p>
        </section>
        <footer class="chapter-transition-footer"><span>ТВОЯ ІСТОРІЯ ПРОДОВЖУЄТЬСЯ</span><span>01 / ∞</span></footer>
      </main>
    `;

    chapterTransitionTimer = window.setTimeout(() => {
        chapterTransitionTimer = null;
        if (scenes.chapter1 && Array.isArray(scenes.chapter1.steps) && scenes.chapter1.steps.length) {
            startScene("chapter1");
        } else {
            showChapterWaitingCard();
        }
    }, 2600);
}

function showChapterWaitingCard() {
    sceneTransitioning = false;
    app.innerHTML = `
      <main class="chapter-transition chapter-ready">
        <div class="chapter-stars"></div>
        <div class="chapter-orbit chapter-orbit-one"></div>
        <div class="chapter-orbit chapter-orbit-two"></div>
        <header class="chapter-transition-brand"><span>✦</span> DREAMWALKER</header>
        <section class="chapter-transition-content">
          <p class="chapter-transition-kicker">ПРОЛОГ ЗАВЕРШЕНО</p>
          <div class="chapter-transition-symbol">✧</div>
          <p class="chapter-transition-number">ГЛАВА <b>01</b></p>
          <h1>НОВИЙ ГОРИЗОНТ</h1>
          <p class="chapter-transition-quote">Кожна велика історія починається з одного кроку.</p>
          <p class="chapter-coming-soon">Наступна частина твоєї історії вже близько.</p>
          <button class="chapter-return-button" type="button" onclick="showMenu()">Повернутися до меню <span>→</span></button>
        </section>
        <footer class="chapter-transition-footer"><span>ТВОЯ ІСТОРІЯ ПРОДОВЖУЄТЬСЯ</span><span>01 / ∞</span></footer>
      </main>
    `;
}

function transitionToScene(nextSceneName) {
    if (sceneTransitioning) return;
    const targetScene = scenes[nextSceneName];
    if (!targetScene || !Array.isArray(targetScene.steps) || !targetScene.steps.length) {
        console.error("Не вдалося відкрити наступну сцену:", nextSceneName);
        sceneTransitioning = false;
        showMenu();
        return;
    }

    sceneTransitioning = true;
    const screen = document.querySelector(".screen-intro");
    if (!screen) {
        startScene(nextSceneName);
        return;
    }

    screen.classList.add("scene-transition-out");
    // Keep the transition short, then replace the old scene with the next one.
    setTimeout(() => {
        try {
            startScene(nextSceneName);
        } catch (error) {
            console.error("Помилка переходу між сценами:", error);
            sceneTransitioning = false;
            showMenu();
        }
    }, 650);
}

function playSceneAudio(sceneName) {
    // Keep the city ambience and music alive across scene 1 -> scene 2.
    if (sceneName === "scene1") {
        stopSceneAudio();

        sceneMusic = new Audio("assets/music/scene1.mp3");
        sceneMusic.loop = true;
        sceneMusic.volume = (Number(settings.music ?? 70) / 100) * 0.7;

        citySound = new Audio("assets/sounds/city.mp3");
        citySound.loop = true;
        citySound.volume = (Number(settings.sound ?? 80) / 100) * 0.25;

        sceneMusic.play().catch(error => console.info("Музика недоступна:", error));
        citySound.play().catch(error => console.info("Звук міста недоступний:", error));
        return;
    }

    if (sceneName === "scene2") {
        // Do not restart audio at the transition; fade it during this scene.
        updateSceneAudio(sceneName, 0, scenes.scene2.steps.length);
        return;
    }

    // Scene 3 intentionally becomes silent as the dream city disappears.
    stopSceneAudio();
}

function updateSceneAudio(sceneName, stepIndex, totalSteps) {
    if (sceneName !== "scene2" || !citySound) return;

    const progress = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 1;
    const fade = Math.max(0, 1 - progress);
    citySound.volume = (Number(settings.sound ?? 80) / 100) * 0.25 * fade;

    if (sceneMusic) {
        sceneMusic.volume = (Number(settings.music ?? 70) / 100) * 0.7 * (1 - progress * 0.75);
    }
}

function stopSceneAudio() {
    stopDreamLayers();
    if (typeof stopChapterAudio === "function") stopChapterAudio();
    [sceneMusic, citySound].forEach(audio => {
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
    });
    sceneMusic = null;
    citySound = null;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}


// Procedural sound design for the later prologue scenes.
// No external audio files are required; all layers are generated with Web Audio.
let dreamAudio = null;
let dreamAudioNodes = [];
let dreamAudioMaster = null;
const chapterOneShots = new Set();

function audioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!dreamAudio) { dreamAudio = new Ctx(); dreamAudioMaster = dreamAudio.createGain(); dreamAudioMaster.gain.value = (Number(settings?.sound ?? 80) / 100); dreamAudioMaster.connect(dreamAudio.destination); }
    if (dreamAudio.state === "suspended") dreamAudio.resume().catch(() => {});
    return dreamAudio;
}

function makeNoise(ctx) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.22;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
}

function stopDreamLayers() {
    dreamAudioNodes.forEach(node => {
        try { if (node.stop) node.stop(); } catch (_) {}
        try { if (node.disconnect) node.disconnect(); } catch (_) {}
    });
    dreamAudioNodes = [];
}

function tone(ctx, frequency, type, volume, destination) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(destination || dreamAudioMaster || ctx.destination);
    osc.start();
    dreamAudioNodes.push(osc, gain);
    return { osc, gain };
}

function noiseLayer(ctx, volume, filterType, cutoff) {
    const source = makeNoise(ctx);
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    filter.type = filterType;
    filter.frequency.value = cutoff;
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(dreamAudioMaster || ctx.destination);
    source.start();
    dreamAudioNodes.push(source, filter, gain);
    return { source, filter, gain };
}

function playDreamSceneAudio(sceneName, stepIndex, totalSteps) {
    const ctx = audioContext();
    if (!ctx) return;
    const progress = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 1;

    // The dream city has already fallen silent by scene 3, but the walk
    // toward the door must still have a living, audible atmosphere.
    if (sceneName === "scene2") {
        if (!dreamAudioNodes.length) {
            const wind = noiseLayer(ctx, 0.00001, "lowpass", 430);
            wind.gain.gain.setTargetAtTime(0.026, ctx.currentTime, 2.2);
            const distant = noiseLayer(ctx, 0.00001, "bandpass", 980);
            distant.gain.gain.setTargetAtTime(0.009, ctx.currentTime, 2.8);
            const hum = tone(ctx, 82.41, "sine", 0.00001);
            hum.gain.gain.setTargetAtTime(0.014, ctx.currentTime, 3);
        }
        const fade = Math.max(0, 1 - progress * 0.94);
        const gains = dreamAudioNodes.filter(n => n && n.gain && typeof n.gain.setTargetAtTime === "function");
        gains.forEach((n, i) => n.gain.setTargetAtTime([0.026, 0.009, 0.014][i] * fade, ctx.currentTime, 1.1));
        return;
    }

    if (sceneName === "scene3") {
        if (!dreamAudioNodes.length) {
            const lowWind = noiseLayer(ctx, 0.00001, "lowpass", 360);
            lowWind.gain.gain.setTargetAtTime(0.032, ctx.currentTime, 2.5);
            const airyWind = noiseLayer(ctx, 0.00001, "bandpass", 720);
            airyWind.gain.gain.setTargetAtTime(0.012, ctx.currentTime, 3);
            const lowPad = tone(ctx, 146.83, "sine", 0.00001);
            lowPad.gain.gain.setTargetAtTime(0.025, ctx.currentTime, 3.5);
            const highPad = tone(ctx, 220, "sine", 0.00001);
            highPad.gain.gain.setTargetAtTime(0.010, ctx.currentTime, 4);
            const shimmer = tone(ctx, 587.33, "sine", 0.00001);
            shimmer.gain.gain.setTargetAtTime(0.0025, ctx.currentTime, 4.5);
        }
        // The atmosphere gently opens as the white door comes into view,
        // then recedes into complete silence as the whiteout takes over.
        const rise = Math.min(1, 0.72 + progress * 0.45);
        const fade = progress > 0.88 ? Math.max(0, 1 - (progress - 0.88) / 0.12) : 1;
        const targets = [0.032, 0.012, 0.025, 0.010, 0.0025];
        let gainIndex = 0;
        dreamAudioNodes.forEach(node => {
            if (node && node.gain && typeof node.gain.setTargetAtTime === "function") {
                node.gain.setTargetAtTime(targets[gainIndex++] * rise * fade, ctx.currentTime, 1.4);
            }
        });
        return;
    }

    if (sceneName === "scene4") {
        if (!dreamAudioNodes.length) {
            const room = noiseLayer(ctx, 0.00001, "lowpass", 210);
            room.gain.gain.setTargetAtTime(0.012, ctx.currentTime, 2.5);
            const morningAir = noiseLayer(ctx, 0.00001, "highpass", 1700);
            morningAir.gain.gain.setTargetAtTime(0.0025, ctx.currentTime, 3);
            const warmTone = tone(ctx, 196, "sine", 0.00001);
            warmTone.gain.gain.setTargetAtTime(0.003, ctx.currentTime, 4);
        }

        if (stepIndex === 1 && !window.__dreamAlarmPlayed) {
            window.__dreamAlarmPlayed = true;
            [0, 0.42, 0.84, 1.26, 1.68].forEach((delay, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.value = i % 2 ? 880 : 660;
                gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + delay + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.24);
                osc.connect(gain); gain.connect(dreamAudioMaster || ctx.destination);
                osc.start(ctx.currentTime + delay); osc.stop(ctx.currentTime + delay + 0.26);
            });
        }
        if (stepIndex === 10 && !window.__dreamPhonePlayed) {
            window.__dreamPhonePlayed = true;
            [784, 1046, 1318].forEach((hz, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine"; osc.frequency.value = hz;
                gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.12);
                gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + i * 0.12 + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.12 + 0.38);
                osc.connect(gain); gain.connect(dreamAudioMaster || ctx.destination);
                osc.start(ctx.currentTime + i * 0.12); osc.stop(ctx.currentTime + i * 0.12 + 0.4);
            });
        }
        return;
    }

    stopDreamLayers();
}

function saveGameProgress(force){if(!currentScene||(!force&&!settings?.autosave))return;try{localStorage.setItem("dreamwalkerProgress",JSON.stringify({sceneName:currentSceneName,step:currentStep,sceneData:currentScene,player:player,updatedAt:Date.now()}));}catch(e){console.warn("Не вдалося зберегти прогрес",e);}}
function resumeGame(){let d=null;try{d=JSON.parse(localStorage.getItem("dreamwalkerProgress")||"null");}catch(e){}if(!d?.sceneData?.steps?.length){newGame();return;}if(d.player){player=d.player;if(typeof window.restoreRelationshipData==="function")window.restoreRelationshipData(player.relationshipData);savePlayer();}currentSceneName=d.sceneName;currentScene=d.sceneData;currentStep=Math.max(0,Math.min(Number(d.step)||0,currentScene.steps.length-1));playSceneAudio(currentSceneName);showStep();}
function applyRuntimeSettings(){
    const musicLevel=Math.max(0,Math.min(1,Number(settings.music??70)/100));
    const soundLevel=Math.max(0,Math.min(1,Number(settings.sound??80)/100));
    if(sceneMusic){const progress=currentSceneName==="scene2"&&currentScene?.steps?.length>1?currentStep/(currentScene.steps.length-1):0;sceneMusic.volume=musicLevel*0.7*(currentSceneName==="scene2"?(1-progress*0.75):1);}
    if(citySound){const progress=currentSceneName==="scene2"&&currentScene?.steps?.length>1?currentStep/(currentScene.steps.length-1):0;citySound.volume=soundLevel*0.25*(currentSceneName==="scene2"?(1-progress):1);}
    chapterAmbience.forEach((audio,index)=>fadeChapterAudio(audio,musicLevel*0.58*(index===0?1:0.58),250));
    chapterOneShots.forEach(audio=>{if(!audio.paused)audio.volume=soundLevel*0.72;});
    if(dreamAudioMaster&&dreamAudio)dreamAudioMaster.gain.setTargetAtTime(soundLevel,dreamAudio.currentTime,0.08);
}
function togglePause(force){const layer=document.getElementById("pause-layer");if(!layer)return;const open=typeof force==="boolean"?force:layer.hidden;layer.hidden=!open;if(open){clearInterval(typingTimer);typing=false;revealCurrentText();const panel=document.getElementById("ingame-settings");if(panel)panel.hidden=true;}}
function openInGameSettings(){const panel=document.getElementById("ingame-settings");if(!panel)return;panel.hidden=false;["music","sound","text","autosave"].forEach(key=>{const input=document.getElementById("game-"+key);if(!input)return;const label=document.getElementById("game-"+key+"-value");if(label)label.textContent=key==="text"?input.value+"/10":input.value+"%";input.oninput=()=>{if(label)label.textContent=key==="text"?input.value+"/10":input.value+"%";};});}
function closeInGameSettings(){const panel=document.getElementById("ingame-settings");if(panel)panel.hidden=true;}
function applyInGameSettings(){settings.music=Number(document.getElementById("game-music").value);settings.sound=Number(document.getElementById("game-sound").value);settings.textSpeed=Number(document.getElementById("game-text").value);settings.autosave=document.getElementById("game-autosave").checked;settings.language=document.getElementById("game-language").value;saveSettings();applyRuntimeSettings();showStep();togglePause(true);}
function exitToMenu(){saveGameProgress(true);stopSceneAudio();showMenu();}
document.addEventListener("keydown",e=>{if(!document.querySelector(".screen"))return;if(e.key==="Escape"){e.preventDefault();togglePause();}else if((e.key===" "||e.key==="Enter")&&!e.repeat&&e.target?.tagName!=="BUTTON"&&document.getElementById("pause-layer")?.hidden!==false){e.preventDefault();nextStep();}});


// Chapter 1 audio: layered ambience with gentle crossfades between locations.
let chapterAmbience = [];
let chapterAmbienceKey = "";
let chapterLastVisual = "";
let chapterOneShotKey = "";
let chapterAudioFadeTimers = new Map();

function chapterAudioVolume(kind) {
    const level = (typeof settings !== "undefined" && settings) ? Number(kind === "bed" ? settings.music : settings.sound) : (kind === "bed" ? 70 : 80);
    const value = Number.isFinite(level) ? level / 100 : (kind === "bed" ? 0.7 : 0.8);
    return Math.max(0, Math.min(1, value * (kind === "bed" ? 0.58 : 0.72)));
}

function fadeChapterAudio(audio, targetVolume, duration = 750, onComplete) {
    if (!audio) return;
    const previousTimer = chapterAudioFadeTimers.get(audio);
    if (previousTimer) window.clearInterval(previousTimer);

    const startVolume = Number.isFinite(audio.volume) ? audio.volume : 0;
    const startedAt = Date.now();
    const tick = () => {
        const progress = Math.min(1, (Date.now() - startedAt) / duration);
        audio.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * progress));
        if (progress >= 1) {
            const timer = chapterAudioFadeTimers.get(audio);
            if (timer) window.clearInterval(timer);
            chapterAudioFadeTimers.delete(audio);
            if (onComplete) onComplete();
        }
    };
    if (duration <= 0) {
        audio.volume = targetVolume;
        if (onComplete) onComplete();
        return;
    }
    const timer = window.setInterval(tick, 35);
    chapterAudioFadeTimers.set(audio, timer);
    tick();
}

function fadeOutChapterAudio(audio, duration = 650) {
    fadeChapterAudio(audio, 0, duration, () => {
        try { audio.pause(); audio.currentTime = 0; } catch (_) {}
    });
}

function stopChapterAudio() {
    chapterAmbience.forEach(audio => fadeOutChapterAudio(audio, 500));
    chapterAmbience = [];
    chapterAmbienceKey = "";
    chapterLastVisual = "";
    chapterOneShotKey = "";
}

function playChapterOneShot(file, volume = 0.45) {
    if (!file) return;
    const audio = new Audio("assets/sounds/" + file);
    audio.volume = chapterAudioVolume("fx") * (volume / 0.45);
    chapterOneShots.add(audio);
    audio.addEventListener("ended", () => chapterOneShots.delete(audio), { once: true });
    audio.play().catch(error => { chapterOneShots.delete(audio); console.warn("Не вдалося відтворити ефект:", file, error); });
}

function setChapterAmbience(files) {
    const key = files.join("|");
    if (key === chapterAmbienceKey) return;

    const previousLayers = chapterAmbience.slice();
    previousLayers.forEach(audio => fadeOutChapterAudio(audio, 850));

    chapterAmbience = [];
    chapterAmbienceKey = key;

    files.forEach((file, index) => {
        const audio = new Audio("assets/music/" + file);
        audio.loop = true;
        audio.volume = 0;
        chapterAmbience.push(audio);
        const targetVolume = chapterAudioVolume("bed") * (index === 0 ? 1 : 0.58);
        audio.play().then(() => {
            // Ignore a late play() resolution if this layer has already been replaced.
            if (chapterAmbience.includes(audio)) fadeChapterAudio(audio, targetVolume, 950);
            else fadeOutChapterAudio(audio, 350);
        }).catch(error => {
            console.warn("Не вдалося відтворити атмосферу:", file, error);
            if (chapterAmbienceKey === key) chapterAmbienceKey = "";
        });
    });
}

function updateChapterAudio(sceneName, step) {
    if (!sceneName || !sceneName.startsWith("chapter1")) {
        if (chapterAmbience.length) stopChapterAudio();
        return;
    }

    const visual = step.visual || "";
    const ambienceByVisual = {
        "chapter-room": [],
        "chapter-packing": [],
        "chapter-travel": ["train_ambience.mp3", "train_rail.mp3"],
        "chapter-station": ["station_ambience.mp3", "city_ambience.mp3", "crowd_murmur.mp3"],
        "chapter-lobby": ["lobby_ambience.mp3", "crowd_murmur.mp3"],
        "chapter-auditorium": ["lobby_ambience.mp3", "crowd_murmur.mp3"],
        "chapter-lounge": ["lobby_ambience.mp3", "crowd_murmur.mp3"],
        "chapter-studio": ["studio_roomtone.mp3"],
        "chapter-corridor": ["lobby_ambience.mp3"],
        "chapter-night": ["night_city.mp3"],
        "chapter-dorm": ["studio_roomtone.mp3"],
        "chapter-dorm-lounge": ["lobby_ambience.mp3"],
        "chapter-elevator": ["studio_roomtone.mp3"]
    };

    const beds = ambienceByVisual[visual] || [];
    setChapterAmbience(beds);

    if (visual !== chapterLastVisual) {
        if (visual === "chapter-station") playChapterOneShot("lobby_footsteps.mp3", 0.35);
        if (visual === "chapter-lobby") playChapterOneShot("lobby_footsteps.mp3", 0.30);
        if (visual === "chapter-studio") playChapterOneShot("keyboard_typing.mp3", 0.28);
        if (visual === "chapter-dorm") playChapterOneShot("phone_notification.mp3", 0.30);
        if (visual === "chapter-dorm-lounge") playChapterOneShot("lobby_footsteps.mp3", 0.24);
        chapterLastVisual = visual;
    }

    const text = String(step.text || "");
    if (/ліфт зупиняється|лунає тихий сигнал/i.test(text) && chapterOneShotKey !== "elevator-arrival") {
        playChapterOneShot("elevator_ding.mp3", 0.42);
        chapterOneShotKey = "elevator-arrival";
    }
    const cue = /телефон|повідомлен|сповіщенн|вібрує/i.test(text) ? "phone" :
        /натискаєш|відкриваєш застосунок|відкриваєш лист/i.test(text) ? "touch" : "";
    if (cue && cue !== chapterOneShotKey) {
        if (cue === "phone") playChapterOneShot("phone_notification_alt.mp3", 0.30);
        if (cue === "touch") playChapterOneShot("phone_typing.mp3", 0.22);
    }
    if (!cue) chapterOneShotKey = "";
    else chapterOneShotKey = cue;
}
