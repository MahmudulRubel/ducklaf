export class UI {
    constructor(game) {
        this.game = game;
        
        // Screens
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.hud = document.getElementById('hud');
        
        // Buttons
        this.playButton = document.getElementById('play-button');
        this.restartButton = document.getElementById('restart-button');
        
        // Score displays
        this.currentScoreVal = document.getElementById('current-score');
        this.highScoreVal = document.getElementById('high-score');
        this.finalScoreVal = document.getElementById('final-score-val');
        this.finalBestVal = document.getElementById('final-best-val');
        
        this.init();
    }

    init() {
        this.playButton.addEventListener('click', () => this.game.start());
        this.restartButton.addEventListener('click', () => this.game.restart());
    }

    showHUD() {
        this.hud.classList.remove('hidden');
    }

    hideScreens() {
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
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
