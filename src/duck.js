export class Duck {
    constructor(game) {
        this.game = game;
        this.width = 40;
        this.height = 40;
        this.x = 50;
        this.y = this.game.height - this.height - 50; // Ground level
        this.groundY = this.y;
        
        this.vy = 0;
        this.gravity = 0.8;
        this.jumpForce = -15;
        this.isGrounded = true;
        
        // Animation
        this.animationTimer = 0;
        this.animationSpeed = 0.1;
        this.frame = 0;
    }

    reset() {
        this.y = this.groundY;
        this.vy = 0;
        this.isGrounded = true;
    }

    jump() {
        if (this.isGrounded) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
            this.game.particles.createJumpEffect(this.x + this.width/2, this.y + this.height);
        }
    }

    update(deltaTime) {
        // Physics
        this.vy += this.gravity;
        this.y += this.vy;

        if (this.y > this.groundY) {
            this.y = this.groundY;
            this.vy = 0;
            this.isGrounded = true;
        }

        // Animation
        this.animationTimer += deltaTime * 0.01;
        if (this.animationTimer > this.animationSpeed) {
            this.frame = (this.frame + 1) % 4;
            this.animationTimer = 0;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Simple bounce effect when running
        let bounce = 0;
        if (this.isGrounded) {
            bounce = Math.sin(Date.now() * 0.015) * 3;
        }

        // Body
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.roundRect(0, bounce, this.width, this.height, 10);
        ctx.fill();

        // Eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.width * 0.7, 10 + bounce, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.width * 0.8, 10 + bounce, 2, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.moveTo(this.width, 15 + bounce);
        ctx.lineTo(this.width + 10, 20 + bounce);
        ctx.lineTo(this.width, 25 + bounce);
        ctx.closePath();
        ctx.fill();

        // Wing
        ctx.fillStyle = '#eebb00';
        ctx.beginPath();
        let wingOffset = this.isGrounded ? Math.sin(Date.now() * 0.01) * 5 : -10;
        ctx.ellipse(10, 25 + bounce + wingOffset, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
