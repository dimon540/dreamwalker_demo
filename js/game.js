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
    playDreamSceneAudio(currentSceneName, currentStep, currentScene.steps.length);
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
    stopDreamLayers();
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

function audioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!dreamAudio) dreamAudio = new Ctx();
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
    gain.connect(destination || ctx.destination);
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
    gain.connect(ctx.destination);
    source.start();
    dreamAudioNodes.push(source, filter, gain);
    return { source, filter, gain };
}

function playDreamSceneAudio(sceneName, stepIndex, totalSteps) {
    const ctx = audioContext();
    if (!ctx) return;
    const progress = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 1;

    if (sceneName === "scene2") {
        if (!dreamAudioNodes.length) {
            const wind = noiseLayer(ctx, 0.00001, "lowpass", 520);
            wind.gain.gain.setTargetAtTime(0.035, ctx.currentTime, 1.8);
            const distant = noiseLayer(ctx, 0.00001, "bandpass", 1150);
            distant.gain.gain.setTargetAtTime(0.012, ctx.currentTime, 2.4);
            const hum = tone(ctx, 110, "sine", 0.00001);
            hum.gain.gain.setTargetAtTime(0.018, ctx.currentTime, 2.5);
            const shimmer = tone(ctx, 440, "sine", 0.00001);
            shimmer.gain.gain.setTargetAtTime(0.003, ctx.currentTime, 3);
        }
        const fade = Math.max(0, 1 - progress * 0.9);
        dreamAudioNodes.forEach(node => {
            if (node.gain && node.gain.gain) node.gain.gain.setTargetAtTime(
                (node === dreamAudioNodes[2] ? 0.012 : 0.025) * fade,
                ctx.currentTime, 0.8
            );
        });
        return;
    }

    if (sceneName === "scene3") {
        if (!dreamAudioNodes.length) {
            const pad = tone(ctx, 174.61, "sine", 0.00001);
            pad.gain.gain.setTargetAtTime(0.012, ctx.currentTime, 3);
            const upper = tone(ctx, 261.63, "sine", 0.00001);
            upper.gain.gain.setTargetAtTime(0.006, ctx.currentTime, 3.5);
            const air = noiseLayer(ctx, 0.00001, "lowpass", 850);
            air.gain.gain.setTargetAtTime(0.008, ctx.currentTime, 2.5);
        }
        const fade = Math.max(0, 1 - Math.max(0, progress - 0.72) / 0.28);
        dreamAudioNodes.forEach(node => {
            if (node.gain && node.gain.gain) node.gain.gain.setTargetAtTime(
                (node === dreamAudioNodes[2] ? 0.008 : 0.012) * fade,
                ctx.currentTime, 1.2
            );
        });
        return;
    }

    if (sceneName === "scene4") {
        if (!dreamAudioNodes.length) {
            const room = noiseLayer(ctx, 0.00001, "lowpass", 260);
            room.gain.gain.setTargetAtTime(0.009, ctx.currentTime, 2);
        }
        // A gentle two-note alarm at the awakening, then a short phone chime.
        if (stepIndex === 1 && !window.__dreamAlarmPlayed) {
            window.__dreamAlarmPlayed = true;
            [0, 0.42, 0.84, 1.26].forEach((delay, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.value = i % 2 ? 880 : 660;
                gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + delay + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.22);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(ctx.currentTime + delay); osc.stop(ctx.currentTime + delay + 0.24);
            });
        }
        if (stepIndex === 10 && !window.__dreamPhonePlayed) {
            window.__dreamPhonePlayed = true;
            [784, 1046].forEach((hz, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine"; osc.frequency.value = hz;
                gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.13);
                gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + i * 0.13 + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.13 + 0.42);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(ctx.currentTime + i * 0.13); osc.stop(ctx.currentTime + i * 0.13 + 0.45);
            });
        }
        return;
    }

    stopDreamLayers();
}
