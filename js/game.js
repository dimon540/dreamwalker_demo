// DREAMWALKER — visual novel runner
// Scene 1 data and its artwork are intentionally left untouched.

let currentScene = null;
let currentSceneName = null;
let currentStep = 0;
let typing = false;
let typingTimer = null;
let sceneMusic = null;
let citySound = null;

function startScene(sceneName) {
    const scene = scenes[sceneName];
    if (!scene) {
        console.error("Сцена не найдена:", sceneName);
        return;
    }
    currentSceneName = sceneName;
    currentScene = scene;
    currentStep = 0;
    playSceneAudio(sceneName);
    showStep();
}

function showStep() {
    if (!currentScene || !currentScene.steps[currentStep]) return;
    clearInterval(typingTimer);
    typing = false;

    const step = currentScene.steps[currentStep];
    updateSceneAudio(currentSceneName, currentStep, currentScene.steps.length);
    const isChoice = Array.isArray(step.choices) && step.choices.length > 0;

    app.innerHTML = `
      <main class="screen screen-intro">
        <div class="screen">
          <div id="background" class="background-show"></div>
          <div id="dialogue-box">
            ${step.name === true ? `<div class="speaker">${escapeHtml(player.name)}</div>` : ""}
            <div id="dialogue" aria-live="polite"></div>
            <div id="choice-list" class="choice-list"></div>
          </div>
          <button id="next-button" class="game-button" onclick="nextStep()" ${isChoice ? "hidden" : ""}>
            ${step.ending ? "Завершить пролог" : "Далі"}
          </button>
        </div>
      </main>
    `;

    const bg = document.getElementById("background");
    bg.className = "background-show";
    if (step.visual === "morning-room") {
        bg.classList.add("background-morning-room");
        bg.style.backgroundImage = "none";
    } else {
        bg.style.backgroundImage = step.background ? `url("${step.background}")` : "none";
    }
    if (step.camera === "close") bg.classList.add("camera-close");
    if (step.camera === "far") bg.classList.add("camera-far");
    if (step.visual === "whiteout") bg.classList.add("background-whiteout");

    const dialogue = document.getElementById("dialogue");
    typeText(step.text || "", dialogue);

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

function typeText(value, target) {
    target.textContent = "";
    const text = String(value);
    let index = 0;
    typing = true;
    const speed = Math.max(12, 48 - ((Number(settings?.textSpeed) || 5) * 4));
    typingTimer = setInterval(() => {
        target.textContent += text[index] || "";
        index += 1;
        if (index >= text.length) {
            clearInterval(typingTimer);
            typing = false;
        }
    }, speed);
}

function revealCurrentText() {
    clearInterval(typingTimer);
    const target = document.getElementById("dialogue");
    if (target && currentScene?.steps[currentStep]) {
        target.textContent = currentScene.steps[currentStep].text || "";
    }
    typing = false;
}

function chooseOption(index) {
    const step = currentScene?.steps[currentStep];
    const choice = step?.choices?.[index];
    if (!choice) return;

    if (!player.traits) player.traits = {};
    if (choice.stat) {
        player.traits[choice.stat] = (player.traits[choice.stat] || 0) + 1;
    }
    if (typeof savePlayer === "function") savePlayer();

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
    if (typing) {
        revealCurrentText();
        return;
    }

    const step = currentScene?.steps[currentStep];
    if (step?.choices?.length) return;

    if (step?.ending) {
        stopSceneAudio();
        showMenu();
        return;
    }

    currentStep += 1;
    if (currentStep < currentScene.steps.length) {
        showStep();
        return;
    }

    const next = {
        scene1: "scene2",
        scene2: "scene3",
        scene3: "scene4"
    }[currentSceneName];

    if (next && scenes[next]) startScene(next);
    else showMenu();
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
