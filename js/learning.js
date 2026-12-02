/* DREAMWALKER — story-led English learning */
(function(){
"use strict";
var KEY="dreamwalkerLearning";
var lessons={
prologue:[
{en:"to find your place",uk:"знайти своє місце",note:"Про відчуття належності та пошук себе.",ex:"I am still trying to find my place.",exuk:"Я все ще намагаюся знайти своє місце."},
{en:"to take a chance",uk:"скористатися шансом",note:"Коли вирішуєш ризикнути й спробувати.",ex:"Maybe I should take a chance.",exuk:"Можливо, мені варто скористатися шансом."},
{en:"to make a choice",uk:"зробити вибір",note:"Корисний вираз для розмов про рішення.",ex:"Every choice changes something.",exuk:"Кожен вибір щось змінює."},
{en:"to be afraid of",uk:"боятися чогось",note:"Після afraid of зазвичай іменник або дієслово з -ing.",ex:"I am afraid of failing.",exuk:"Я боюся зазнати невдачі."}
],
chapter1:[
{en:"to make it",uk:"досягти успіху; впоратися",note:"Розмовний вираз: досягти мети або впоратися.",ex:"I hope I can make it.",exuk:"Сподіваюся, я зможу досягти успіху."},
{en:"first impression",uk:"перше враження",note:"Те, що думаєш про людину під час першої зустрічі.",ex:"First impressions can be misleading.",exuk:"Перше враження може бути оманливим."},
{en:"to fit in",uk:"влитися в колектив; почуватися своєю",note:"Про те, як стати частиною нової компанії.",ex:"I wonder if I will fit in here.",exuk:"Цікаво, чи зможу я тут влитися в колектив."},
{en:"to feel overwhelmed",uk:"почуватися приголомшеною",note:"Коли подій, емоцій або справ стає забагато.",ex:"I feel overwhelmed.",exuk:"Я почуваюся приголомшеною."},
{en:"to figure out",uk:"розібратися; з'ясувати",note:"Неформальне й дуже поширене дієслово.",ex:"We will figure it out together.",exuk:"Ми розберемося з цим разом."},
{en:"to keep in touch",uk:"підтримувати зв'язок",note:"Коли хочеш не втрачати контакт.",ex:"Let's keep in touch.",exuk:"Давай підтримувати зв'язок."},
{en:"to look forward to",uk:"з нетерпінням чекати на",note:"Після to тут іде іменник або дієслово з -ing.",ex:"I am looking forward to meeting everyone.",exuk:"Я з нетерпінням чекаю на знайомство з усіма."},
{en:"to make an effort",uk:"докладати зусиль",note:"Про свідоме старання заради результату.",ex:"She always makes an effort.",exuk:"Вона завжди докладає зусиль."}
]};
var ui={
uk:{back:"← До історії",title:"Твоя англійська",sub:"Вчи мову природно — через історію, яку вже любиш.",words:"Мій словник",practice:"Мініпрактика",saved:"Збережено",save:"Додати до словника",remove:"Видалити",empty:"Тут поки порожньо. Зберігай вирази під час історії.",known:"Позначити як вивчене",start:"Почати практику",noWords:"Спершу збережи кілька слів у словник.",story:"Англійська з цієї сцени",hint:"Подивись значення, пояснення та приклад.",example:"Приклад",added:"Додано до словника",already:"Уже у словнику",result:"Результат практики",next:"Далі",finish:"Завершити",correct:"Саме так!",wrong:"Не зовсім. Правильна відповідь:",close:"Закрити"},
en:{back:"← Back to story",title:"Your English",sub:"Learn naturally through the story you already love.",words:"My dictionary",practice:"Quick practice",saved:"Saved",save:"Add to dictionary",remove:"Remove",empty:"Nothing here yet. Save expressions as you meet them in the story.",known:"Mark as learned",start:"Start practice",noWords:"Save a few expressions to your dictionary first.",story:"English from this scene",hint:"Explore the meaning, note and example.",example:"Example",added:"Added to your dictionary",already:"Already in your dictionary",result:"Practice result",next:"Next",finish:"Finish",correct:"That's right!",wrong:"Not quite. The correct answer:",close:"Close"}
};
function lang(){return window.settings&&settings.language==="en"?"en":"uk";}
function t(k){return ui[lang()][k]||k;}
function read(){try{var d=JSON.parse(localStorage.getItem(KEY)||"{}");return{words:Array.isArray(d.words)?d.words:[],learned:Array.isArray(d.learned)?d.learned:[],sessions:Number(d.sessions)||0,best:Number(d.best)||0};}catch(e){return{words:[],learned:[],sessions:0,best:0};}}
function write(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){console.warn("English progress could not be saved",e);}}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function overlay(html){var old=document.getElementById("dw-learning-overlay");if(old)old.remove();var el=document.createElement("div");el.id="dw-learning-overlay";el.className="dw-learning-overlay";el.innerHTML=html;document.body.appendChild(el);return el;}
function currentWord(){var name=(typeof currentSceneName!=="undefined"?currentSceneName:""),group=name.indexOf("chapter1")===0?"chapter1":"prologue",list=lessons[group],step=Math.max(0,Number(typeof currentStep!=="undefined"?currentStep:0)||0);return list[step%list.length];}
function add(w){var d=read();if(d.words.some(function(x){return x.en===w.en;}))return false;d.words.unshift(Object.assign({},w,{addedAt:Date.now()}));write(d);return true;}
window.openStoryEnglish=function(){
var w=currentWord(),saved=read().words.some(function(x){return x.en===w.en;}),el=overlay('<section class="dw-learn-card dw-story-card"><button class="dw-learn-close" onclick="closeLearningOverlay()">×</button><p class="dw-learn-kicker">DREAMWALKER · ENGLISH MOMENT</p><h2>'+t("story")+'</h2><p class="dw-learn-sub">'+t("hint")+'</p><article class="dw-word-feature"><span class="dw-word-label">EXPRESSION</span><h3>'+esc(w.en)+'</h3><p class="dw-word-translation">'+esc(w.uk)+'</p><p class="dw-word-note">'+esc(w.note)+'</p><div class="dw-example"><small>'+t("example")+'</small><b>'+esc(w.ex)+'</b><span>'+esc(w.exuk)+'</span></div></article><button class="dw-learn-primary" id="dw-add-word">'+(saved?t("saved"):t("save"))+' ✦</button><button class="dw-learn-quiet" onclick="openLearningCenter(true)">'+t("words")+' →</button></section>');
el.querySelector("#dw-add-word").addEventListener("click",function(){var ok=add(w),b=el.querySelector("#dw-add-word");b.textContent=ok?t("added"):t("already");b.disabled=true;});
};
window.closeLearningOverlay=function(){var e=document.getElementById("dw-learning-overlay");if(e)e.remove();};
window.openLearningCenter=function(fromGame){window.__dwLearningReturn=!!fromGame;render("words");};
function render(tab){
var d=read(),words=d.words;
var rows=words.map(function(w,i){var known=d.learned.indexOf(w.en)>=0;return'<article class="dw-dictionary-row"><div class="dw-dictionary-index">'+String(i+1).padStart(2,"0")+'</div><div class="dw-dictionary-main"><b>'+esc(w.en)+'</b><span>'+esc(w.uk)+'</span><small>'+esc(w.ex)+'</small></div><button class="dw-known '+(known?"is-known":"")+'" onclick="dwToggleLearned(\''+encodeURIComponent(w.en)+'\')">'+(known?"✓":"○")+'</button><button class="dw-remove" onclick="dwRemoveWord(\''+encodeURIComponent(w.en)+'\')">×</button></article>';}).join("");
var body=tab==="practice"?(words.length<2?'<div class="dw-learn-empty"><span>✧</span><h3>'+t("noWords")+'</h3></div>':'<div class="dw-practice-intro"><div class="dw-practice-symbol">Aa</div><h2>'+t("practice")+'</h2><p>'+words.length+' · '+t("words")+'</p><button class="dw-learn-primary" onclick="dwStartPractice()">'+t("start")+' →</button></div>'):(rows||'<div class="dw-learn-empty"><span>✧</span><h3>'+t("empty")+'</h3></div>');
overlay('<main class="dw-learning-page"><header class="dw-learning-header"><button class="dw-learning-back" onclick="closeLearningCenter()">'+t("back")+'</button><span>✦ DREAMWALKER</span></header><section class="dw-learning-content"><p class="dw-learn-kicker">A LITTLE ENGLISH, A LITTLE EVERY DAY</p><h1>'+t("title")+'</h1><p class="dw-learn-sub">'+t("sub")+'</p><div class="dw-learning-stats"><div><b>'+words.length+'</b><span>'+t("words")+'</span></div><div><b>'+d.learned.length+'</b><span>'+t("known")+'</span></div><div><b>'+d.best+'</b><span>'+t("result")+'</span></div></div><nav class="dw-learning-tabs"><button class="'+(tab==="words"?"active":"")+'" onclick="dwRenderLearning(\'words\')">'+t("words")+'</button><button class="'+(tab==="practice"?"active":"")+'" onclick="dwRenderLearning(\'practice\')">'+t("practice")+'</button></nav><section class="dw-learning-list">'+body+'</section></section></main>');
}
window.dwRenderLearning=render;
window.closeLearningCenter=function(){window.closeLearningOverlay();if(window.__dwLearningReturn&&typeof currentScene!=="undefined"&&currentScene){window.__dwLearningReturn=false;window.showStep();window.togglePause(false);}else{window.__dwLearningReturn=false;window.showMenu();}};
window.dwToggleLearned=function(encoded){var word=decodeURIComponent(encoded),d=read();d.learned=d.learned.indexOf(word)>=0?d.learned.filter(function(x){return x!==word;}):d.learned.concat(word);write(d);render("words");};
window.dwRemoveWord=function(encoded){var word=decodeURIComponent(encoded),d=read();d.words=d.words.filter(function(x){return x.en!==word;});d.learned=d.learned.filter(function(x){return x!==word;});write(d);render("words");};
window.dwStartPractice=function(){
var d=read(),pool=d.words.slice();if(pool.length<2)return;var questions=pool.slice().sort(function(){return Math.random()-.5;}).slice(0,Math.min(5,pool.length)),i=0,score=0;
function show(){
var w=questions[i],opts=[w.uk].concat(pool.filter(function(x){return x.en!==w.en;}).sort(function(){return Math.random()-.5;}).slice(0,3).map(function(x){return x.uk;})).sort(function(){return Math.random()-.5;});
var html='<section class="dw-learn-card dw-quiz-card"><p class="dw-learn-kicker">DREAMWALKER · PRACTICE</p><div class="dw-quiz-progress"><span style="width:'+(i/questions.length*100)+'%"></span></div><p class="dw-quiz-count">'+(i+1)+' / '+questions.length+'</p><h2>What does this expression mean?</h2><h3>'+esc(w.en)+'</h3><div class="dw-quiz-options">'+opts.map(function(v,n){return'<button data-answer="'+n+'">'+esc(v)+'</button>';}).join("")+'</div><p class="dw-quiz-feedback" id="dw-quiz-feedback"></p><button class="dw-learn-primary" id="dw-quiz-next" hidden>'+(i===questions.length-1?t("finish"):t("next"))+' →</button></section>';
var el=overlay(html);el.querySelectorAll("[data-answer]").forEach(function(btn){btn.addEventListener("click",function(){if(el.dataset.answered)return;el.dataset.answered="1";var ok=btn.textContent===w.uk;if(ok)score++;el.querySelectorAll("[data-answer]").forEach(function(b){b.disabled=true;if(b.textContent===w.uk)b.classList.add("correct");});if(!ok)btn.classList.add("incorrect");el.querySelector("#dw-quiz-feedback").textContent=ok?t("correct"):t("wrong")+" "+w.uk;el.querySelector("#dw-quiz-next").hidden=false;});});
el.querySelector("#dw-quiz-next").addEventListener("click",function(){i++;if(i<questions.length)show();else{var state=read();state.sessions++;state.best=Math.max(state.best,score);write(state);overlay('<section class="dw-learn-card dw-quiz-card"><p class="dw-learn-kicker">DREAMWALKER · PRACTICE</p><div class="dw-practice-symbol">✦</div><h2>'+t("result")+'</h2><strong class="dw-quiz-result">'+score+' / '+questions.length+'</strong><p>'+t("correct")+'</p><button class="dw-learn-primary" onclick="openLearningCenter(true)">'+t("back")+'</button></section>');}});
}
show();
};
})();