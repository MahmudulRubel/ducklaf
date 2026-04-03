export class Obstacle {
    constructor(game, type) {
        this.game = game;
        this.type = type; // 'ROCK', 'LOG', 'WATER'
        this.width = 40;
        this.height = 40;
        this.x = this.game.width;
        this.y = this.game.height - this.height - 50;
        
        if (this.type === 'LOG') {
            this.width = 60;
            this.height = 20;
            this.y = this.game.height - this.height - 50;
        } else if (this.type === 'WATER') {
            this.width = 80;
            this.height = 20;
            this.y = this.game.height - 50;
        }
    }

    update(deltaTime) {
        this.x -= this.game.gameSpeed;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.type === 'ROCK') {
            ctx.fillStyle = '#888';
            ctx.beginPath();
            ctx.moveTo(0, this.height);
            ctx.lineTo(this.width / 2, 0);
            ctx.lineTo(this.width, this.height);
            ctx.fill();
            // Detail
            ctx.fillStyle = '#666';
            ctx.beginPath();
            ctx.moveTo(this.width/2, 10);
            ctx.lineTo(this.width/2 + 5, 20);
            ctx.lineTo(this.width/2 - 5, 20);
            ctx.fill();
        } else if (this.type === 'LOG') {
            ctx.fillStyle = '#5d4037';
            ctx.beginPath();
            ctx.roundRect(0, 0, this.width, this.height, 5);
            ctx.fill();
            // Rings
            ctx.strokeStyle = '#3e2723';
            ctx.beginPath();
            ctx.arc(this.width, this.height/2, 5, 0, Math.PI * 2);
            ctx.stroke();
        } else if (this.type === 'WATER') {
            ctx.fillStyle = '#2196f3';
            ctx.beginPath();
            ctx.rect(0, 0, this.width, this.height);
            ctx.fill();
            // Waves
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.beginPath();
            ctx.moveTo(10, 10);
            ctx.lineTo(this.width - 10, 10);
            ctx.stroke();
        }

        ctx.restore();
    }
}

export class ObstacleManager {
    constructor(game) {
        this.game = game;
        this.obstacles = [];
        this.timer = 0;
        this.spawnInterval = 1500;
    }

    reset() {
        this.obstacles = [];
        this.timer = 0;
        this.spawnInterval = 1500;
    }

    update(deltaTime) {
        this.timer += deltaTime;
        
        // Randomize spawn interval slightly based on game speed
        const interval = Math.max(800, this.spawnInterval - (this.game.gameSpeed * 50));
        
        if (this.timer > interval) {
            this.spawn();
            this.timer = 0;
        }

        // Update all obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.update(deltaTime);
            
            // Remove if off screen
            if (obstacle.x + obstacle.width < -100) {
                this.obstacles.splice(i, 1);
            }
        }
    }

    spawn() {
        const types = ['ROCK', 'LOG'];
        // Only spawn water if speed is high enough or random chance
        if (this.game.gameSpeed > 8 && Math.random() > 0.7) types.push('WATER');
        
        const type = types[Math.floor(Math.random() * types.length)];
        this.obstacles.push(new Obstacle(this.game, type));
    }

    draw(ctx) {
        this.obstacles.forEach(obstacle => obstacle.draw(ctx));
    }

    checkCollision(duck) {
        return this.obstacles.some(obstacle => {
            // Simple AABB collision with some padding for forgiveness
            const padding = 5;
            return (
                duck.x + padding < obstacle.x + obstacle.width - padding &&
                duck.x + duck.width - padding > obstacle.x + padding &&
                duck.y + padding < obstacle.y + obstacle.height - padding &&
                duck.y + duck.height - padding > obstacle.y + padding
            );
        });
    }
}
