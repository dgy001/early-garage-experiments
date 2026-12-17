// --- GFI: ZERO 归零 - CORE APP ENGINE (V3 TURBO) ---

const engine = new Engine();
engine.loadData(VOCAB_DATA, GRAMMAR_DATA);

let radar = null;
let currentItem = null;
let combo = 0;
let lastCardStartTime = 0;

// Game States
let isBossBattle = false;
let slicingActive = false;
let assemblyActive = false;
let bossHP = 100;
let playerHP = 100;

// Swipe State
let isDragging = false;
let startX = 0;
let currentX = 0;
const SWIPE_THRESHOLD = 150;

const views = {
    dashboard: document.getElementById('view-dashboard'),
    quiz: document.getElementById('view-quiz'),
    locked: document.getElementById('view-locked'),
    slicing: document.getElementById('view-slicing'),
    assembly: document.getElementById('view-assembly'),
    rapid: document.getElementById('view-rapid'),
    boss: document.getElementById('view-boss')
};

const ui = {
    masteryText: document.querySelector('.percentage'),
    masteredCount: document.getElementById('mastered-count'),
    totalCount: document.getElementById('total-count'),
    btnStart: document.getElementById('btn-start'),
    streakCount: document.getElementById('streak-count'),
    timeRemaining: document.getElementById('time-remaining'),
    cardContainer: document.querySelector('.card-container'),
    card: document.getElementById('learning-card'),
    questionText: document.querySelector('.question-text'),
    optionsContainer: document.getElementById('options-container'),
    tag: document.querySelector('.tag'),
    comboCount: document.getElementById('combo-count'),
    progressBar: document.getElementById('quiz-progress'),
};

const bossUI = {
    title: document.querySelector('.boss-title'),
    bossHPFill: document.getElementById('boss-hp-fill'),
    playerHPFill: document.getElementById('player-hp-fill'),
    questionText: document.getElementById('boss-question-text'),
    options: document.getElementById('boss-options'),
    card: document.getElementById('boss-card')
};

// --- INITIALIZATION ---
function init() {
    radar = new GFI_Visuals.RadarChart('radar-chart');
    updateDashboard();

    if (engine.isSessionLocked()) {
        switchView('locked');
        return;
    }

    ui.btnStart.addEventListener('click', startSession);
    initSwipe();

    // Heartbeat for time tracking
    setInterval(() => {
        if (!document.hidden && !views.dashboard.classList.contains('active')) {
            const used = engine.updateTime();
            if (engine.isSessionLocked()) endSession();
            updateTimeDisplay(used);
        }
    }, 1000);
}

function updateDashboard() {
    const stats = engine.getStats();
    ui.masteredCount.textContent = stats.mastered;
    ui.totalCount.textContent = stats.total;
    ui.masteryText.textContent = stats.percent + '%';
    ui.streakCount.textContent = engine.streak || 0;
    radar.draw(stats.radar);
    updateTimeDisplay(engine.dailyUsage);
}

function updateTimeDisplay(usedSeconds) {
    const remaining = Math.max(0, 3600 - usedSeconds);
    const mins = Math.floor(remaining / 60);
    ui.timeRemaining.textContent = `${mins}m`;
}

// --- SESSION FLOW ---
function startSession() {
    document.getElementById('vignette').classList.add('active');
    // Default to Rapid Choice for V4 Exam alignment
    startRapidMode();
}

function endSession() {
    switchView('dashboard');
    updateDashboard();
}

function switchView(viewName) {
    Object.values(views).forEach(el => {
        el.classList.add('hidden');
        el.classList.remove('active');
    });

    // Reset flags
    slicingActive = false;
    assemblyActive = false;
    rapidActive = false;
    isBossBattle = false;

    views[viewName].classList.remove('hidden');
    views[viewName].classList.add('active');

    // Gammification Juice
    if (viewName !== 'dashboard') {
        document.body.classList.add('invert-colors');
        setTimeout(() => document.body.classList.remove('invert-colors'), 100);
    }
}

