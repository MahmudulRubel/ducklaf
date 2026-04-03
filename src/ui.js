export class UI {
    constructor(game) {
        this.game = game;
        
        // Screens
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.leaderboardScreen = document.getElementById('leaderboard-screen');
        this.nameEntryScreen = document.getElementById('name-entry-screen');
        this.hud = document.getElementById('hud');
        
        // Buttons
        this.playButton = document.getElementById('play-button');
        this.restartButton = document.getElementById('restart-button');
        this.showLeaderboardBtn = document.getElementById('show-leaderboard-btn');
        this.backToMenuBtn = document.getElementById('back-to-menu-btn');
        this.submitScoreBtn = document.getElementById('submit-score-btn');
        
        // Inputs
        this.playerNameInput = document.getElementById('player-name-input');
        
        // Score displays
        this.currentScoreVal = document.getElementById('current-score');
        this.highScoreVal = document.getElementById('high-score');
        this.finalScoreVal = document.getElementById('final-score-val');
        this.finalBestVal = document.getElementById('final-best-val');
        this.leaderboardList = document.getElementById('leaderboard-list');
        
        this.init();
    }

    init() {
        this.playButton.addEventListener('click', () => this.game.start());
        this.restartButton.addEventListener('click', () => this.game.restart());
        
        this.showLeaderboardBtn.addEventListener('click', () => {
            this.showLeaderboard();
        });

        this.backToMenuBtn.addEventListener('click', () => {
            this.hideScreens();
            this.game.restart();
        });

        this.submitScoreBtn.addEventListener('click', () => {
            this.submitScore();
        });

        // Add keyboard support for name entry
        this.playerNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.submitScore();
        });
    }

    submitScore() {
        const name = this.playerNameInput.value.trim() || 'DUCKY';
        const score = Math.floor(this.game.score);
        this.game.leaderboard.saveScore(name, score);
        this.showLeaderboard();
    }

    showLeaderboard() {
        this.hideScreens();
        this.leaderboardScreen.classList.remove('hidden');
        
        const scores = this.game.leaderboard.getScores();
        this.leaderboardList.innerHTML = scores.map((entry, index) => `
            <div class="leaderboard-item">
                <span>#${index + 1} ${entry.name}</span>
                <span>${entry.score}</span>
            </div>
        `).join('') || '<p style="color:white;text-align:center;">No scores yet!</p>';
    }

    showNameEntry() {
        this.hideScreens();
        this.nameEntryScreen.classList.remove('hidden');
        this.playerNameInput.value = '';
        this.playerNameInput.focus();
    }

    showHUD() {
        this.hud.classList.remove('hidden');
    }

    hideScreens() {
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.leaderboardScreen.classList.add('hidden');
        this.nameEntryScreen.classList.add('hidden');
    }

    showGameOver(score, highScore) {
        this.finalScoreVal.textContent = score;
        this.finalBestVal.textContent = highScore;
        this.gameOverScreen.classList.remove('hidden');
    }

    updateHUD(score, highScore) {
        this.currentScoreVal.textContent = score;
        this.highScoreVal.textContent = highScore;
    }
}
