export class Particle {
    constructor(x, y, color, size, vx, vy, life) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.vx = vx;
        this.vy = vy;
        this.life = life;
        this.maxLife = life;
    }

    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= deltaTime * 0.001;
        this.vy += 0.1; // Gravity for particles
    }

    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

export class ParticleSystem {
    constructor(game) {
        this.game = game;
        this.particles = [];
    }

    createJumpEffect(x, y) {
        // Feather-like particles
        for (let i = 0; i < 5; i++) {
            this.particles.push(new Particle(
                x, y,
                '#fff',
                Math.random() * 4 + 2,
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4 - 2,
                0.5 + Math.random() * 0.5
            ));
        }
    }

    createExplosion(x, y) {
        // Many yellow/orange particles
        const colors = ['#ffcc00', '#ff9900', '#ff6600', '#ffffff'];
        for (let i = 0; i < 20; i++) {
            this.particles.push(new Particle(
                x, y,
                colors[Math.floor(Math.random() * colors.length)],
                Math.random() * 6 + 2,
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10,
                1.0 + Math.random() * 1.0
            ));
        }
    }

    update(deltaTime) {
        this.particles = this.particles.filter(p => {
            p.update(deltaTime);
            return p.life > 0;
        });
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
}