// --- QUIZ / CARD MODE ---
function nextQuestion() {
    if (slicingActive || assemblyActive) return; // Prevent card logic overlap

    document.body.classList.remove('invert-colors');
    const activeCard = isBossBattle ? bossUI.card : ui.card;
    activeCard.style.transform = '';
    activeCard.style.opacity = '1';
    activeCard.style.transition = '';

    if (!isBossBattle) ui.cardContainer.classList.remove('swipe-left-potential', 'swipe-right-potential');

    currentItem = engine.getNextItem();

    // Trigger Boss?
    if (currentItem && engine.getStats().mastered > 0 && engine.getStats().mastered % 10 === 0 && !isBossBattle) {
        startBossBattle();
        return;
    }

    if (!currentItem) {
        showMasteryCelebration();
        return;
    }
    renderCard(currentItem);
}

function renderCard(item) {
    const container = isBossBattle ? bossUI.options : ui.optionsContainer;
    const txt = isBossBattle ? bossUI.questionText : ui.questionText;
    const tg = isBossBattle ? { set textContent(v) { } } : ui.tag;

    container.innerHTML = '';
    lastCardStartTime = Date.now();

    if (item.type === 'vocab') {
        tg.textContent = `VOCAB • UNIT ${item.unit}`;
        txt.textContent = item.word;
        const isTrue = Math.random() > 0.5;
        const displayMeaning = isTrue ? item.meaning : VOCAB_DATA[Math.floor(Math.random() * VOCAB_DATA.length)].meaning;
        const hint = document.createElement('div');
        hint.className = 'meaning-hint';
        hint.textContent = displayMeaning;
        container.appendChild(hint);
        (isBossBattle ? bossUI.card : ui.card).dataset.correctAction = isTrue ? 'right' : 'left';
    } else {
        tg.textContent = `GRAMMAR • STAGE ${item.level}`;
        txt.textContent = item.sentence.replace(item.answer, '_____');
        const distractors = GRAMMAR_DATA.filter(g => g.id !== item.id).map(g => g.answer);
        const distract = distractors[Math.floor(Math.random() * distractors.length)];
        const isTrue = Math.random() > 0.5;
        const options = document.createElement('div');
        options.className = 'grammar-options';
        options.innerHTML = `<span class="opt-l">← ${isTrue ? item.answer : distract}</span> <span class="opt-r">${isTrue ? distract : item.answer} →</span>`;
        container.appendChild(options);
        (isBossBattle ? bossUI.card : ui.card).dataset.correctAction = isTrue ? 'left' : 'right';
    }
}

// --- SLICING MODE (VOCAB) ---
let slicingItems = [];
let slicingCombo = 0;
let sliceSpeed = 2;

function startSlicingMode() {
    slicingActive = true;
    slicingCombo = 0;
    sliceSpeed = 2;
    document.getElementById('slicing-combo-count').textContent = '0';
    switchView('slicing');
    createFlashText("SLICING MODE", true);

    document.getElementById('slicing-container').innerHTML = '';
    slicingItems = [];
    spawnSlicingItem();
    requestAnimationFrame(updateSlicing);
}

function spawnSlicingItem() {
    if (!slicingActive) return;
    const item = engine.getNextItem();
    if (!item) { endSlicingMode(); return; }

    const container = document.getElementById('slicing-container');
    const el = document.createElement('div');
    el.className = 'slicing-item';
    el.textContent = item.word || item.answer;
    el.style.left = Math.random() * (container.clientWidth - 150) + 'px';
    el.style.top = '-50px';
    container.appendChild(el);

    slicingItems.push({ el, item, y: -50, speed: sliceSpeed + Math.random() * 2 });
    setTimeout(spawnSlicingItem, 2000 / (1 + slicingCombo / 10));
}

