/**
 * Engine.js - Core Logic for "3-Hour Mastery"
 * Handles SRS scheduling, progress tracking, and session timing.
 */

class Engine {
    constructor() {
        this.items = []; // All learning items (mixed vocab/grammar)
        this.queue = []; // Current review queue
        this.sessionStart = Date.now();
        this.dailyUsage = parseInt(localStorage.getItem('dailyUsage') || '0');
        this.lastLoginRequest = localStorage.getItem('lastLoginDate');

        this.checkDayReset();
    }

    checkDayReset() {
        const today = new Date().toDateString();
        const lastLogin = this.lastLoginRequest;

        if (lastLogin !== today) {
            // New day login
            const yesterday = new Date(Date.now() - 86400000).toDateString();

            if (lastLogin === yesterday) {
                // Streak continues
                this.streak = parseInt(localStorage.getItem('streak') || '0') + 1;
            } else {
                // Streak broken (unless it's the very first login)
                this.streak = lastLogin ? 1 : 1;
            }

            // Save new state
            localStorage.setItem('streak', this.streak.toString());
            this.dailyUsage = 0;
            localStorage.setItem('dailyUsage', '0');
            localStorage.setItem('lastLoginDate', today);
        } else {
            // Same day, just load streak
            this.streak = parseInt(localStorage.getItem('streak') || '1');
        }
    }

    loadData(vocabList, grammarList) {
        // Load or initialize state for each item
        const savedProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');

        this.items = [
            ...vocabList.map(v => this._hydrateItem(v, 'vocab', savedProgress)),
            ...grammarList.map(g => this._hydrateItem(g, 'grammar', savedProgress))
        ];

        console.log(`Loaded ${this.items.length} items. SM-2 Active.`);
    }

    _hydrateItem(data, type, savedProgress) {
        const saved = savedProgress[data.id] || {};
        return {
            ...data,
            type: type, // 'vocab' or 'grammar'
            level: saved.level || 0, // Mastered level (0-5)
            nextReview: saved.nextReview || 0,
            mistakes: saved.mistakes || 0,
            // SM-2 specific
            easeFactor: saved.easeFactor || 2.5,
            interval: saved.interval || 0,
            reps: saved.reps || 0
        };
    }

    getNextItem() {
        const now = Date.now();
        // Priority 1: Overdue items
        const dueItems = this.items.filter(i => i.level < 5 && i.nextReview <= now);

        if (dueItems.length > 0) {
            // Sort by due date (most overdue first)
            dueItems.sort((a, b) => a.nextReview - b.nextReview);
            return dueItems[0];
        }

        // Priority 2: New items (Level 0)
        const newItems = this.items.filter(i => i.level === 0);
        if (newItems.length > 0) {
            return newItems[0];
        }

        return null;
    }

    /**
     * processResult using SM-2 Algorithm
     * @param {string} itemId 
     * @param {number} grade 0-5 (Quality of response)
     */
    processResult(itemId, grade) {
        const item = this.items.find(i => i.id === itemId);
        if (!item) return;

        const now = Date.now();

        if (grade >= 3) {
            // Success
            if (item.reps === 0) {
                item.interval = 1; // 1 day (standard SM-2) 
                // However, for our 3-hour mastery mission, we might want minutes?
                // Let's use minutes for the "Mastery" session and then scale up.
                // Scale: 1 unit = 1 hour in GFI: ZERO context for faster rotation.
                item.interval = 1;
            } else if (item.reps === 1) {
                item.interval = 6;
            } else {
                item.interval = Math.round(item.interval * item.easeFactor);
            }

            item.reps++;

            // EF = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
            item.easeFactor = item.easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
            if (item.easeFactor < 1.3) item.easeFactor = 1.3;

            // Mastery Level (Rough mapping for UI)
            item.level = Math.min(5, Math.floor(item.reps / 2) + 1);
            if (grade === 5 && item.reps > 4) item.level = 5;

        } else {
            // Failure
            item.reps = 0;
            item.interval = 0; // Immediate re-queue or very soon
            item.easeFactor = Math.max(1.3, item.easeFactor - 0.2);
            item.mistakes++;
            item.level = Math.max(0, item.level - 1);
        }

        // Convert interval to actual time (minutes in GFI: ZERO)
        // Let's say interval 1 = 2 minutes for immediate session rotation
        const intervalMs = item.interval * 60 * 1000;
        item.nextReview = now + (item.interval === 0 ? 30000 : intervalMs);

        this._saveProgress(item);
        return item;
    }

    _saveProgress(item) {
        const savedProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
        savedProgress[item.id] = {
            level: item.level,
            nextReview: item.nextReview,
            mistakes: item.mistakes,
            easeFactor: item.easeFactor,
            interval: item.interval,
            reps: item.reps
        };
        localStorage.setItem('userProgress', JSON.stringify(savedProgress));
    }


    getStats() {
        const vocabItems = this.items.filter(i => i.type === 'vocab');
        const grammarItems = this.items.filter(i => i.type === 'grammar');

        const mVocab = vocabItems.filter(i => i.level === 5).length;
        const mGrammar = grammarItems.filter(i => i.level === 5).length;

        const total = this.items.length;
        const mastered = mVocab + mGrammar;
        const percent = Math.round((mastered / total) * 100);

        // Logic (Accuracy)
        const totalMistakes = this.items.reduce((sum, i) => sum + i.mistakes, 0);
        const totalAttempts = totalMistakes + mastered; // Simplified proxy
        const accuracy = totalAttempts > 0 ? mastered / totalAttempts : 0;

        // Speed & Stamina are best tracked at session level but here for now
        const stamina = Math.min(1, this.dailyUsage / 3600);

        return {
            mastered,
            total,
            percent,
            radar: [
                mVocab / (vocabItems.length || 1),
                mGrammar / (grammarItems.length || 1),
                Math.min(1, accuracy),
                0.7, // Speed placeholder (needs session average)
                stamina
            ]
        };
    }


    updateTime() {
        const now = Date.now();
        const diff = Math.floor((now - this.sessionStart) / 1000); // seconds since session start
        // We only want to add the *delta* since last update, but simplified:
        // Actually, we should just track accumulated + current session duration
        // For simplicity in this loop, let's just return total daily usage estimate

        // Better approach: External caller calls this every second
        this.dailyUsage++;
        localStorage.setItem('dailyUsage', this.dailyUsage.toString());

        return this.dailyUsage;
    }

    isSessionLocked() {
        return this.dailyUsage >= 3600; // 3600 seconds = 1 hour
    }
}

if (typeof module !== 'undefined') {
    module.exports = Engine;
}
