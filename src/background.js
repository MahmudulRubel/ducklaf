export class Background {
    constructor(game) {
        this.game = game;
        this.layers = [
            { speed: 0.1, color: '#87ceeb', offset: 0 }, // Sky (not really moving, but for color)
            { speed: 0.2, type: 'CLOUDS', items: this.generateItems('CLOUDS', 5) },
            { speed: 0.5, type: 'TREES', items: this.generateItems('TREES', 8) },
            { speed: 1.0, type: 'GROUND', items: this.generateItems('GROUND', 2) }
        ];
        
        this.time = 0;
        this.isNight = false;
        this.nightAlpha = 0;
    }

    generateItems(type, count) {
        const items = [];
        for (let i = 0; i < count; i++) {
            items.push({
                x: (this.game.width / count) * i + Math.random() * 100,
                y: this.getYForType(type),
                size: this.getSizeForType(type)
            });
        }
        return items;
    }

    getYForType(type) {
        switch (type) {
            case 'CLOUDS': return 50 + Math.random() * 100;
            case 'TREES': return this.game.height - 110;
            case 'GROUND': return this.game.height - 50;
            default: return 0;
        }
    }

    getSizeForType(type) {
        switch (type) {
            case 'CLOUDS': return 40 + Math.random() * 40;
            case 'TREES': return 60 + Math.random() * 40;
            case 'GROUND': return this.game.width + 10;
            default: return 0;
        }
    }

    update(deltaTime) {
        this.time += deltaTime;
        
        // Day/Night Cycle
        if (Math.floor(this.time / 30000) % 2 === 1) {
            this.isNight = true;
            this.nightAlpha = Math.min(0.6, this.nightAlpha + 0.001 * deltaTime);
        } else {
            this.isNight = false;
            this.nightAlpha = Math.max(0, this.nightAlpha - 0.001 * deltaTime);
        }

        this.layers.forEach(layer => {
            if (layer.items) {
                layer.items.forEach(item => {
                    item.x -= this.game.gameSpeed * layer.speed;
                    
                    // Wrap around
                    if (layer.type === 'GROUND') {
                        if (item.x < -this.game.width) item.x = this.game.width;
                    } else {
                        if (item.x < -150) item.x = this.game.width + 150;
                    }
                });
            }
        });
    }

    draw(ctx) {
        // Sky background
        ctx.fillStyle = this.isNight ? '#2c3e50' : '#87ceeb';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        this.layers.forEach(layer => {
            if (!layer.items) return;

            layer.items.forEach(item => {
                ctx.save();
                if (layer.type === 'CLOUDS') {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    this.drawCloud(ctx, item.x, item.y, item.size);
                } else if (layer.type === 'TREES') {
                    this.drawTree(ctx, item.x, item.y, item.size);
                } else if (layer.type === 'GROUND') {
                    this.drawGround(ctx, item.x, item.y);
                }
                ctx.restore();
            });
        });

        // Night overlay
        if (this.nightAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 50, ${this.nightAlpha})`;
            ctx.fillRect(0, 0, this.game.width, this.game.height);
        }
    }

    drawCloud(ctx, x, y, size) {
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
        ctx.arc(x + size * 0.8, y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    drawTree(ctx, x, y, size) {
        // Trunk
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(x + size/2 - 5, y + size - 20, 10, 20);
        // Foliage
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath();
        ctx.moveTo(x, y + size - 20);
        ctx.lineTo(x + size/2, y);
        ctx.lineTo(x + size, y + size - 20);
        ctx.closePath();
        ctx.fill();
    }

    drawGround(ctx, x, y) {
        // Grass
        ctx.fillStyle = '#4caf50';
        ctx.fillRect(x, y, this.game.width + 10, 50);
        // Dirt
        ctx.fillStyle = '#8d6e63';
        ctx.fillRect(x, y + 10, this.game.width + 10, 40);
        
        // Grass blades
        ctx.strokeStyle = '#388e3c';
        ctx.lineWidth = 2;
        for (let i = 0; i < this.game.width; i += 20) {
            ctx.beginPath();
            ctx.moveTo(x + i, y);
            ctx.lineTo(x + i + 5, y - 5);
            ctx.stroke();
        }
    }
}