function updateSlicing() {
    if (!slicingActive) return;
    const container = document.getElementById('slicing-container');
    const h = container.clientHeight;
    for (let i = slicingItems.length - 1; i >= 0; i--) {
        const obj = slicingItems[i];
        obj.y += obj.speed;
        obj.el.style.top = obj.y + 'px';
        if (obj.y > h) {
            slicingCombo = 0;
            document.getElementById('slicing-combo-count').textContent = '0';
            obj.el.remove();
            slicingItems.splice(i, 1);
            triggerErrorJuice();
        }
    }
    requestAnimationFrame(updateSlicing);
}

document.getElementById('slicing-container').addEventListener('mousedown', (e) => {
    if (!slicingActive) return;
    const target = e.target.closest('.slicing-item');
    if (target) {
        const obj = slicingItems.find(o => o.el === target);
        if (obj) {
            slicingCombo++;
            document.getElementById('slicing-combo-count').textContent = slicingCombo;
            createFlashText("SHREDDED", false);
            engine.processResult(obj.item.id, 5);
            target.classList.add('shredded');
            setTimeout(() => target.remove(), 400);
            slicingItems = slicingItems.filter(o => o !== obj);
            sliceSpeed += 0.05;
            triggerHitStop();
        }
    }
});

function endSlicingMode() {
    slicingActive = false;
    showMasteryCelebration();
}

// --- ASSEMBLY MODE (GRAMMAR) ---
function startAssemblyMode() {
    assemblyActive = true;
    switchView('assembly');
    createFlashText("ASSEMBLY MODE", true);

    const item = engine.getNextItem();
    if (!item || item.type !== 'grammar') { startSlicingMode(); return; }

    const rail = document.getElementById('assembly-rail');
    const bin = document.getElementById('assembly-bin');
    rail.innerHTML = '';
    bin.innerHTML = '';

    const words = item.sentence.split(' ');
    const shuffled = [...words].sort(() => Math.random() - 0.5);

    words.forEach(w => {
        const slot = document.createElement('div');
        slot.className = 'assembly-slot';
        slot.dataset.expected = w;
        rail.appendChild(slot);
    });

    shuffled.forEach(w => {
        const block = document.createElement('div');
        block.className = 'word-block';
        block.textContent = w;
        block.draggable = true;
        block.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', w);
            GFI_Visuals.setTimeFlow(1.0);
        });
        block.addEventListener('dragend', () => GFI_Visuals.setTimeFlow(0.1));
        bin.appendChild(block);
    });

    rail.addEventListener('dragover', (e) => e.preventDefault());
    rail.addEventListener('drop', (e) => {
        e.preventDefault();
        const word = e.dataTransfer.getData('text/plain');
        const slots = Array.from(rail.querySelectorAll('.assembly-slot'));
        const nextSlot = slots.find(s => !s.hasChildNodes());

        if (nextSlot && nextSlot.dataset.expected === word) {
            const block = document.createElement('div');
            block.className = 'word-block placed';
            block.textContent = word;
            nextSlot.appendChild(block);
            const source = Array.from(bin.querySelectorAll('.word-block')).find(b => b.textContent === word);
            if (source) source.remove();
            createFlashText("MATCH", false);
            if (slots.every(s => s.hasChildNodes())) {
                createFlashText("CONSTRUCTED", true);
                engine.processResult(item.id, 5);
                GFI_Visuals.setTimeFlow(1.0);
                setTimeout(startSession, 1200);
            }
        } else triggerErrorJuice();
    });
    GFI_Visuals.setTimeFlow(0.1);
}

// --- BOSS BATTLE ---
function startBossBattle() {
    isBossBattle = true;
    bossHP = 100; playerHP = 100;
    updateBossHP();
    switchView('boss');
    createFlashText("BOSS BATTLE", true);
    setTimeout(nextQuestion, 1200);
}

function updateBossHP() {
    bossUI.bossHPFill.style.width = bossHP + '%';
    bossUI.playerHPFill.style.width = playerHP + '%';
    if (bossHP <= 0) onBossWin();
    else if (playerHP <= 0) onBossLoss();
}

