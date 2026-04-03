export class Leaderboard {
    constructor() {
        this.storageKey = 'duckJumpLeaderboard';
        this.maxEntries = 5;
    }

    getScores() {
        const scores = localStorage.getItem(this.storageKey);
        return scores ? JSON.parse(scores) : [];
    }

    saveScore(name, score) {
        const scores = this.getScores();
        scores.push({ name, score: Math.floor(score), date: new Date().toISOString() });
        
        // Sort descending and keep top N
        scores.sort((a, b) => b.score - a.score);
        const topScores = scores.slice(0, this.maxEntries);
        
        localStorage.setItem(this.storageKey, JSON.stringify(topScores));
        return topScores;
    }

    isHighScore(score) {
        const scores = this.getScores();
        if (scores.length < this.maxEntries) return true;
        return score > scores[scores.length - 1].score;
    }
}
