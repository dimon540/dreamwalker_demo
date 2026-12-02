/* DREAMWALKER — contextual English, spaced repetition and character conversations */
(function () {
"use strict";
var KEY = "dreamwalkerLearning";
var day = 24 * 60 * 60 * 1000;
var lessons = {
prologue: [
{en:"to find your place",uk:"знайти своє місце",note:"Про відчуття належності та пошук себе.",ex:"I am still trying to find my place.",exuk:"Я все ще намагаюся знайти своє місце."},
{en:"to take a chance",uk:"скористатися шансом",note:"Коли вирішуєш ризикнути й спробувати.",ex:"Maybe I should take a chance.",exuk:"Можливо, мені варто скористатися шансом."},
{en:"to make a choice",uk:"зробити вибір",note:"Корисний вираз для розмов про рішення.",ex:"Every choice changes something.",exuk:"Кожен вибір щось змінює."},
{en:"to be afraid of",uk:"боятися чогось",note:"Після afraid of зазвичай іменник або дієслово з -ing.",ex:"I am afraid of failing.",exuk:"Я боюся зазнати невдачі."}
],
chapter1: [
{en:"to make it",uk:"досягти успіху; впоратися",note:"Розмовний вираз: досягти мети або впоратися.",ex:"I hope I can make it.",exuk:"Сподіваюся, я зможу досягти успіху."},
{en:"first impression",uk:"перше враження",note:"Те, що думаєш про людину під час першої зустрічі.",ex:"First impressions can be misleading.",exuk:"Перше враження може бути оманливим."},
{en:"to fit in",uk:"влитися в колектив; почуватися своєю",note:"Про те, як стати частиною нової компанії.",ex:"I wonder if I will fit in here.",exuk:"Цікаво, чи зможу я тут влитися в колектив."},
{en:"to feel overwhelmed",uk:"почуватися приголомшеною",note:"Коли подій, емоцій або справ стає забагато.",ex:"I feel overwhelmed.",exuk:"Я почуваюся приголомшеною."},
{en:"to figure out",uk:"розібратися; з'ясувати",note:"Неформальне й дуже поширене дієслово.",ex:"We will figure it out together.",exuk:"Ми розберемося з цим разом."},
{en:"to keep in touch",uk:"підтримувати зв'язок",note:"Коли хочеш не втрачати контакт.",ex:"Let's keep in touch.",exuk:"Давай підтримувати зв'язок."},
{en:"to look forward to",uk:"з нетерпінням чекати на",note:"Після to тут іде іменник або дієслово з -ing.",ex:"I am looking forward to meeting everyone.",exuk:"Я з нетерпінням чекаю на знайомство з усіма."},
{en:"to make an effort",uk:"докладати зусиль",note:"Про свідоме старання заради результату.",ex:"She always makes an effort.",exuk:"Вона завжди докладає зусиль."}
]};
var contextual = [
{en:"to submit an application",uk:"подати заявку",note:"Формальний вираз для вступу, роботи чи участі у програмі.",ex:"I submitted my application yesterday.",exuk:"Я подала заявку вчора.",match:["заявк","подати","відбір","aurora entertainment"]},
{en:"to get shortlisted",uk:"пройти до короткого списку кандидатів",note:"Коли після першого відбору тебе залишають серед найперспективніших.",ex:"I was surprised to get shortlisted.",exuk:"Я здивувалася, що пройшла до короткого списку.",match:["пройшла попередній","етап відбору","кандидат"]},
{en:"to take the next step",uk:"зробити наступний крок",note:"Природний вираз, коли рухаєшся до нової мети.",ex:"Maybe this is the right time to take the next step.",exuk:"Можливо, зараз саме час зробити наступний крок.",match:["наступний етап","перший крок","майбутніх артистів","мрії"]},
{en:"to break the ice",uk:"розрядити напруження під час знайомства",note:"Сказати або зробити щось, щоб людям стало легше спілкуватися.",ex:"Rin tried to break the ice with a joke.",exuk:"Рін спробувала розрядити атмосферу жартом.",match:["рин","знайом","усміх","привіт","рада"]},
{en:"to make a good impression",uk:"справити гарне враження",note:"Часто вживається під час першої зустрічі чи співбесіди.",ex:"I want to make a good impression.",exuk:"Я хочу справити гарне враження.",match:["перше враження","зустріч","представ","знайом"]},
{en:"to work as a team",uk:"працювати командою",note:"Про спільну роботу, де важливий внесок кожного.",ex:"We need to learn to work as a team.",exuk:"Нам потрібно навчитися працювати командою.",match:["команд","разом","спільн","учасник","програм"]},
{en:"to meet expectations",uk:"відповідати очікуванням",note:"Вираз для вимог, критеріїв і результатів.",ex:"I hope my work will meet your expectations.",exuk:"Сподіваюся, моя робота відповідатиме вашим очікуванням.",match:["очікуван","критер","оцін","результат","ноа"]},
{en:"to work on a track",uk:"працювати над музичним треком",note:"Розмовний музичний вираз; track — окрема композиція.",ex:"We spent the evening working on a track.",exuk:"Ми провели вечір, працюючи над треком.",match:["студі","музик","мелод","запис","творч"]},
{en:"to settle in",uk:"облаштуватися на новому місці",note:"Про перші дні в новому місті, кімнаті чи колективі.",ex:"It took me a day to settle in.",exuk:"Мені знадобився день, щоб облаштуватися.",match:["кімнат","гуртожит","резиденц","розпаков","речі"]},
{en:"to be on the record",uk:"говорити офіційно, під запис",note:"Журналістський вираз: сказане можна цитувати з іменем співрозмовника.",ex:"Is this conversation on the record?",exuk:"Цю розмову можна цитувати з моїм ім'ям?",match:["журналіст","інтерв'ю","інтерв","кай","запитан","цитат"]},
{en:"to put someone at ease",uk:"допомогти комусь почуватися невимушено",note:"Коли співрозмовник знімає напруження та допомагає розслабитися.",ex:"Her calm voice put me at ease.",exuk:"Її спокійний голос допоміг мені розслабитися.",match:["спокійн","хвилю","нерв","напруж","підтрим"]},
{en:"to look up to someone",uk:"захоплюватися кимось; рівнятися на когось",note:"Коли людина є для тебе прикладом.",ex:"Many young artists look up to Astra.",exuk:"Багато молодих артистів рівняються на Астру.",match:["астра","відом","артистк","кумир","сцена"]}
];
var ui = {
uk:{back:"← До історії",title:"Твоя англійська",sub:"Вчи мову природно — через історію, яку вже любиш.",words:"Мій словник",practice:"Повторення",saved:"Збережено",save:"Додати до словника",remove:"Видалити",empty:"Тут поки порожньо. Зберігай вирази під час історії.",known:"Вивчено",start:"Почати повторення",noWords:"Спершу збережи кілька слів у словник.",story:"Англійська з цієї сцени",hint:"Цей вираз підібрано за контекстом поточної сцени.",example:"Приклад",added:"Додано до словника",already:"Уже у словнику",result:"Результат практики",next:"Далі",finish:"Завершити",correct:"Саме так!",wrong:"Не зовсім. Правильна відповідь:",close:"Закрити",due:"Час повторити",later:"Ще не час",conversation:"Розмови",reviewDue:"До повторення",noDue:"Усі слова на сьогодні повторено. Чудова робота!",choose:"Обери відповідь англійською",yourTurn:"Твоя черга",savePhrase:"Зберегти фразу",savedPhrase:"Фразу збережено",character:"Розмова з",say:"Скажи це англійською",meaning:"Значення",reviewAgain:"Повторити ще раз",dueIn:"Наступне повторення"}
,en:{back:"← Back to story",title:"Your English",sub:"Learn naturally through the story you already love.",words:"My dictionary",practice:"Review",saved:"Saved",save:"Add to dictionary",remove:"Remove",empty:"Nothing here yet. Save expressions as you meet them in the story.",known:"Learned",start:"Start review",noWords:"Save a few expressions to your dictionary first.",story:"English from this scene",hint:"This expression was selected from the current scene's context.",example:"Example",added:"Added to your dictionary",already:"Already in your dictionary",result:"Practice result",next:"Next",finish:"Finish",correct:"That's right!",wrong:"Not quite. The correct answer:",close:"Close",due:"Ready to review",later:"Not due yet",conversation:"Conversations",reviewDue:"Due for review",noDue:"All words reviewed for today. Well done!",choose:"Choose the reply in English",yourTurn:"Your turn",savePhrase:"Save phrase",savedPhrase:"Phrase saved",character:"Conversation with",say:"Say it in English",meaning:"Meaning",reviewAgain:"Review again",dueIn:"Next review"}
};
function lang(){return window.settings&&settings.language==="en"?"en":"uk";}
function t(k){return ui[lang()][k]||k;}
function read(){
try{
var d=JSON.parse(localStorage.getItem(KEY)||"{}");
return{words:Array.isArray(d.words)?d.words:[],learned:Array.isArray(d.learned)?d.learned:[],sessions:Number(d.sessions)||0,best:Number(d.best)||0};
}catch(e){return{words:[],learned:[],sessions:0,best:0};}
}
function write(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){console.warn("English progress could not be saved",e);}}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function overlay(html){var old=document.getElementById("dw-learning-overlay");if(old)old.remove();var el=document.createElement("div");el.id="dw-learning-overlay";el.className="dw-learning-overlay";el.innerHTML=html;document.body.appendChild(el);return el;}
function allWords(){return lessons.prologue.concat(lessons.chapter1,contextual);}
function currentWord(){
var name=typeof currentSceneName!=="undefined"?currentSceneName:"";
var group=name.indexOf("chapter1")===0?"chapter1":"prologue";
var step=typeof currentScene!=="undefined"&&currentScene&&currentScene.steps?currentScene.steps[Number(currentStep)||0]:null;
var sceneTitle=typeof currentScene!=="undefined"&&currentScene?currentScene.title:"";
var context=[name, sceneTitle, step&&step.text, step&&step.speaker, step&&step.choices?step.choices.map(function(c){return c.label;}).join(" "):""].join(" ").toLowerCase();
var best=null,bestScore=0;
contextual.forEach(function(w){var score=w.match.reduce(function(total,term){return total+(context.indexOf(term)>=0?1:0);},0);if(score>bestScore){best=w;bestScore=score;}});
if(best&&bestScore)return best;
var list=lessons[group],index=Math.max(0,Number(typeof currentStep!=="undefined"?currentStep:0)||0);
return list[index%list.length];
}
function ensureReview(word){
if(!word.review||typeof word.review!=="object")word.review={reps:0,interval:0,dueAt:0,lastAt:0};
if(!Number.isFinite(Number(word.review.dueAt)))word.review.dueAt=0;
if(!Number.isFinite(Number(word.review.reps)))word.review.reps=0;
return word;
}
function add(w){
var d=read(),found=d.words.find(function(x){return x.en===w.en;});
if(found)return false;
var item=Object.assign({},w,{addedAt:Date.now(),review:{reps:0,interval:0,dueAt:Date.now(),lastAt:0}});
delete item.match;
d.words.unshift(item);write(d);return true;
}
function dueWords(d){var now=Date.now();return d.words.filter(function(w){ensureReview(w);return Number(w.review.dueAt||0)<=now;});}
function dueText(w){var at=Number(w.review&&w.review.dueAt)||0;if(at<=Date.now())return t("due");var mins=Math.ceil((at-Date.now())/60000);if(mins<60)return (lang()==="en"?"In ":"Через ")+mins+(lang()==="en"?" min":" хв");var days=Math.ceil(mins/1440);return (lang()==="en"?"In ":"Через ")+days+(lang()==="en"?" d":" дн.");}
window.openStoryEnglish=function(){
var w=currentWord(),saved=read().words.some(function(x){return x.en===w.en;}),el=overlay('<section class="dw-learn-card dw-story-card"><button class="dw-learn-close" onclick="closeLearningOverlay()">×</button><p class="dw-learn-kicker">DREAMWALKER · ENGLISH MOMENT</p><h2>'+t("story")+'</h2><p class="dw-learn-sub">'+t("hint")+'</p><article class="dw-word-feature"><span class="dw-word-label">EXPRESSION</span><h3>'+esc(w.en)+'</h3><p class="dw-word-translation">'+esc(w.uk)+'</p><p class="dw-word-note">'+esc(w.note)+'</p><div class="dw-example"><small>'+t("example")+'</small><b>'+esc(w.ex)+'</b><span>'+esc(w.exuk)+'</span></div></article><button class="dw-learn-primary" id="dw-add-word">'+(saved?t("saved"):t("save"))+' ✦</button><button class="dw-learn-quiet" onclick="openLearningCenter(true)">'+t("words")+' →</button></section>');
el.querySelector("#dw-add-word").addEventListener("click",function(){var ok=add(w),b=el.querySelector("#dw-add-word");b.textContent=ok?t("added"):t("already");b.disabled=true;});
};
window.closeLearningOverlay=function(){var e=document.getElementById("dw-learning-overlay");if(e)e.remove();};
window.openLearningCenter=function(fromGame){window.__dwLearningReturn=!!fromGame;render("words");};
function render(tab){
var d=read(),words=d.words,now=Date.now(),due=dueWords(d);
var rows=words.map(function(raw,i){
var w=ensureReview(raw),known=d.learned.indexOf(w.en)>=0,reviewDue=Number(w.review.dueAt||0)<=now;
return'<article class="dw-dictionary-row"><div class="dw-dictionary-index">'+String(i+1).padStart(2,"0")+'</div><div class="dw-dictionary-main"><b>'+esc(w.en)+'</b><span>'+esc(w.uk)+'</span><small>'+esc(w.ex||"")+'</small><em class="dw-review-state '+(reviewDue?"is-due":"")+'">'+esc(dueText(w))+(known?" · ✓":"")+'</em></div><button class="dw-known '+(known?"is-known":"")+'" onclick="dwToggleLearned(\''+encodeURIComponent(w.en)+'\')">'+(known?"✓":"○")+'</button><button class="dw-remove" onclick="dwRemoveWord(\''+encodeURIComponent(w.en)+'\')">×</button></article>';
}).join("");
var body="";
if(tab==="practice"){
body=words.length<2?'<div class="dw-learn-empty"><span>✧</span><h3>'+t("noWords")+'</h3></div>':
'<div class="dw-practice-intro"><div class="dw-practice-symbol">↻</div><h2>'+t("practice")+'</h2><p>'+due.length+' '+t("reviewDue")+' · '+words.length+' '+t("words")+'</p>'+(due.length===0?'<p class="dw-review-all-done">'+t("noDue")+'</p>':'')+'<button class="dw-learn-primary" onclick="dwStartPractice()">'+t("start")+' →</button></div>';
}else if(tab==="conversation"){
body='<div class="dw-conversation-grid">'+conversationCards()+'</div>';
}else{
body=rows||'<div class="dw-learn-empty"><span>✧</span><h3>'+t("empty")+'</h3></div>';
}
overlay('<main class="dw-learning-page"><header class="dw-learning-header"><button class="dw-learning-back" onclick="closeLearningCenter()">'+t("back")+'</button><span>✦ DREAMWALKER</span></header><section class="dw-learning-content"><p class="dw-learn-kicker">A LITTLE ENGLISH, A LITTLE EVERY DAY</p><h1>'+t("title")+'</h1><p class="dw-learn-sub">'+t("sub")+'</p><div class="dw-learning-stats"><div><b>'+words.length+'</b><span>'+t("words")+'</span></div><div><b>'+d.learned.length+'</b><span>'+t("known")+'</span></div><div><b>'+due.length+'</b><span>'+t("reviewDue")+'</span></div></div><nav class="dw-learning-tabs"><button class="'+(tab==="words"?"active":"")+'" onclick="dwRenderLearning(\'words\')">'+t("words")+'</button><button class="'+(tab==="practice"?"active":"")+'" onclick="dwRenderLearning(\'practice\')">'+t("practice")+(due.length?' · '+due.length:'')+'</button><button class="'+(tab==="conversation"?"active":"")+'" onclick="dwRenderLearning(\'conversation\')">'+t("conversation")+'</button></nav><section class="dw-learning-list">'+body+'</section></section></main>');
}
function conversationCards(){
var items=[
{id:"rin",name:"Rin",role:lang()==="en"?"A new friend":"Нова знайома",symbol:"☄",line:lang()==="en"?"A warm, easy first meeting.":"Легке перше знайомство."},
{id:"noah",name:"Noah",role:lang()==="en"?"Creative teamwork":"Творче завдання",symbol:"♟",line:lang()==="en"?"Talk through an idea with the producer.":"Обговори ідею з продюсером."},
{id:"kai",name:"Kai",role:lang()==="en"?"A journalist's question":"Розмова з журналістом",symbol:"◎",line:lang()==="en"?"Answer a question without losing your voice.":"Відповідай на запитання, не втрачаючи себе."},
{id:"astra",name:"Astra",role:lang()==="en"?"A moment of advice":"Кілька слів підтримки",symbol:"✦",line:lang()==="en"?"Find the words to talk about your dream.":"Знайди слова, щоб розповісти про мрію."}
];
return items.map(function(x){return'<button class="dw-conversation-card" onclick="dwStartConversation(\''+x.id+'\')"><span>'+x.symbol+'</span><b>'+x.name+'</b><small>'+x.role+'</small><em>'+x.line+'</em><i>→</i></button>';}).join("");
}
window.dwRenderLearning=render;
window.dwShowWords=function(){render("words");};
window.closeLearningCenter=function(){window.closeLearningOverlay();if(window.__dwLearningReturn&&typeof currentScene!=="undefined"&&currentScene){window.__dwLearningReturn=false;window.showStep();window.togglePause(false);}else{window.__dwLearningReturn=false;window.showMenu();}};
window.dwToggleLearned=function(encoded){
var word=decodeURIComponent(encoded),d=read(),item=d.words.find(function(x){return x.en===word;});
if(!item)return;
ensureReview(item);
if(d.learned.indexOf(word)>=0)d.learned=d.learned.filter(function(x){return x!==word;});
else{d.learned.push(word);item.review.reps=Math.max(1,item.review.reps||0);item.review.interval=1;item.review.dueAt=Date.now()+day;item.review.lastAt=Date.now();}
write(d);render("words");
};
window.dwRemoveWord=function(encoded){var word=decodeURIComponent(encoded),d=read();d.words=d.words.filter(function(x){return x.en!==word;});d.learned=d.learned.filter(function(x){return x!==word;});write(d);render("words");};
function scheduleReview(word,correct){
var d=read(),item=d.words.find(function(x){return x.en===word.en;});
if(!item)return;
ensureReview(item);
var r=item.review,now=Date.now();
if(correct){
r.reps=(r.reps||0)+1;
r.interval=r.reps===1?1:r.reps===2?3:r.reps===3?7:r.reps===4?14:30;
r.dueAt=now+r.interval*day;
if(r.reps>=2&&d.learned.indexOf(word.en)<0)d.learned.push(word.en);
}else{
r.reps=0;r.interval=0;r.dueAt=now+10*60*1000;
d.learned=d.learned.filter(function(x){return x!==word.en;});
}
r.lastAt=now;r.lastResult=correct?"correct":"again";write(d);
}
window.dwStartPractice=function(){
var d=read(),pool=d.words.slice().map(ensureReview);if(pool.length<2)return;
var due=pool.filter(function(w){return Number(w.review.dueAt||0)<=Date.now();});
var source=due.length?due:pool;
var questions=source.slice().sort(function(a,b){return Number(a.review.dueAt||0)-Number(b.review.dueAt||0);}).slice(0,Math.min(5,source.length));
if(questions.length<2)questions=pool.slice(0,Math.min(5,pool.length));
var i=0,score=0;
function show(){
var w=questions[i],opts=[w.uk].concat(pool.filter(function(x){return x.en!==w.en;}).sort(function(){return Math.random()-.5;}).slice(0,3).map(function(x){return x.uk;})).sort(function(){return Math.random()-.5;});
var html='<section class="dw-learn-card dw-quiz-card"><button class="dw-learn-close" onclick="dwRenderLearning(\'words\')">×</button><p class="dw-learn-kicker">DREAMWALKER · SPACED REVIEW</p><div class="dw-quiz-progress"><span style="width:'+(i/questions.length*100)+'%"></span></div><p class="dw-quiz-count">'+(i+1)+' / '+questions.length+'</p><h2>'+t("choose")+'</h2><h3>'+esc(w.en)+'</h3><div class="dw-quiz-options">'+opts.map(function(v,n){return'<button data-answer="'+n+'">'+esc(v)+'</button>';}).join("")+'</div><p class="dw-quiz-feedback" id="dw-quiz-feedback"></p><button class="dw-learn-primary" id="dw-quiz-next" hidden>'+(i===questions.length-1?t("finish"):t("next"))+' →</button></section>';
var el=overlay(html);
el.querySelectorAll("[data-answer]").forEach(function(btn){btn.addEventListener("click",function(){
if(el.dataset.answered)return;el.dataset.answered="1";
var ok=btn.textContent===w.uk;if(ok)score++;scheduleReview(w,ok);
el.querySelectorAll("[data-answer]").forEach(function(b){b.disabled=true;if(b.textContent===w.uk)b.classList.add("correct");});
if(!ok)btn.classList.add("incorrect");
el.querySelector("#dw-quiz-feedback").textContent=ok?t("correct"):t("wrong")+" "+w.uk;
el.querySelector("#dw-quiz-next").hidden=false;
});});
el.querySelector("#dw-quiz-next").addEventListener("click",function(){
i++;if(i<questions.length)show();else{
var state=read();state.sessions++;state.best=Math.max(state.best,score);write(state);
overlay('<section class="dw-learn-card dw-quiz-card"><p class="dw-learn-kicker">DREAMWALKER · SPACED REVIEW</p><div class="dw-practice-symbol">✦</div><h2>'+t("result")+'</h2><strong class="dw-quiz-result">'+score+' / '+questions.length+'</strong><p>'+t("correct")+'</p><button class="dw-learn-primary" onclick="dwRenderLearning(\'words\')">'+t("back")+'</button></section>');
}
});
}
show();
};
var conversations={
rin:[
{prompt:"Hi! You must be new here. I'm Rin.",translation:"Привіт! Ти, мабуть, тут новенька. Я Рін.",options:[["Nice to meet you, Rin. I'm glad to be here.","Приємно познайомитися, Рін. Я рада бути тут.",1],["I don't know this place.","Я не знаю цього місця.",0],["Give me the schedule.","Дай мені розклад.",0]],reply:"That's a lovely name! How are you feeling about the program?",replyUk:"Гарне ім'я! Як ти почуваєшся щодо програми?"},
{prompt:"A little nervous, to be honest. What about you?",translation:"Якщо чесно, трохи хвилююся. А ти?",options:[["Same here, but I'm excited to meet everyone.","Я теж, але мені цікаво познайомитися з усіма.",1],["I am nervous yesterday.","Учора я хвилююся.",0],["This is not my problem.","Це не моя проблема.",0]],reply:"We'll figure it out together. Come on, I'll show you around!",replyUk:"Ми разом у всьому розберемося. Ходімо, я все тобі покажу!"}
],
noah:[
{prompt:"We have one hour to develop a concept. What is your first thought?",translation:"У нас є година, щоб розробити концепцію. Яка твоя перша думка?",options:[["I'd like to explore a few ideas before choosing one.","Я хотіла б розглянути кілька ідей, перш ніж обрати одну.",1],["I don't have nothing to say.","Мені нічого сказати.",0],["You must do it for me.","Ти маєш зробити це за мене.",0]],reply:"Good. Tell me which direction feels the most original.",replyUk:"Добре. Розкажи, який напрям здається тобі найоригінальнішим."},
{prompt:"How would you explain the idea to the rest of the team?",translation:"Як би ти пояснила цю ідею решті команди?",options:[["I'd focus on the feeling we want the audience to remember.","Я б зосередилася на почутті, яке ми хочемо залишити аудиторії.",1],["I will say what I think yesterday.","Я скажу те, що думала вчора.",0],["I don't care about the audience.","Мені байдуже до аудиторії.",0]],reply:"That's a clear direction. Let's build on it.",replyUk:"Це чіткий напрям. Розвиватимемо його."}
],
kai:[
{prompt:"What made you apply to Aurora Entertainment?",translation:"Що спонукало тебе подати заявку до Aurora Entertainment?",options:[["I wanted to challenge myself and see how far I could go.","Я хотіла кинути собі виклик і побачити, як далеко зможу зайти.",1],["Because I am applied.","Тому що я подана.",0],["It was a mistake, maybe.","Можливо, це була помилка.",0]],reply:"And what do you hope people will understand about you?",replyUk:"А що, на твою думку, люди мають зрозуміти про тебе?"},
{prompt:"What would you like people to remember after hearing your music?",translation:"Що б ти хотіла, щоб люди запам'ятали після прослуховування твоєї музики?",options:[["I hope they remember how it made them feel.","Сподіваюся, вони запам'ятають, що відчували під час прослуховування.",1],["I want they remember me good.","Я хочу, щоб вони пам'ятали мене добре.",0],["I don't want to answer.","Я не хочу відповідати.",0]],reply:"I like that. Thank you for being honest.",replyUk:"Мені подобається така відповідь. Дякую за щирість."}
],
astra:[
{prompt:"You don't have to become someone else to deserve your place here.",translation:"Тобі не потрібно ставати кимось іншим, щоб заслуговувати на своє місце тут.",options:[["I sometimes forget that. I'm still learning to trust myself.","Я іноді про це забуваю. Я ще вчуся довіряти собі.",1],["I am agree with you.","Я погоджуюся з тобою.",0],["You are famous, so it is easy.","Ти знаменита, тому тобі легко.",0]],reply:"Then start with one honest choice. The rest will follow.",replyUk:"Тоді почни з одного чесного вибору. Решта прийде згодом."},
{prompt:"And what is the one thing you want to protect as you grow?",translation:"І що найважливіше ти хочеш зберегти, поки розвиваєшся?",options:[["I want to stay true to what I believe in.","Я хочу залишатися вірною тому, у що вірю.",1],["I want to stay the same forever.","Я хочу назавжди залишитися такою самою.",0],["I don't need to protect nothing.","Мені не потрібно нічого захищати.",0]],reply:"That's a good place to begin.",replyUk:"Це хороша точка, з якої можна почати."}
]
};
window.dwStartConversation=function(id){
var turns=conversations[id];if(!turns)return;
var names={rin:"Rin",noah:"Noah",kai:"Kai",astra:"Astra"},i=0,score=0,savedPhrase=null;
function show(){
var turn=turns[i],html='<section class="dw-learn-card dw-conversation-card-view"><button class="dw-learn-close" onclick="dwRenderLearning(\'words\')">×</button><p class="dw-learn-kicker">DREAMWALKER · '+esc(t("character").toUpperCase())+' '+names[id].toUpperCase()+'</p><div class="dw-conversation-progress"><span style="width:'+(i/turns.length*100)+'%"></span></div><div class="dw-conversation-speaker"><span>'+(id==="rin"?"☄":id==="noah"?"♟":id==="kai"?"◎":"✦")+'</span><b>'+names[id]+'</b></div><blockquote class="dw-conversation-line">'+esc(turn.prompt)+'</blockquote><p class="dw-conversation-translation">'+esc(turn.translation)+'</p><p class="dw-conversation-prompt">'+t("yourTurn")+" · "+t("choose")+'</p><div class="dw-quiz-options dw-conversation-options">'+turn.options.map(function(o,n){return'<button data-reply="'+n+'">'+esc(o[0])+'</button>';}).join("")+'</div><p class="dw-quiz-feedback" id="dw-conversation-feedback"></p><div class="dw-conversation-reply" id="dw-conversation-reply" hidden><b>'+esc(names[id])+'</b><p>'+esc(turn.reply)+'</p><small>'+esc(turn.replyUk)+'</small></div><button class="dw-learn-quiet" id="dw-save-conversation" hidden>'+t("savePhrase")+' +</button><button class="dw-learn-primary" id="dw-conversation-next" hidden>'+(i===turns.length-1?t("finish"):t("next"))+' →</button></section>';
var el=overlay(html);
el.querySelectorAll("[data-reply]").forEach(function(btn){btn.addEventListener("click",function(){
if(el.dataset.answered)return;el.dataset.answered="1";var choice=turn.options[Number(btn.dataset.reply)],ok=choice[2]===1;if(ok)score++;
el.querySelectorAll("[data-reply]").forEach(function(b){b.disabled=true;if(b.textContent===turn.options.find(function(o){return o[2]===1;})[0])b.classList.add("correct");});
if(!ok)btn.classList.add("incorrect");
el.querySelector("#dw-conversation-feedback").textContent=(ok?t("correct"):t("wrong")+" "+turn.options.find(function(o){return o[2]===1;})[0])+" — "+choice[1];
var reply=el.querySelector("#dw-conversation-reply");reply.hidden=false;
el.querySelector("#dw-save-conversation").hidden=false;
el.querySelector("#dw-conversation-next").hidden=false;
savedPhrase={en:turn.options.find(function(o){return o[2]===1;})[0],uk:turn.options.find(function(o){return o[2]===1;})[1],note:"Useful phrase from a conversation with "+names[id]+".",ex:turn.options.find(function(o){return o[2]===1;})[0],exuk:turn.options.find(function(o){return o[2]===1;})[1]};
});});
el.querySelector("#dw-save-conversation").addEventListener("click",function(){var ok=add(savedPhrase);this.textContent=ok?t("savedPhrase"):"✓ "+t("saved");this.disabled=true;});
el.querySelector("#dw-conversation-next").addEventListener("click",function(){i++;if(i<turns.length)show();else{var state=read();state.sessions++;state.best=Math.max(state.best,score);write(state);overlay('<section class="dw-learn-card dw-quiz-card"><p class="dw-learn-kicker">DREAMWALKER · CONVERSATION</p><div class="dw-practice-symbol">✦</div><h2>'+t("result")+'</h2><strong class="dw-quiz-result">'+score+' / '+turns.length+'</strong><p>'+esc(names[id])+' · '+(score===turns.length?t("correct"):t("reviewAgain"))+'</p><button class="dw-learn-primary" onclick="dwRenderLearning(\'words\')">'+t("back")+'</button></section>');}});
}
show();
};
})();