function onBossWin() {
    createFlashText("VICTORY", true);
    isBossBattle = false;
    showMasteryCelebration();
}

function onBossLoss() {
    createFlashText("DEFEATED", true);
    isBossBattle = false;
    setTimeout(() => { switchView('dashboard'); updateDashboard(); }, 1500);
}

// --- SWIPE / INTERACTION ---
function initSwipe() {
    [ui.card, bossUI.card].forEach(card => {
        card.addEventListener('mousedown', onStart);
        card.addEventListener('touchstart', onStart, { passive: false });
    });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchend', onEnd);
}

function onStart(e) {
    isDragging = true;
    startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    e.target.closest('.card').classList.add('dragging');
}

function onMove(e) {
    if (!isDragging) return;
    const card = document.querySelector('.card.dragging');
    if (!card) return;
    currentX = (e.type.includes('touch') ? e.touches[0].clientX : e.clientX) - startX;
    GFI_Visuals.setTimeFlow(1 + Math.abs(currentX) / 10);
    card.style.transform = `translateX(${currentX}px) rotate(${currentX / 10}deg)`;
    if (!isBossBattle) {
        ui.cardContainer.classList.toggle('swipe-left-potential', currentX < -50);
        ui.cardContainer.classList.toggle('swipe-right-potential', currentX > 50);
    }
}

// --- RAPID CHOICE MODE (V4: BOMB DEFUSAL) ---
let rapidActive = false;
let rapidTimer = null;
let fuseTime = 10;
let maxFuseTime = 10;
let currentRapidItem = null;

function startRapidMode() {
    rapidActive = true;
    switchView('rapid');
    createFlashText("EXAM START", true);
    nextRapidQuestion();
}

