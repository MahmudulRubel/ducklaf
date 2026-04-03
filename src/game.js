import { Duck } from './duck.js';
import { ObstacleManager } from './obstacle.js';
import { Background } from './background.js';
import { UI } from './ui.js';
import { ParticleSystem } from './particles.js';
import { SoundManager } from './sound.js';
import { Leaderboard } from './leaderboard.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.width = 800;
        this.height = 450;
        
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.baseWidth = 800;
        this.baseHeight = 450;
        this.scale = 1;
        
        this.lastTime = 0;
        this.gameState = 'START'; // START, PLAYING, GAMEOVER
        this.score = 0;
        this.highScore = localStorage.getItem('duckJumpHighScore') || 0;
        
        this.gameSpeed = 5;
        this.maxGameSpeed = 15;
        this.speedIncrement = 0.001;
        
        this.shakeTime = 0;
        this.shakeIntensity = 0;
        
        this.canRestart = false;
        
        this.init();
        this.resize();
    }

    resize() {
        const container = document.getElementById('game-container');
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        // Calculate max possible width/height within aspect ratio
        let newWidth = windowWidth;
        let newHeight = windowWidth * (this.baseHeight / this.baseWidth);
        
        if (newHeight > windowHeight) {
            newHeight = windowHeight;
            newWidth = windowHeight * (this.baseWidth / this.baseHeight);
        }
        
        container.style.width = `${newWidth}px`;
        container.style.height = `${newHeight}px`;
        
        this.scale = newWidth / this.baseWidth;
    }

    shake(intensity, duration) {
        this.shakeIntensity = intensity;
        this.shakeTime = duration;
    }

    init() {
        this.background = new Background(this);
        this.duck = new Duck(this);
        this.obstacleManager = new ObstacleManager(this);
        this.particles = new ParticleSystem(this);
        this.ui = new UI(this);
        this.sounds = new SoundManager();
        this.leaderboard = new Leaderboard();
        
        this.addEventListeners();
        window.addEventListener('resize', () => this.resize());
        requestAnimationFrame(this.gameLoop.bind(this));
    }

    addEventListeners() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                this.handleAction();
            }
        });
        
        // Use a flag to prevent multiple inputs in one action
        let inputActive = false;
        const handleInput = (e) => {
            if (inputActive) return;
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
            
            if (e.type === 'touchstart') e.preventDefault();
            
            inputActive = true;
            this.handleAction();
            
            // Short cooldown for repeated inputs
            setTimeout(() => inputActive = false, 100);
        };

        document.addEventListener('touchstart', handleInput, { passive: false });
        this.canvas.addEventListener('mousedown', handleInput);
    }

    handleAction() {
        if (this.gameState === 'START') {
            this.start();
        } else if (this.gameState === 'PLAYING') {
            if (this.duck.isGrounded) this.sounds.playJump();
            this.duck.jump();
        } else if (this.gameState === 'GAMEOVER' && this.canRestart) {
            this.restart();
        }
    }

    start() {
        if (this.sounds.ctx.state === 'suspended') {
            this.sounds.ctx.resume();
        }
        this.gameState = 'PLAYING';
        this.score = 0;
        this.gameSpeed = 5;
        this.ui.showHUD();
        this.ui.hideScreens();
    }

    gameOver() {
        this.gameState = 'GAMEOVER';
        this.canRestart = false;
        
        const finalScore = Math.floor(this.score);
        
        if (this.score > this.highScore) {
            this.highScore = finalScore;
            localStorage.setItem('duckJumpHighScore', this.highScore);
        }

        this.particles.createExplosion(this.duck.x + this.duck.width/2, this.duck.y + this.duck.height/2);
        this.shake(10, 500);
        this.sounds.playHit();

        // Check for leaderboard
        if (this.leaderboard.isHighScore(finalScore) && finalScore > 0) {
            this.ui.showNameEntry();
        } else {
            this.ui.showGameOver(finalScore, this.highScore);
        }

        // Add a delay before allowing restart
        setTimeout(() => {
            this.canRestart = true;
        }, 500);
    }

    restart() {
        this.score = 0;
        this.gameSpeed = 5;
        this.duck.reset();
        this.obstacleManager.reset();
        this.gameState = 'PLAYING';
        this.ui.hideScreens();
    }

    update(deltaTime) {
        if (this.shakeTime > 0) {
            this.shakeTime -= deltaTime;
        }

        if (this.gameState !== 'PLAYING') {
            this.background.update(deltaTime);
            return;
        }

        this.score += deltaTime * 0.01 * this.gameSpeed;
        this.gameSpeed = Math.min(this.maxGameSpeed, this.gameSpeed + this.speedIncrement * deltaTime);
        
        this.background.update(deltaTime);
        this.duck.update(deltaTime);
        this.obstacleManager.update(deltaTime);
        this.particles.update(deltaTime);
        
        // Collision detection
        if (this.obstacleManager.checkCollision(this.duck)) {
            this.gameOver();
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.ctx.save();
        if (this.shakeTime > 0) {
            const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
            const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
            this.ctx.translate(shakeX, shakeY);
        }

        this.background.draw(this.ctx);
        this.obstacleManager.draw(this.ctx);
        this.duck.draw(this.ctx);
        this.particles.draw(this.ctx);
        this.ctx.restore();
        
        if (this.gameState === 'PLAYING') {
            this.ui.updateHUD(Math.floor(this.score), this.highScore);
        }
    }

    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update(deltaTime);
        this.draw();
        
        requestAnimationFrame(this.gameLoop.bind(this));
    }
}

// Start the game
window.onload = () => {
    new Game();
};
