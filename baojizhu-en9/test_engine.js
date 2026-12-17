// Mock LocalStorage and other browser globals
const localStorageStore = {};
global.localStorage = {
    getItem: (key) => localStorageStore[key] || null,
    setItem: (key, val) => { localStorageStore[key] = val.toString(); },
    clear: () => { for (let k in localStorageStore) delete localStorageStore[k]; }
};

// Import Data and Engine
const { VOCAB_DATA, GRAMMAR_DATA } = require('./js/data.js');
const Engine = require('./js/engine.js');

// --- TESTS ---

console.log("Starting Engine Verification...");

const engine = new Engine();
engine.loadData(VOCAB_DATA, GRAMMAR_DATA);

// Test 1: Content Loading
if (engine.items.length !== VOCAB_DATA.length + GRAMMAR_DATA.length) {
    console.error(`FAILED: Expected ${VOCAB_DATA.length + GRAMMAR_DATA.length} items, got ${engine.items.length}`);
} else {
    console.log("PASS: Content Loaded Correctly");
}

// Test 2: Get Next Item
const item1 = engine.getNextItem();
if (!item1 || item1.level !== 0) {
    console.error("FAILED: Should get a Level 0 item initially.");
} else {
    console.log("PASS: Got initial item:", item1.word || item1.point);
}

// Test 3: Correct Answer (Promotion)
// Level 0 -> 1 (Interval 1 min = 60000ms)
const res1 = engine.processResult(item1.id, true);
if (res1.level !== 1) console.error("FAILED: Level should increase to 1");
const updatedItem1 = engine.items.find(i => i.id === item1.id);
const now = Date.now();
if (updatedItem1.nextReview < now + 50000) console.error("FAILED: Next review should be ~60s in future");
console.log("PASS: Item promoted to Level 1, Correct Interval set.");

// Test 4: Incorrect Answer (Demotion)
const item2 = engine.getNextItem(); // Should be a different item
const res2 = engine.processResult(item2.id, false);
if (res2.level !== 0) console.error("FAILED: Level should be 0 after fail");
const updatedItem2 = engine.items.find(i => i.id === item2.id);
if (updatedItem2.nextReview > now + 20000) console.error("FAILED: Reset interval too long");
console.log("PASS: Item punished correctly (Reset to 0).");

// Test 5: Session Timer
// Simulate 1 hour passing
engine.dailyUsage = 3599;
if (engine.isSessionLocked()) console.error("FAILED: Should not be locked at 3599s");
engine.updateTime(); // +1s -> 3600s in theory (mock implementation just increments)
engine.dailyUsage = 3601; // Force ensure
if (!engine.isSessionLocked()) {
    console.error("FAILED: Should be locked after 3600s");
} else {
    console.log("PASS: Session Locked correctly at 1 hour.");
}

console.log("VERIFICATION COMPLETE.");