function nextRapidQuestion() {
    if (!rapidActive) return;

    currentRapidItem = engine.getNextItem();
    if (!currentRapidItem) {
        endSession();
        return;
    }

    // Reset Fuse
    fuseTime = 10 - Math.min(5, (engine.getStats().mastered / 20)); // Harder over time
    maxFuseTime = fuseTime;
    updateFuseDisplay();
    startFuse();

    // Render Question
    const qText = document.getElementById('rapid-question-text');
    const optionsGrid = document.getElementById('rapid-options');
    optionsGrid.innerHTML = '';

    let correctAnswer = "";
    let distractors = [];

    if (currentRapidItem.type === 'vocab') {
        qText.style.fontSize = "3rem";
        qText.textContent = currentRapidItem.word;
        correctAnswer = currentRapidItem.meaning;
        distractors = VOCAB_DATA
            .filter(i => i.id !== currentRapidItem.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(i => i.meaning);
    } else {
        qText.style.fontSize = "1.5rem";
        qText.textContent = currentRapidItem.sentence.replace(currentRapidItem.answer, '_____');
        correctAnswer = currentRapidItem.answer;
        distractors = GRAMMAR_DATA
            .filter(i => i.id !== currentRapidItem.id)
            .map(i => i.answer) // Naive pool for now, ideally tailored distractors
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
    }

    const allOptions = [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);
    const keys = ['A', 'B', 'C', 'D'];

    allOptions.forEach((opt, idx) => {
        const btn = document.createElement('div');
        btn.className = 'rapid-btn';
        btn.textContent = opt;
        btn.dataset.key = keys[idx];
        btn.onclick = () => handleRapidChoice(opt === correctAnswer, btn);
        optionsGrid.appendChild(btn);
    });
}

function startFuse() {
    if (rapidTimer) clearInterval(rapidTimer);
    const fuseBar = document.getElementById('fuse-bar');
    const timerText = document.getElementById('bomb-timer');

    rapidTimer = setInterval(() => {
        if (!rapidActive) return;
        fuseTime -= 0.1;

        // Visuals
        const pct = (fuseTime / maxFuseTime) * 100;
        fuseBar.style.transform = `scaleX(${pct / 100})`;
        timerText.textContent = Math.max(0, fuseTime).toFixed(1);

        if (fuseTime <= 0) {
            handleRapidChoice(false, null); // Time out
        }
    }, 100);
}

function updateFuseDisplay() {
    document.getElementById('fuse-bar').style.transform = 'scaleX(1)';
    document.getElementById('bomb-timer').textContent = maxFuseTime.toFixed(1);
}

function handleRapidChoice(isCorrect, btnElement) {
    if (!rapidActive) return;
    clearInterval(rapidTimer);

    if (isCorrect) {
        if (btnElement) btnElement.classList.add('correct');
        createFlashText("DEFUSED!", false);
        engine.processResult(currentRapidItem.id, 5); // Perfect
        setTimeout(nextRapidQuestion, 500);
    } else {
        if (btnElement) btnElement.classList.add('wrong');
        createFlashText("BOOM!!!", true);
        document.body.classList.add('glitch');
        document.body.classList.add('shake');
        engine.processResult(currentRapidItem.id, 1); // Fail

        setTimeout(() => {
            document.body.classList.remove('glitch', 'shake');
            nextRapidQuestion();
        }, 800);
    }
}

function onEnd() {
    if (!isDragging) return;
    isDragging = false;
    const card = document.querySelector('.card.dragging');
    if (card) card.classList.remove('dragging');
    GFI_Visuals.setTimeFlow(1.0);
    if (Math.abs(currentX) > SWIPE_THRESHOLD) handleSwipe(currentX > 0 ? 'right' : 'left');
    else if (card) {
        card.style.transform = '';
        ui.cardContainer.classList.remove('swipe-left-potential', 'swipe-right-potential');
    }
}

function handleSwipe(direction) {
    const card = isBossBattle ? bossUI.card : ui.card;
    const isCorrect = direction === card.dataset.correctAction;
    const dwellTime = Date.now() - lastCardStartTime;
    const grade = isCorrect ? (dwellTime < 1500 ? 5 : 3) : 1;

    card.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s';
    card.style.transform = `translateX(${direction === 'right' ? 1000 : -1000}px) rotate(${direction === 'right' ? 60 : -60}deg)`;
    card.style.opacity = '0';

    if (isCorrect) triggerHitStop();

    if (isBossBattle) {
        if (isCorrect) { bossHP -= 20; createFlashText("HIT!"); }
        else { playerHP -= 25; createFlashText("OUCH!"); triggerErrorJuice(); }
        updateBossHP();
        if (bossHP > 0 && playerHP > 0) setTimeout(nextQuestion, 500);
    } else {
        if (isCorrect) {
            combo++;
            ui.comboCount.innerText = combo;
            if (combo % 5 === 0) createFlashText(`${combo}X COMBO!!`, true);
            else if (grade === 5) createFlashText("PERFECT", false);
            engine.processResult(currentItem.id, grade);
            setTimeout(nextQuestion, 400);
        } else {
            combo = 0; ui.comboCount.innerText = 0;
            engine.processResult(currentItem.id, grade);
            triggerErrorJuice();
            setTimeout(nextQuestion, 600);
        }
    }
}

// --- JUICE ENGINE ---
function triggerHitStop() {
    document.body.classList.add('hit-stop');
    setTimeout(() => document.body.classList.remove('hit-stop'), 50);
}

function triggerErrorJuice() {
    document.body.classList.add('glitch', 'shake');
    setTimeout(() => document.body.classList.remove('glitch', 'shake'), 400);
}

function createFlashText(text, intense = false) {
    const el = document.createElement('div');
    el.className = intense ? 'flash-text flash-intense' : 'flash-text';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
}

function showMasteryCelebration() {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#000', '#fff'] });
    setTimeout(() => { switchView('dashboard'); updateDashboard(); }, 2000);
}

init();
